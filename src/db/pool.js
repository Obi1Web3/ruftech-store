const env = require('../config/env');

if(env.DB_CLIENT==='mysql'){
  const mysql=require('mysql2/promise');
  module.exports=mysql.createPool({host:env.DB_HOST,port:env.DB_PORT,database:env.DB_NAME,user:env.DB_USER,password:env.DB_PASSWORD,waitForConnections:true,connectionLimit:10,queueLimit:0,charset:'utf8mb4',decimalNumbers:true});
}else{
  const fs=require('node:fs');const path=require('node:path');const {DatabaseSync}=require('node:sqlite');
  const filename=path.isAbsolute(env.DB_FILE)?env.DB_FILE:path.resolve(process.cwd(),env.DB_FILE);
  fs.mkdirSync(path.dirname(filename),{recursive:true});
  const database=new DatabaseSync(filename);database.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  let locked=false;const waiters=[];
  async function acquire(){if(!locked){locked=true;return;}await new Promise(resolve=>waiters.push(resolve));}
  function release(){const next=waiters.shift();if(next)next();else locked=false;}
  function executeSql(sql,params=[]){
    const compatible=sql.replace(/\s+FOR UPDATE\b/gi,'')
      .replace(/DATE_ADD\(NOW\(\),\s*INTERVAL\s+2\s+DAY\)/gi,"datetime('now','+2 days')")
      .replace(/DATE_SUB\(NOW\(\),\s*INTERVAL\s+30\s+DAY\)/gi,"datetime('now','-30 days')")
      .replace(/DATE_SUB\(CURRENT_DATE,\s*INTERVAL\s+\?\s+DAY\)/gi,"date('now','-' || ? || ' days')")
      .replace(/NOW\(\)/gi,'CURRENT_TIMESTAMP')
      .replace(/\bIF\(/gi,'iif(');
    const statement=database.prepare(compatible);
    const values=params.map(value=>value instanceof Date?value.toISOString().slice(0,19).replace('T',' '):value);
    if(/^\s*(SELECT|PRAGMA|WITH)\b/i.test(compatible))return [statement.all(...values)];
    const result=statement.run(...values);return [{insertId:Number(result.lastInsertRowid),affectedRows:result.changes,changes:result.changes}];
  }
  const connection={
    async execute(sql,params=[]){return executeSql(sql,params);},
    async query(sql,params=[]){return executeSql(sql,params);},
    async beginTransaction(){database.exec('BEGIN IMMEDIATE');},
    async commit(){database.exec('COMMIT');},
    async rollback(){if(database.isTransaction)database.exec('ROLLBACK');},
    release(){release();}
  };
  module.exports={
    async execute(sql,params=[]){await acquire();try{return executeSql(sql,params);}finally{release();}},
    async query(sql,params=[]){return this.execute(sql,params);},
    async getConnection(){await acquire();return connection;},
    async end(){database.close();}
  };
}
