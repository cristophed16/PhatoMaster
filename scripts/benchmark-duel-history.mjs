// Isolated, deterministic fixtures. Never opens a live binding.
// Usage: node --expose-gc scripts/benchmark-duel-history.mjs /path/to/v203-baseline /path/to/checkout
import { readFile, readdir, unlink } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import React, { act, Profiler } from 'react';
import { createRoot } from 'react-dom/client';
import assert from 'node:assert/strict';

const now=Date.UTC(2026,11,9,19);
const roots=process.argv.slice(2).map(s=>resolve(s));
assert.equal(roots.length,2,'Pass the baseline and optimized checkout directories');
const fixtures=(process.env.DUEL_SIZES||'10,100,1000,10000').split(',').map(Number);
const rounds=Number(process.env.DUEL_RUNS||9);
const id='2d21ec42-a604-4465-af6e-07d8697b10da';
const importFrom=(root,path)=>import(pathToFileURL(join(root,path)).href);
const median=a=>{const data=a.filter(x=>typeof x==='number').sort((a,b)=>a-b);return data.length ? +data[Math.floor(data.length/2)].toFixed(3):null;};
const migrationFiles=async root=>(await readdir(join(root,'drizzle'))).filter(name=>name.endsWith('.sql')).sort();
const processors=[];
const dbModule=process.env.MINIFLARE_MODULE?await import(pathToFileURL(resolve(process.env.MINIFLARE_MODULE)).href):null;

async function factory(root,n,duelRequest,questionLib){
 const db=new DatabaseSync(':memory:');
 const migrations=await migrationFiles(root);
 for(const file of migrations.filter(f=>Number(f.slice(0,4))<9))db.exec(await readFile(join(root,'drizzle',file),'utf8'));
 const table=`CREATE TABLE IF NOT EXISTS group_duels (id TEXT PRIMARY KEY, host TEXT NOT NULL, created INTEGER NOT NULL, duration INTEGER NOT NULL,lives INTEGER NOT NULL,bank TEXT NOT NULL,topic_label TEXT NOT NULL, players TEXT NOT NULL,deck TEXT NOT NULL, starts INTEGER, ends INTEGER,cancelled INTEGER NOT NULL DEFAULT 0,version INTEGER NOT NULL DEFAULT 0)`;
 db.exec(table+'; CREATE INDEX IF NOT EXISTS group_duels_created ON group_duels(created);');
 db.exec("INSERT INTO profiles(uid,alias) VALUES('a','Persona A'),('b','Rival de prueba'),('c','Persona C'),('x','Persona X'); INSERT INTO friendships VALUES('a','b'),('a','c');");
 const entries=questionLib.items.map((q,i)=>({i:q.id,opts:q.options.map((_,o)=>o),level:2}));
 const round=JSON.stringify({v:2,topic:'mixto',bank:'enam',topicLabel:'Mixto',compare:true,entries});
 const picks=JSON.stringify(questionLib.items.slice(0,15).map(q=>q.answer));
 const p1={uid:'a',alias:'Persona A',status:'ready',correct:10,errors:0,answers:Array(10).fill(0)};
 const p2={uid:'b',alias:'Rival de prueba',status:'ready',correct:8,errors:0,answers:Array(8).fill(0)};
 const p3={uid:'c',alias:'Persona C',status:'ready',correct:7,errors:0,answers:Array(7).fill(0)};
 const group=`INSERT INTO group_duels(id,host,created,duration,lives,bank,topic_label,players,deck,starts,ends) VALUES(?,?,?,?,?,?,?,?,?,?,?)`;
 const solo=`INSERT INTO duels (id,host,guest,created,duration,starts,ends,round,host_answers,guest_answers) VALUES(?,?,?,?,?,?,?,?,?,?)`;
 const deck=JSON.stringify(entries.map(x=>({id:x.i,opts:x.opts,level:x.level})));
 const ins=db.prepare(solo), gs=db.prepare(group);
 db.exec('BEGIN');
 for(let i=0;i<n;i++){
  const created=now-(i+1)*10000;
  ins.run('history-'+i,i%2?'b':'a',i%2?'a':'b',created,60,created+1,Math.min(now-1,created+60000),round,picks,picks);
  gs.run('history-'+i,'a',created,60,3,'enam','Mixto',JSON.stringify([p1,p2,p3]),deck,created+1,Math.min(now-1,created+60000));
  gs.run('unrelated-'+i,'x',created,60,3,'enam','Mixto',JSON.stringify([{...p1,uid:'x'},{...p2,uid:'y'},{...p3,uid:'z'}]),deck,created+1,Math.min(now-1,created+60000));
 }
 ins.run(id,'a','b',now,60,now+1000,now+61000,round,'[]','[]');
 gs.run(id,'a',now,60,3,'enam','Mixto',JSON.stringify([p1,p2,p3].map(p=>({...p,correct:0,answers:[]}))),deck,null,null);
 db.exec('COMMIT');
 const newMigration=migrations.filter(f=>Number(f.slice(0,4))>=9);
 for(const file of newMigration)db.exec(await readFile(join(root,'drizzle',file),'utf8'));
 // Optional Workers D1 local emulator; SQL timings run through the actual handlers.
 // Otherwise SQLite has the same query engine but does not report D1 metering.
 let simulated=null,mf=null;
 if(dbModule){
  mf=new dbModule.Miniflare({modules:true,script:'export default {fetch(){return new Response("benchmark only")}}',d1Databases:['DB']});
  simulated=await mf.getD1Database('DB');
  const schema=db.prepare("SELECT sql FROM sqlite_schema WHERE sql IS NOT NULL AND type='table' ORDER BY rowid").all();
  const tables=schema.filter(({sql})=>!sql.includes('sqlite_'));
  for(const {sql} of tables)await simulated.prepare(sql).run();
  for(const t of ['profiles','friendships','duels','group_duels']){
   const cols=db.prepare('PRAGMA table_info('+t+')').all().map(c=>c.name);
   const insert='INSERT INTO '+t+' ('+cols.join(',')+') VALUES ('+cols.map(()=>'?').join(',')+')';
   const rows=(['duels','group_duels'].includes(t)?db.prepare('SELECT * FROM '+t+' WHERE id=?').all(id):db.prepare('SELECT * FROM '+t).all());
   await simulated.batch(rows.map(row=>simulated.prepare(insert).bind(...cols.map(c=>row[c]))));
  }
  const created='(?-(i+1)*10000)';
  for(let offset=0;offset<n;offset+=500){
   const limit=Math.min(n,offset+500);
   const series='WITH RECURSIVE seq(i) AS (SELECT ? UNION ALL SELECT i+1 FROM seq WHERE i+1<?)';
   await simulated.prepare(series+` INSERT INTO duels (id,host,guest,created,duration,starts,ends,round,host_answers,guest_answers)
    SELECT 'history-'||i,CASE i%2 WHEN 0 THEN 'a' ELSE 'b' END,CASE i%2 WHEN 0 THEN 'b' ELSE 'a' END,
    ${created},60,${created}+1,min(?-1,${created}+60000),?,?,? FROM seq`).bind(offset,limit,now,now,now,now,round,picks,picks).run();
   for(const [prefix,host,players] of [['history-','a',[p1,p2,p3]],['unrelated-','x',[{...p1,uid:'x'},{...p2,uid:'y'},{...p3,uid:'z'}]]]){
    await simulated.prepare(series+` INSERT INTO group_duels(id,host,created,duration,lives,bank,topic_label,players,deck,starts,ends)
     SELECT ?||i,?,${created},60,3,'enam','Mixto',?,?,${created}+1,min(?-1,${created}+60000) FROM seq`)
     .bind(offset,limit,prefix,host,now,JSON.stringify(players),deck,now,now,now).run();
   }
  }
  const derived=db.prepare("SELECT sql,type FROM sqlite_schema WHERE sql IS NOT NULL AND type IN ('index','trigger') ORDER BY rowid").all();
  for(const {sql} of derived)await simulated.prepare(sql).run();
  for(const file of newMigration){
   // Idempotent schema statements and one-time INSERT/REPLACE backfills must see historic rows.
   const statements=(await readFile(join(root,'drizzle',file),'utf8')).split('--> statement-breakpoint');
   for(const raw of statements){const sql=raw.trim();if(/^INSERT\b/i.test(sql))await simulated.prepare(sql).run();}
  }
 }
 const plans=new Map();
 const observed=[];
 const env={DB:{prepare(sql){return {bind(...args){
  const stmt=simulated?simulated.prepare(sql).bind(...args):db.prepare(sql);
  async function execute(k){
   if(/^(SELECT|WITH)/i.test(sql.trim())&&!plans.has(sql)){
    plans.set(sql,db.prepare('EXPLAIN QUERY PLAN '+sql).all(...args).map(p=>p.detail));
   }
   if(!simulated){
    const result=k==='all'?{results:stmt.all(...args)}:k==='first'?stmt.get(...args):{meta:stmt.run(...args)};
    observed.push({rowsReturned:k==='all'?result.results.length:k==='first'?Number(Boolean(result)):0,d1RowsRead:null,sql}); return result;
   }
   const result=k==='run'?await stmt.run():await stmt.all();
   observed.push({rowsReturned:result.results?.length||0,d1RowsRead:result.meta?.rows_read??null,sql});
   return k==='first'?result.results?.[0]:result;
  }
  return {first:()=>execute('first'),all:()=>execute('all'),run:()=>execute('run')};
 }}}}};
 async function api(path,handler=duelRequest){
  const initial=observed.length,t=performance.now();
  const response=await handler(new Request('https://bench.invalid'+path),env,'a',now,{loadLibrary:async()=>questionLib.library});
  const ms=performance.now()-t;
  const body=await response.text();
  assert.equal(response.status,200,body);
  const queries=observed.slice(initial);
  return {ms,body,bytes:Buffer.byteLength(body),queries:queries.length,rowsReturned:queries.reduce((s,x)=>s+x.rowsReturned,0),
   d1RowsRead:queries.some(x=>x.d1RowsRead==null)?null:queries.reduce((s,x)=>s+x.d1RowsRead,0)};
 }
 return {api,plans,observed,async close(){db.close();await mf?.dispose();}};
}

async function loadUI(root){
 const bundle=join(root,'src/components/.benchmark-duels-'+process.pid+'.mjs');
 await build({absWorkingDir:root,entryPoints:['src/components/Duels.jsx'],outfile:bundle,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 processors.push(bundle);
 // Both checkouts must resolve React to the same local dependency tree.
 return (await import(pathToFileURL(bundle))).default;
}

async function measureUI(Component,db,optimized){
 const dom=new JSDOM('<main id="app"></main>',{url:'https://bench.invalid',pretendToBeVisual:true});
 const previous={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 let renderMs=0,firstCommit=null,historyCommit=null,calls=[];
 globalThis.fetch=async path=>{
  const p=String(path); calls.push(p);
  if(p.includes('catalog=1'))return Response.json({topics:[],banks:[],bossTopics:[]});
  if(p==='/api/friends')return Response.json({me:{alias:'Persona A'},friends:[{uid:'b',alias:'Rival de prueba'}]});
  if(!p.startsWith('/api/duels'))return Response.json({});
  const response=await db.api(p);return new Response(response.body,{headers:{'content-type':'application/json'}});
 };
 const mount=document.querySelector('main'),root=createRoot(mount);
 const start=performance.now();
 const observer=new dom.window.MutationObserver(()=>{
  const items=mount.querySelectorAll('.duel-list li');
  if([...items].some(item=>/Comienza en unos segundos|En juego/.test(item.textContent))&&firstCommit===null)firstCommit=performance.now()-start;
  if(items.length>1&&historyCommit===null)historyCommit=performance.now()-start;
 });
 observer.observe(mount,{childList:true,subtree:true});
 try{
  await act(async()=>root.render(React.createElement(Profiler,{id:'arena',onRender:(_id,_phase,actual)=>renderMs+=actual},
   React.createElement(Component,{accountId:'a',openFriends:()=>{}}))));
  const stop=performance.now()+2000;
  while(historyCommit===null&&performance.now()<stop)await act(async()=>await new Promise(r=>setTimeout(r,5)));
  assert.ok(firstCommit!==null,'Arena did not render active duel: '+calls.join(', '));
  assert.ok(historyCommit!==null,'Arena did not render initial history: '+calls.join(', '));
  return {firstCommit,renderMs,historyCommit,calls};
 }finally{
  observer.disconnect();await act(async()=>root.unmount());dom.window.close();Object.assign(globalThis,previous);
 }
}

async function main(){
 const report={runtime:process.version,engine:dbModule?'Miniflare local D1 + JSDOM':'Node SQLite + JSDOM',runs:rounds,sizes:fixtures,results:[]};
 const v=await importFrom(roots[0],'server/duel-bank.js');
 const items=v.questions.slice(0,40).map((q,i)=>({...q,id:'bench-'+i}));
 const questionLib={items,library:{byId:new Map(items.map(q=>[q.id,q])),topics:[{id:'mixto',count:40,label:'Mixto'}],idsFor:()=>items.map(q=>q.id)}};
 for(const [i,root] of roots.entries()){
  if(process.env.DUEL_BASELINE_ONLY&&i===1)continue;
  const optimized=i===1,{duelRequest}=await importFrom(root,'server/duels.js');
  const {groupDuelRequest}=await importFrom(root,'server/group-duels.js');
  const Component=await loadUI(root);
  for(const n of fixtures){
   const db=await factory(root,n,duelRequest,questionLib);
   try{
    const arena='/api/duels',group='/api/group-duels';
    const requests=[['soloActive',arena+(optimized?'?scope=active':''),duelRequest],['groupActive',group+(optimized?'?scope=active':''),groupDuelRequest],
     ...(optimized?[['soloHistory',arena+'?scope=history',duelRequest],['groupHistory',group+'?scope=history',groupDuelRequest]]:[])];
    const table={};
    for(const [name,path,handler] of requests){
     await db.api(path,handler);
     const samples=[];
     for(let tries=0;tries<rounds;tries++){
      global.gc?.();const mem=process.memoryUsage().heapUsed;
      const {body,...r}=await db.api(path,handler);
      const data=JSON.parse(body);
      samples.push({...r,heapDeltaKiB:(process.memoryUsage().heapUsed-mem)/1024,items:(data.duels||data.rooms)?.length??null});
     }
     table[name]=Object.fromEntries(Object.keys(samples[0]).map(k=>[k,median(samples.map(s=>s[k]))]));
    }
    const uis=[];for(let j=0;j<5;j++)uis.push(await measureUI(Component,db,optimized));
    report.results.push({base:execFileSync('git',['rev-parse','--short','HEAD'],{cwd:root,encoding:'utf8'}).trim(),n,endpoints:table,
     ui:Object.fromEntries(['firstCommit','historyCommit','renderMs'].map(k=>[k,median(uis.map(u=>u[k]))])),
     clientCalls:uis[0].calls,plans:n===10000?[...db.plans.values()]:undefined});
    console.error((optimized?'after':'before')+' '+n+' completed');
   }finally{await db.close();}
  }
 }
 console.log(JSON.stringify(report,null,2));
}
try{await main();}finally{for(const path of processors)await unlink(path);}
