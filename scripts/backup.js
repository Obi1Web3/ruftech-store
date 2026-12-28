require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const env = require('../src/config/env');

const directory = path.resolve(process.env.BACKUP_DIR || path.join(__dirname,'../storage/backups'));
fs.mkdirSync(directory,{recursive:true,mode:0o700});
const stamp = new Date().toISOString().replace(/[:.]/g,'-');
const target = path.join(directory,`ruftech-${stamp}.${env.DB_CLIENT==='sqlite'?'sqlite':'sql'}`);
if(env.DB_CLIENT==='sqlite'){
  (async()=>{await pool.end();const source=path.isAbsolute(env.DB_FILE)?env.DB_FILE:path.resolve(process.cwd(),env.DB_FILE);await fs.promises.copyFile(source,target);await fs.promises.chmod(target,0o600);console.log(`SQLite database backup written to ${target}`);})().catch(error=>{console.error(error.message);process.exitCode=1;});
}else{
const args = [`--host=${env.DB_HOST}`,`--port=${env.DB_PORT}`,`--user=${env.DB_USER}`,'--single-transaction','--routines','--triggers',env.DB_NAME];
const child = spawn('mysqldump',args,{stdio:['ignore','pipe','inherit'],env:{...process.env,MYSQL_PWD:env.DB_PASSWORD}});
const output=fs.createWriteStream(target,{mode:0o600});child.stdout.pipe(output);
child.on('error',error=>{fs.rmSync(target,{force:true});console.error(`Could not start mysqldump: ${error.message}`);process.exitCode=1;});
child.on('close',code=>{output.end(()=>{if(code!==0){fs.rmSync(target,{force:true});process.exitCode=code||1;}else console.log(`Database backup written to ${target}`);});});
}
