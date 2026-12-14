import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {createSyncCoordinator,mergeStates,requestSync} from '../src/core/sync.js';
import {syncRequest} from '../server/sync.js';
import {createLibraryLearningState,librarySessionSnapshot} from '../src/core/libraryLearning.js';
test('two devices combine attempts exactly once and replay FSRS',async()=>{
 const base={schemaVersion:1,questions:[{id:'q'}],attempts:[],cards:{},settings:{retention:.9}};
 const a={id:'a',questionId:'q',rating:3,retention:.9,at:'2026-12-01T12:00:00Z'};
 const b={...a,id:'b',rating:1,at:'2026-12-02T12:00:00Z'};
 const left={...base,attempts:[a]},right={...base,attempts:[b]};
 const merged=await mergeStates(left,right);
 assert.equal(merged.attempts.length,2);assert.equal(merged.cards.q.reps,2);
 const repeated=await mergeStates(merged,left);assert.equal(repeated.attempts.length,2);assert.deepEqual(repeated.cards,merged.cards);
});
test('Library learning sync merges active session checkpoints and retrospective confidence without a second FSRS event',async()=>{
 const learning=createLibraryLearningState('same-session'),session={fromLibrary:true,mode:'exam',queue:['q'],index:0,attemptId:'attempt',learning};
 const base={schemaVersion:1,questions:[{id:'q'}],cards:{},rapidRuns:[],settings:{retention:.9},settingsUpdatedAt:'2026-12-11T09:00:00.000Z'};
 const attempt={id:'attempt',questionId:'q',at:'2026-12-11T09:00:00.000Z',mode:'exam',confidence:null,answerText:'',reasoning:'',selected:1,correct:false,answerKey:0,written:null,rating:1,seconds:4};
 const local={...base,attempts:[{...attempt,retrospectiveConfidence:'verySure',retrospectiveConfidenceAt:'2026-12-11T10:00:00.000Z',optionOrder:[1,0,2,3],reevaluationOptionOrder:[0,3,1,2],reevaluatedAt:'2026-12-11T10:00:00.000Z'}],settings:{...base.settings,libraryStudySession:librarySessionSnapshot(session,4,'2026-12-11T10:00:00.000Z')}};
 const remote={...base,settingsUpdatedAt:'2026-12-11T10:30:00.000Z',attempts:[attempt],settings:{...base.settings,libraryStudySession:librarySessionSnapshot(session,5,'2026-12-11T10:30:00.000Z')}};
 const merged=await mergeStates(local,remote);
 assert.equal(merged.settings.libraryStudySession.revision,5);
 assert.equal(merged.attempts.length,1);
 assert.equal(merged.attempts[0].retrospectiveConfidence,'verySure');
 assert.deepEqual(merged.attempts[0].optionOrder,[1,0,2,3]);
 assert.deepEqual(merged.attempts[0].reevaluationOptionOrder,[0,3,1,2]);
 assert.equal(merged.cards.q.reps,1);
});
function database(){
 const sqlite=new DatabaseSync(':memory:');sqlite.exec(readFileSync('drizzle/0001_sync.sql','utf8'));sqlite.exec(readFileSync('drizzle/0006_sync_progress.sql','utf8'));
 const DB={prepare(q){return{bind(...v){const s=sqlite.prepare(q);return{run:async()=>({meta:s.run(...v)}),first:async()=>s.get(...v),all:async()=>({results:s.all(...v)})};}};},batch:async statements=>{const results=[];for(const s of statements)results.push(await s.run());return results;}};
 return {DB,sqlite};
}
test('server isolates accounts and rejects stale versions without losing data',async()=>{
 const {DB}=database();
 const call=(uid,body)=>syncRequest(new Request('https://example.org/api/sync',{method:body?'POST':'GET',headers:{Origin:'https://example.org'},body:body?JSON.stringify(body):undefined}),{DB},uid);
 const data={schemaVersion:1,questions:[{id:'q',image:'x'.repeat(220000)}],attempts:[],cards:{},settings:{retention:.9}};
 assert.equal((await call('a',{version:null,data})).status,200);
 assert.equal((await call('a',{version:null,data:{...data,questions:[]}})).status,409);
 assert.deepEqual((await (await call('a')).json()).data,data);
 assert.equal((await (await call('b')).json()).data,null);
});

test('a library larger than 12 MB syncs without dropping attempts, notes or images',async()=>{
 const {DB,sqlite}=database();
 const origin='https://example.org';
 const send=(uid)=>(path,options={})=>{
  const headers=new Headers(options.headers);headers.set('Origin',origin);
  return syncRequest(new Request(origin+path,{...options,headers}),{DB},uid);
 };
 const first=send('cris-test'), second=send('cris-test');
 const image='data:image/jpeg;base64,'+randomBytes(2_600_000).toString('base64');
 const data={schemaVersion:1,revision:7,questions:Array.from({length:4},(_,i)=>({id:'q'+i,image,stem:'Prueba · ñ · 🩺 '+i,notes:'nota'})),attempts:[{id:'a',questionId:'q0',rating:3,at:'2026-12-01T12:00:00Z'}],cards:{q0:{reps:1}},settings:{retention:.93}};
 assert.ok(Buffer.byteLength(JSON.stringify(data))>12_000_000);
 const old=await first('/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:null,data})});
 assert.equal(old.status,413);
 const {version}=await requestSync({version:null,data},first);
 assert.ok(version);
 assert.ok(sqlite.prepare('SELECT count(*) AS n FROM sync_parts WHERE uid=?').get('cris-test').n>6);
 const fromSecond=await requestSync(null,second);
 assert.equal(fromSecond.version,version);
 assert.deepEqual(fromSecond.data,data);
 const fromOldBrowser=await (await second('/api/sync')).json();
 assert.deepEqual(fromOldBrowser,fromSecond);
 assert.deepEqual(await requestSync(null,send('another-test-user')),{version:null,data:null});
 await assert.rejects(requestSync({version:null,data},first),{status:409});
 assert.equal((await requestSync(null,second)).version,version);
});

test('excessive expanded size and invalid gzip leave the current cloud copy intact',async()=>{
 const {DB}=database(),origin='https://example.org';
 const send=(path,options={})=>{
  const headers=new Headers(options.headers);headers.set('Origin',origin);
  return syncRequest(new Request(origin+path,{...options,headers}),{DB},'limit-test');
 };
 const data={schemaVersion:1,questions:[{id:'q'}],attempts:[],cards:{},settings:{retention:.9}};
 const {version}=await requestSync({version:null,data},send);
 const invalid=await send('/api/sync',{method:'POST',headers:{'Content-Type':'application/gzip','X-Pathomaster-Sync-Version':version},body:'not gzip'});
 assert.equal(invalid.status,400);
 const huge={...data,questions:[{id:'q',image:'x'.repeat(36_010_000)}]};
 await assert.rejects(requestSync({version,data:huge},send),{status:413});
 assert.deepEqual(await requestSync(null,send),{version,data});
});

test('progress remains private and merges across devices even if the library cannot upload',async()=>{
 const {DB,sqlite}=database(),origin='https://example.org';
 let libraryPosts=0,clock=0,blocked=true;
 const call=uid=>(path,options={})=>{
  const headers=new Headers(options.headers);headers.set('Origin',origin);
  const progress=path==='/api/sync-progress';
  if(!progress&&options.method==='POST'){
   libraryPosts++;
   if(blocked)return Response.json({error:'too large'},{status:413});
  }
  return syncRequest(new Request(origin+path,{...options,headers}),{DB},uid,{progress});
 };
 const setup=(id,attemptId,at)=>{
  let local={schemaVersion:1,revision:1,questions:[{id,updatedAt:'2026-12-01',image:'private local material'}],attempts:[{id:attemptId,questionId:id,rating:3,at}],cards:{},settings:{retention:.9}};
  const sync=createSyncCoordinator({load:async()=>local,save:async data=>(local={...data,revision:local.revision+1}),now:()=>clock,
   readWrite:(body,_unused,route)=>requestSync(body,call('account-a'),route)});
  return {sync,update:attempt=>{local={...local,revision:local.revision+1,attempts:[...local.attempts,attempt]};}};
 };
 const a=setup('book-a','a','2026-12-01T09:00:00Z'),b=setup('book-b','b','2026-12-02T09:00:00Z');
 const first=await a.sync();
 assert.equal(first.libraryError.status,413);
 assert.equal(first.progressError,undefined);
 assert.equal(libraryPosts,1);
 const second=await b.sync();
 assert.equal(second.libraryError.status,413);
 assert.deepEqual(second.data.attempts.map(x=>x.id),['a','b']);
 assert.deepEqual(second.data.questions.map(x=>x.id),['book-b']);
 assert.equal(second.data.cards['book-a'].reps,1);
 a.update({id:'c',questionId:'book-a',rating:3,at:'2026-12-03T09:00:00Z'});
 const third=await a.sync();
 assert.deepEqual(third.data.attempts.map(x=>x.id),['a','b','c']);
 assert.deepEqual(third.data.questions.map(x=>x.id),['book-a']);
 assert.equal(libraryPosts,2,'the blocked upload does not repeat on every attempt');
 const cloud=await requestSync(null,call('account-a'),'/api/sync-progress');
 assert.deepEqual(cloud.data.questions,[]);
 assert.equal('baseline' in cloud.data,false);
 assert.deepEqual(await requestSync(null,call('account-b'),'/api/sync-progress'),{version:null,data:null});
 assert.equal(sqlite.prepare('SELECT count(DISTINCT version) AS n FROM sync_progress_parts WHERE uid=?').get('account-a').n,1);
 blocked=false;clock=120_001;
 const recovered=await a.sync();
 assert.equal(recovered.libraryError,undefined);
 assert.equal(libraryPosts,3);
 assert.deepEqual((await b.sync()).data.questions.map(x=>x.id).sort(),['book-a','book-b']);
});

test('legacy cloud activity is copied into the separate progress channel before it is relied on',async()=>{
 const {DB}=database(),origin='https://example.org';
 const send=(path,options={})=>{
  const headers=new Headers(options.headers);headers.set('Origin',origin);
  return syncRequest(new Request(origin+path,{...options,headers}),{DB},'owner',{progress:path==='/api/sync-progress'});
 };
 const base={schemaVersion:1,revision:1,questions:[{id:'legacy-question'}],attempts:[],cards:{},settings:{retention:.9}};
 const legacy={...base,attempts:[{id:'legacy-attempt',questionId:'legacy-question',rating:3,at:'2026-12-01T00:00:00Z'}]};
 await requestSync({version:null,data:legacy},send);
 let local=base;
 const sync=createSyncCoordinator({load:async()=>local,save:async state=>(local={...state,revision:local.revision+1}),readWrite:(body,_unused,route)=>requestSync(body,send,route)});
 const result=await sync();assert.equal(result.progressError,undefined);assert.equal(result.libraryError,undefined);
 const progress=await requestSync(null,send,'/api/sync-progress');
 assert.deepEqual(progress.data.attempts,legacy.attempts);
 const rejected=await send('/api/sync-progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:progress.version,data:legacy})});
 assert.equal(rejected.status,400);
 assert.deepEqual((await requestSync(null,send,'/api/sync-progress')).data.questions,[]);
});

test('a 503 saving the library keeps the remote questions locally and pauses repeat uploads while progress still syncs',async()=>{
 let now=0,privateWrites=0;
 const base={schemaVersion:1,revision:1,questions:[{id:'q'}],attempts:[],cards:{},settings:{retention:.9}};
 let local=base, progress=null;
 const cloud={...base,questions:[{id:'remote'}]};
 const sync=createSyncCoordinator({now:()=>now,load:async()=>local,save:async data=>(local={...data,revision:local.revision+1}),readWrite:async(body,_unused,route)=>{
  if(route==='/api/sync-progress'){if(body)progress=body.data;return {version:'progress',data:progress};}
  if(!body)return {version:'library',data:cloud};
  privateWrites++;throw Object.assign(Error('No se pudo guardar'),{status:503});
 }});
 const received=await sync();
 assert.equal(received.libraryError.status,503);
 assert.deepEqual(received.data.questions.map(q=>q.id).sort(),['q','remote']);
 local={...local,revision:local.revision+1,attempts:[{id:'a',questionId:'q',rating:3,at:'2026-12-01T12:00:00Z'}]};
 assert.equal((await sync()).progressError,undefined);
 assert.equal(progress.attempts.length,1);
 assert.equal(privateWrites,1);
 now=120_001;await sync();
 assert.equal(privateWrites,2);
});

test('study progress alone never rewrites an existing library backup',async()=>{
 let local={schemaVersion:1,revision:1,questions:[{id:'q'}],attempts:[],cards:{},settings:{retention:.9}};
 let progress=null, library=structuredClone(local),writes=0;
 const sync=createSyncCoordinator({load:async()=>local,save:async data=>(local={...data,revision:local.revision+1}),readWrite:async(body,_unused,route)=>{
  if(route==='/api/sync-progress'){if(body)progress=body.data;return {version:'progress',data:progress};}
  if(body){library=body.data;writes++;}
  return {version:'library',data:library};
 }});
 local={...local,revision:2,attempts:[{id:'a',questionId:'q',rating:3,at:'2026-12-01T12:00:00Z'}]};
 assert.equal((await sync()).libraryError,undefined);
 assert.equal(writes,0);
 assert.equal(progress.attempts.length,1);
 local={...local,revision:local.revision+1,questions:[...local.questions,{id:'new-q'}]};
 assert.equal((await sync()).libraryError,undefined);
 assert.equal(writes,1);
 assert.deepEqual(library.questions.map(q=>q.id),['q','new-q']);
});

test('a conditional backup check reads only the account head when the revision is unchanged',async()=>{
 const {DB}=database(),queries=[];
 const env={DB:{prepare(sql){queries.push(sql);return DB.prepare(sql);},batch:s=>DB.batch(s)}};
 const start={schemaVersion:1,questions:[{id:'q'}],attempts:[],cards:{},settings:{}};
 const url='https://example.org/api/sync';
 const push=await syncRequest(new Request(url,{method:'POST',headers:{Origin:'https://example.org'},body:JSON.stringify({version:null,data:start})}),env,'account-a');
 const {version}=await push.json();assert.ok(version);
 queries.length=0;
 const req=new Request(url,{headers:{'If-None-Match':'"'+version+'"'}});
 const unchanged=await syncRequest(req,env,'account-a');
 assert.equal(unchanged.status,304);
 assert.equal(queries.length,1);
 assert.doesNotMatch(queries[0],/JOIN|sync_parts/);
 const other=await syncRequest(req,env,'account-b');
 assert.notEqual(other.status,304);
});

test('saving a newer library retires exactly the superseded backup and leaves other in-flight versions intact',async()=>{
 const {DB,sqlite}=database();
 const uid='test',origin='https://example.org';
 const write=(version,label)=>syncRequest(new Request(origin+'/api/sync',{method:'POST',headers:{Origin:origin},body:JSON.stringify({version,data:{schemaVersion:1,questions:[{id:label}],attempts:[],cards:{},settings:{}}})}),{DB},uid);
 const first=await write(null,'a');const {version}=await first.json();
 sqlite.prepare('INSERT INTO sync_parts(uid,version,part,content) VALUES(?,?,?,?)').run(uid,'another-staged',0,'not active');
 const next=await write(version,'b');assert.equal(next.status,200);
 assert.deepEqual(sqlite.prepare('SELECT content FROM sync_parts WHERE uid=? AND version=?').all(uid,version),[]);
 assert.equal(sqlite.prepare('SELECT count(*) AS n FROM sync_parts WHERE uid=? AND version=?').get(uid,'another-staged').n,1);
 const latest=await syncRequest(new Request(origin+'/api/sync'),{DB},uid);
 assert.equal((await latest.json()).data.questions[0].id,'b');
});

test('progress uses compression well below one megabyte',async()=>{
 const data={schemaVersion:1,questions:[],attempts:[{note:'x'.repeat(90_000)}],cards:{},settings:{}};
 await requestSync({version:null,data},async(path,options)=>{
  assert.equal(path,'/api/sync-progress');assert.equal(options.headers['Content-Type'],'application/gzip');
  assert.ok(options.body.size<2000);return Response.json({version:'accepted'});
 },'/api/sync-progress');
});

test('when SQL writes fail, both backup channels recover via private object storage without altering legacy copies',async()=>{
 const {DB,sqlite}=database(),objects=new Map();
 const encoder=new TextEncoder();
 const origin='https://example.org';
 const progressPath='/api/sync-progress',libraryPath='/api/sync';
 const backups={
  async head(k){const r=objects.get(k);return r&&{httpEtag:r.httpEtag,customMetadata:r.customMetadata};},
  async get(k,{range}){const r=objects.get(k);return r&&{...r,body:new Blob([r.bytes.slice(range.offset)]).stream()};},
  async put(k,blob,{onlyIf,customMetadata}){
   const bytes=new Uint8Array(await blob.arrayBuffer()),prior=objects.get(k);
   if(onlyIf.get('If-None-Match')==='*'&&prior)return null;
   if(onlyIf.has('If-Match')&&onlyIf.get('If-Match')!==prior?.httpEtag)return null;
   const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
   const httpEtag='"'+Buffer.from(digest).toString('hex')+'"';
   const current=objects.get(k);
   if((onlyIf.get('If-Match')||null)!==(current?.httpEtag??null))return null;
   objects.set(k,{bytes,httpEtag,customMetadata});
   return {httpEtag,customMetadata};
  }
 };
 const legacy={DB};
 let dbWrites=0;
 const readOnlyDB={prepare(q){const result=DB.prepare(q);return{bind(...v){const statement=result.bind(...v);return {...statement,run:async()=>{dbWrites++;throw Error('D1_ERROR: Exceeded maximum DB size');}};}};},batch:async()=>{dbWrites++;throw Error('D1_ERROR: Exceeded maximum DB size');}};
 const recovery={DB:readOnlyDB,SYNC_BACKUPS:backups};
 const seed=(questions,attempts=[])=>({schemaVersion:1,questions,attempts,cards:{},settings:{garden:{}}});
 const request=(env,path,uid,body=null,headers={})=>syncRequest(new Request(origin+path,{method:body?'POST':'GET',headers:{Origin:origin,...headers},
  body:body?JSON.stringify(body):undefined}),env,uid,{progress:path===progressPath});
 const oldA={id:'before',questionId:'old-q',correct:true,retrospectiveConfidence:'sure',gardenGrowth:true};
 const oldLib=seed([{id:'old-q',notes:'old legacy'}]),oldProg=seed([],[oldA]);
 const legacyLib=await (await request(legacy,libraryPath,'a',{version:null,data:oldLib})).json();
 const legacyProg=await (await request(legacy,progressPath,'a',{version:null,data:oldProg})).json();
 const frozenLib=sqlite.prepare('SELECT * FROM sync_parts ORDER BY uid,version,part').all();
 const frozenProg=sqlite.prepare('SELECT * FROM sync_progress_parts ORDER BY uid,version,part').all();
 assert.deepEqual((await (await request(recovery,libraryPath,'a')).json()).data,oldLib,'read legacy before first object write');
 const packedData={...oldProg,attempts:[oldA,{id:'after',questionId:'new-q',correct:false,confidence:40}],cards:{'old-q':{reps:2}},settings:{garden:{plantClaims:{rose:{earnedAt:1,claimedAt:2}}}}};
 const packed=await requestSync({version:legacyProg.version,data:{...packedData,attempts:[...packedData.attempts,{id:'large',questionId:'new-q',answerText:'x'.repeat(90_000)}]}},
  (path,opt)=>syncRequest(new Request(origin+path,{...opt,headers:{Origin:origin,...opt.headers}}),recovery,'a',{progress:true}),progressPath);
 assert.ok(packed.version);
 const result=await requestSync(undefined,(path,opt)=>syncRequest(new Request(origin+path,opt),recovery,'a',{progress:true}),progressPath);
 assert.equal(result.version,packed.version);
 assert.deepEqual(result.data.attempts[0],oldA);
 assert.deepEqual(result.data.cards,packedData.cards);
 assert.deepEqual(result.data.settings,packedData.settings);
 const uncompressedReader=await (await request(recovery,progressPath,'a')).json();
 assert.deepEqual(uncompressedReader.data,result.data,'older clients read the same compressed progress as JSON');
 const newer=seed([{id:'old-q',notes:'kept'},{id:'new-q'}]);
 const writes=await Promise.all([request(recovery,libraryPath,'a',{version:legacyLib.version,data:newer}),
  request(recovery,libraryPath,'a',{version:legacyLib.version,data:oldLib})]);
 assert.deepEqual(writes.map(r=>r.status).sort(),[200,409]);
 const current=await (await request(recovery,libraryPath,'a')).json();
 assert.equal((await request(recovery,libraryPath,'a',null,{'If-None-Match':'"'+current.version+'"'})).status,304);
 assert.deepEqual(await (await request(recovery,libraryPath,'b')).json(),{version:null,data:null});
 assert.equal((await request({...recovery,SYNC_BACKUPS:{get:async()=>{throw Error('transient');}}},libraryPath,'a')).status,503,'never serve stale SQL when object storage is down');
 assert.deepEqual(sqlite.prepare('SELECT * FROM sync_parts ORDER BY uid,version,part').all(),frozenLib);
 assert.deepEqual(sqlite.prepare('SELECT * FROM sync_progress_parts ORDER BY uid,version,part').all(),frozenProg);
 assert.equal(dbWrites,0);
});

test('a Garden save during library sync queues a new progress upload',async()=>{
 const time='2026-12-11T21:00:00Z';
 const questions=Array.from({length:145},(_,i)=>({id:'bas-'+i,book:'ENAM 2025',chapter:'16',chapterTitle:'Ciencias Básicas',options:['A','B'],answer:0}));
 const attempt=i=>({id:'attempt-'+i,questionId:questions[i].id,at:time,rating:3,correct:true});
 const base={schemaVersion:1,revision:1,questions,cards:{},attempts:questions.slice(0,55).map((_,i)=>attempt(i)),settings:{retention:.9}};
 let state=structuredClone(base),cloud=null,uploads=[],libraryReads=0,release,started;
 const waiting=new Promise(r=>{started=r;});
 const latch=new Promise(r=>{release=r;});
 const sync=createSyncCoordinator({load:async()=>state,save:async data=>state={...data,revision:state.revision+1},readWrite:async(body,_,route)=>{
  if(route==='/api/sync'){
   if(!body){libraryReads++;started();await latch;}
   return {version:'lib',data:base};
  }
  if(body){cloud=structuredClone(body.data);uploads.push(cloud.attempts.length);return {version:'p'+uploads.length};}
  return {version:cloud?'p'+uploads.length:null,data:cloud};
 }});
 const first=sync();await waiting;
 state={...state,revision:state.revision+1,attempts:[...state.attempts,...questions.slice(55,60).map((_,i)=>attempt(i+55))]};
 const latest=sync({afterGardenSave:true});release();
 const result=await latest;await first;
 assert.ok(libraryReads<=2,'only the existing revision check can resend the library request');
 assert.equal(cloud.attempts.length,60);assert.equal(result.data.attempts.length,60);
 assert.equal(new Set(cloud.attempts.map(a=>a.id)).size,60);
 const {buildProgressGarden}=await import('../src/core/progressGarden.js');
 const {gardenEnamReviews,gardenEnamQueue}=await import('../src/core/gardenEnamReview.js');
 let reopened=structuredClone(base);
 const otherDevice=createSyncCoordinator({load:async()=>reopened,save:async data=>reopened={...data,revision:reopened.revision+1},readWrite:async(body,_,route)=>
  route==='/api/sync'?{version:'lib',data:base}:{version:'p'+uploads.length,data:cloud}});
 await otherDevice();
 const rows=buildProgressGarden(reopened,{now:new Date('2026-12-12')});
 assert.equal(rows[0].covered,60);
 const next=gardenEnamQueue(gardenEnamReviews(reopened,rows).get(rows[0].key));
 assert.equal(next.length,5);
 assert.ok(next.every(id=>!cloud.attempts.some(a=>a.questionId===id)));
});

test('a rejected progress upload still retains the union of safe local and received answers',async()=>{
 const q={id:'q'},shared={schemaVersion:1,revision:1,questions:[q],cards:{},settings:{retention:.9}};
 const attempt=(id,at)=>({id,questionId:q.id,at,rating:3,correct:true});
 const first=attempt('a','2026-12-10T20:00:00Z'),second=attempt('b','2026-12-11T20:00:00Z');
 let local={...shared,attempts:[first]};
 const sync=createSyncCoordinator({load:async()=>local,save:async data=>local={...data,revision:local.revision+1},readWrite:async(body,_,route)=>{
  if(route==='/api/sync')return {version:'lib',data:{...shared,attempts:[]}};
  if(body)throw Object.assign(Error('progreso pendiente'),{status:503});
  return {version:'p',data:{...shared,questions:[],attempts:[second]}};
 }});
 const result=await sync();
 assert.equal(result.progressError.status,503);
 assert.deepEqual(result.data.attempts.map(a=>a.id),['a','b']);
});
