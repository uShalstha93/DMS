import crypto from 'crypto';
import mysql from 'mysql2/promise';
import { masterPool } from '../config/masterDb.js';

const IDLE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const EVICT_INTERVAL_MS = 60 * 1000; // check every 1 minute
const ALGO = 'aes-256-gcm';

// Cache: clientId -> { pool, lastUsedAt }
const tenantPools = new Map();

function getEncKey() {
  const hex = process.env.TENANT_ENC_KEY || '';
  if (!/^[0-9a-fA-F]{64}$/.test(hex)) {
    throw new Error('TENANT_ENC_KEY must be a 32-byte (64-char) hex string');
  }
  return Buffer.from(hex, 'hex');
}

/**
 * Encrypts a plaintext DB password using AES-256-GCM.
 * Returns format: iv:tag:data (all hex).
 */
export function encryptSecret(plainText) {
  const key = getEncKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(String(plainText || ''), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Decrypts a secret stored in iv:tag:data hex format.
 */
export function decryptSecret(cipherText) {
  if (!cipherText || typeof cipherText !== 'string') return '';
  const parts = cipherText.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted secret format');
  }
  const [ivHex, tagHex, dataHex] = parts;
  const key = getEncKey();
  const decipher = crypto.createDecipheriv(ALGO, key, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

/**
 * Looks up a tenant by client_id.
 * Returns null if missing, suspended, or expired.
 */
export async function getTenantResolution(clientId) {
  const normalized = String(clientId || '').trim().toUpperCase();
  if (!normalized) return { status: 'missing' };

  const [rows] = await masterPool.query(
    `SELECT id, client_id, company_name, logo_url,
            db_host, db_port, db_name, db_user, db_password_enc,
            storage_prefix, status, expires_at, created_at
       FROM tenants
      WHERE client_id = ?
      LIMIT 1`,
    [normalized]
  );

  const tenant = rows[0];
  if (!tenant) return { status: 'missing' };
  if (tenant.status === 'suspended') return { status: 'suspended' };
  if (tenant.status !== 'active' && tenant.status !== 'trial') return { status: 'inactive' };
  if (tenant.expires_at && new Date(tenant.expires_at).getTime() <= Date.now()) {
    return { status: 'expired', tenant };
  }

  return { status: 'valid', tenant };
}

export async function getTenantInfo(clientId) {
  const resolution = await getTenantResolution(clientId);
  return resolution.status === 'valid' ? resolution.tenant : null;
}

/**
 * Lazily creates and caches a small mysql2 pool (connectionLimit: 5) for the tenant.
 * Returns null if the tenant is missing, suspended, or expired.
 */
export async function getTenantPool(clientId) {
  const tenant = await getTenantInfo(clientId);
  if (!tenant) {
    // Ensure any stale cached pool for a newly suspended/expired tenant is evicted
    const key = String(clientId || '').trim().toUpperCase();
    const stale = tenantPools.get(key);
    if (stale) {
      tenantPools.delete(key);
      stale.pool.end().catch(() => {});
    }
    return null;
  }

  const key = tenant.client_id;
  const cached = tenantPools.get(key);
  if (cached) {
    cached.lastUsedAt = Date.now();
    return cached.pool;
  }

  const dbPassword = decryptSecret(tenant.db_password_enc);
  const pool = mysql.createPool({
    host: tenant.db_host || 'localhost',
    port: Number(tenant.db_port || 3306),
    user: tenant.db_user,
    password: dbPassword,
    database: tenant.db_name,
    waitForConnections: true,
    connectionLimit: 5,
    decimalNumbers: true,
  });
  pool._clientId = key;

  tenantPools.set(key, { pool, lastUsedAt: Date.now() });
  return pool;
}

/**
 * Closes and evicts tenant pools idle for more than 15 minutes.
 */
export async function evictIdlePools() {
  const now = Date.now();
  for (const [key, entry] of tenantPools.entries()) {
    if (now - entry.lastUsedAt > IDLE_TTL_MS) {
      tenantPools.delete(key);
      try {
        await entry.pool.end();
      } catch (err) {
        console.error(`[tenant:${key}] Error closing idle pool:`, err.message);
      }
    }
  }
}

const evictionTimer = setInterval(() => {
  evictIdlePools().catch((err) => console.error('[tenantManager] Eviction error:', err));
}, EVICT_INTERVAL_MS);
evictionTimer.unref();
