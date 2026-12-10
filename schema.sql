CREATE TABLE admins (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'staff') NOT NULL DEFAULT 'staff',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL,
  description TEXT NULL,
  image_url VARCHAR(500) NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name),
  UNIQUE KEY uq_categories_slug (slug),
  KEY idx_categories_active_order (is_active, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE properties (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id INT UNSIGNED NOT NULL,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL,
  property_type VARCHAR(100) NOT NULL,
  short_description VARCHAR(500) NULL,
  full_description TEXT NULL,
  address VARCHAR(300) NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NULL,
  country VARCHAR(100) NOT NULL DEFAULT 'India',
  pincode VARCHAR(10) NULL,
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  total_rooms SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  max_guests SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  max_guests_per_room SMALLINT UNSIGNED NULL,
  min_stay_nights SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  max_stay_nights SMALLINT UNSIGNED NULL,
  base_price DECIMAL(10,2) NULL,
  weekend_price DECIMAL(10,2) NULL,
  extra_guest_charge DECIMAL(10,2) NULL,
  extra_bed_charge DECIMAL(10,2) NULL,
  cleaning_charge DECIMAL(10,2) NULL,
  tax_percent DECIMAL(5,2) NULL,
  discount_price DECIMAL(10,2) NULL,
  pricing_description TEXT NULL,
  pricing_fields JSON NULL,
  check_in_time TIME NULL,
  check_out_time TIME NULL,
  cancellation_policy TEXT NULL,
  house_rules TEXT NULL,
  contact_name VARCHAR(100) NULL,
  contact_phone VARCHAR(20) NULL,
  contact_email VARCHAR(150) NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('published', 'inactive') NOT NULL DEFAULT 'inactive',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_properties_slug (slug),
  KEY idx_properties_category (category_id),
  KEY idx_properties_status_featured (status, is_featured),
  KEY idx_properties_city (city),
  KEY idx_properties_capacity (max_guests, total_rooms),
  CONSTRAINT fk_properties_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE property_images (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  property_id INT UNSIGNED NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  caption VARCHAR(255) NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_primary TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_property_images_order (property_id, display_order),
  CONSTRAINT fk_property_images_property
    FOREIGN KEY (property_id) REFERENCES properties (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE amenities (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(50) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_amenities_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE property_amenities (
  property_id INT UNSIGNED NOT NULL,
  amenity_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (property_id, amenity_id),
  KEY idx_property_amenities_amenity (amenity_id),
  CONSTRAINT fk_pa_property
    FOREIGN KEY (property_id) REFERENCES properties (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_pa_amenity
    FOREIGN KEY (amenity_id) REFERENCES amenities (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE highlights (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(50) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_highlights_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE property_highlights (
  property_id INT UNSIGNED NOT NULL,
  highlight_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (property_id, highlight_id),
  KEY idx_property_highlights_highlight (highlight_id),
  CONSTRAINT fk_ph_property
    FOREIGN KEY (property_id) REFERENCES properties (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_ph_highlight
    FOREIGN KEY (highlight_id) REFERENCES highlights (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO amenities (name, icon) VALUES
  ('Wi-Fi', 'wifi'),
  ('Air Conditioning', 'snowflake'),
  ('Parking', 'car'),
  ('Swimming Pool', 'waves'),
  ('Restaurant', 'utensils'),
  ('Kitchen', 'cooking-pot'),
  ('Power Backup', 'zap'),
  ('Lift', 'arrow-up-down'),
  ('Gym', 'dumbbell'),
  ('Room Service', 'bell-concierge'),
  ('CCTV', 'camera'),
  ('Laundry', 'shirt');

INSERT INTO highlights (name, icon) VALUES
  ('Free Parking', 'car'),
  ('Natural Views', 'trees'),
  ('Self Check-in', 'key-round'),
  ('Mountain View', 'mountain'),
  ('Garden', 'flower'),
  ('Swimming Pool', 'waves'),
  ('Family Friendly', 'users'),
  ('Pet Friendly', 'paw-print'),
  ('Work Friendly', 'laptop'),
  ('Near Airport', 'plane'),
  ('Near Hospital', 'hospital'),
  ('Peaceful Location', 'leaf'),
  ('Free Wi-Fi', 'wifi'),
  ('Breakfast Available', 'coffee');


  CREATE TABLE collections (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(150) NOT NULL,
  slug VARCHAR(170) NOT NULL,
  description VARCHAR(500) NULL,
  display_order INT NOT NULL DEFAULT 0,
  max_items SMALLINT UNSIGNED NOT NULL DEFAULT 8,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_collections_slug (slug),
  KEY idx_collections_active_order (is_active, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE collection_properties (
  collection_id INT UNSIGNED NOT NULL,
  property_id INT UNSIGNED NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (collection_id, property_id),
  KEY idx_collection_properties_property (property_id),
  CONSTRAINT fk_cp_collection
    FOREIGN KEY (collection_id) REFERENCES collections (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_cp_property
    FOREIGN KEY (property_id) REFERENCES properties (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE homepage_sections (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  section_key VARCHAR(50) NOT NULL,
  title VARCHAR(200) NOT NULL,
  subtitle VARCHAR(500) NULL,
  display_order INT NOT NULL DEFAULT 0,
  item_limit SMALLINT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  settings JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_homepage_sections_key (section_key),
  KEY idx_homepage_sections_active_order (is_active, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO collections (title, slug, display_order) VALUES
  ('Luxury Escapes', 'luxury-escapes', 1),
  ('Weekend Getaways', 'weekend-getaways', 2),
  ('Best Family Stays', 'best-family-stays', 3),
  ('Budget-Friendly Stays', 'budget-friendly-stays', 4),
  ('Premium Villas', 'premium-villas', 5),
  ('Work-Friendly Stays', 'work-friendly-stays', 6),
  ('Medical Stays', 'medical-stays', 7),
  ('Nature Retreats', 'nature-retreats', 8);

INSERT INTO homepage_sections (section_key, title, subtitle, display_order, item_limit) VALUES
  ('hero', 'Find Your Perfect Stay', 'Discover hotels, villas, resorts and more', 1, NULL),
  ('featured_categories', 'Explore by Category', 'Find the stay that suits your journey', 2, 10),
  ('popular_properties', 'Popular Properties', 'Our most loved stays', 3, 8),
  ('featured_collections', 'Featured Collections', 'Handpicked stays for every mood', 4, 4),
  ('properties_by_category', 'Stays by Category', 'Top picks in each category', 5, 4),
  ('recommended_stays', 'Recommended Stays', 'Places we think you will love', 6, 8),
  ('special_highlights', 'Special Highlights', 'What makes our stays stand out', 7, 6),
  ('why_choose_us', 'Why Choose NamasteyHomes', 'Comfort, trust and warm hospitality', 8, NULL),
  ('promo_banner', 'Plan Your Next Getaway', 'Send an enquiry and our team will get back to you', 9, NULL);



  CREATE TABLE enquiries (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  property_id INT UNSIGNED NULL,
  property_name VARCHAR(200) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  duration_nights SMALLINT UNSIGNED NOT NULL,
  guests SMALLINT UNSIGNED NOT NULL,
  rooms SMALLINT UNSIGNED NOT NULL,
  message TEXT NULL,
  status ENUM('new', 'contacted', 'in_progress', 'confirmed', 'rejected', 'closed') NOT NULL DEFAULT 'new',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_enquiries_status_created (status, created_at),
  KEY idx_enquiries_property (property_id),
  CONSTRAINT chk_enquiries_dates CHECK (check_out > check_in),
  CONSTRAINT fk_enquiries_property
    FOREIGN KEY (property_id) REFERENCES properties (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE enquiry_notes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  enquiry_id INT UNSIGNED NOT NULL,
  admin_id INT UNSIGNED NULL,
  note TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_enquiry_notes_enquiry (enquiry_id, created_at),
  CONSTRAINT fk_en_enquiry
    FOREIGN KEY (enquiry_id) REFERENCES enquiries (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_en_admin
    FOREIGN KEY (admin_id) REFERENCES admins (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE website_settings (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  setting_key VARCHAR(100) NOT NULL,
  setting_value TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_website_settings_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE testimonials (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  guest_name VARCHAR(100) NOT NULL,
  guest_location VARCHAR(100) NULL,
  rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
  review TEXT NOT NULL,
  avatar_url VARCHAR(500) NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_testimonials_active_order (is_active, display_order),
  CONSTRAINT chk_testimonials_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO website_settings (setting_key, setting_value) VALUES
  ('site_name', 'NamasteyHomes'),
  ('site_tagline', 'Find your perfect stay'),
  ('contact_phone', NULL),
  ('contact_email', NULL),
  ('contact_address', NULL),
  ('whatsapp_number', NULL),
  ('facebook_url', NULL),
  ('instagram_url', NULL),
  ('logo_url', NULL),
  ('footer_text', NULL),
  ('meta_title', 'NamasteyHomes - Hotels, Villas, Resorts and Stays'),
  ('meta_description', 'Discover and enquire about hotels, serviced apartments, villas, resorts and more with NamasteyHomes.');