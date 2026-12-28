require('dotenv').config();
const pool = require('../src/db/pool');
const env = require('../src/config/env');

const profiles = ['long-span','corrugated','stepped-tile','ibr','trapezoidal','ridge-cap','flashing'];
const colours = [
  ['Wine Red','#722F37'],['Ocean Blue','#1769AA'],['Forest Green','#245B36'],['Terracotta','#B65A3C'],
  ['Charcoal','#33383D'],['Off White','#F3F0E8'],['Ash Grey','#899197'],['Chocolate Brown','#594139'],
  ['Light Blue','#78A9D1'],['Copper','#B87333'],['Black','#202124'],['Cream','#E8D9B5']
];
const gauges = [0.30,0.35,0.40,0.45,0.50];
const priceBase = { 'long-span': 145000, corrugated: 132000, 'stepped-tile': 168000, ibr: 152000, trapezoidal: 158000, 'ridge-cap': 180000, flashing: 125000 };

async function seed() {
  const conn = await pool.getConnection();
  try {
    for (const state of ['Lagos','Ogun','Oyo','Abuja FCT','Rivers','Delta','Edo','Kano']) {
      await conn.execute('INSERT INTO delivery_zones (name,state,shipping_kobo) SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM delivery_zones WHERE state=?)', [`${state} delivery`,state,state === 'Lagos' ? 2500000 : 5000000,state]);
    }
    let count = 0;
    for (let p = 0; p < profiles.length; p++) {
      for (let g = 0; g < gauges.length; g++) {
        for (let c = 0; c < colours.length; c++) {
          const profile = profiles[p], gauge = gauges[g], [colour, hex] = colours[c];
          const sku = `RUF-${profile.toUpperCase().replaceAll('-','').slice(0,5)}-${Math.round(gauge*100)}-${String(c+1).padStart(2,'0')}`;
          const width = profile === 'corrugated' ? 762 : profile === 'ibr' ? 1000 : profile === 'ridge-cap' || profile === 'flashing' ? 300 : 1000;
          const price = Math.round(priceBase[profile] * (1 + g * 0.12));
          const productSql=env.DB_CLIENT==='sqlite'
            ?`INSERT INTO products (sku,name,profile,gauge,width_mm,colour_name,colour_hex,finish,coating,price_per_metre_kobo,stock_quantity,reorder_level) VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(sku) DO UPDATE SET name=excluded.name`
            :`INSERT INTO products (sku,name,profile,gauge,width_mm,colour_name,colour_hex,finish,coating,price_per_metre_kobo,stock_quantity,reorder_level) VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE name=VALUES(name)`;
          await conn.execute(productSql,
            [sku,`${profile.replaceAll('-',' ').replace(/\b\w/g,x=>x.toUpperCase())} ${gauge.toFixed(2)}mm ${colour}`,profile,gauge,width,colour,hex,c%3===0?'Gloss':c%3===1?'Matte':'Textured','Aluzinc',price,20+(c*7%80),15]);
          count++;
        }
      }
    }
    await conn.execute(`INSERT INTO stock_movements(product_id,movement_type,quantity,note)
      SELECT p.id,'opening',p.stock_quantity,'Seeded opening inventory' FROM products p
      WHERE p.stock_quantity>0 AND NOT EXISTS (SELECT 1 FROM stock_movements m WHERE m.product_id=p.id AND m.movement_type='opening')`);
    const templateSql=env.DB_CLIENT==='sqlite'
      ?"INSERT OR IGNORE INTO document_templates(template_key,name,subject,body) VALUES('quote-email','Quote email','Your Ruftech quote {order_number}','Hello {customer_name}, your roofing quote totals NGN {total_ngn}. The PDF quote is attached.')"
      :'INSERT INTO document_templates(template_key,name,subject,body) VALUES("quote-email","Quote email","Your Ruftech quote {order_number}","Hello {customer_name}, your roofing quote totals NGN {total_ngn}. The PDF quote is attached.") ON DUPLICATE KEY UPDATE template_key=VALUES(template_key)';
    await conn.execute(templateSql);
    for(const [key,value] of [['logo','/uploads/images/logo.webp'],['hero_image','/uploads/images/roff.webp']]){
      await conn.execute('UPDATE site_settings SET setting_value=? WHERE setting_key=? AND setting_value=\'\'',[value,key]);
    }
    for(const [key,value] of [['hero_badge_1_value','0.30–0.50 mm'],['hero_badge_1_label','Gauge range'],['hero_badge_2_value','Aluzinc coated'],['hero_badge_2_label','Corrosion-resistant alloy'],['hero_badge_3_value','Across Nigeria'],['hero_badge_3_label','Nationwide delivery']])
      await conn.execute('INSERT INTO site_settings(setting_key,setting_value) SELECT ?,? WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE setting_key=?)',[key,value,key]);
    await conn.execute("UPDATE site_settings SET setting_value='/uploads/images/roff.webp' WHERE setting_key='hero_image' AND setting_value='/uploads/images/business-home-rev-slider-img-02.webp'");
    for(const [slug,price] of [['classical-tile',180000],['flat-tile',185000],['roman-tile',190000],['wood-tile',195000],['nosen-tile',188000]])
      await conn.execute('UPDATE tile_profiles SET price_per_metre_kobo=? WHERE slug=? AND price_per_metre_kobo=0',[price,slug]);
    for(const [key,title,body] of [
      ['efficient-building','Efficient Building','Advanced technology delivers high-quality aluminium solutions that speed up construction and improve building performance.'],
      ['financial-strength-reliability','Financial Strength & Reliability','Steady growth across aluminium extrusions, stone-coated and long-span roofing, and architectural products.'],
      ['general-contracting','General Contracting','Full fabrication and project management, from small residential buildings to sophisticated commercial structures.']
    ]) await conn.execute('INSERT INTO content_blocks(block_key,title,body,sort_order) SELECT ?,?,?,0 WHERE NOT EXISTS (SELECT 1 FROM content_blocks WHERE block_key=?)',[key,title,body,key]);
    for(const [key,value,label] of [['width_long-span',1000,'Long-span cover width (mm)'],['width_corrugated',762,'Corrugated cover width (mm)'],['width_stepped-tile',1000,'Stepped tile cover width (mm)'],['width_ibr',1000,'IBR cover width (mm)'],['width_trapezoidal',1000,'Trapezoidal cover width (mm)'],['ridge_cap_length_m',1.8,'Ridge cap effective length (m)'],['flashing_length_m',2.4,'Flashing effective length (m)']]){
      await conn.execute('INSERT INTO roof_rates(rate_key,rate_value,label) SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM roof_rates WHERE rate_key=?)',[key,value,label,key]);
    }
    const legacyImages = [
      ['Ruftech manufacturing and roofing','/uploads/images/roff.webp','Ruftech aluminium roofing installation and manufacturing'],
      ['Architectural roofing project','/uploads/images/78478f26-dbe1-4703-a6b5-07b88c4162ef-copy.webp','Completed Ruftech architectural roofing project'],
      ['Ruftech architectural products','/uploads/images/business-home-rev-slider-img-04.webp','Ruftech architectural aluminium products']
    ];
    for (let i=0;i<legacyImages.length;i++) {
      const [title,image_url,alt_text]=legacyImages[i];
      await conn.execute('INSERT INTO gallery_images(title,image_url,alt_text,sort_order) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gallery_images WHERE image_url=?)',[title,image_url,alt_text,i+1,image_url]);
    }
    console.log(`Seeded ${count} catalogue products and delivery zones.`);
  } finally { conn.release(); await pool.end(); }
}
seed().catch(err => { console.error(err.message); process.exitCode = 1; });
