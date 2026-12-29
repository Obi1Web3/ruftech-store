CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(120) PRIMARY KEY, setting_value TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS content_blocks (
  block_key VARCHAR(120) PRIMARY KEY, title VARCHAR(250) NOT NULL, body TEXT NOT NULL,
  image_url VARCHAR(500), sort_order INT NOT NULL DEFAULT 0, active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS tile_profiles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, name VARCHAR(160) NOT NULL UNIQUE,
  slug VARCHAR(160) NOT NULL UNIQUE, description TEXT NOT NULL,
  gauge_options VARCHAR(250) NOT NULL DEFAULT '0.30,0.35,0.40,0.45,0.50',
  colour_options VARCHAR(500) NOT NULL DEFAULT 'Wine Red,Charcoal,Forest Green,Terracotta',
  image_url VARCHAR(500), price_per_metre_kobo INT UNSIGNED NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS accessories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, sku VARCHAR(100) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL, description TEXT NOT NULL, unit VARCHAR(40) NOT NULL DEFAULT 'piece',
  price_kobo INT UNSIGNED NOT NULL DEFAULT 0, image_url VARCHAR(500),
  active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS roof_rates (
  rate_key VARCHAR(120) PRIMARY KEY, rate_value DECIMAL(12,3) NOT NULL, label VARCHAR(200) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT IGNORE INTO site_settings(setting_key,setting_value) VALUES
 ('brand_name','RUFTECH ALUMINIUM INDUSTRIES LTD.'),('tagline','Precision Roofing. Proven Performance.'),
 ('phone',''),('whatsapp',''),('email',''),('logo','/uploads/images/logo.webp'),
 ('hero_image','/uploads/images/roff.webp'),('hero_headline','Architectural Strength. Timeless Weatherproof Roof Precision.'),
 ('hero_body','Ruftech Aluminium Industries Ltd. manufactures precision roofing and architectural systems for dependable performance across residential, commercial and industrial projects.'),
 ('hero_badge_1_value','0.45–0.70 mm'),('hero_badge_1_label','Gauge options'),
 ('hero_badge_2_value','PVDF / polyester'),('hero_badge_2_label','Coating systems'),
 ('hero_badge_3_value','Across Nigeria'),('hero_badge_3_label','Project delivery'),
 ('stat_projects','500'),('stat_years','15'),('stat_states','12'),
 ('footer_description','Nigerian manufacturer of precision aluminium roofing and architectural systems, engineered for dependable project delivery.');
INSERT IGNORE INTO content_blocks(block_key,title,body,sort_order) VALUES
 ('efficient-building','Precision Manufacturing','Advanced roll-forming and controlled production deliver consistent aluminium roofing to project specification.',0),
 ('financial-strength-reliability','Reliable Supply & Delivery','Ruftech coordinates dependable material supply and project delivery across residential, commercial and industrial developments.',1),
 ('general-contracting','Technical Project Support','Our team supports profile selection, quantities, fabrication planning and installation coordination from estimate to dispatch.',2),
 ('who-we-are','Who We Are','Ruftech Aluminium Industries Ltd. manufactures precision roofing and architectural aluminium systems for residential, commercial and industrial projects.',3),
 ('technical-specifications','Technical Specifications & Gauge Standards','Aluminium alloy grade: structural roofing-grade aluminium alloy, confirmed against the approved project specification. Gauge options: 0.45 mm, 0.50 mm, 0.55 mm, 0.60 mm, 0.65 mm and 0.70 mm. PVDF and polyester coating systems provide weathering and colour resistance. Engineered profiles and protective finishes support wind loading and corrosion durability when correctly specified, fixed and maintained.',4),
 ('fabrication-delivery-workflow','4-Step Fabrication & Delivery Workflow','1. Architectural Measurement & Estimate -> 2. Precision Coil Roll-Forming -> 3. Quality & Gauge Inspection -> 4. Site Dispatch & Installation Support',5);
INSERT IGNORE INTO tile_profiles(name,slug,description,price_per_metre_kobo,sort_order) VALUES
 ('Classical Tile','classical-tile','A timeless stone-coated profile for residential and commercial architecture.',180000,1),
 ('Flat Tile','flat-tile','A clean, contemporary profile with a crisp architectural finish.',185000,2),
 ('Roman Tile','roman-tile','A distinctive curved profile for enduring rooflines.',190000,3),
 ('Wood Tile','wood-tile','A warm, textured roof profile with a timber character.',195000,4),
 ('Nosen Tile','nosen-tile','A refined stone-coated profile for expressive rooflines.',188000,5);
INSERT IGNORE INTO accessories(sku,name,description,unit,price_kobo,sort_order) VALUES
 ('RUF-RIDGE','Ridge caps','Weatherproof ridge and hip finishing.','piece',180000,1),
 ('RUF-FLASH','Flashings','Edge, valley and wall junction protection.','piece',125000,2),
 ('RUF-GUTTER','Gutters','Roof water collection and drainage.','metre',95000,3),
 ('RUF-FASTENER','Fasteners','Roofing screws and washers.','piece',2500,4);
INSERT IGNORE INTO roof_rates(rate_key,rate_value,label) VALUES
 ('waste_percent',10,'Default cutting waste (%)'),('sheets_per_bundle',10,'Sheets per bundle'),
 ('width_long-span',1000,'Long-span cover width (mm)'),('width_corrugated',762,'Corrugated cover width (mm)'),
 ('width_stepped-tile',1000,'Stepped tile cover width (mm)'),('width_ibr',1000,'IBR cover width (mm)'),
 ('width_trapezoidal',1000,'Trapezoidal cover width (mm)'),('ridge_cap_length_m',1.8,'Ridge cap effective length (m)'),
 ('flashing_length_m',2.4,'Flashing effective length (m)');
