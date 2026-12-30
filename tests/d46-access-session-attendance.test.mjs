import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
const pair=await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
const jwk=await crypto.subtle.exportKey("jwk",pair.publicKey);jwk.kid="d46";jwk.alg="RS256";jwk.use="sig";
globalThis.fetch=async()=>new Response(JSON.stringify({keys:[jwk]}),{headers:{"content-type":"application/json"}});
const b64u=b=>Buffer.from(b).toString("base64url");
async function token(email,expOff=3600){const now=Math.floor(Date.now()/1000);const h=b64u(JSON.stringify({alg:"RS256",kid:"d46"}));const b=b64u(JSON.stringify({aud:"spanish-with-mo",iss:"https://securetoken.google.com/spanish-with-mo",sub:"u-"+email,email,email_verified:true,iat:now-10,exp:now+expOff,firebase:{sign_in_provider:"password"}}));const s=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",pair.privateKey,new TextEncoder().encode(h+"."+b));return h+"."+b+"."+b64u(s)}
const past=new Date(Date.now()-864e5).toISOString().slice(0,10)+"T18:30:00";
const future=new Date(Date.now()+864e5).toISOString().slice(0,10)+"T18:30:00";
const sessions={1:{id:1,group_id:1,status:"live",starts_at:past,topic:"Sesión 04 · x",zoom_url:"https://zoom.us/j/1"},2:{id:2,group_id:1,status:"scheduled",starts_at:future,topic:"Sesión 05 · x"},3:{id:3,group_id:1,status:"done",starts_at:past,topic:"Sesión 03 · x"},4:{id:4,group_id:2,status:"live",starts_at:past,topic:"Sesión 04 · y"},5:{id:5,group_id:1,status:"cancelled",starts_at:past,topic:"Sesión 02 · x"},6:{id:6,group_id:1,status:"postponed",starts_at:past,topic:"Sesión 02 · x"}};
const students={7:{id:7,group_id:1,status:"active"},8:{id:8,group_id:1,status:"pending"},9:{id:9,group_id:2,status:"active"}};
let batchCalls=0;
function mockDB(){const stmt=(sql,args=[])=>({sql,bind:(...a)=>stmt(sql,a),run:async()=>({meta:{last_row_id:1}}),
 first:async()=>{
  if(/FROM staff_roles/.test(sql))return args[0]==="assistant@test.invalid"?{email:args[0],role:"assistant",allowed_groups:"[1]",active:1}:args[0]==="teacher@test.invalid"?{email:args[0],role:"teacher",allowed_groups:"[]",active:1}:null;
  if(/FROM students s/.test(sql))return args[0]==="student@test.invalid"?{id:7,full_name:"Alumno",email:args[0],status:"active",group_id:1,level:"B1.1",group_level:"B1.1",grupo:"G1"}:null;
  if(/FROM class_sessions WHERE id/.test(sql))return sessions[args[0]]||null;
  if(/SELECT group_id,status FROM students/.test(sql))return students[args[0]]||null;
  if(/FROM settings/.test(sql))return{value:"https://zoom.us/j/1"};
  if(/FROM attendance WHERE/.test(sql))return{id:1,session_id:args[0],student_id:args[1],status:"present"};
  if(/FROM groups WHERE id/.test(sql))return{id:args[0],name:"G"+args[0],level:"B1.1"};
  return null},
 all:async()=>{
  if(/FROM attendance a JOIN class_sessions/.test(sql))return{results:[{id:1,session_id:1,student_id:7,status:"present",topic:"Sesión 04 · x",starts_at:past,group_id:1}]};
  if(/FROM groups WHERE id IN/.test(sql))return{results:args.map(id=>({id,level:"B1.1"}))};
  return{results:[]}}});
 return{prepare:sql=>stmt(sql),batch:async(stmts)=>{if(stmts.some(x=>/INSERT INTO attendance/.test(x.sql||"")))batchCalls++;return stmts.map(()=>({success:true}))}}}
const worker=(await import("../src/worker.js")).default;
const env={DB:mockDB(),ASSETS:{fetch:async()=>new Response("x",{status:404})}};
async function call(path,{email,method="GET",body,headers={}}={}){const h={...headers};if(email)h.authorization="Bearer "+await token(email);if(body)h["content-type"]="application/json";const r=await worker.fetch(new Request("https://site.invalid"+path,{method,headers:h,body:body?JSON.stringify(body):undefined}),env);return{status:r.status,text:await r.text(),cookie:r.headers.get("set-cookie")||""}}
const OWNER="mohammed.kh01093@gmail.com",TEACHER="teacher@test.invalid",ASST="assistant@test.invalid",STUDENT="student@test.invalid";
test("logout expires cookie missing/expired/valid, cross-origin denied",async()=>{
 for(const opts of [{},{headers:{authorization:"Bearer bad",cookie:"swm_access=bad"}},{email:STUDENT}]){
  const r=await call("/api/access-cookie",{...opts,method:"DELETE"});assert.equal(r.status,200);assert.match(r.cookie,/swm_access=;.*Max-Age=0/)}
 const x=await call("/api/access-cookie",{method:"DELETE",headers:{origin:"https://evil.invalid"}});assert.equal(x.status,403);assert.equal(x.cookie,"")});
test("my-attendance D1 own only, unauth denied",async()=>{
 const r=await call("/api/my-attendance",{email:STUDENT});assert.equal(r.status,200);assert.match(r.text,/"source":"D1"/);assert.match(r.text,/"present":1/);
 assert.equal((await call("/api/my-attendance",{})).status,401)});
test("attendance batch atomic guards future/pending/done/cross-group",async()=>{
 const ok=await call("/api/attendance/batch",{email:ASST,method:"POST",body:{items:[{session_id:1,student_id:7,status:"present"}]}});assert.equal(ok.status,201,ok.text);assert.equal(batchCalls,1);
 for(const [email,item,code] of [[TEACHER,{session_id:2,student_id:7},409],[TEACHER,{session_id:1,student_id:8},403],[TEACHER,{session_id:5,student_id:7},409],[TEACHER,{session_id:6,student_id:7},409],[ASST,{session_id:4,student_id:9},403],[STUDENT,{session_id:1,student_id:7},403]]){
  const r=await call("/api/attendance/batch",{email,method:"POST",body:{items:[item]}});assert.equal(r.status,code,r.text)}
 assert.equal(batchCalls,1,"rejected batch must not write");
 const doneOk=await call("/api/attendance/batch",{email:TEACHER,method:"POST",body:{items:[{session_id:3,student_id:7,status:"present"}]}});assert.equal(doneOk.status,201,"done session attendance correction allowed: "+doneOk.text)});
test("session start duplicate is enter/no invalid transition",async()=>{
 const r=await call("/api/sessions/1/start",{email:TEACHER,method:"PATCH",body:{part:1}});assert.equal(r.status,200,r.text);assert.match(r.text,/"already_live":true/);
 const bad=await call("/api/sessions/3/start",{email:TEACHER,method:"PATCH",body:{}});assert.equal(bad.status,409);
 const cross=await call("/api/sessions/4/start",{email:ASST,method:"PATCH",body:{}});assert.equal(cross.status,403)});
test("niveles canonical drawer + legacy attendance read-only + controls",()=>{
 const r=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 assert.doesNotMatch(r("assets/swm-ia.js"),/document\.body\.innerHTML/);
 assert.match(r("assets/swm-ia.js"),/mobileMore/);assert.match(r("niveles/index.html"),/ia-root/);
 assert.doesNotMatch(r("app/herramientas/index.html"),/addDoc\(collection\(db,"ent_Attendance"\)/);
 assert.doesNotMatch(r("app/alumnos/index.html"),/Clase de hoy/);
 assert.match(r("app/student.js"),/Salir de la interfaz/);assert.match(r("app/student.js"),/session_num/);
 assert.match(r("app/calendario/index.html"),/Salir de esta vista/)});

test("preview login contract owner destination + cookie",async()=>{
 const pw=(await import("../preview/worker.js")).default;
 const r=await pw.fetch(new Request("https://preview.invalid/api/access-cookie",{method:"POST"}),{ASSETS:{fetch:async()=>new Response("x",{status:404})}});
 assert.equal(r.status,200);const j=await r.json();assert.equal(j.role,"owner");assert.equal(j.destination,"/app/profesor/");
 assert.match(r.headers.get("set-cookie")||"",/swm_access=preview/);
 const d=await pw.fetch(new Request("https://preview.invalid/api/access-cookie",{method:"DELETE"}),{ASSETS:{fetch:async()=>new Response("x",{status:404})}});
 assert.match(d.headers.get("set-cookie")||"",/Max-Age=0/)});
