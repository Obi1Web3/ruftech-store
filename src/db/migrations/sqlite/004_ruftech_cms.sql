CREATE TABLE IF NOT EXISTS site_settings (
  setting_key TEXT PRIMARY KEY, setting_value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS content_blocks (
  block_key TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS tile_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '', gauge_options TEXT NOT NULL DEFAULT '0.30,0.35,0.40,0.45,0.50',
  colour_options TEXT NOT NULL DEFAULT 'Wine Red,Charcoal,Forest Green,Terracotta',
  image_url TEXT, price_per_metre_kobo INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS accessories (
  id INTEGER PRIMARY KEY AUTOINCREMENT, sku TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '', unit TEXT NOT NULL DEFAULT 'piece', price_kobo INTEGER NOT NULL DEFAULT 0,
  image_url TEXT, active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS roof_rates (
  rate_key TEXT PRIMARY KEY, rate_value REAL NOT NULL, label TEXT NOT NULL
);
INSERT OR IGNORE INTO site_settings(setting_key,setting_value) VALUES
 ('brand_name','RUFTECH ALUMINIUM INDUSTRIES LTD.'),('tagline','Covering You With Strength And Elegance'),
 ('phone',''),('whatsapp',''),('email',''),('logo','/uploads/images/logo.webp'),
 ('hero_image','/uploads/images/roff.webp'),('hero_headline','Covering You With Strength And Elegance'),
 ('hero_body','Engineered roofing systems and architectural aluminium, made for the way you build.'),
 ('hero_badge_1_value','0.30–0.50 mm'),('hero_badge_1_label','Gauge range'),
 ('hero_badge_2_value','Aluzinc coated'),('hero_badge_2_label','Corrosion-resistant alloy'),
 ('hero_badge_3_value','Across Nigeria'),('hero_badge_3_label','Nationwide delivery'),
 ('stat_projects','500'),('stat_years','15'),('stat_states','12');
INSERT OR IGNORE INTO content_blocks(block_key,title,body,sort_order) VALUES
 ('efficient-building','Efficient Building','Advanced technology delivers high-quality aluminium solutions that speed up construction and improve building performance.',0),
 ('financial-strength-reliability','Financial Strength & Reliability','Steady growth across aluminium extrusions, stone-coated and long-span roofing, and architectural products.',0),
 ('general-contracting','General Contracting','Full fabrication and project management, from small residential buildings to sophisticated commercial structures.',0),
 ('who-we-are','Who We Are','Ruftech Aluminium Industries Ltd. delivers dependable roofing and architectural aluminium solutions for homes, businesses and institutions.',1),
 ('what-we-do','What We Do','We manufacture stone-coated and long-span roofing, aluminium extrusions and architectural products, and manage complete fabrication and installation projects.',2),
 ('why-choose-us','Why Choose Us','Efficient building through advanced technology, reliable financial strength across our product lines, and general contracting from residential to sophisticated commercial structures.',3),
 ('leadership','Leadership','An experienced team focused on manufacturing quality, responsible project delivery and long-term customer relationships.',4),
 ('testimonials','Testimonials','Our clients trust Ruftech for reliable materials, clear guidance and careful project delivery.',5);
INSERT OR IGNORE INTO tile_profiles(name,slug,description,price_per_metre_kobo,sort_order) VALUES
 ('Classical Tile','classical-tile','A timeless stone-coated roof profile for residential and commercial architecture.',180000,1),
 ('Flat Tile','flat-tile','A clean, contemporary profile with a crisp architectural finish.',185000,2),
 ('Roman Tile','roman-tile','A distinctive curved profile inspired by traditional Mediterranean roofing.',190000,3),
 ('Wood Tile','wood-tile','A warm, textured roof profile with the character of timber.',195000,4),
 ('Nosen Tile','nosen-tile','A refined, durable stone-coated profile for expressive rooflines.',188000,5);
INSERT OR IGNORE INTO accessories(sku,name,description,unit,price_kobo,sort_order) VALUES
 ('RUF-RIDGE','Ridge caps','Weatherproof ridge and hip finishing.','piece',180000,1),
 ('RUF-FLASH','Flashings','Edge, valley and wall junction protection.','piece',125000,2),
 ('RUF-GUTTER','Gutters','Roof water collection and drainage.','metre',95000,3),
 ('RUF-FASTENER','Fasteners','Roofing screws and washers.','piece',2500,4);
INSERT OR IGNORE INTO roof_rates(rate_key,rate_value,label) VALUES
 ('waste_percent',10,'Default cutting waste (%)'),('sheets_per_bundle',10,'Sheets per bundle'),
 ('width_long-span',1000,'Long-span cover width (mm)'),('width_corrugated',762,'Corrugated cover width (mm)'),
 ('width_stepped-tile',1000,'Stepped tile cover width (mm)'),('width_ibr',1000,'IBR cover width (mm)'),
 ('width_trapezoidal',1000,'Trapezoidal cover width (mm)'),('ridge_cap_length_m',1.8,'Ridge cap effective length (m)'),
 ('flashing_length_m',2.4,'Flashing effective length (m)');
