import { getTenantResolution, getTenantPool } from '../core/tenantManager.js';

/**
 * Pre-login tenant resolution middleware.
 * Reads clientId from x-client-id header or request body, validates tenant status/expiry,
 * attaches req.clientId, req.tenant, and req.db, or returns a generic 404.
 */
export async function resolveTenantPublic(req, res, next) {
  try {
    const raw = req.headers['x-client-id'] || req.body?.clientId;
    const clientId = String(raw || '').trim().toUpperCase();
    if (!clientId) {
      return res.status(404).json({ message: 'Invalid Client ID' });
    }

    const resolution = await getTenantResolution(clientId);
    if (resolution.status === 'expired') {
      return res.status(403).json({ message: 'License expired please contact for renew' });
    }
    if (resolution.status !== 'valid') {
      return res.status(404).json({ message: 'Invalid Client ID' });
    }
    const tenant = resolution.tenant;

    const pool = await getTenantPool(clientId);
    if (!pool) {
      return res.status(404).json({ message: 'Invalid Client ID' });
    }

    req.clientId = tenant.client_id;
    req.tenant = tenant;
    req.db = pool;
    next();
  } catch (err) {
    console.error('[resolveTenantPublic] Error:', err.message);
    return res.status(404).json({ message: 'Invalid Client ID' });
  }
}

export default resolveTenantPublic;
