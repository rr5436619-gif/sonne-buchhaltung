// Sonne Buchhaltung - Team. Binding: DB (D1, EU)
const H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
const out=(o,s=200)=>Response.json(o,{status:s,headers:H}), no=(e,s)=>out({error:e},s), P=['stock','sales','exp','inv'];
const str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'', hex=u=>[...u].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async s=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))), rnd=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
const perms=a=>(Array.isArray(a)?a:[]).filter(x=>P.includes(x)).join(',');
let ready=false;
async function init(db){if(ready)return;await db.batch([
db.prepare('CREATE TABLE IF NOT EXISTS team (id TEXT PRIMARY KEY, tok TEXT, name TEXT, snap TEXT, ts INTEGER)'),
db.prepare('CREATE TABLE IF NOT EXISTS mem (id TEXT PRIMARY KEY, team TEXT, name TEXT, perms TEXT, inv TEXT, tok TEXT, act INTEGER, seen INTEGER)'),
db.prepare('CREATE TABLE IF NOT EXISTS ops (id TEXT PRIMARY KEY, team TEXT, mem TEXT, type TEXT, body TEXT, img TEXT, st TEXT, ts INTEGER, upd INTEGER)'),
db.prepare('CREATE INDEX IF NOT EXISTS ops_team ON ops(team,st)'),db.prepare('CREATE INDEX IF NOT EXISTS mem_team ON mem(team)'),
db.prepare('CREATE TABLE IF NOT EXISTS lim (d TEXT, k TEXT, c INTEGER, PRIMARY KEY(d,k))')]);ready=true}
async function over(Q,req,what,max){const d=new Date().toISOString().slice(0,10);await Q('DELETE FROM lim WHERE d<>?',d).run();
await Q("INSERT INTO lim SELECT ?,'salt:'||?,0 WHERE NOT EXISTS (SELECT 1 FROM lim WHERE d=? AND k LIKE 'salt:%')",d,rnd(),d).run();
const z=(await Q("SELECT k FROM lim WHERE d=? AND k LIKE 'salt:%' LIMIT 1",d).first()).k,k=what+':'+(await sha(z+req.headers.get('CF-Connecting-IP'))).slice(0,24);
return (await Q('INSERT INTO lim VALUES (?,?,1) ON CONFLICT(d,k) DO UPDATE SET c=c+1 RETURNING c',d,k).first()).c>max}
async function owner(p,b,Q,db,t){const now=Date.now(),id=t.id;
if(p==='/o/get'){await db.batch([Q('UPDATE team SET ts=? WHERE id=?',now,id),Q("DELETE FROM ops WHERE team=? AND st<>'new' AND upd<?",id,now-60*864e5)]);
const m=(await Q("SELECT id,name,perms,act,seen,tok<>'' AS joined FROM mem WHERE team=? ORDER BY rowid",id).all()).results;
const o=(await Q("SELECT id,mem,type,body,length(img) AS img,st,ts FROM ops WHERE team=? ORDER BY st='new' DESC, ts DESC LIMIT 250",id).all()).results;return out({ok:true,mem:m,ops:o})}
if(p==='/o/mem'){let m=await Q('SELECT * FROM mem WHERE id=? AND team=?',str(b.m,60),id).first(),inv='';
if(b.del===true){if(m)await Q('DELETE FROM mem WHERE id=?',m.id).run();return out({ok:true})}
if(!m){const n=(await Q('SELECT COUNT(*) c FROM mem WHERE team=?',id).first()).c;if(n>=20)return no('limit',429);
m={id:rnd()};inv=rnd();await Q("INSERT INTO mem VALUES (?,?,?,?,?,'',1,0)",m.id,id,str(b.name,60)||'?',perms(b.perms),await sha(inv)).run()}
else{if(b.link===true){inv=rnd();await Q("UPDATE mem SET inv=?,tok='',act=1 WHERE id=?",await sha(inv),m.id).run()}
if(Array.isArray(b.perms))await Q('UPDATE mem SET perms=?,name=? WHERE id=?',perms(b.perms),str(b.name,60)||m.name,m.id).run();
if(typeof b.act==='boolean')await Q('UPDATE mem SET act=? WHERE id=?',b.act?1:0,m.id).run()}
return out({ok:true,m:m.id,inv})}
if(p==='/o/img'){const o=await Q('SELECT img FROM ops WHERE id=? AND team=?',str(b.op,60),id).first();return out({ok:true,img:o?o.img:''})}
if(p==='/o/done'){const r=await Q("UPDATE ops SET st=?,img='',upd=? WHERE id=? AND team=? AND st='new' RETURNING id",b.st==='ok'?'ok':'no',now,str(b.op,60),id).first();return out({ok:true,got:!!r})}
if(p==='/o/snap'){const s=JSON.stringify(Array.isArray(b.list)?b.list:[]);if(s.length>400000)return no('too big',413);await Q('UPDATE team SET snap=?,name=? WHERE id=?',s,str(b.name,80),id).run();return out({ok:true})}
if(p==='/o/del'){await db.batch(['ops','mem'].map(x=>Q('DELETE FROM '+x+' WHERE team=?',id)).concat(Q('DELETE FROM team WHERE id=?',id)));return out({ok:true})}
return no('not found',404)}
async function member(p,b,Q,m){const now=Date.now(),pr=m.perms.split(',').filter(Boolean);
if(p==='/m/get'){await Q('UPDATE mem SET seen=? WHERE id=?',now,m.id).run();
const mine=(await Q('SELECT id,type,body,st,ts FROM ops WHERE mem=? ORDER BY ts DESC LIMIT 40',m.id).all()).results;let snap=[],pend=[];
if(pr.includes('stock')){const t=await Q('SELECT snap FROM team WHERE id=?',m.team).first();try{snap=JSON.parse(t.snap)||[]}catch(e){}
pend=(await Q("SELECT body FROM ops WHERE team=? AND type='stock' AND st='new'",m.team).all()).results.map(x=>x.body)}
return out({ok:true,name:m.name,team:m.tn,perms:pr,mine,snap,pend})}
if(p==='/m/op'){const ty=str(b.type,10),id=str(b.uid,40),img=str(b.img,700000),body=JSON.stringify(b.body||{});
if(!pr.includes(ty))return no('perm',403);if(id.length<12||body.length>20000||!/^[A-Za-z0-9+\/=]*$/.test(img))return no('bad',400);
const c=(await Q("SELECT COUNT(*) c FROM ops WHERE team=? AND st='new'",m.team).first()).c;if(c>=400)return no('limit',429);
await Q("INSERT OR IGNORE INTO ops VALUES (?,?,?,?,?,?,'new',?,?)",m.id.slice(0,8)+id,m.team,m.id,ty,body,img,now,now).run();return out({ok:true})}
return no('not found',404)}
export default {async fetch(req,env){if(req.method==='OPTIONS')return new Response(null,{headers:H});if(req.method!=='POST')return no('not found',404);
if(+req.headers.get('Content-Length')>900000)return no('too big',413);
const p=new URL(req.url).pathname,db=env.DB,Q=(s,...a)=>db.prepare(s).bind(...a);let b={};try{b=await req.json()||{}}catch(e){}
try{await init(db);
if(p==='/new'){if(await over(Q,req,'new',8))return no('limit',429);const id=rnd(),tok=rnd();await Q("INSERT INTO team VALUES (?,?,?,'[]',?)",id,await sha(tok),str(b.name,80),Date.now()).run();return out({ok:true,id,tok})}
if(p==='/join'){const m=await Q("SELECT * FROM mem WHERE inv=? AND inv<>'' AND act=1",await sha(str(b.inv,60))).first();
if(!m)return (await over(Q,req,'join',30))?no('limit',429):no('used',404);
const tok=rnd(),r=await Q("UPDATE mem SET tok=?,inv='' WHERE id=? AND inv=? RETURNING id",await sha(tok),m.id,m.inv).first();return r?out({ok:true,m:m.id,tok}):no('used',404)}
if(p.startsWith('/o/')){const t=await Q('SELECT id,tok FROM team WHERE id=?',str(b.id,60)).first();if(!t||t.tok!==await sha(str(b.tok,60)))return no('login',401);return await owner(p,b,Q,db,t)}
if(p.startsWith('/m/')){const m=await Q('SELECT m.*,t.name AS tn FROM mem m JOIN team t ON t.id=m.team WHERE m.id=?',str(b.m,60)).first();
if(!m||!m.tok||m.tok!==await sha(str(b.tok,60)))return no('login',401);if(!m.act)return no('off',403);return await member(p,b,Q,m)}
return no('not found',404)}catch(e){return no('server',500)}}};
