import mysql from 'mysql2/promise';
import 'dotenv/config';

export const masterPool = mysql.createPool({
  host: process.env.MASTER_DB_HOST || 'localhost',
  port: Number(process.env.MASTER_DB_PORT || 3306),
  user: process.env.MASTER_DB_USER || 'root',
  password: process.env.MASTER_DB_PASSWORD || '',
  database: process.env.MASTER_DB_NAME || 'dms_master',
  waitForConnections: true,
  connectionLimit: 5,
  decimalNumbers: true,
});

export default masterPool;
