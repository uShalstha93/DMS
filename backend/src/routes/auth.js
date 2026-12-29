import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { resolveTenantPublic } from '../middleware/resolveTenantPublic.js';
import { authTenant, loadUser } from '../middleware/authTenant.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please wait a minute and try again.' },
});

function resolveBranchesTenant(req, res, next) {
  if (req.headers.authorization) return authTenant(req, res, next);
  return resolveTenantPublic(req, res, next);
}

// Pre-login requests use the tenant header; authenticated requests resolve the tenant from the JWT.
router.get('/branches', resolveBranchesTenant, async (req, res) => {
  const [branches] = await req.db.query(
    'SELECT id, code, name FROM branches WHERE is_active = 1 ORDER BY name'
  );
  res.json({ branches });
});

// Public (tenant-scoped via x-client-id or body): authenticates user against tenant DB
router.post('/login', loginLimiter, resolveTenantPublic, async (req, res) => {
  const { branch_id, email, password } = req.body || {};
  if (!branch_id) return res.status(400).json({ message: 'Choose your branch' });
  if (!email || !password) return res.status(400).json({ message: 'Enter your email and password' });

  const [rows] = await req.db.query(
    'SELECT id, password_hash, is_active FROM users WHERE email = ?',
    [email.trim()]
  );
  const row = rows[0];
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    return res.status(401).json({ message: 'Email or password is incorrect' });
  }
  if (!row.is_active) {
    return res.status(403).json({ message: 'Your account is disabled. Contact an administrator' });
  }

  // Password is right; now check the person may sign in to the branch they picked
  const user = await loadUser(req.db, row.id, Number(branch_id));
  if (!user) {
    return res.status(403).json({ message: 'This account cannot sign in to the selected branch' });
  }

  const token = jwt.sign(
    {
      id: row.id,
      clientId: req.clientId,
      branchId: user.branch.id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  console.info(`[tenant:${req.clientId}] User ${user.id} (${user.email}) signed in to branch ${user.branch.code}`);
  res.json({ token, user });
});

router.get('/me', authTenant, (req, res) => res.json({ user: req.user }));

router.post('/change-password', authTenant, async (req, res) => {
  const { oldPassword, newPassword, confirmPassword } = req.body || {};

  if (!oldPassword || !newPassword || !confirmPassword) {
    return res.status(400).json({ message: 'All password fields are required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters long' });
  }
  if (newPassword !== confirmPassword) {
    return res.status(400).json({ message: 'New password and confirm password do not match' });
  }
  if (oldPassword === newPassword) {
    return res.status(400).json({ message: 'New password must be different from old password' });
  }

  const [rows] = await req.db.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
  const row = rows[0];
  if (!row || !(await bcrypt.compare(oldPassword, row.password_hash))) {
    return res.status(400).json({ message: 'Old password is incorrect' });
  }

  const hash = await bcrypt.hash(newPassword, 10);
  await req.db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.user.id]);

  console.info(`[tenant:${req.clientId}] User ${req.user.id} changed their password`);
  res.json({ message: 'Password changed successfully' });
});

export default router;
