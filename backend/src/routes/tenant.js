import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { resolveTenantPublic } from '../middleware/resolveTenantPublic.js';

const router = Router();

const resolveLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again in a minute.' },
});

// Public: validates Client ID and returns public branding only
router.post('/resolve', resolveLimiter, resolveTenantPublic, (req, res) => {
  res.json({
    clientId: req.tenant.client_id,
    companyName: req.tenant.company_name,
    logoUrl: req.tenant.logo_url || null,
  });
});

export default router;
