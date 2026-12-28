const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const router = express.Router();
const loginLimit=require('express-rate-limit')({windowMs:15*60*1000,limit:10,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'Too many sign-in attempts. Try again later.'}});
function establishSession(req,user){return new Promise((resolve,reject)=>req.session.regenerate(error=>{if(error)return reject(error);req.session.user=user;req.session.save(saveError=>saveError?reject(saveError):resolve());}));}

router.post('/register', async (req,res,next) => {
  const { name,email,password,phone } = req.body || {};
  if(typeof name!=='string'||name.trim().length<2||typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email)||typeof password!=='string'||password.length<10||typeof phone!=='string'||phone.trim().length<7) return res.status(400).json({error:'Enter your name, valid email, phone number and a password of at least 10 characters.'});
  const conn=await pool.getConnection();
  try{
    await conn.beginTransaction();
    const [user]=await conn.execute('INSERT INTO users(email,password_hash,full_name,phone,role) VALUES(?,?,?,?,?)',[email.toLowerCase().trim(),await bcrypt.hash(password,12),name.trim(),phone.trim(),'customer']);
    const [customer]=await conn.execute('INSERT INTO customers(user_id,full_name,phone,email) VALUES(?,?,?,?)',[user.insertId,name.trim(),phone.trim(),email.toLowerCase().trim()]);
    await conn.commit();const sessionUser={id:user.insertId,customerId:customer.insertId,name:name.trim(),role:'customer'};await establishSession(req,sessionUser);res.status(201).json({user:sessionUser});
  }catch(e){await conn.rollback();if(e.code==='ER_DUP_ENTRY')return res.status(409).json({error:'An account with that email already exists.'});next(e);}finally{conn.release();}
});
router.post('/login',loginLimit, async(req,res,next)=>{
  try{const {email,password}=req.body||{};if(typeof email!=='string'||typeof password!=='string')return res.status(400).json({error:'Enter your email and password.'});
    const [rows]=await pool.execute('SELECT id,email,password_hash,full_name,role FROM users WHERE email=? LIMIT 1',[email.toLowerCase().trim()]);
    if(!rows.length||!await bcrypt.compare(password,rows[0].password_hash))return res.status(401).json({error:'Email or password is incorrect.'});
    const user=rows[0];let customerId=null;if(user.role==='customer'){const [cs]=await pool.execute('SELECT id FROM customers WHERE user_id=?',[user.id]);customerId=cs[0]?.id||null;}
    const sessionUser={id:user.id,customerId,name:user.full_name,role:user.role};await establishSession(req,sessionUser);res.json({user:sessionUser});
  }catch(e){next(e);}
});
router.post('/logout',(req,res)=>req.session.destroy(()=>res.json({ok:true})));
router.get('/me',(req,res)=>req.session.user?res.json({user:req.session.user}):res.status(401).json({error:'Sign in is required.'}));
module.exports=router;
