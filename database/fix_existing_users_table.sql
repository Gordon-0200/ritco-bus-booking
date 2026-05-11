USE ritco_bus_booking_db;

SET @has_password_column = (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = 'ritco_bus_booking_db'
    AND table_name = 'users'
    AND column_name = 'password'
);

SET @drop_password_sql = IF(
  @has_password_column > 0,
  'ALTER TABLE users DROP COLUMN password',
  'SELECT ''users.password already removed'' AS message'
);

PREPARE stmt FROM @drop_password_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT 'Removed legacy users.password column. Registration should now work with password_hash.' AS message;
