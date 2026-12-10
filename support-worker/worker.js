// Sonne Buchhaltung – Kundenservice & Steuerung. Bindings: DB (D1), ADMIN_KEY (Secret).
const H = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type, X-Admin-Key','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Cache-Control':'no-store'};
const out = (o, s=200) => Response.json(o, {status:s, headers:H});
const day = () => new Date().toISOString().slice(0,10);
const str = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2,'0')).join('');
const rnd = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2,'0')).join('');
const LANGS = ['ar','de','en','es','tr','fa','ps','hi','vi'];
let ready = false;
async function init(db){ if(ready) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS msg (id TEXT PRIMARY KEY, tok TEXT, type TEXT, lang TEXT, ver TEXT, contact TEXT, tech TEXT, status TEXT, note TEXT, ts INTEGER, upd INTEGER, unread INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS txt (n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT, who TEXT, body TEXT, ts INTEGER)'),
    db.prepare('CREATE INDEX IF NOT EXISTS txt_id ON txt(id)'),
    db.prepare('CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, c INTEGER, PRIMARY KEY(d,k))'),
    db.prepare('CREATE TABLE IF NOT EXISTS lim (d TEXT, k TEXT, c INTEGER, PRIMARY KEY(d,k))'),
    db.prepare('CREATE TABLE IF NOT EXISTS conf (k TEXT PRIMARY KEY, v TEXT)') ]);
  ready = true; }
// Missbrauchsschutz: nur ein Tages-Hash der IP, der am nächsten Tag gelöscht wird
async function over(db, req, what, max){
  const d = day();
  await db.batch([db.prepare('DELETE FROM lim WHERE d<>?').bind(d), db.prepare("INSERT OR IGNORE INTO lim VALUES (?,'salt:'||?,0)").bind(d, rnd())]);
  const salt = (await db.prepare("SELECT k FROM lim WHERE d=? AND k LIKE 'salt:%' ORDER BY rowid LIMIT 1").bind(d).first()).k;
  const k = what+':'+(await sha(salt+(req.headers.get('CF-Connecting-IP')||'')+(what==='usr'?req.headers.get('User-Agent')||'':''))).slice(0,24);
  const r = await db.prepare('INSERT INTO lim VALUES (?,?,1) ON CONFLICT(d,k) DO UPDATE SET c=c+1 RETURNING c').bind(d,k).first();
  return {bad: r.c > max, c: r.c}; }
const plus = (db, k) => db.prepare('INSERT INTO cnt VALUES (?,?,1) ON CONFLICT(d,k) DO UPDATE SET c=c+1').bind(day(),k).run();
const conf = async db => { const r = await db.prepare("SELECT v FROM conf WHERE k='app'").first(); try{ return JSON.parse(r.v); }catch(e){ return {}; } };
async function mine(db, a){ if(!a || typeof a.id!=='string' || typeof a.tok!=='string') return null; const m = await db.prepare('SELECT * FROM msg WHERE id=?').bind(a.id).first(); return m && m.tok === await sha(a.tok) ? m : null; }
const texts = async (db, id) => (await db.prepare('SELECT n,who,body,ts FROM txt WHERE id=? ORDER BY n').bind(id).all()).results;

async function admin(p, b, db){
  const now = Date.now();
  if(p==='/admin/all'){
    const old = now-365*864e5;
    await db.batch([db.prepare("DELETE FROM txt WHERE id IN (SELECT id FROM msg WHERE status IN ('done','no') AND upd<?)").bind(old), db.prepare("DELETE FROM msg WHERE status IN ('done','no') AND upd<?").bind(old)]);
    const ms = (await db.prepare('SELECT id,type,lang,ver,contact,tech,status,note,ts,upd,unread FROM msg ORDER BY upd DESC LIMIT 400').all()).results;
    const tx = (await db.prepare('SELECT n,id,who,body,ts FROM txt WHERE id IN (SELECT id FROM msg ORDER BY upd DESC LIMIT 400) ORDER BY n').all()).results;
    const by = {}; tx.forEach(x => (by[x.id]=by[x.id]||[]).push(x));
    const cn = (await db.prepare('SELECT d,k,c FROM cnt WHERE d>=? ORDER BY d').bind(new Date(now-60*864e5).toISOString().slice(0,10)).all()).results;
    const tot = (await db.prepare("SELECT k,SUM(c) c,MIN(d) d FROM cnt WHERE k IN ('new','act') GROUP BY k").all()).results;
    const since = (await db.prepare('SELECT MIN(d) d FROM cnt').first()).d;
    return out({ok:true, tot, since, msgs: ms.map(m => ({...m, texts: by[m.id]||[]})), cnt: cn, conf: await conf(db)}); }
  if(p==='/admin/msg'){
    const m = await db.prepare('SELECT id FROM msg WHERE id=?').bind(str(b.id,60)).first(); if(!m) return out({error:'not found'},404);
    if(b.del===true){ await db.batch([db.prepare('DELETE FROM txt WHERE id=?').bind(m.id), db.prepare('DELETE FROM msg WHERE id=?').bind(m.id)]); return out({ok:true}); }
    const q = [];
    if(['new','work','done','no'].includes(b.status)) q.push(db.prepare('UPDATE msg SET status=?, upd=? WHERE id=?').bind(b.status, now, m.id));
    if(typeof b.note==='string') q.push(db.prepare('UPDATE msg SET note=? WHERE id=?').bind(str(b.note,2000), m.id));
    if(b.seen===true) q.push(db.prepare('UPDATE msg SET unread=0 WHERE id=?').bind(m.id));
    const r = str(b.reply,4000); if(r){ q.push(db.prepare("INSERT INTO txt (id,who,body,ts) VALUES (?,'team',?,?)").bind(m.id,r,now), db.prepare('UPDATE msg SET unread=0, upd=? WHERE id=?').bind(now,m.id)); }
    if(q.length) await db.batch(q); return out({ok:true}); }
  if(p==='/admin/idea'){ const t = str(b.text,4000); if(!t) return out({error:'empty'},400); const id = rnd();
    await db.batch([db.prepare("INSERT INTO msg VALUES (?,'','own','ar','','','','new','',?,?,0)").bind(id,now,now), db.prepare("INSERT INTO txt (id,who,body,ts) VALUES (?,'team',?,?)").bind(id,t,now)]); return out({ok:true}); }
  if(p==='/admin/conf'){ const c = b.conf||{}, tx = {}; LANGS.forEach(l => { const x = str(c.text&&c.text[l],400); if(x) tx[l]=x; });
    const v = {on: c.on===true, id: c.on===true ? String(now) : '', text: tx, off: (Array.isArray(c.off)?c.off:[]).filter(x => ['stock','assist'].includes(x))};
    await db.prepare("INSERT INTO conf VALUES ('app',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(JSON.stringify(v)).run(); return out({ok:true, conf:v}); }
  return out({error:'not found'},404); }

export default { async fetch(req, env){
  if(req.method==='OPTIONS') return new Response(null,{headers:H});
  const u = new URL(req.url), p = u.pathname, db = env.DB;
  try{
    await init(db);
    if(req.method==='GET' && p==='/config'){ const l = LANGS.includes(u.searchParams.get('l')) ? u.searchParams.get('l') : '-';
      await plus(db,l); if((await over(db,req,'usr',1)).c===1) await plus(db,'usr');
      const c = await conf(db); return out({on:!!c.on, id:c.id||'', text:c.text||{}, off:c.off||[]}); }
    if(req.method!=='POST') return out({error:'not found'},404);
    if(+req.headers.get('Content-Length')>40000) return out({error:'too big'},413);
    let b = {}; try{ b = await req.json() || {}; }catch(e){}
    if(p.startsWith('/admin/')){ if(!env.ADMIN_KEY) return out({error:'ADMIN_KEY fehlt'},503);
      const ok = await sha(str(req.headers.get('X-Admin-Key'),200)) === await sha(env.ADMIN_KEY);
      if(!ok){ const l = await over(db,req,'login',15); return out({error:l.bad?'locked':'login'}, l.bad?429:401); }
      return await admin(p,b,db); }
    const now = Date.now();
    if(p==='/msg'){ const t = str(b.text,4000); if(t.length<3) return out({error:'empty'},400); if(b.website) return out({ok:true,id:'',tok:''});
      if((await over(db,req,'msg',15)).bad) return out({error:'limit'},429);
      const id = rnd(), tok = rnd(), type = ['idea','bug','ask','note'].includes(b.type)?b.type:'note';
      await db.batch([db.prepare("INSERT INTO msg VALUES (?,?,?,?,?,?,?,'new','',?,?,1)").bind(id, await sha(tok), type, LANGS.includes(b.lang)?b.lang:'', str(b.ver,20), str(b.contact,120), str(b.tech,1500), now, now), db.prepare("INSERT INTO txt (id,who,body,ts) VALUES (?,'user',?,?)").bind(id,t,now)]);
      return out({ok:true,id,tok}); }
    if(p==='/thread'){ const o = []; for(const a of (Array.isArray(b.list)?b.list:[]).slice(-20)){ const m = await mine(db,a); if(m) o.push({id:m.id,type:m.type,status:m.status,ts:m.ts,texts:await texts(db,m.id)}); } return out({ok:true,list:o}); }
    if(p==='/ev'){ if(['new','act'].includes(b.k) && !(await over(db,req,'ev',10)).bad) await plus(db,b.k); return out({ok:true}); }
    if(p==='/add'){ const m = await mine(db,b), t = str(b.text,4000); if(!m||!t) return out({error:'not found'},404); if((await over(db,req,'msg',15)).bad) return out({error:'limit'},429);
      await db.batch([db.prepare("INSERT INTO txt (id,who,body,ts) VALUES (?,'user',?,?)").bind(m.id,t,now), db.prepare("UPDATE msg SET unread=1, upd=?, status=CASE WHEN status IN ('done','no') THEN 'new' ELSE status END WHERE id=?").bind(now,m.id)]); return out({ok:true}); }
    if(p==='/remove'){ const m = await mine(db,b); if(!m) return out({error:'not found'},404); await db.batch([db.prepare('DELETE FROM txt WHERE id=?').bind(m.id), db.prepare('DELETE FROM msg WHERE id=?').bind(m.id)]); return out({ok:true}); }
    return out({error:'not found'},404);
  }catch(e){ return out({error:'server'},500); } } };
