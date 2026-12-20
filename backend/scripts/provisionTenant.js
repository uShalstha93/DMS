import dotenv from 'dotenv';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { encryptSecret } from '../src/core/tenantManager.js';
import { FOLDERS, UPLOAD_ROOT } from '../src/utils/uploads.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

function printHelp() {
  console.log(`
Usage:
  node scripts/provisionTenant.js --name "Acme" --db dms_acme [options]
  node scripts/provisionTenant.js --clientId DMS-1001 --companyName "Acme" [options]

Options:
  --name, --companyName  Tenant display name
  --db, --dbName         Database name
  --clientId             Tenant identifier (generated when --name/--db are used)
  --dbHost               Database host (default: MASTER_DB_HOST or localhost)
  --dbPort               Database port (default: MASTER_DB_PORT or 3306)
  --status               active | trial | suspended (default: active)
  --expiresAt            Optional expiry timestamp
  --logoUrl              Optional public logo URL
  --branchCode           Initial branch code (default: 001)
  --branchName           Initial branch name (default: Head Office)
  --adminName            Initial administrator name
  --adminEmail           Initial administrator email
  --adminPassword        Initial administrator password
  --registerOnly         Register an existing database without recreating or seeding it
`);
}

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--registerOnly') {
      opts.registerOnly = true;
    } else if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      if (eq !== -1) {
        opts[arg.slice(2, eq)] = arg.slice(eq + 1);
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next === undefined || next.startsWith('--')) opts[key] = true;
        else {
          opts[key] = next;
          i += 1;
        }
      }
    }
  }
  opts.companyName = opts.companyName || opts.name;
  opts.dbName = opts.dbName || opts.db;
  return opts;
}

function identifier(value) {
  const safe = String(value || '').replace(/[^a-zA-Z0-9_]/g, '');
  if (!safe) throw new Error('Invalid MySQL identifier');
  return safe;
}

function quoteIdentifier(value) {
  return `\`${String(value).replace(/`/g, '``')}\``;
}

function randomPassword(length = 24) {
  return crypto.randomBytes(length).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, length);
}

function generatedClientId(companyName) {
  const prefix = String(companyName).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12) || 'TENANT';
  return `${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

async function executeSqlFile(connection, filePath) {
  const sql = await fs.readFile(filePath, 'utf8');
  await connection.query(sql);
}

async function ensureMasterDatabase(adminConnection) {
  const masterSql = await fs.readFile(path.resolve(__dirname, '../sql/master.sql'), 'utf8');
  await adminConnection.query(masterSql);
}

async function ensureUploadFolders(clientId) {
  for (const folder of Object.values(FOLDERS)) {
    await fs.mkdir(path.resolve(UPLOAD_ROOT, clientId, folder), { recursive: true });
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) return printHelp();

  const companyName = String(opts.companyName || '').trim();
  const dbName = String(opts.dbName || '').trim();
  if (!companyName || !dbName) throw new Error('--name/--companyName and --db/--dbName are required');

  const clientId = String(opts.clientId || generatedClientId(companyName)).trim().toUpperCase();
  if (!/^[A-Z0-9_-]{2,64}$/.test(clientId)) throw new Error('Invalid clientId');

  const dbHost = String(opts.dbHost || process.env.MASTER_DB_HOST || 'localhost');
  const dbPort = Number(opts.dbPort || process.env.MASTER_DB_PORT || 3306);
  const adminUser = process.env.MASTER_DB_USER || 'root';
  const adminPassword = process.env.MASTER_DB_PASSWORD || '';
  const admin = await mysql.createConnection({
    host: dbHost,
    port: dbPort,
    user: adminUser,
    password: adminPassword,
    multipleStatements: true,
    multipleStatements: true,
  });

  try {
    await ensureMasterDatabase(admin);
    const [existing] = await admin.query('SELECT id FROM dms_master.tenants WHERE client_id = ?', [clientId]);
    if (existing.length) throw new Error(`Tenant ${clientId} is already registered`);

    let tenantDbUser = adminUser;
    let tenantDbPassword = adminPassword;

    if (!opts.registerOnly) {
      await admin.query(`CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(dbName)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);

      tenantDbUser = `dms_${identifier(clientId).toLowerCase().slice(0, 24)}_${crypto.randomBytes(2).toString('hex')}`;
      tenantDbPassword = randomPassword();
      await admin.query(
        `CREATE USER IF NOT EXISTS ${mysql.escapeId(tenantDbUser)}@'%' IDENTIFIED BY ${mysql.escape(tenantDbPassword)}`
      );
      await admin.query(
        `ALTER USER ${mysql.escapeId(tenantDbUser)}@'%' IDENTIFIED BY ${mysql.escape(tenantDbPassword)}`
      );
      await admin.query(
        `GRANT ALL PRIVILEGES ON ${quoteIdentifier(dbName)}.* TO ${mysql.escapeId(tenantDbUser)}@'%'`
      );
      await admin.query('FLUSH PRIVILEGES');

      const tenant = await mysql.createConnection({
        host: dbHost,
        port: dbPort,
        user: tenantDbUser,
        password: tenantDbPassword,
        database: dbName,
        multipleStatements: true,
      });
      try {
        await executeSqlFile(tenant, path.resolve(__dirname, '../sql/tenant_schema.sql'));
        await executeSqlFile(tenant, path.resolve(__dirname, '../sql/tenant_seed.sql'));

        const [branches] = await tenant.query(
          'INSERT INTO branches (code, name, address, is_active) VALUES (?, ?, ?, 1)',
          [opts.branchCode || '001', opts.branchName || 'Head Office', opts.branchAddress || null]
        );
        const branchId = branches.insertId;
        const adminEmail = opts.adminEmail || `admin@${clientId.toLowerCase()}.local`;
        const adminPasswordPlain = opts.adminPassword || 'Password@123';
        const [roleRows] = await tenant.query("SELECT id FROM roles WHERE name = 'Administrator' LIMIT 1");
        if (!roleRows.length) throw new Error('Administrator role missing after tenant seed');
        await tenant.query(
          'INSERT INTO users (name, email, password_hash, role_id, branch_id, is_active) VALUES (?, ?, ?, ?, ?, 1)',
          [opts.adminName || 'Administrator', adminEmail, await bcrypt.hash(adminPasswordPlain, 12), roleRows[0].id, branchId]
        );
        console.log(`Tenant admin: ${adminEmail}`);
      } finally {
        await tenant.end();
      }
    }

    await admin.query(
      `INSERT INTO dms_master.tenants
       (client_id, company_name, logo_url, db_host, db_port, db_name, db_user, db_password_enc, storage_prefix, status, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        clientId,
        companyName,
        opts.logoUrl || null,
        dbHost,
        dbPort,
        dbName,
        tenantDbUser,
        encryptSecret(tenantDbPassword),
        clientId,
        opts.status || 'active',
        opts.expiresAt || null,
      ]
    );
    await ensureUploadFolders(clientId);

    console.log(`Client ID: ${clientId}`);
    console.log(`Database: ${dbName}`);
  } finally {
    await admin.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
