import fs from "node:fs";
import https from "node:https";
import assert from "node:assert/strict";
const host="admin.superez.site";
const origin="https://"+host;
const [email,password]=fs.readFileSync(0,"utf8").split("\0");
const prefix="/api/v1/admin";
function request(path,{method="GET",payload,cookie,token,source=origin}={}) {
  return new Promise((resolve,reject)=>{
    const body=payload===undefined?undefined:JSON.stringify(payload);
    const headers={Host:host,Origin:source};
    if(body!==undefined) { headers["Content-Type"]="application/json"; headers["Content-Length"]=Buffer.byteLength(body); }
    if(cookie) headers.Cookie=cookie;
    if(token) headers["X-CSRF-Token"]=token;
    const req=https.request({hostname:"127.0.0.1",servername:host,port:443,path:prefix+path,method,headers,timeout:8000},res=>{
      let data="";
      res.setEncoding("utf8");
      res.on("data",chunk=>data+=chunk);
      res.on("end",()=>resolve({status:res.statusCode,headers:res.headers,body:data}));
    });
    req.on("error",reject);
    req.on("timeout",()=>req.destroy(new Error("Timeout")));
    req.end(body);
  });
}
function cookieHeader(response,name){
 const cookie=response.headers["set-cookie"]?.find(value=>value.startsWith(name+"="));
 assert.ok(cookie);
 for(const flag of ["Secure","HttpOnly","SameSite=Strict","Path=/api/v1/admin/"]) assert.ok(cookie.split("; ").includes(flag));
 assert.ok(!/;\s*Domain=/i.test(cookie));
 return cookie;
}
function expect(response,code){if(response.status!==code) throw Error("expected "+code+" received "+response.status);}
let phase="unauthenticated RBAC";
try {
 assert.ok(email&&password);
 expect(await request("/employees"),401);
 phase="cross-origin CSRF";
 expect(await request("/auth/csrf",{source:"https://superez.site"}),403);
 phase="login challenge cookie";
 const challenge=await request("/auth/csrf");
 expect(challenge,200);
 const browser=cookieHeader(challenge,"__Secure-sez_admin_login").split(";")[0];
 const challengeToken=JSON.parse(challenge.body).csrfToken;
 phase="login";
 const signed=await request("/auth/login",{method:"POST",payload:{email,password},cookie:browser,token:challengeToken});
 expect(signed,200);
 const name="__Secure-sez_admin";
 const session=cookieHeader(signed,name).split(";")[0];
 assert.ok(signed.headers["cache-control"]?.includes("no-store"));
 phase="authenticated RBAC";
 const identity=await request("/auth/me",{cookie:session});
 expect(identity,200);
 assert.equal(JSON.parse(identity.body).role,"ADMIN");
 expect(await request("/employees",{cookie:session}),200);
 phase="session CSRF rejection";
 expect(await request("/auth/logout",{method:"POST",payload:{},cookie:session}),403);
 const csrf=await request("/auth/csrf",{cookie:session});
 expect(csrf,200);
 phase="logout and old-cookie rejection";
 const logout=await request("/auth/logout",{method:"POST",payload:{},cookie:session,token:JSON.parse(csrf.body).csrfToken});
 expect(logout,204);
 assert.ok(cookieHeader(logout,name).split("; ").includes("Max-Age=0"));
 expect(await request("/auth/me",{cookie:session}),401);
 console.log("PASS: login, ADMIN authorization, Secure HttpOnly SameSite cookie, origin/CSRF rejection, logout and session revocation.");
}catch(e){const safe=typeof e.message==="string"&&/^expected \d+ received \d+$/.test(e.message)?": "+e.message:""; console.error("FAIL at "+phase+safe);process.exitCode=1;}
