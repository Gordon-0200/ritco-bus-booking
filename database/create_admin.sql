USE ritco_bus_booking_db;

INSERT INTO users (full_name, email, password_hash, role)
VALUES ('RITCO Admin', 'admin@ritco.rw', 'admin123', 'ADMIN')
ON DUPLICATE KEY UPDATE
  full_name = VALUES(full_name),
  password_hash = VALUES(password_hash),
  role = VALUES(role);

SELECT 'Admin account ready. Login with admin@ritco.rw / admin123' AS message;
