import fs from "node:fs";
import { loadConfig } from "/app/apps/api/dist/config/env.js";
import { createPool } from "/app/apps/api/dist/database/pool.js";
import { bootstrap } from "/app/apps/api/dist/modules/admin/bootstrap.js";
let pool;
try {
 const config=loadConfig(process.env,true);
 const url=new URL(config.database.connectionString);
 if(url.hostname!=="aws-1-ap-southeast-1.pooler.supabase.com"||url.port!=="5432"||url.pathname!=="/postgres"||url.username!=="superez_migrator.btglvqxpusaxhhljqkrz") throw Error("target");
 const [email,name,password]=fs.readFileSync(0,"utf8").split("\0");
 if(!email||!name||!password) throw Error("input");
 pool=createPool(config,()=>{});
 const {rows:[target]}=await pool.query("SELECT current_database() AS db,current_user AS role,(SELECT nspowner::regrole::text FROM pg_namespace WHERE nspname=$1) AS owner",["superez_admin"]);
 if(target.db!=="postgres"||target.role!=="superez_migrator"||target.owner!==target.role) throw Error("target");
 await bootstrap(pool,email,name,password);
 console.log("First production ADMIN created.");
}catch(e){console.error("Bootstrap refused or failed"+(e.code?" ("+e.code+")":"")+".");process.exitCode=1;}
finally{await pool?.end();}
