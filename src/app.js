require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const { csrfSync } = require('csrf-sync');
const env = require('./config/env');
const path = require('node:path');
const uploadDirectory = path.isAbsolute(env.UPLOAD_DIR) ? env.UPLOAD_DIR : path.resolve(__dirname,'..',env.UPLOAD_DIR);
const pool = require('./db/pool');
const storeRoutes = require('./routes/store');
const accountRoutes = require('./routes/account');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/payments');
const adminRoutes = require('./routes/admin');

const app = express();
app.set('view engine','ejs');
app.set('views',require('node:path').join(__dirname,'views'));
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'",'https://www.googletagmanager.com'], styleSrc: ["'self'"], imgSrc: ["'self'",'data:','https:'], connectSrc: ["'self'",'https://www.google-analytics.com'] } } }));
app.use(compression());
app.use(express.json({ limit:'100kb', verify:(req,res,buf)=>{req.rawBody=Buffer.from(buf);} }));
app.use(express.text({type:'text/csv',limit:'2mb'}));
app.use(express.urlencoded({ extended:false, limit:'100kb' }));
app.use(express.static(require('node:path').join(__dirname,'public'), { maxAge: env.NODE_ENV==='production'?'1d':0 }));
app.use('/uploads',express.static(uploadDirectory,{maxAge:env.NODE_ENV==='production'?'7d':0,fallthrough:false}));
app.use(session({ name:'ruftech.sid', secret:env.SESSION_SECRET, resave:false, saveUninitialized:false, store:env.DB_CLIENT==='mysql'&&env.NODE_ENV!=='test'?new MySQLStore({},pool):undefined, cookie:{ httpOnly:true, sameSite:'lax', secure:env.NODE_ENV==='production', maxAge:1000*60*60*12 } }));
const { generateToken, csrfSynchronisedProtection } = csrfSync({ getTokenFromRequest: req => req.body?._csrf || req.headers['x-csrf-token'] });
app.use((req,res,next) => { res.locals.csrfToken = generateToken(req); res.locals.user = req.session.user || null; res.locals.gaMeasurementId = env.GA_MEASUREMENT_ID || null; next(); });
app.use((req,res,next) => {
  if (['GET','HEAD','OPTIONS'].includes(req.method) || req.path.startsWith('/api/webhooks/')) return next();
  return csrfSynchronisedProtection(req,res,next);
});
app.use(rateLimit({ windowMs:15*60*1000, limit:250, standardHeaders:'draft-7', legacyHeaders:false }));
app.use('/api',storeRoutes);
app.use('/api/account',accountRoutes);
app.use('/api',orderRoutes);
app.use('/api',paymentRoutes);
app.use('/api',adminRoutes);
app.get('/health', (req,res) => res.json({ status:'ok' }));
app.get('/admin/login',(req,res)=>res.render('admin-login',{title:'Admin sign in | Ruftech Aluminium'}));
app.get('/admin',(req,res)=>{if(!req.session.user)return res.redirect('/admin/login');if(!['admin','sales','inventory'].includes(req.session.user.role))return res.status(403).send('Staff access is required.');res.render('admin-home',{title:'Ruftech operations',name:req.session.user.name,role:req.session.user.role});});
app.get('/payment/return',(req,res)=>res.render('payment-return',{title:'Payment update | Ruftech Aluminium',reference:String(req.query.reference||req.query.tx_ref||'')}));
app.get('/', async (req,res,next) => {
  try {
    const [products] = await pool.execute('SELECT id,sku,name,profile,gauge,width_mm,colour_name,colour_hex,price_per_metre_kobo,stock_quantity,image_url FROM products WHERE active=1 ORDER BY id LIMIT 12');
    const [gallery] = await pool.execute('SELECT title,image_url,alt_text FROM gallery_images WHERE active=1 ORDER BY sort_order,id LIMIT 6');
    const productSchemaJson=JSON.stringify({
      '@context':'https://schema.org','@graph':products.map(p=>({
        '@type':'Product',name:p.name,sku:p.sku,brand:{'@type':'Brand',name:'Ruftech Aluminium'},
        color:p.colour_name,material:'Coated aluminium',image:p.image_url?new URL(p.image_url,env.BASE_URL).href:undefined,
        additionalProperty:[
          {'@type':'PropertyValue',name:'Profile',value:p.profile},
          {'@type':'PropertyValue',name:'Gauge',value:`${Number(p.gauge).toFixed(2)} mm`},
          {'@type':'PropertyValue',name:'Sheet width',value:`${p.width_mm} mm`}
        ],offers:{'@type':'Offer',priceCurrency:'NGN',price:(Number(p.price_per_metre_kobo)/100).toFixed(2),priceSpecification:{'@type':'UnitPriceSpecification',priceCurrency:'NGN',price:(Number(p.price_per_metre_kobo)/100).toFixed(2),referenceQuantity:{'@type':'QuantitativeValue',value:1,unitCode:'MTR'}},availability:Number(p.stock_quantity)>0?'https://schema.org/InStock':'https://schema.org/OutOfStock'}
      }))
    }).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
    res.render('home',{ products, gallery, productSchemaJson, title:'Ruftech Aluminium | Roofing made to fit' });
  } catch(e) { next(e); }
});
app.get('/robots.txt',(req,res)=>res.type('text/plain').send(`User-agent: *\nAllow: /\nSitemap: ${env.BASE_URL}/sitemap.xml`));
app.get('/sitemap.xml',(req,res)=>res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${env.BASE_URL}/</loc></url></urlset>`));
app.use((err,req,res,next) => { console.error(err); if (res.headersSent) return next(err);const status=err.code==='EBADCSRFTOKEN'?403:err.code==='LIMIT_FILE_SIZE'?413:err.code==='LIMIT_UNEXPECTED_FILE'?400:500;res.status(status).json({ error: status===500&&env.NODE_ENV==='production'?'Something went wrong.':status===403?'Request security token is missing or invalid.':err.message }); });
module.exports = app;
