UPDATE site_settings SET setting_value='Architectural Strength. Timeless Weatherproof Roof Precision.' WHERE setting_key='hero_headline';
UPDATE site_settings SET setting_value='Precision Roofing. Proven Performance.' WHERE setting_key='tagline' AND setting_value='Covering You With Strength And Elegance';
UPDATE site_settings SET setting_value='Ruftech Aluminium Industries Ltd. manufactures precision roofing and architectural systems for dependable performance across residential, commercial and industrial projects.' WHERE setting_key='hero_body' AND setting_value LIKE 'Engineered roofing systems%';
INSERT OR IGNORE INTO site_settings(setting_key,setting_value) VALUES('footer_description','Nigerian manufacturer of precision aluminium roofing and architectural systems, engineered for dependable project delivery.');
UPDATE site_settings SET setting_value='0.45–0.70 mm' WHERE setting_key='hero_badge_1_value' AND setting_value='0.30–0.50 mm';
UPDATE site_settings SET setting_value='Gauge options' WHERE setting_key='hero_badge_1_label' AND setting_value='Gauge range';
UPDATE site_settings SET setting_value='PVDF / polyester' WHERE setting_key='hero_badge_2_value' AND setting_value='Aluzinc coated';
UPDATE site_settings SET setting_value='Protective coating systems' WHERE setting_key='hero_badge_2_label' AND setting_value='Corrosion-resistant alloy';
UPDATE site_settings SET setting_value='Project delivery' WHERE setting_key='hero_badge_3_label' AND setting_value='Nationwide delivery';
UPDATE content_blocks SET title='Precision Manufacturing',body='Advanced roll-forming and controlled production deliver consistent aluminium roofing to project specification.' WHERE block_key='efficient-building' AND title='Efficient Building';
UPDATE content_blocks SET title='Reliable Supply & Delivery',body='Ruftech coordinates dependable material supply and project delivery across residential, commercial and industrial developments.' WHERE block_key='financial-strength-reliability' AND title='Financial Strength & Reliability';
UPDATE content_blocks SET title='Technical Project Support',body='Our team supports profile selection, quantities, fabrication planning and installation coordination from estimate to dispatch.' WHERE block_key='general-contracting' AND title='General Contracting';
INSERT OR IGNORE INTO content_blocks(block_key,title,body,sort_order) VALUES
 ('technical-specifications','Technical Specifications & Gauge Standards','Aluminium alloy grade: structural roofing-grade aluminium alloy, confirmed against the approved project specification. Gauge options: 0.45 mm, 0.50 mm, 0.55 mm, 0.60 mm, 0.65 mm and 0.70 mm. PVDF and polyester coating systems provide weathering and colour resistance. Engineered profiles and protective finishes support wind loading and corrosion durability when correctly specified, fixed and maintained.',4),
 ('fabrication-delivery-workflow','4-Step Fabrication & Delivery Workflow','1. Architectural Measurement & Estimate -> 2. Precision Coil Roll-Forming -> 3. Quality & Gauge Inspection -> 4. Site Dispatch & Installation Support',5);
UPDATE tile_profiles SET image_url='/uploads/images/sheet-classical.webp' WHERE slug='classical-tile' AND (image_url IS NULL OR image_url='' OR image_url LIKE '/images/profiles/%');
UPDATE tile_profiles SET image_url='/uploads/images/sheet-commercial.webp' WHERE slug IN ('flat-tile','nosen-tile') AND (image_url IS NULL OR image_url='' OR image_url LIKE '/images/profiles/%');
UPDATE tile_profiles SET image_url='/uploads/images/sheet-standing-seam.webp' WHERE slug='roman-tile' AND (image_url IS NULL OR image_url='' OR image_url LIKE '/images/profiles/%');
UPDATE tile_profiles SET image_url='/uploads/images/sheet-classical.webp' WHERE slug='wood-tile' AND (image_url IS NULL OR image_url='' OR image_url LIKE '/images/profiles/%');
UPDATE products SET image_url='/uploads/images/sheet-commercial.webp' WHERE profile IN ('long-span','corrugated','trapezoidal') AND (image_url IS NULL OR image_url='' OR image_url LIKE '/images/profiles/%');
UPDATE products SET image_url='/uploads/images/sheet-standing-seam.webp' WHERE profile='ibr' AND (image_url IS NULL OR image_url='' OR image_url LIKE '/images/profiles/%');
UPDATE products SET image_url='/uploads/images/sheet-classical.webp' WHERE profile='stepped-tile' AND (image_url IS NULL OR image_url='' OR image_url LIKE '/images/profiles/%');
UPDATE accessories SET image_url='/uploads/images/roof-accessory-detail.webp' WHERE (image_url IS NULL OR image_url='');
