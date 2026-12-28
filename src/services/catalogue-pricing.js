const pool=require('../db/pool');
async function getPriceRule(product,executor=pool){const [rules]=await executor.execute('SELECT multiplier,fixed_adjustment_kobo FROM price_rules WHERE active=1 AND (profile IS NULL OR profile=?) AND (gauge IS NULL OR gauge=?) AND (starts_at IS NULL OR starts_at<=NOW()) AND (ends_at IS NULL OR ends_at>=NOW()) ORDER BY (profile IS NOT NULL) DESC,(gauge IS NOT NULL) DESC,id DESC LIMIT 1',[product.profile,product.gauge]);return rules[0]||{multiplier:1,fixed_adjustment_kobo:0};}
module.exports={getPriceRule};
