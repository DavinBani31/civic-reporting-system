USE db_pelaporan;

CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category_name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  color VARCHAR(20) NOT NULL DEFAULT '#2563eb',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

DELIMITER $$
CREATE PROCEDURE add_column_if_missing(
  IN target_table VARCHAR(64),
  IN target_column VARCHAR(64),
  IN column_definition TEXT
)
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = target_table
      AND COLUMN_NAME = target_column
  ) THEN
    SET @ddl = CONCAT('ALTER TABLE `', target_table, '` ADD COLUMN ', column_definition);
    PREPARE stmt FROM @ddl;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

CALL add_column_if_missing('users', 'phone', '`phone` VARCHAR(30) NULL AFTER `password`');
CALL add_column_if_missing('users', 'status', '`status` ENUM(''active'', ''inactive'') NOT NULL DEFAULT ''active'' AFTER `role`');
CALL add_column_if_missing('users', 'updated_at', '`updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER `created_at`');

CALL add_column_if_missing('reports', 'category_id', '`category_id` INT NULL AFTER `user_id`');
CALL add_column_if_missing('reports', 'priority', '`priority` ENUM(''low'', ''normal'', ''high'') NOT NULL DEFAULT ''normal'' AFTER `status`');
CALL add_column_if_missing('reports', 'address', '`address` VARCHAR(255) NULL AFTER `priority`');
CALL add_column_if_missing('reports', 'district', '`district` VARCHAR(120) NULL AFTER `address`');
CALL add_column_if_missing('reports', 'latitude', '`latitude` DECIMAL(10, 8) NULL AFTER `district`');
CALL add_column_if_missing('reports', 'longitude', '`longitude` DECIMAL(11, 8) NULL AFTER `latitude`');
CALL add_column_if_missing('reports', 'admin_response', '`admin_response` TEXT NULL AFTER `longitude`');
CALL add_column_if_missing('reports', 'reviewed_by', '`reviewed_by` INT NULL AFTER `admin_response`');
CALL add_column_if_missing('reports', 'updated_at', '`updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER `created_at`');

CALL add_column_if_missing('comments', 'updated_at', '`updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER `created_at`');

ALTER TABLE reports
  MODIFY status ENUM('pending', 'in_review', 'approved', 'rejected', 'resolved') NOT NULL DEFAULT 'pending';

INSERT IGNORE INTO categories (id, category_name, description, color) VALUES
  (1, 'Infrastruktur', 'Jalan rusak, lampu jalan, drainase, dan fasilitas umum.', '#2563eb'),
  (2, 'Kebersihan', 'Sampah, limbah, dan masalah kebersihan lingkungan.', '#16a34a'),
  (3, 'Keamanan', 'Gangguan ketertiban, titik rawan, dan keamanan warga.', '#dc2626'),
  (4, 'Layanan Publik', 'Keluhan administrasi, pelayanan kantor, dan fasilitas publik.', '#f59e0b'),
  (5, 'Lingkungan', 'Banjir, pohon tumbang, polusi, dan ruang hijau.', '#0f766e');

DROP PROCEDURE add_column_if_missing;
