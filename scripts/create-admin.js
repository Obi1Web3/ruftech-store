require('dotenv').config();
const bcrypt=require('bcryptjs');const pool=require('../src/db/pool');const env=require('../src/config/env');
async function createAdmin(){if(!env.ADMIN_EMAIL||!env.ADMIN_PASSWORD)throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in the environment before running this command.');const hash=await bcrypt.hash(env.ADMIN_PASSWORD,12);try{await pool.execute("INSERT INTO users(email,password_hash,full_name,role) VALUES(?,?,?,'admin')",[env.ADMIN_EMAIL.toLowerCase(),hash,'Ruftech Administrator']);console.log('Administrator account created.');}finally{await pool.end();}}
createAdmin().catch(error=>{console.error(error.message);process.exitCode=1;});
