const express = require('express');
const pool = require('../db/pool');
const { calculateRoof } = require('../services/roof-calculator');
const { priceForLength } = require('../services/pricing');
const { getPriceRule } = require('../services/catalogue-pricing');
const router = express.Router();

router.get('/products', async (req,res,next) => {
  try {
    const clauses=['active=1'],params=[];for(const key of ['profile','gauge','colour_hex'])if(req.query[key]!==undefined){clauses.push(`${key}=?`);params.push(req.query[key]);}
    const [rows] = await pool.execute(`SELECT id,sku,name,profile,gauge,width_mm,colour_name,colour_hex,finish,coating,price_per_metre_kobo,stock_quantity,image_url FROM products WHERE ${clauses.join(' AND ')} ORDER BY profile,gauge,colour_name LIMIT 250`,params);
    res.json({ products: rows });
  } catch (e) { next(e); }
});
router.post('/configure', async (req,res,next) => {
  try {
    const { productId,lengthMm,quantity } = req.body;
    if(!Number.isInteger(Number(productId)))return res.status(400).json({error:'Select a catalogue product.'});
    const [rows]=await pool.execute('SELECT id,profile,gauge,price_per_metre_kobo FROM products WHERE id=? AND active=1',[productId]);if(!rows.length)return res.status(404).json({error:'Product is not available.'});
    const rule=await getPriceRule(rows[0]);res.json(priceForLength(rows[0].price_per_metre_kobo,lengthMm,quantity,rule.multiplier,rule.fixed_adjustment_kobo));
  } catch (e) { if(e.message==='Invalid product configuration.')return res.status(400).json({error:e.message});next(e); }
});
router.post('/roof-calculator', async(req,res,next) => {
  try { const [rows]=await pool.execute('SELECT rate_key,rate_value FROM roof_rates');const rates=Object.fromEntries(rows.map(row=>[row.rate_key,Number(row.rate_value)]));res.json(calculateRoof(req.body,rates)); } catch(e) { if(e.message.includes('Roof ')||e.message.includes('Accessory ')||e.message.includes('Waste')||e.message.includes('dimensions')||e.message.includes('profile'))return res.status(400).json({error:e.message});next(e); }
});
router.get('/delivery-zones', async (req,res,next) => {
  try { const [zones] = await pool.execute('SELECT id,name,state,shipping_kobo FROM delivery_zones WHERE active=1 ORDER BY state'); res.json({ zones }); } catch(e) { next(e); }
});
module.exports = router;
