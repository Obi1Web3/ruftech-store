process.env.NODE_ENV='test';
process.env.PORT='3100';
const profiles=['long-span','corrugated','stepped-tile','ibr','trapezoidal','ridge-cap','flashing'];
const colours=[['Wine Red','#722F37'],['Ocean Blue','#1769AA'],['Forest Green','#245B36'],['Terracotta','#B65A3C'],['Charcoal','#33383D'],['Off White','#F3F0E8'],['Ash Grey','#899197'],['Chocolate Brown','#594139'],['Light Blue','#78A9D1'],['Copper','#B87333'],['Black','#202124'],['Cream','#E8D9B5']];
const gauges=[0.30,0.35,0.40,0.45,0.50];
const products=[];let id=1;
for(const profile of profiles)for(const gauge of gauges)for(const [colour_name,colour_hex] of colours)products.push({id:id++,sku:`RUF-TEST-${id}`,name:`${profile} ${gauge.toFixed(2)}mm ${colour_name}`,profile,gauge,width_mm:profile==='corrugated'?762:1000,colour_name,colour_hex,finish:'Gloss',coating:'Aluzinc',price_per_metre_kobo:150000,stock_quantity:20,image_url:null});
const pool=require('../src/db/pool');
pool.execute=async(sql,params=[])=>{
  if(sql.includes('FROM price_rules'))return [[],[]];
  if(sql.includes('FROM delivery_zones'))return [[],[]];
  if(sql.includes('FROM roof_rates'))return [[{rate_key:'width_long-span',rate_value:1000},{rate_key:'width_corrugated',rate_value:762},{rate_key:'width_stepped-tile',rate_value:1000},{rate_key:'width_ibr',rate_value:1000},{rate_key:'width_trapezoidal',rate_value:1000},{rate_key:'ridge_cap_length_m',rate_value:1.8},{rate_key:'flashing_length_m',rate_value:2.4}],[]];
  if(sql.includes('FROM gallery_images'))return [[],[]];
  if(sql.includes('FROM site_settings'))return [[{setting_key:'brand_name',setting_value:'RUFTECH ALUMINIUM INDUSTRIES LTD.'},{setting_key:'tagline',setting_value:'Covering You With Strength And Elegance'},{setting_key:'hero_headline',setting_value:'Covering You With Strength And Elegance'},{setting_key:'hero_body',setting_value:'Engineered roofing systems.'}],[]];
  if(sql.includes('FROM content_blocks'))return [[{block_key:'efficient-building',title:'Efficient Building',body:'Advanced technology delivering high-quality aluminium solutions that speed up construction and improve performance.'},{block_key:'financial-strength',title:'Financial Strength & Reliability',body:'Steady growth across aluminium extrusions, stone-coated and long-span roofing, and architectural products.'},{block_key:'general-contracting',title:'General Contracting',body:'Full fabrication and project management for residential and commercial structures.'}],[]];
  if(sql.includes('FROM tile_profiles'))return [[{id:1,name:'Classical Tile',slug:'classical-tile',description:'Stone-coated roofing',gauge_options:'0.30,0.35,0.40,0.45,0.50',colour_options:'Wine Red,Charcoal',price_per_metre_kobo:0},{id:2,name:'Flat Tile',slug:'flat-tile',description:'Architectural roof profile',gauge_options:'0.30,0.35,0.40,0.45,0.50',colour_options:'Wine Red,Charcoal',price_per_metre_kobo:0}],[]];
  if(sql.includes('FROM accessories'))return [[{id:1,name:'Ridge caps',description:'Roof ridge finishing',unit:'piece',price_kobo:180000}],[]];
  if(sql.includes('FROM products')){
    let rows=products;
    const filters=Array.isArray(params)?params:[];
    if(filters.length>=1&&sql.includes('profile=?'))rows=rows.filter(p=>p.profile===filters[0]);
    if(filters.length>=2&&sql.includes('gauge=?'))rows=rows.filter(p=>Number(p.gauge)===Number(filters[1]));
    if(filters.length>=3&&sql.includes('colour_hex=?'))rows=rows.filter(p=>p.colour_hex.toLowerCase()===String(filters[2]).toLowerCase());
    return [rows.slice(0,250),[]];
  }
  throw new Error(`Unexpected SQL in isolated browser tests: ${sql}`);
};
const app=require('../src/app');
const server=app.listen(Number(process.env.PORT||3100),'127.0.0.1',()=>console.log('Isolated Ruftech test server ready.'));
function stop(){server.closeAllConnections?.();server.close(()=>pool.end(()=>process.exit(0)));}
process.once('SIGTERM',stop);process.once('SIGINT',stop);
app.get('/__test/shutdown',(req,res)=>{res.json({stopping:true});setTimeout(stop,50).unref();});
