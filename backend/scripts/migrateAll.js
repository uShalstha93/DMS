import dotenv from 'dotenv';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import { decryptSecret } from '../src/core/tenantManager.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

function printHelp() {
  console.log(`
Usage:
  node scripts/migrateAll.js (--file <sql-file> | --dir <sql-dir>) [options]

Options:
  --file <path>       Run one migration file
  --dir <path>        Run all .sql files in a directory (default: backend/migrations)
  --clientId <ID>     Run only for one tenant
  --includeSuspended  Include suspended tenants
  --dry-run           Preview migrations
  --force             Reapply recorded migrations
  --mark-applied      Record migrations without executing SQL
`);
}

function parseArgs(argv) {
  const opts = { positionals: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--includeSuspended') opts.includeSuspended = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--mark-applied') opts.markApplied = true;
    else if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      if (eq !== -1) opts[arg.slice(2, eq)] = arg.slice(eq + 1);
      else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next === undefined || next.startsWith('--')) opts[key] = true;
        else {
          opts[key] = next;
          i += 1;
        }
      }
    } else opts.positionals.push(arg);
  }
  return opts;
}

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

async function resolveMigrations(opts) {
  const target = opts.file || opts.positionals[0];
  if (target) {
    const fullPath = path.resolve(process.cwd(), target);
    const sql = await fs.readFile(fullPath, 'utf8');
    return [{ filename: path.basename(fullPath), sql, checksum: sha256(sql) }];
  }

  const dir = path.resolve(process.cwd(), opts.dir || path.resolve(__dirname, '../migrations'));
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.sql'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const migrations = [];
  for (const filename of files) {
    const sql = await fs.readFile(path.join(dir, filename), 'utf8');
    migrations.push({ filename, sql, checksum: sha256(sql) });
  }
  return migrations;
}

async function ensureMigrationsTable(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INT NOT NULL AUTO_INCREMENT,
      filename VARCHAR(255) NOT NULL,
      checksum VARCHAR(64) NOT NULL,
      applied_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uniq_filename (filename)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) return printHelp();

  const migrations = await resolveMigrations(opts);
  if (!migrations.length) throw new Error('No migration SQL files found');

  const master = await mysql.createConnection({
    host: process.env.MASTER_DB_HOST || 'localhost',
    port: Number(process.env.MASTER_DB_PORT || 3306),
    user: process.env.MASTER_DB_USER || 'root',
    password: process.env.MASTER_DB_PASSWORD || '',
    database: process.env.MASTER_DB_NAME || 'dms_master',
  });

  try {
    const statuses = opts.includeSuspended ? ['active', 'trial', 'suspended'] : ['active', 'trial'];
    let sql = 'SELECT * FROM tenants WHERE status IN (?, ?)';
    let params = statuses.slice(0, 2);
    if (statuses.length === 3) {
      sql = 'SELECT * FROM tenants WHERE status IN (?, ?, ?)';
      params = statuses;
    }
    if (opts.clientId) {
      sql += ' AND client_id = ?';
      params.push(String(opts.clientId).trim().toUpperCase());
    }
    const [tenants] = await master.query(sql, params);

    for (const tenant of tenants) {
      const clientId = tenant.client_id;
      if (opts.dryRun) {
        console.log(`[tenant:${clientId}] Would apply ${migrations.map((m) => m.filename).join(', ')}`);
        continue;
      }

      let tenantConnection;
      try {
        tenantConnection = await mysql.createConnection({
          host: tenant.db_host || 'localhost',
          port: Number(tenant.db_port || 3306),
          user: tenant.db_user,
          password: decryptSecret(tenant.db_password_enc),
          database: tenant.db_name,
          multipleStatements: true,
        });
        await ensureMigrationsTable(tenantConnection);

        for (const migration of migrations) {
          const [rows] = await tenantConnection.query(
            'SELECT checksum FROM schema_migrations WHERE filename = ? LIMIT 1',
            [migration.filename]
          );
          if (rows.length && !opts.force) {
            if (rows[0].checksum !== migration.checksum) {
              console.error(`[tenant:${clientId}] Checksum mismatch: ${migration.filename}`);
            } else {
              console.log(`[tenant:${clientId}] Already applied: ${migration.filename}`);
            }
            continue;
          }
          if (!opts.markApplied) await tenantConnection.query(migration.sql);
          await tenantConnection.query(
            `INSERT INTO schema_migrations (filename, checksum)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE checksum = VALUES(checksum), applied_at = CURRENT_TIMESTAMP`,
            [migration.filename, migration.checksum]
          );
          console.log(`[tenant:${clientId}] ${opts.markApplied ? 'Marked applied' : 'Applied'}: ${migration.filename}`);
        }
      } catch (error) {
        console.error(`[tenant:${clientId}] Failed: ${error.message}`);
      } finally {
        if (tenantConnection) await tenantConnection.end();
      }
    }
  } finally {
    await master.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
