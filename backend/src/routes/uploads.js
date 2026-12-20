import { Router } from 'express';
import fs from 'fs/promises';
import { resolveTenantFilePath } from '../utils/uploads.js';

const router = Router();

async function sendTenantFile(req, res, kind) {
  const filePath = resolveTenantFilePath(req.clientId, kind, req.params.filename);
  if (!filePath) return res.status(400).json({ message: 'Invalid file request' });

  try {
    await fs.access(filePath);
    return res.sendFile(filePath);
  } catch {
    return res.status(404).json({ message: 'File not found' });
  }
}

router.get('/membership/photo/:filename', (req, res) => sendTenantFile(req, res, 'photo'));
router.get('/membership/signature/:filename', (req, res) => sendTenantFile(req, res, 'signature'));
router.get('/organization/logo/:filename', (req, res) => sendTenantFile(req, res, 'logo'));

export default router;
