import { Router } from 'express';


const router = Router();

router.get('/', async (req, res) => {
  const [items] = await req.db.query('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 30', [req.user.id]);
  const [[{ unread }]] = await req.db.query('SELECT COUNT(*) AS unread FROM notifications WHERE user_id = ? AND is_read = 0', [req.user.id]);
  res.json({ items, unread });
});

router.post('/read-all', async (req, res) => {
  await req.db.query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
  res.json({ ok: true });
});

router.post('/:id/read', async (req, res) => {
  await req.db.query('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.json({ ok: true });
});

export default router;
