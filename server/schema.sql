CREATE DATABASE IF NOT EXISTS sajawat_niketan_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sajawat_niketan_db;

CREATE TABLE IF NOT EXISTS sn_users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(30) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sn_users_email (email),
  KEY idx_sn_users_role_active (role, active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_media (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  storage_type ENUM('blob','url') NOT NULL,
  file_name VARCHAR(255) NULL,
  mime_type VARCHAR(120) NULL,
  alt_text VARCHAR(500) NULL,
  source_url TEXT NULL,
  file_data LONGBLOB NULL,
  file_size INT UNSIGNED NULL,
  width INT UNSIGNED NULL,
  height INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sn_media_type (storage_type)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_addresses (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  label VARCHAR(60) NOT NULL DEFAULT 'Home',
  recipient VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  street VARCHAR(300) NOT NULL,
  landmark VARCHAR(200) NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_sn_addresses_user (user_id),
  CONSTRAINT fk_sn_addresses_user FOREIGN KEY (user_id) REFERENCES sn_users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_categories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL,
  description VARCHAR(500) NULL,
  image_media_id BIGINT UNSIGNED NULL,
  display_order INT NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sn_categories_name (name),
  UNIQUE KEY uq_sn_categories_slug (slug),
  CONSTRAINT fk_sn_categories_media FOREIGN KEY (image_media_id) REFERENCES sn_media(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_products (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(100) NOT NULL,
  category_id BIGINT UNSIGNED NULL,
  name VARCHAR(180) NOT NULL,
  brand VARCHAR(120) NULL,
  badge VARCHAR(100) NULL,
  short_description VARCHAR(1500) NULL,
  details_json LONGTEXT NULL,
  specifications_json LONGTEXT NULL,
  finish_options_json LONGTEXT NULL,
  main_media_id BIGINT UNSIGNED NULL,
  price DECIMAL(12,2) NOT NULL DEFAULT 0,
  compare_price DECIMAL(12,2) NULL,
  stock_quantity INT UNSIGNED NOT NULL DEFAULT 0,
  stock_unit VARCHAR(40) NOT NULL DEFAULT 'Pieces',
  status ENUM('Active','Draft','Archived') NOT NULL DEFAULT 'Active',
  rating DECIMAL(3,2) NOT NULL DEFAULT 0,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sn_products_sku (sku),
  KEY idx_sn_products_category_status (category_id, status),
  KEY idx_sn_products_status_order (status, display_order),
  CONSTRAINT fk_sn_products_category FOREIGN KEY (category_id) REFERENCES sn_categories(id) ON DELETE SET NULL,
  CONSTRAINT fk_sn_products_media FOREIGN KEY (main_media_id) REFERENCES sn_media(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_product_images (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  media_id BIGINT UNSIGNED NOT NULL,
  image_role ENUM('gallery','detail','finish') NOT NULL DEFAULT 'gallery',
  finish_name VARCHAR(100) NULL,
  display_order INT NOT NULL DEFAULT 0,
  visible TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sn_product_images_product (product_id, image_role, display_order),
  CONSTRAINT fk_sn_product_images_product FOREIGN KEY (product_id) REFERENCES sn_products(id) ON DELETE CASCADE,
  CONSTRAINT fk_sn_product_images_media FOREIGN KEY (media_id) REFERENCES sn_media(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_product_variants (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  variant_key VARCHAR(100) NOT NULL,
  label VARCHAR(120) NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  compare_price DECIMAL(12,2) NULL,
  display_order INT NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  UNIQUE KEY uq_sn_product_variant (product_id, variant_key),
  CONSTRAINT fk_sn_variants_product FOREIGN KEY (product_id) REFERENCES sn_products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(48) NOT NULL,
  customer_id BIGINT UNSIGNED NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(254) NULL,
  customer_phone VARCHAR(30) NULL,
  delivery_address LONGTEXT NULL,
  delivery_preference VARCHAR(40) NOT NULL DEFAULT 'standard',
  delivery_date DATETIME NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'Order placed',
  payment_method VARCHAR(60) NULL,
  payment_status VARCHAR(40) NOT NULL DEFAULT 'Pending',
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  delivery_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
  handling_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  return_requested_at DATETIME NULL,
  delivered_at DATETIME NULL,
  delivery_verification_json LONGTEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sn_orders_number (order_number),
  KEY idx_sn_orders_customer_date (customer_id, created_at),
  KEY idx_sn_orders_status_date (status, created_at),
  KEY idx_sn_orders_payment_status (payment_status, created_at),
  CONSTRAINT fk_sn_orders_customer FOREIGN KEY (customer_id) REFERENCES sn_users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NULL,
  product_name VARCHAR(180) NOT NULL,
  product_sku VARCHAR(100) NULL,
  image_url TEXT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  selected_style VARCHAR(120) NULL,
  selected_finish VARCHAR(120) NULL,
  line_total DECIMAL(12,2) NOT NULL,
  KEY idx_sn_order_items_order (order_id),
  CONSTRAINT fk_sn_order_items_order FOREIGN KEY (order_id) REFERENCES sn_orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_sn_order_items_product FOREIGN KEY (product_id) REFERENCES sn_products(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_payments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  method VARCHAR(60) NOT NULL,
  provider VARCHAR(100) NULL,
  provider_reference VARCHAR(180) NULL,
  amount DECIMAL(12,2) NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'Pending',
  paid_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sn_payment_reference (provider_reference),
  KEY idx_sn_payments_status_date (status, created_at),
  CONSTRAINT fk_sn_payments_order FOREIGN KEY (order_id) REFERENCES sn_orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_inventory_movements (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  movement_type VARCHAR(40) NOT NULL,
  quantity_change INT NOT NULL,
  stock_after INT UNSIGNED NOT NULL,
  reason VARCHAR(1000) NULL,
  changed_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sn_inventory_product_date (product_id, created_at),
  CONSTRAINT fk_sn_inventory_product FOREIGN KEY (product_id) REFERENCES sn_products(id) ON DELETE RESTRICT,
  CONSTRAINT fk_sn_inventory_user FOREIGN KEY (changed_by) REFERENCES sn_users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_reviews (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  customer_id BIGINT UNSIGNED NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(254) NULL,
  rating TINYINT UNSIGNED NOT NULL,
  title VARCHAR(200) NULL,
  body TEXT NULL,
  status ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
  featured TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sn_reviews_product_date (product_id, status, created_at),
  CONSTRAINT fk_sn_reviews_product FOREIGN KEY (product_id) REFERENCES sn_products(id) ON DELETE CASCADE,
  CONSTRAINT fk_sn_reviews_customer FOREIGN KEY (customer_id) REFERENCES sn_users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_review_evidence (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  review_id BIGINT UNSIGNED NOT NULL,
  media_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sn_review_evidence_review (review_id),
  CONSTRAINT fk_sn_review_evidence_review FOREIGN KEY (review_id) REFERENCES sn_reviews(id) ON DELETE CASCADE,
  CONSTRAINT fk_sn_review_evidence_media FOREIGN KEY (media_id) REFERENCES sn_media(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NULL,
  customer_name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(30) NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  folder ENUM('inbox','sent','archived','trash') NOT NULL DEFAULT 'inbox',
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  starred TINYINT(1) NOT NULL DEFAULT 0,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sn_messages_folder_date (folder, created_at),
  KEY idx_sn_messages_customer (customer_id),
  CONSTRAINT fk_sn_messages_customer FOREIGN KEY (customer_id) REFERENCES sn_users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_return_requests (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  customer_id BIGINT UNSIGNED NULL,
  reason TEXT NULL,
  problem_description TEXT NULL,
  affected_region VARCHAR(500) NULL,
  rejection_reason TEXT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'Requested',
  requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  pickup_date DATE NULL,
  staff_notes TEXT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_sn_returns_status_date (status, requested_at),
  CONSTRAINT fk_sn_returns_order FOREIGN KEY (order_id) REFERENCES sn_orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_sn_returns_customer FOREIGN KEY (customer_id) REFERENCES sn_users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_site_content (
  content_key VARCHAR(160) NOT NULL PRIMARY KEY,
  content_value LONGTEXT NOT NULL,
  updated_by BIGINT UNSIGNED NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sn_content_user FOREIGN KEY (updated_by) REFERENCES sn_users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_store_settings (
  setting_key VARCHAR(160) NOT NULL PRIMARY KEY,
  setting_value LONGTEXT NOT NULL,
  updated_by BIGINT UNSIGNED NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sn_settings_user FOREIGN KEY (updated_by) REFERENCES sn_users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sn_sessions_token (token_hash),
  KEY idx_sn_sessions_user_expiry (user_id, expires_at),
  CONSTRAINT fk_sn_sessions_user FOREIGN KEY (user_id) REFERENCES sn_users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_login_events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  email VARCHAR(254) NOT NULL,
  success TINYINT(1) NOT NULL,
  event_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sn_login_email_date (email, event_at),
  CONSTRAINT fk_sn_login_user FOREIGN KEY (user_id) REFERENCES sn_users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_admin_records (
  record_key VARCHAR(180) NOT NULL PRIMARY KEY,
  record_type VARCHAR(80) NOT NULL,
  payload LONGTEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_sn_admin_records_type (record_type, updated_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_return_evidence (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  return_id BIGINT UNSIGNED NOT NULL,
  media_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sn_return_evidence_return (return_id),
  CONSTRAINT fk_sn_return_evidence_request FOREIGN KEY (return_id) REFERENCES sn_return_requests(id) ON DELETE CASCADE,
  CONSTRAINT fk_sn_return_evidence_media FOREIGN KEY (media_id) REFERENCES sn_media(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sn_return_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  return_id BIGINT UNSIGNED NOT NULL,
  status VARCHAR(50) NOT NULL,
  note TEXT NULL,
  changed_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sn_return_history_date (return_id, created_at),
  CONSTRAINT fk_sn_return_history_request FOREIGN KEY (return_id) REFERENCES sn_return_requests(id) ON DELETE CASCADE,
  CONSTRAINT fk_sn_return_history_user FOREIGN KEY (changed_by) REFERENCES sn_users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
