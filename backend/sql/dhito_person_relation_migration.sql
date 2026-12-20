SET @column_exists = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'dhitojamanidetail'
    AND COLUMN_NAME = 'DhitoPersonRelation'
);
SET @add_column_sql = IF(
  @column_exists = 0,
  'ALTER TABLE dhitojamanidetail ADD COLUMN DhitoPersonRelation VARCHAR(100) NULL AFTER DhitoPerson',
  'SELECT 1'
);
PREPARE add_column_stmt FROM @add_column_sql;
EXECUTE add_column_stmt;
DEALLOCATE PREPARE add_column_stmt;
