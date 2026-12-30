-- GillTradeCorp catalog schema for Namecheap cPanel MySQL / MariaDB
-- Import this file in phpMyAdmin after creating an empty database.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(190) NOT NULL,
  slug VARCHAR(190) NOT NULL,
  subtitle VARCHAR(255) DEFAULT NULL,
  card_image VARCHAR(500) DEFAULT NULL,
  banner_image VARCHAR(500) DEFAULT NULL,
  display_order INT NOT NULL DEFAULT 0,
  show_on_home TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_slug (slug),
  KEY idx_categories_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id INT UNSIGNED NOT NULL,
  title VARCHAR(190) NOT NULL,
  moq VARCHAR(120) DEFAULT NULL,
  short_desc VARCHAR(500) DEFAULT NULL,
  description TEXT,
  specifications TEXT,
  fabric_details TEXT,
  customization TEXT,
  image VARCHAR(500) DEFAULT NULL,
  gallery_json TEXT,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_products_category (category_id),
  KEY idx_products_featured (is_featured),
  KEY idx_products_order (display_order),
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS home_settings (
  id TINYINT UNSIGNED NOT NULL DEFAULT 1,
  hero_image VARCHAR(500) DEFAULT NULL,
  hero_heading VARCHAR(255) DEFAULT NULL,
  hero_heading_line2 VARCHAR(255) DEFAULT NULL,
  hero_subtext TEXT,
  hero_cta_text VARCHAR(120) DEFAULT NULL,
  stat1_value VARCHAR(50) DEFAULT NULL,
  stat1_label VARCHAR(80) DEFAULT NULL,
  stat2_value VARCHAR(50) DEFAULT NULL,
  stat2_label VARCHAR(80) DEFAULT NULL,
  stat3_value VARCHAR(50) DEFAULT NULL,
  stat3_label VARCHAR(80) DEFAULT NULL,
  collections_eyebrow VARCHAR(190) DEFAULT NULL,
  collections_heading VARCHAR(190) DEFAULT NULL,
  solutions_image_1 VARCHAR(500) DEFAULT NULL,
  solutions_image_2 VARCHAR(500) DEFAULT NULL,
  solutions_image_3 VARCHAR(500) DEFAULT NULL,
  solutions_image_4 VARCHAR(500) DEFAULT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO categories (title, slug, subtitle, card_image, banner_image, display_order, show_on_home)
VALUES
  ('Formal Wear', 'formal-wear', 'Elegant attire for professional occasions.', NULL, NULL, 1, 1),
  ('Sports Wear', 'sports-wear', 'Performance apparel engineered for movement.', NULL, NULL, 2, 1),
  ('Work Wear', 'work-wear', 'Heavy-duty apparel for industrial workforces.', NULL, NULL, 3, 1),
  ('Sports Uniform', 'sports-uniform', 'Team kits built to perform under pressure.', NULL, NULL, 4, 1),
  ('Health Care', 'health-care', 'Antibacterial fabrics, surgical precision.', NULL, NULL, 5, 1),
  ('Hospitality', 'hospitality', 'Front-of-house elegance, back-of-house durability.', NULL, NULL, 6, 1),
  ('Accessories', 'accessories', 'The details that finish the kit.', NULL, NULL, 7, 1)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  subtitle = VALUES(subtitle),
  display_order = VALUES(display_order);

INSERT INTO home_settings (
  id,
  hero_heading,
  hero_heading_line2,
  hero_subtext,
  hero_cta_text,
  stat1_value,
  stat1_label,
  stat2_value,
  stat2_label,
  stat3_value,
  stat3_label,
  collections_eyebrow,
  collections_heading
) VALUES (
  1,
  'Performance Meets Style',
  'In Every Stitch',
  'Discover premium-quality sportswear and professional apparel crafted for comfort, durability, and impact. From team kits to workplace uniforms, we deliver solutions that match your standards.',
  'Request custom order',
  '18+',
  'Years\nCrafting',
  '156k+',
  'Units\nShipped',
  '100%',
  'Custom Built',
  'Our Categories',
  'Our Diverse Collection'
)
ON DUPLICATE KEY UPDATE id = id;
