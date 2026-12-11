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
 const local={...base,attempts:[{...attempt,retrospectiveConfidence:'verySure',retrospectiveConfidenceAt:'2026-12-11T10:00:00.000Z'}],settings:{...base.settings,libraryStudySession:librarySessionSnapshot(session,4,'2026-12-11T10:00:00.000Z')}};
 const remote={...base,settingsUpdatedAt:'2026-12-11T10:30:00.000Z',attempts:[attempt],settings:{...base.settings,libraryStudySession:librarySessionSnapshot(session,5,'2026-12-11T10:30:00.000Z')}};
 const merged=await mergeStates(local,remote);
 assert.equal(merged.settings.libraryStudySession.revision,5);
 assert.equal(merged.attempts.length,1);
 assert.equal(merged.attempts[0].retrospectiveConfidence,'verySure');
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
