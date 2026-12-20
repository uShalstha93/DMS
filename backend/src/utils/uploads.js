import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_ROOT = path.resolve(__dirname, '../../uploads');

export const FOLDERS = {
  photo: 'membership/photo',
  signature: 'membership/signature',
  logo: 'organization/logo',
};

function sanitizeTenantSegment(clientId) {
  const safe = String(clientId || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!safe) throw new Error('Invalid tenant identifier for file storage');
  return safe;
}

export function sanitizeFilename(filename) {
  const base = path.basename(String(filename || ''));
  const safe = base.replace(/[^a-zA-Z0-9._-]/g, '_');
  if (!safe || safe === '.' || safe === '..') return '';
  return safe;
}

/**
 * Resolves a file path strictly inside uploads/<clientId>/<folder>/<filename>.
 * Never trusts client-supplied path segments.
 */
export function resolveTenantFilePath(clientId, kind, filename) {
  const folder = FOLDERS[kind];
  if (!folder) return null;
  const tenantDir = sanitizeTenantSegment(clientId);
  const safeFile = sanitizeFilename(filename);
  if (!safeFile) return null;

  const tenantRoot = path.resolve(UPLOAD_ROOT, tenantDir);
  const fullPath = path.resolve(tenantRoot, folder, safeFile);
  if (!fullPath.startsWith(tenantRoot + path.sep)) return null;
  return fullPath;
}

// Look at the first bytes of the file instead of trusting its name or type
export function imageType(buffer) {
  if (buffer?.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (buffer?.length > 4 && buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'png';
  return null;
}

export async function saveImage(clientId, kind, entityId, buffer) {
  const ext = imageType(buffer);
  if (!ext) throw new Error('Unsupported image type');

  const tenantDir = sanitizeTenantSegment(clientId);
  const folder = FOLDERS[kind];
  if (!folder) throw new Error('Invalid upload kind');

  const safeEntity = sanitizeFilename(entityId) || 'file';
  const name = `${safeEntity}-${Date.now()}.${ext}`;
  const targetDir = path.resolve(UPLOAD_ROOT, tenantDir, folder);
  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(path.join(targetDir, name), buffer);
  return name;
}

export async function removeImage(clientId, kind, filename) {
  if (!filename || !clientId) return;
  try {
    const filePath = resolveTenantFilePath(clientId, kind, filename);
    if (filePath) await fs.unlink(filePath);
  } catch { /* already gone */ }
}
