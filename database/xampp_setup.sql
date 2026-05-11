DROP DATABASE IF EXISTS ritco_bus_booking_db;
CREATE DATABASE ritco_bus_booking_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ritco_bus_booking_db;

CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('PASSENGER', 'ADMIN') NOT NULL DEFAULT 'PASSENGER',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE buses (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  plate_number VARCHAR(40) NOT NULL UNIQUE,
  model VARCHAR(120) NOT NULL,
  capacity INT NOT NULL,
  status ENUM('ACTIVE', 'MAINTENANCE') NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE routes (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  route_name VARCHAR(160) NOT NULL,
  origin VARCHAR(100) NOT NULL,
  destination VARCHAR(100) NOT NULL,
  route_group VARCHAR(80),
  distance_km DECIMAL(7,2),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_route_name (route_name)
) ENGINE=InnoDB;

CREATE TABLE schedules (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  route_id BIGINT NOT NULL,
  bus_id BIGINT NOT NULL,
  travel_date DATE NOT NULL,
  departure_time TIME NOT NULL,
  arrival_time TIME NOT NULL,
  price_rwf DECIMAL(10,2) NOT NULL,
  status ENUM('OPEN', 'CLOSED', 'CANCELLED') NOT NULL DEFAULT 'OPEN',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_schedules_route
    FOREIGN KEY (route_id) REFERENCES routes(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_schedules_bus
    FOREIGN KEY (bus_id) REFERENCES buses(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  INDEX idx_schedules_search (route_id, travel_date, status),
  INDEX idx_schedules_bus (bus_id)
) ENGINE=InnoDB;

CREATE TABLE bookings (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  schedule_id BIGINT NOT NULL,
  seat_number VARCHAR(8) NOT NULL,
  status ENUM('CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'CONFIRMED',
  booked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bookings_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_bookings_schedule
    FOREIGN KEY (schedule_id) REFERENCES schedules(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  UNIQUE KEY unique_schedule_seat_status (schedule_id, seat_number, status),
  INDEX idx_bookings_user (user_id),
  INDEX idx_bookings_schedule (schedule_id)
) ENGINE=InnoDB;

INSERT INTO routes (route_name, origin, destination, route_group, distance_km) VALUES
  ('Kigali to Musanze', 'Kigali', 'Musanze', 'Northern Province', 111.00),
  ('Kigali to Huye', 'Kigali', 'Huye', 'Southern Province', 133.00),
  ('Kigali to Rubavu', 'Kigali', 'Rubavu', 'Western Province', 154.00),
  ('Kigali to Nyagatare', 'Kigali', 'Nyagatare', 'Eastern Province', 167.00);

INSERT INTO buses (plate_number, model, capacity, status) VALUES
  ('RITCO 410 A', 'Yutong Intercity', 49, 'ACTIVE'),
  ('RITCO 515 B', 'Scania Touring', 52, 'ACTIVE'),
  ('RITCO 224 C', 'Mercedes-Benz Tourismo', 50, 'MAINTENANCE');

INSERT INTO schedules (route_id, bus_id, travel_date, departure_time, arrival_time, price_rwf, status) VALUES
  (1, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '07:00:00', '09:15:00', 3500.00, 'OPEN'),
  (2, 2, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '08:00:00', '10:45:00', 4200.00, 'OPEN'),
  (3, 1, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '06:30:00', '10:00:00', 5000.00, 'OPEN'),
  (4, 2, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '09:00:00', '12:15:00', 4800.00, 'OPEN');

INSERT INTO users (full_name, email, password_hash, role) VALUES
  ('RITCO Admin', 'admin@ritco.rw', 'admin123', 'ADMIN');

SELECT 'RITCO database schema created successfully for XAMPP/phpMyAdmin' AS message;
