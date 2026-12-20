-- ============================================================
-- Master Database (dms_master) & Tenants Registry
-- ============================================================

CREATE DATABASE IF NOT EXISTS dms_master
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE dms_master;

CREATE TABLE IF NOT EXISTS tenants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id VARCHAR(64) NOT NULL UNIQUE,
  company_name VARCHAR(255) NOT NULL,
  logo_url VARCHAR(500) NULL,
  db_host VARCHAR(255) NOT NULL DEFAULT 'localhost',
  db_port INT NOT NULL DEFAULT 3306,
  db_name VARCHAR(128) NOT NULL,
  db_user VARCHAR(128) NOT NULL,
  db_password_enc TEXT NOT NULL,
  storage_prefix VARCHAR(128) NOT NULL,
  status ENUM('active', 'suspended', 'trial') NOT NULL DEFAULT 'active',
  expires_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_client_id (client_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
