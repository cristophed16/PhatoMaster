import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {duelRequest} from '../server/duels.js';
import {questions} from '../server/duel-bank.js';
import worker from '../server/index.js';
import {duelMistakes} from '../src/core/duelMistakes.js';
function setup(){
 const db=new DatabaseSync(':memory:');
 for(const f of ['0000_friends','0001_sync','0002_duels','0003_duel_moves','0004_duel_wildcard'])db.exec(readFileSync('drizzle/'+f+'.sql','utf8'));
 for(const [uid,alias] of [['a','Cris'],['b','Rival'],['c','Invitado ajeno']])db.prepare('INSERT INTO profiles(uid,alias) VALUES(?,?)').run(uid,alias);
 db.exec("INSERT INTO friendships VALUES('a','b')");
 const statements=[];
 const DB={prepare(q){statements.push(q);return {bind(...args){const s=db.prepare(q);return {run:()=>({meta:s.run(...args)}),first:()=>s.get(...args),all:()=>({results:s.all(...args)})};}}}};
 const createRequest=(b,path='',origin='https://example.org',uid)=>new Request('https://example.org/api/duels'+path,{method:b?'POST':'GET',headers:{Origin:origin,'Content-Type':'application/json',...(uid?{'oai-authenticated-user-id':uid}:{})},body:b?JSON.stringify(b):undefined});
 const call=(uid,time,b,path='',origin,scope)=>duelRequest(createRequest(b,path,origin,uid),{DB},uid,time,scope);
 const correct=(id,t)=>{const e=JSON.parse(db.prepare('SELECT round FROM duels WHERE id=?').get(id).round).entries[t];return e.opts.indexOf(questions[e.i].answer);};
 const open=async(time=1000)=>{const r=await call('a',time,{action:'create',friend:'b',duration:60});assert.equal(r.status,201);return (await r.json()).id;};
 const play=async(time=1000)=>{const id=await open(time);const result=await call('b',time,{action:'accept',id});assert.equal(result.status,200);return id;};
 return {db,DB,createRequest,call,correct,open,play,statements};
}
async function assertLobbyResult(call,id,time,hostResult,guestResult){
 for(const [uid,expected] of [['a',hostResult],['b',guestResult]]){
  const {duels}=await (await call(uid,time)).json();
  const match=duels.find(d=>d.id===id);
  assert.ok(match);
  assert.equal(match.result,expected);
  for(const field of ['winner','players','rival','review','timeline','question','opponentUid']){
   assert.equal(Object.hasOwn(match,field),false,'Lobby must not include '+field);
  }
 }
}
test('duels are private to friends; only the invitee can accept and both clocks are identical',async()=>{
 const {call,DB,createRequest,open}=setup();
 assert.equal((await worker.fetch(createRequest(),{DB})).status,401);
 assert.equal((await call('a',1000,{action:'create',friend:'c',duration:60})).status,409);
 assert.equal((await call('a',1000,{action:'create',friend:'b',duration:20})).status,400);
 assert.equal((await call('a',1000,{action:'create',friend:'b',duration:60},'','https://other.org')).status,403);
 const id=await open();
 await assertLobbyResult(call,id,1001,undefined,undefined);
 assert.equal((await call('b',1001,{action:'create',friend:'a',duration:60})).status,409);
 assert.equal((await call('c',1001,null,'?id='+id)).status,404);
 assert.deepEqual(await (await call('c',1001)).json(),{duels:[]});
 assert.equal((await call('a',1002,{action:'accept',id})).status,403);
 const start=await (await call('b',1003,{action:'accept',id})).json();
 assert.equal(start.state,'countdown');assert.equal(start.starts,6003);assert.equal(start.ends,66003);
 assert.equal(start.question,undefined);
 const a=await (await call('a',6003,null,'?id='+id)).json();
 const b=await (await call('b',6003,null,'?id='+id)).json();
 assert.deepEqual(a.question,b.question);
 assert.equal(a.opponentUid,'b');assert.equal(b.opponentUid,'a');
 await assertLobbyResult(call,id,6003,undefined,undefined);
 assert.deepEqual(Object.keys(a.question),['token','questionId','prompt','options','level']);
 assert.equal(a.review,undefined);assert.equal(a.players,undefined);
});
test('elimination overrides raw score; duplicate/stale answers and late answers are rejected',async()=>{
 const {call,correct,play}=setup();const id=await play();const end=66000;
 const pick=(uid,t,choice,now=6200)=>call(uid,now,{action:'answer',id,token:t,choice});
 const res=await Promise.all([pick('a',0,correct(id,0)),pick('a',0,correct(id,0)),pick('b',0,correct(id,0))]);
 assert.deepEqual(res.map(x=>x.status).sort(),[200,200,409]);
 for(let i=1;i<=4;i++)assert.equal((await pick('a',i,correct(id,i))).status,200);
 for(let i=5;i<=7;i++)assert.equal((await pick('a',i,(correct(id,i)+1)%4)).status,200);
 const a=await (await call('a',8000,null,'?id='+id)).json();
 assert.equal(a.self.eliminated,true);assert.equal(a.self.correct,5);assert.equal(a.question,undefined);
 assert.equal((await pick('a',8,correct(id,8))).status,409);
 assert.equal((await pick('b',1,correct(id,1),end)).status,409);
 const summary=await (await call('b',end,null,'?id='+id)).json();
 assert.equal(summary.winner,'guest');assert.equal(summary.players.guest.correct,1);assert.equal(summary.review.length,1);assert.equal(summary.review[0].selected,summary.review[0].answer);
 await assertLobbyResult(call,id,end,'defeat','victory');
});
test('at the fixed deadline valid players are ranked by correct answers; equal scores tie',async()=>{
 const {call,correct,play}=setup();const id=await play();
 const pick=(u,t)=>call(u,6100,{action:'answer',id,token:t,choice:correct(id,t)});
 await pick('a',0);await pick('a',1);await pick('b',0);
 const done=await (await call('a',66000,null,'?id='+id)).json();
 assert.equal(done.winner,'host');assert.equal(done.review.length,2);
 await assertLobbyResult(call,id,66000,'victory','defeat');
 const second=await play(66001);
 const tie=await (await call('b',131001,null,'?id='+second)).json();
 assert.equal(tie.winner,'tie');
 await assertLobbyResult(call,second,131001,'tie','tie');
});
test('two eliminated players have no winner; pending invitations can expire or be withdrawn',async()=>{
 const {call,correct,open,play}=setup();const id=await play();
 for(const u of ['a','b'])for(let i=0;i<3;i++)assert.equal((await call(u,6100,{action:'answer',id,token:i,choice:(correct(id,i)+1)%4})).status,200);
 const end=await (await call('a',6100,null,'?id='+id)).json();
 assert.equal(end.winner,'none');assert.equal(end.players.guest.errors,3);
 await assertLobbyResult(call,id,6100,'none','none');
 const pending=await open(66001);
 assert.equal((await call('b',3666002,{action:'accept',id:pending})).status,409);
 const next=await open(3666003);
 assert.equal((await (await call('a',3666004,{action:'cancel',id:next})).json()).state,'cancelled');
});

test('one to ten whole minutes are accepted and ten minutes use a full shared server clock',async()=>{
 const {call,correct}=setup();
 const base={action:'create',friend:'b'};
 for(const duration of [0,599,601,660])assert.equal((await call('a',1000,{...base,duration})).status,400);
 for(let minutes=1;minutes<=10;minutes++){
  const r=await call('a',1000,{...base,duration:60*minutes});assert.equal(r.status,201);
  const {id}=await r.json();
  if(minutes<10){assert.equal((await call('a',1000,{action:'cancel',id})).status,200);continue;}
  const started=await (await call('b',1000,{action:'accept',id})).json();
  assert.equal(started.ends-started.starts,600000);
  assert.equal(started.duration,600);
  assert.equal((await call('a',605999,{action:'answer',id,token:0,choice:correct(id,0)})).status,200);
  assert.equal((await call('b',606000,{action:'answer',id,token:0,choice:correct(id,0)})).status,409);
 }
});

test('selectable topics never pull private questions and replay keeps theme and timing',async()=>{
 const {call,db,correct}=setup();
 const catalog=await (await call('a',1000,null,'?catalog=1')).json();
 for(const id of ['mixto','medicina','pediatria','gineco','cirugia','psiquiatria','fisiologia','epidemiologia'])assert.ok(catalog.topics.find(x=>x.id===id)?.count>=12,id);
 assert.ok(catalog.topics.every(x=>Object.keys(x).sort().join(',')==='count,id,label'));
 for(const topic of ['enam-private','crimed','my-upload',{}])
  assert.equal((await call('a',1000,{action:'create',friend:'b',topic,duration:180})).status,400);
 const start=await call('a',1000,{action:'create',friend:'b',topic:'pediatria',duration:180});
 const {id,totalQuestions}=await start.json();assert.equal(start.status,201);assert.ok(totalQuestions>=12);
 const deck=id=>JSON.parse(db.prepare('SELECT round FROM duels WHERE id=?').get(id).round);
 assert.ok(deck(id).entries.every(e=>questions[e.i].topic==='pediatria'));
 assert.equal((await call('b',1000,{action:'rematch',id})).status,409);
 await call('b',1000,{action:'accept',id});
 for(const u of ['a','b'])for(let i=0;i<3;i++)await call(u,6100,{action:'answer',id,token:i,choice:(correct(id,i)+1)%4});
 assert.equal((await call('c',6200,{action:'rematch',id})).status,404);
 const attempts=await Promise.all([call('a',6200,{action:'rematch',id}),call('b',6200,{action:'rematch',id})]);
 assert.deepEqual(attempts.map(x=>x.status).sort(),[201,409]);
 const redo=await attempts.find(r=>r.status===201).json();
 assert.equal(redo.state,'pending');assert.equal(redo.duration,180);assert.equal(redo.topic,'pediatria');assert.notEqual(redo.id,id);
 assert.notEqual(deck(redo.id).entries[0].i,deck(id).entries[0].i);
 assert.ok(deck(redo.id).entries.every(e=>questions[e.i].topic==='pediatria'));
 const guest=attempts[0].status===201?'b':'a';
 await call(guest,7000,{action:'accept',id:redo.id});
 const q1=(await (await call('a',12000,null,'?id='+redo.id)).json()).question;
 const q2=(await (await call('b',12000,null,'?id='+redo.id)).json()).question;
 assert.deepEqual(q1,q2);
});

test('duel question content has original-only indexed topics, unique choices and direct HTTPS sources',()=>{
 const prompts=new Set();
 for(const q of questions){
  assert.equal(typeof q.topic,'string');assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);
  assert.ok(q.options[q.answer]&&q.explanation.trim());assert.ok(!prompts.has(q.prompt));prompts.add(q.prompt);
  assert.equal(new URL(q.source).protocol,'https:');
 }
});

test('only players in a new match that accepted comparison see both answers, only after time is up',async()=>{
 const {call,correct,play}=setup();
 const started=await (await call('a',1000,{action:'create',duration:60,topic:'psiquiatria',friend:'b',shareComparison:true})).json();
 const {id}=started;assert.equal(started.comparison,true);
 assert.equal((await call('b',1000,{action:'accept',id})).status,409);
 assert.equal((await call('b',1000,{action:'accept',id,shareComparison:true})).status,200);
 const choice0=correct(id,0),choice1=correct(id,1),wrong=(choice0+1)%4;
 for(const [uid,token,choice] of [['a',0,choice0],['a',1,choice1],['b',0,wrong]])
   assert.equal((await call(uid,6100,{action:'answer',id,token,choice})).status,200);
 const live=await (await call('b',6100,null,'?id='+id)).json();assert.equal(live.review,undefined);
 assert.equal((await call('c',66000,null,'?id='+id)).status,404);
 const host=await (await call('a',66000,null,'?id='+id)).json();
 const guest=await (await call('b',66000,null,'?id='+id)).json();
 assert.equal(host.review.length,2);assert.equal(guest.review.length,2);
 assert.deepEqual(host.review.map(q=>[q.selected,q.opponentSelected]),[[choice0,wrong],[choice1,null]]);
 assert.deepEqual(guest.review.map(q=>[q.selected,q.opponentSelected]),[[wrong,choice0],[null,choice1]]);
 const legacy=await play(66001);
 assert.equal((await call('a',72000,{action:'answer',id:legacy,token:0,choice:correct(legacy,0)})).status,200);
 const legacyView=await (await call('a',131001,null,'?id='+legacy)).json();
 assert.equal(legacyView.comparison,false);
 assert.equal('opponentSelected' in legacyView.review[0],false);
});

test('live arena exposes rival aggregates and streaks, then highlights a chronological definitive lead',async()=>{
 const {call,correct}=setup();
 const {id}=await (await call('a',1000,{action:'create',duration:60,topic:'fisiologia',friend:'b',shareComparison:true})).json();
 await call('b',1000,{action:'accept',id,shareComparison:true});
 const answer=(u,t,right,now=6100)=>call(u,now,{action:'answer',id,token:t,choice:right?correct(id,t):(correct(id,t)+1)%4});
 await answer('b',0,true);await answer('a',0,true);await answer('a',1,true);await answer('b',1,true);
 await answer('a',2,true);
 await answer('b',2,false);
 const live=await (await call('b',6600,null,'?id='+id)).json();
 assert.equal(live.rival.streak,3);assert.equal(live.rival.correct,3);assert.equal(live.self.streak,0);assert.equal(live.rival.alias,'Cris');assert.equal(live.rival.selected,undefined);assert.equal(live.highlight,undefined);assert.equal(live.review,undefined);
 const end=await (await call('a',66000,null,'?id='+id)).json();
 assert.equal(end.winner,'host');assert.deepEqual(end.highlight,{index:2,side:'host',kind:'lead',prompt:end.review[2].prompt});
});

test('a last life is the decisive move, and old rows without a complete move log still work',async()=>{
 const {call,correct,db}=setup();
 const {id}=await (await call('a',1000,{action:'create',duration:60,friend:'b',shareComparison:true})).json();
 await call('b',1000,{action:'accept',id,shareComparison:true});
 for(let i=0;i<3;i++)await call('b',6100,{action:'answer',id,token:i,choice:(correct(id,i)+1)%4});
 const end=await (await call('a',66000,null,'?id='+id)).json();
 assert.equal(end.winner,'host');assert.deepEqual(end.highlight,{index:2,side:'guest',kind:'last-life',prompt:end.review[2].prompt});
 db.prepare("UPDATE duels SET guest_moves='[]' WHERE id=?").run(id);
 const older=await (await call('a',66000,null,'?id='+id)).json();
 assert.equal(older.winner,'host');assert.equal(older.highlight,null);assert.equal(older.review.length,3);
});

test('Fisiología and Epidemiología are separate choices with disjoint decks',async()=>{
 const {call,db}=setup();
 const {topics}=await (await call('a',1000,null,'?catalog=1')).json();
 assert.equal(topics.find(t=>t.id==='fisiologia').count,19);
 assert.equal(topics.find(t=>t.id==='epidemiologia').count,13);
 assert.ok(!topics.some(t=>t.id==='basicas'));
 assert.equal((await call('a',1000,{action:'create',duration:60,friend:'b',topic:'basicas'})).status,400);
 for(const topic of ['fisiologia','epidemiologia']){
  const r=await call('a',1000,{action:'create',duration:600,friend:'b',topic});
  assert.equal(r.status,201);
  const {id}=await r.json(),deck=JSON.parse(db.prepare('SELECT round FROM duels WHERE id=?').get(id).round);
  assert.equal(deck.entries.length,topics.find(t=>t.id===topic).count);
  assert.ok(deck.entries.every(e=>questions[e.i].topic===topic));
  await call('a',1000,{action:'cancel',id});
 }
});

test('three correct answers unlock one wildcard per player, hiding two wrong options on that question',async()=>{
 const {call,correct,play}=setup();const id=await play();
 const use=(u,t)=>call(u,6100,{action:'hint',id,token:t});
 const answer=(u,t,choice)=>call(u,6100,{action:'answer',id,token:t,choice});
 assert.equal((await use('a',0)).status,409);
 for(let i=0;i<3;i++)assert.equal((await answer('a',i,correct(id,i))).status,200);
 for(let i=0;i<3;i++)assert.equal((await answer('b',i,correct(id,i))).status,200);
 const concurrent=await Promise.all([use('a',3),use('a',3)]);
 assert.deepEqual(concurrent.map(r=>r.status).sort(),[200,409]);
 const self=await concurrent.find(r=>r.status===200).json();
 const other=await (await call('b',6100,null,'?id='+id)).json();
 assert.equal(self.hint.unlocked,true);assert.equal(self.hint.used,true);assert.equal(self.question.options.filter(o=>o===null).length,2);
 assert.notEqual(self.hint.hidden,correct(id,3));
 assert.equal(other.hint.used,false);assert.equal(other.rival.hint,undefined);
 assert.ok(other.question.options.every(o=>o!==null));
 assert.equal((await answer('a',3,self.hint.hidden)).status,400);
 assert.equal((await answer('a',3,correct(id,3))).status,200);
 const next=await (await call('a',6100,null,'?id='+id)).json();
 assert.ok(next.question.options.every(o=>o!==null));assert.equal(next.hint.used,true);assert.equal(next.hint.hidden,null);
 assert.equal((await use('a',4)).status,409);assert.equal((await use('b',3)).status,200);
 assert.equal((await call('b',66000,{action:'hint',id,token:3})).status,409);
});

test('Any authenticated pair of friends can choose ENAM without exposing other banks or answers',async()=>{
 const {call,db}=setup();
 const ids=Array.from({length:42},(_,i)=>'private-id-'+i);
 const byId=new Map(ids.map((id,i)=>[id,{prompt:'Pregunta reservada código'+i+' muestra'+i+' motivo'+i+' prueba'+i,options:['A'+i,'B'+i,'C'+i,'D'+i],answer:0,explanation:'Razón',source:'https://www.cdc.gov/x',topic:'cirugia',examReference:'ENAM 2022 · Tomo 1, p. 110'}]));
 let loads=0;const loadLibrary=async()=>{loads++;return {byId,topics:[{id:'mixto',label:'Mixto',count:42},{id:'enam-cap-6',label:'Traumatología',count:42,group:'chapter'}],idsFor:()=>ids}};
 const go=(u,t,b,path)=>call(u,t,b,path,undefined,{owner:u==='a',loadLibrary});
 const guestCatalog=await (await go('b',1000,null,'?catalog=1')).json();
 assert.deepEqual(guestCatalog.banks.map(x=>x.id),['original','enam']);assert.equal(loads,1);
 const cat=await (await go('a',1000,null,'?catalog=1')).json();
 assert.deepEqual(cat.banks.map(x=>x.id),['original','enam','crimed']);assert.doesNotMatch(JSON.stringify(cat),/Pregunta reservada|private-id/);
 const create={action:'create',bank:'enam',topic:'enam-cap-6',duration:600,friend:'a',shareBank:true};
 const peerCatalog=await (await go('b',1000,null,'?catalog=1')).json();
 assert.deepEqual(peerCatalog.banks.map(x=>x.id),['original','enam']);
 assert.equal(peerCatalog.banks[1].opponents,undefined);
 assert.doesNotMatch(JSON.stringify(peerCatalog),/Pregunta reservada|private-id/);
 db.exec("INSERT INTO friendships VALUES('b','c')");
 assert.deepEqual((await (await go('c',1000,null,'?catalog=1')).json()).banks.map(x=>x.id),['original','enam']);
 const betweenFriends=await go('b',1000,{...create,friend:'c',shareBank:false});
 assert.equal(betweenFriends.status,201);
 assert.equal((await betweenFriends.json()).bank,'enam');
 assert.equal((await go('a',1000,{...create,friend:'c'})).status,409);
 assert.equal((await go('b',1000,{...create,bank:'crimed'})).status,403);
 assert.equal((await go('a',1000,{...create,friend:'b',bank:'crimed',shareBank:false})).status,400);
 const response=await go('a',1000,{...create,friend:'b',shareComparison:true});
 assert.equal(response.status,201);
 const {id,totalQuestions}=await response.json();assert.equal(totalQuestions,40);
 const raw=db.prepare('SELECT round FROM duels WHERE id=?').get(id).round;
 assert.doesNotMatch(raw,/Pregunta reservada/);
 assert.equal((await go('c',1000,null,'?id='+id)).status,404);
 const pending=await (await go('b',1000,null,'?id='+id)).json();assert.equal(pending.question,undefined);
 await go('b',1000,{action:'accept',id,shareComparison:true});
 const a=await (await go('a',6100,null,'?id='+id)).json(),b=await (await go('b',6100,null,'?id='+id)).json();
 assert.deepEqual(a.question,b.question);assert.match(b.question.prompt,/Pregunta reservada/);
 assert.equal(b.topicLabel,'Traumatología');
 assert.equal(b.question.examReference,undefined);
 assert.equal((await go('b',6200,{action:'answer',id,token:b.question.token,choice:0})).status,200);
 const review=await (await go('b',606000,null,'?id='+id)).json();
 assert.equal(review.review[0].examReference,'ENAM 2022 · Tomo 1, p. 110');
 assert.doesNotMatch(JSON.stringify(b),/private-id|opponentSelected|explanation/);
 const rematch=await go('b',606000,{action:'rematch',id,shareBank:true});
 assert.equal(rematch.status,201);
 const delegated=await rematch.json();
 assert.equal(delegated.bank,'enam');
 assert.deepEqual((await (await go('c',606001,null,'?catalog=1')).json()).banks.map(x=>x.id),['original','enam']);
 db.exec("DELETE FROM friendships WHERE a='a' AND b='b'");
 const afterRevocation=await go('a',606001,null,'?id='+delegated.id);
 assert.equal(afterRevocation.status,404);
 db.exec("DELETE FROM friendships");
 assert.equal((await go('b',6200,null,'?id='+id)).status,404);
});

test('a short duel samples three progressive levels shared by both players',async()=>{
 const {call,correct,db}=setup();
 const {id,totalQuestions}=await (await call('a',1000,{action:'create',duration:60,friend:'b',topic:'epidemiologia'})).json();
 assert.equal(totalQuestions,9);
 const order=JSON.parse(db.prepare('SELECT round FROM duels WHERE id=?').get(id).round).entries;
 assert.deepEqual(order.map(x=>x.level),[1,1,1,2,2,2,3,3,3]);
 assert.equal(new Set(order.map(e=>e.i)).size,9);
 await call('b',1000,{action:'accept',id});
 for(let i=0;i<order.length;i++){
  const [a,b]=await Promise.all(['a','b'].map(async u=>(await (await call(u,6100,null,'?id='+id)).json()).question));
  assert.deepEqual(a,b);assert.equal(a.level,order[i].level);
  await Promise.all(['a','b'].map(u=>call(u,6100,{action:'answer',id,token:i,choice:correct(id,i)})));
 }
});

test('eliminated players practice unanswered items and recover only their own mistakes after the duel',async()=>{
 const {call,correct}=setup();
 const {id}=await (await call('a',1000,{action:'create',duration:600,topic:'epidemiologia',friend:'b',shareComparison:true})).json();
 await call('b',1000,{action:'accept',id,shareComparison:true});
 for(let i=0;i<3;i++)await call('a',6200,{action:'answer',id,token:i,choice:(correct(id,i)+1)%4});
 const get=(u,t)=>call(u,t,null,'?id='+id).then(r=>r.json());
 const waiting=await get('a',306000),other=await get('b',306000);
 assert.equal(waiting.state,'playing');assert.equal(waiting.ends-waiting.serverNow,300000);
 assert.equal(waiting.recovery.length,3);assert.ok(waiting.recovery.every(q=>q.options.length===4&&!q.canRetry));
 const retry=(uid,t,token,choice)=>call(uid,t,{action:'recover',id,token,choice});
 assert.equal((await retry('a',306000,0,correct(id,0))).status,409);
 assert.equal((await retry('c',306000,0,correct(id,0))).status,404);
 await call('b',306001,{action:'answer',id,token:0,choice:correct(id,0)});
 const partial=await get('a',306001);
 assert.deepEqual(partial.recovery.map(q=>q.canRetry),[false,false,false]);
 assert.equal((await retry('b',306001,0,correct(id,0))).status,409);
 assert.equal((await retry('a',306001,1,correct(id,1))).status,409);
 assert.equal((await retry('a',306001,0,correct(id,0))).status,409);
 assert.equal(waiting.studyPractice.phase,'practice');
 assert.equal(waiting.studyPractice.question.index,3);
 assert.deepEqual(Object.keys(waiting.studyPractice.question),['index','prompt','options']);
 assert.equal(other.studyPractice,undefined);
 const study=(u,action,token,choice)=>call(u,306002,{action,id,token,choice});
 assert.equal((await study('b','drillAnswer',0,0)).status,409);
 assert.equal((await study('c','drillAnswer',0,0)).status,404);
 assert.equal((await study('a','drillAnswer',4,0)).status,409);
 for(let i=1;i<4;i++)await call('b',306002,{action:'answer',id,token:i,choice:i===3?(correct(id,i)+1)%4:correct(id,i)});
 assert.equal((await get('a',306002)).studyPractice.total,waiting.studyPractice.total);
 const practice=await get('a',306002);
 assert.equal(practice.studyPractice.phase,'practice');
 assert.equal(practice.studyPractice.question.index,3);
 const picked=correct(id,3);
 const answered=await study('a','practiceAnswer',3,picked);
 assert.equal(answered.status,200);
 assert.equal((await answered.json()).studyPractice.completed,1);
 assert.equal((await study('a','practiceAnswer',3,picked)).status,409);
 assert.equal((await get('a',306003)).studyPractice.completed,1);
 assert.equal((await get('b',306003)).studyPractice,undefined);
 assert.deepEqual((await get('a',306001)).self,waiting.self);
 assert.equal(waiting.question,undefined);assert.equal(waiting.review,undefined);assert.equal(waiting.timeline,undefined);assert.equal(waiting.practice,undefined);
 assert.equal(other.recovery,undefined);assert.ok(other.question);assert.equal(other.timeline,undefined);
 const ended=await get('a',606000);
 assert.equal(ended.winner,'guest');
 assert.equal(ended.studyPractice.completed,1);
 assert.equal(ended.review[3].selected,null);
 assert.equal(ended.review[3].practiceSelected,picked);
 assert.equal((await get('b',606000)).review[3].practiceSelected,undefined);
 assert.equal((await call('a',606001,{action:'answer',id,token:3,choice:picked})).status,409);
 assert.deepEqual(await (await retry('a',606001,0,(correct(id,0)+2)%4)).json(),{correct:false});
 const solved=await (await retry('a',606001,0,correct(id,0))).json();
 assert.equal(solved.correct,true);assert.match(solved.solution.source,/^https:/);
 assert.deepEqual((await get('a',606001)).self,ended.self);
 assert.equal((await get('b',606001)).practice,undefined);
 assert.ok(ended.recovery.every(q=>q.canRetry&&!q.summary&&!q.answer));
 assert.equal((await (await retry('a',606000,1,correct(id,1))).json()).correct,true);
 assert.equal((await get('a',606002)).recovery.find(q=>q.index===1).savedRetry.right,correct(id,1));
 assert.ok(ended.timeline.some(m=>m.kind==='last-life'&&m.side==='host'&&m.index===2));
 assert.equal((await get('b',606000)).recovery.length,1,'el ganador también puede recuperar sus propios errores');
 assert.equal(ended.review[3].recoverySelected,undefined);
 assert.equal((await get('b',606000)).review[3].recoverySelected,undefined);
});

test('each player independently retries only their own duel mistakes until correct',async()=>{
 const {call,correct}=setup();
 const id=(await (await call('a',1000,{action:'create',duration:600,topic:'epidemiologia',friend:'b',shareComparison:true})).json()).id;
 await call('b',1000,{action:'accept',id,shareComparison:true});
 const key=correct(id,0),wrong=(key+1)%4,other=(key+2)%4;
 await call('a',6100,{action:'answer',id,token:0,choice:wrong});
 await call('b',6100,{action:'answer',id,token:0,choice:other});
 const retry=(uid,time,choice,token=0)=>call(uid,time,{action:'recover',id,token,choice});
 const get=(uid,time)=>call(uid,time,null,'?id='+id).then(r=>r.json());
 const end=606001;
 const a=await get('a',end),b=await get('b',end);
 assert.equal(a.jointRecovery,undefined);assert.equal(b.jointRecovery,undefined);
 assert.deepEqual(a.recovery.map(q=>q.index),[0]);assert.deepEqual(b.recovery.map(q=>q.index),[0]);
 assert.equal(a.review[0].recoverySolved,undefined);assert.equal(b.review[0].recoverySolved,undefined);
 const scoreBefore={a:a.self,b:b.self,coins:a.gardenCoins};
 assert.deepEqual(await (await retry('a',end,other)).json(),{correct:false});
 assert.deepEqual((await get('a',end)).recovery[0].savedWrong,[other]);
 const solvedA=await (await retry('a',end,key)).json();
 assert.equal(solvedA.correct,true);assert.match(solvedA.solution.source,/^https:/);
 const afterA=await get('a',end),stillB=await get('b',end);
 assert.equal(afterA.recovery[0].savedRetry.right,key);assert.equal(afterA.review[0].recoverySolved,true);
 assert.equal(stillB.recovery[0].savedRetry,undefined);assert.equal(stillB.review[0].recoverySolved,undefined);
 assert.equal((await retry('b',end,wrong)).status,200);
 const solvedB=await (await retry('b',end,key)).json();assert.equal(solvedB.correct,true);
 const finalA=await get('a',end),finalB=await get('b',end);
 assert.equal(finalB.review[0].recoverySolved,true);
 assert.deepEqual(finalA.self,scoreBefore.a);assert.deepEqual(finalB.self,scoreBefore.b);assert.equal(finalA.gardenCoins,scoreBefore.coins);
});

test('Caso jefe uses its own original three-stage deck and releases new evidence one stage at a time',async()=>{
 const {call,db}=setup();
 const {bossCases}=await import('../server/duel-cases.js');
 const base={action:'create',duration:60,topic:'medicina',friend:'b',mode:'boss',shareComparison:true};
 assert.equal((await call('a',1000,{...base,bank:'crimed'})).status,400);
 assert.equal((await call('a',1000,{...base,topic:'fisiologia'})).status,400);
 const made=await call('a',1000,base);assert.equal(made.status,201);
 const {id,mode,totalQuestions}=await made.json();assert.equal(mode,'boss');assert.equal(totalQuestions,3);
 const deck=JSON.parse(db.prepare('SELECT round FROM duels WHERE id=?').get(id).round);
 const c=bossCases.find(q=>q.id===deck.caseId);assert.equal(c.topic,'medicina');
 const choose=(i,right)=>{const e=deck.entries[i],a=e.opts.indexOf(c.steps[e.i].answer);return right?a:(a+1)%4;};
 await call('b',1000,{action:'accept',id,shareComparison:true});
 const get=uid=>call(uid,6100,null,'?id='+id).then(r=>r.json());
 const [a,b]=await Promise.all([get('a'),get('b')]);assert.deepEqual(a.question,b.question);
 assert.equal(a.question.stage,'Diagnóstico');assert.ok(!JSON.stringify(a).includes(c.steps[1].prompt));
 assert.ok(!JSON.stringify(a).includes(c.steps[0].recovery.notes[1].text));
 assert.equal((await call('a',6100,{action:'answer',id,token:1,choice:choose(1,true)})).status,409);
 const next=await call('a',6100,{action:'answer',id,token:0,choice:choose(0,false)}).then(r=>r.json());
 assert.equal(next.question.stage,'Siguiente paso');assert.equal((await get('b')).question.stage,'Diagnóstico');
 for(let i=1;i<=2;i++)await call('a',6100,{action:'answer',id,token:i,choice:choose(i,false)});
 for(let i=0;i<=2;i++)await call('b',6200,{action:'answer',id,token:i,choice:choose(i,true)});
 const done=await get('a');assert.equal(done.state,'finished');assert.equal(done.winner,'guest');
 assert.equal(done.review.length,3);assert.ok(done.recovery.every(q=>q.canRetry&&!q.miniAnswer));
 assert.equal(done.review[0].optionNotes,undefined);
 const other=await get('b');
 const ordered=deck.entries[0].opts.map(index=>c.steps[0].recovery.notes[index]);
 assert.deepEqual(other.review[0].optionNotes,ordered);
 const redoFirst=await call('a',6201,{action:'recover',id,token:0,choice:choose(0,true)});
 assert.deepEqual((await redoFirst.json()).solution.notes,ordered);
 assert.deepEqual((await get('a')).review[0].optionNotes,ordered);
 const redo=await call('a',6300,{action:'rematch',id,shareComparison:true});
 assert.equal(redo.status,409);assert.match((await redo.json()).error,/inéditas/);
});

test('new wildcard rules accumulate to three, spend one, and keep both clients on the same rules',async()=>{
 const {call,correct}=setup();
 const {id}=await (await call('a',1000,{action:'create',friend:'b',duration:600,topic:'epidemiologia',shareComparison:true,wildcards:true})).json();
 assert.equal((await call('b',1000,{action:'accept',id,shareComparison:true})).status,409);
 const accepted=await call('b',1000,{action:'accept',id,shareComparison:true,wildcards:true});
 assert.equal(accepted.status,200);
 const answer=(token)=>call('a',6200,{action:'answer',id,token,choice:correct(id,token)}).then(r=>r.json());
 const use=(kind,token)=>call('a',6200,{action:'wildcard',id,token,kind});
 assert.equal((await use('discard',0)).status,409);
 for(let token=0;token<12;token++){
  const n=await answer(token);
  assert.equal(n.wildcards.stock,Math.min(3,Math.floor((token+1)/3)));
 }
 // The last item in this 13-question specialty may be discarded, but cannot be deferred.
 const current=await (await call('a',6200,null,'?id='+id)).json();
 assert.equal(current.wildcards.choices.includes('skip'),false);
 const results=await Promise.all([use('discard',12),use('discard',12)]);
 assert.deepEqual(results.map(x=>x.status).sort(),[200,409]);
 const used=await results.find(r=>r.ok).json();
 assert.equal(used.wildcards.stock,2);assert.equal(used.wildcards.active.kind,'discard');assert.deepEqual(used.wildcards.choices,[]);
 const dropped=used.question.options.flatMap((option,i)=>option===null?[i]:[]);
 assert.equal(dropped.length,2);
 assert.ok(!dropped.includes(correct(id,12)));
 for(const choice of dropped)assert.equal((await call('a',6300,{action:'answer',id,token:12,choice})).status,400);
 const rival=await (await call('b',6400,null,'?id='+id)).json();
 assert.equal(rival.wildcards.stock,0);assert.equal(rival.wildcardHistory,undefined);
 const final=await (await call('b',606000,null,'?id='+id)).json();
 assert.deepEqual(final.wildcardHistory,[{side:'host',index:12,kind:'discard'}]);
 assert.ok(final.timeline.some(m=>m.kind==='wildcard'&&m.wildcard==='discard'&&m.index===12));
});

test('tactical skip returns after exactly three answers; history associates original question indices and no rival state leaks',async()=>{
 const {call,correct}=setup();
 const {id}=await (await call('a',1000,{action:'create',friend:'b',duration:240,topic:'epidemiologia',shareComparison:true,wildcards:true})).json();
 await call('b',1000,{action:'accept',id,shareComparison:true,wildcards:true});
 const answer=(token)=>call('a',6200,{action:'answer',id,token,choice:correct(id,token)}).then(r=>r.json());
 for(let i=0;i<3;i++)await answer(i);
 const skipped=await (await call('a',6200,{action:'wildcard',id,token:3,kind:'skip'})).json();
 assert.equal(skipped.question.token,4); assert.equal(skipped.self.correct,3);
 assert.equal(skipped.wildcards.stock,0);assert.deepEqual(skipped.wildcards.active,{kind:'skip',remaining:3});assert.equal(skipped.ends,246000);
 assert.equal((await call('a',6300,{action:'answer',id,token:3,choice:correct(id,3)})).status,409);
 const rival=await (await call('b',6400,null,'?id='+id)).json();
 assert.equal(rival.question.token,0);assert.equal(rival.wildcards.active,null);assert.equal(rival.rival.wildcards,undefined);
 for(const [token,count] of [[4,2],[5,1],[6,0]]){
  const next=await answer(token);
  assert.equal(next.wildcards.active.remaining,count);
  assert.deepEqual(next.wildcards.choices,[]);
 }
 const returnView=await (await call('a',6500,null,'?id='+id)).json();
 assert.equal(returnView.question.token,3); assert.equal(returnView.wildcards.returned,true);assert.equal(returnView.wildcards.stock,1);
 assert.equal((await call('a',6600,{action:'wildcard',id,token:3,kind:'discard'})).status,409);
 const back=await answer(3);
 assert.equal(back.question.token,7);assert.equal(back.wildcards.active,null);
 const final=await (await call('a',246000,null,'?id='+id)).json();
 assert.equal(final.self.correct,7);assert.equal(final.self.points,650);assert.equal(final.review[3].points,50);assert.equal(final.review[4].points,100);assert.equal(final.review[5].points,100);assert.equal(final.review[6].points,100);assert.equal(final.review[3].selected,correct(id,3));
 assert.equal(final.review[6].selected,correct(id,6));assert.deepEqual(final.wildcardHistory,[{side:'host',index:3,kind:'skip'}]);
});

test('an unresolved tactical skip ends blank, and no-comparison games disclose only your own wildcard history',async()=>{
 const {call,correct}=setup();
 const {id}=await (await call('a',1000,{action:'create',friend:'b',duration:120,topic:'epidemiologia',wildcards:true})).json();
 await call('b',1000,{action:'accept',id,wildcards:true});
 for(let i=0;i<3;i++)await call('a',6200,{action:'answer',id,token:i,choice:correct(id,i)});
 await call('a',6300,{action:'wildcard',id,token:3,kind:'skip'});
 await call('a',6500,{action:'answer',id,token:4,choice:correct(id,4)});
 const final=await (await call('a',126000,null,'?id='+id)).json();
 assert.equal(final.review[3].selected,null);assert.equal(final.self.errors,0);
 assert.equal(final.review[4].selected,correct(id,4));assert.equal(final.wildcardHistory.length,1);
 const other=await (await call('b',126000,null,'?id='+id)).json();
 assert.deepEqual(other.wildcardHistory,[]);assert.deepEqual(other.review,[]);
});

test('retired clinical clues cannot be activated and old ones remain private with their score',async()=>{
 const {call,correct,db}=setup();
 const {id}=await (await call('a',1000,{action:'create',friend:'b',duration:180,topic:'epidemiologia',wildcards:true,shareComparison:true})).json();
 const deck=JSON.parse(db.prepare('SELECT round FROM duels WHERE id=?').get(id).round);
 const selected=deck.entries.findIndex(e=>e.i===0);
 if(selected===-1)deck.entries[3]={i:0,opts:[0,1,2,3]};
 else [deck.entries[3],deck.entries[selected]]=[deck.entries[selected],deck.entries[3]];
 delete deck.novelty; // This fixture represents a historical deck, not a fresh draw.
 db.prepare('UPDATE duels SET round=? WHERE id=?').run(JSON.stringify(deck),id);
 await call('b',1000,{action:'accept',id,wildcards:true,shareComparison:true});
 for(let i=0;i<3;i++)await call('a',6200,{action:'answer',id,token:i,choice:correct(id,i)});
 const before=await (await call('a',6400,null,'?id='+id)).json();
 assert.equal(before.wildcards.cue,undefined);assert.deepEqual(before.wildcards.choices,['discard','skip']);
 assert.equal((await call('a',6500,{action:'wildcard',id,token:3,kind:'clinical'})).status,409);
 db.prepare('UPDATE duels SET host_hint=? WHERE id=?').run(JSON.stringify([{token:3,slot:3,kind:'clinical',order:before.version+1}]),id);
 const pick=await (await call('a',6500,null,'?id='+id)).json();
 assert.equal(pick.wildcards.cue,'800 personas inicialmente sanas');assert.equal(pick.wildcards.cueType,'finding');assert.equal(pick.question.token,3);
 const rival=await (await call('b',6500,null,'?id='+id)).json();
 assert.equal(rival.wildcards.cue,undefined);
 assert.equal(rival.rival.wildcards,undefined);
 assert.equal((await call('a',6600,{action:'wildcard',id,token:3,kind:'discard'})).status,409);
 const answer=await (await call('a',6700,{action:'answer',id,token:3,choice:correct(id,3)})).json();
 assert.equal(answer.self.points,350);
 const final=await (await call('b',186000,null,'?id='+id)).json();
 assert.deepEqual(final.wildcardHistory,[{side:'host',index:3,kind:'clinical'}]);
});

test('all new wildcard matches are ranked by 100/50/0 points with the three-error elimination still prevailing',async()=>{
 const {call,correct}=setup();
 const {id}=await (await call('a',1000,{action:'create',friend:'b',duration:180,topic:'epidemiologia',wildcards:true,shareComparison:true})).json();
 await call('b',1000,{action:'accept',id,shareComparison:true,wildcards:true});
 const hit=(uid,token)=>call(uid,6300,{action:'answer',id,token,choice:correct(id,token)}).then(r=>r.json());
 for(let i=0;i<6;i++)await hit('a',i);
 assert.equal((await call('a',6500,{action:'wildcard',id,token:6,kind:'discard'})).status,200);
 const a=await hit('a',6);assert.equal(a.self.points,650);
 assert.equal((await call('a',6500,{action:'wildcard',id,token:7,kind:'discard'})).status,200);
 const a2=await hit('a',7);assert.equal(a2.self.points,700);
 for(let i=0;i<7;i++)await hit('b',i);
 const tie=await (await call('a',186000,null,'?id='+id)).json();
 assert.equal(tie.winner,'tie');assert.equal(tie.players.host.correct,8);assert.equal(tie.players.guest.correct,7);
 await assertLobbyResult(call,id,186000,'tie','tie');
 assert.equal(tie.review[6].points,50);assert.equal(tie.review[6].opponentPoints,100);
 const at=186001;
 const {id:second}=await (await call('a',at,{action:'create',friend:'b',duration:180,topic:'mixto',wildcards:true})).json();
 await call('b',at,{action:'accept',id:second,wildcards:true});
 for(let i=0;i<3;i++)await call('a',at+5200,{action:'answer',id:second,token:i,choice:correct(second,i)});
 const discarded=await (await call('a',at+5300,{action:'wildcard',id:second,token:3,kind:'discard'})).json();
 await call('a',at+5300,{action:'answer',id:second,token:3,choice:discarded.question.options.findIndex((o,i)=>o!==null&&i!==correct(second,3))});
 for(let i=4;i<6;i++)await call('a',at+5400,{action:'answer',id:second,token:i,choice:(correct(second,i)+1)%4});
 const final=await (await call('a',at+185000,null,'?id='+second)).json();
 assert.equal(final.winner,'guest');assert.equal(final.self.points,300);assert.equal(final.self.errors,3);assert.equal(final.review[3].points,0);
});

test('five-life challenges share an immutable rule, eliminate on error five, and keep it for rematches',async()=>{
 const {call,correct,db}=setup();
 const create={action:'create',friend:'b',duration:60,shareComparison:true};
 for(const lives of [2,4,6,'5',null]){
  assert.equal((await call('a',1000,{...create,lives})).status,400);
 }
 assert.equal((await call('a',1000,{...create,lives:5,mode:'boss'})).status,400);
 const response=await call('a',1000,{...create,lives:5});
 assert.equal(response.status,201);
 const {id,lives}=await response.json();
 assert.equal(lives,5);
 const lobby=await (await call('b',1000)).json();
 assert.equal(lobby.duels[0].lives,5);
 const accepted=await (await call('b',1000,{action:'accept',id,lives:3,shareComparison:true})).json();
 assert.equal(accepted.lives,5);
 for(let token=0;token<5;token++){
  const r=await call('a',6100,{action:'answer',id,token,choice:(correct(id,token)+1)%4,lives:3});
  assert.equal(r.status,200);
  const detail=await r.json();
  assert.equal(detail.self.errors,token+1);
  assert.equal(detail.self.eliminated,token===4);
  assert.equal(Boolean(detail.question),token!==4);
 }
 assert.equal((await call('a',6100,{action:'answer',id,token:5,choice:0})).status,409);
 const summary=await (await call('b',66000,null,'?id='+id)).json();
 assert.equal(summary.result,'victory');
 assert.equal(summary.lives,5);
 assert.equal(summary.highlight.index,4);
 assert.equal(summary.highlight.kind,'last-life');
 const rematch=await (await call('a',66001,{action:'rematch',id,lives:3,shareComparison:true})).json();
 assert.equal(rematch.lives,5);
 db.prepare("UPDATE duels SET round=json_remove(round,'$.lives') WHERE id=?").run(rematch.id);
 assert.equal((await (await call('b',66002,null,'?id='+rematch.id)).json()).lives,3);
});

test('five lives work in correspondence without exposing the other score',async()=>{
 const {call,correct}=setup();
 const r=await call('a',1000,{action:'create',friend:'b',duration:600,lives:5,timing:'correspondence'});
 assert.equal(r.status,201);
 const {id}=await r.json();
 for(let token=0;token<5;token++){
  const detail=await (await call('a',1300,{action:'answer',id,token,choice:(correct(id,token)+1)%4})).json();
  assert.equal(detail.state,token<4?'playing':'waiting');
  assert.equal(detail.lives,5);
  assert.equal(detail.rival,undefined);
 }
 const guest=await (await call('b',1400,{action:'accept',id})).json();
 assert.equal(guest.state,'playing');
 assert.equal(guest.lives,5);
 assert.equal(guest.rival,undefined);
});

test('garden coins count only official completed matches with play on both sides, and paginate without duplicates',async()=>{
 const {db,DB,play,correct,call}=setup();
 const {gardenRewardsRequest}=await import('../server/garden-rewards.js');
 const id=await play(),url='https://example.org/api/garden-rewards?mode=solo';
 await call('a',6100,{action:'answer',id,token:0,choice:correct(id,0)});
 await call('a',6101,{action:'answer',id,token:1,choice:correct(id,1)});
 await call('b',6102,{action:'answer',id,token:0,choice:correct(id,0)});
 const get=async(uid,t,tail='')=>(await gardenRewardsRequest(new Request(url+tail),{DB},uid,t)).json();
 assert.deepEqual(await get('a',65000),{rewards:[],next:null});
 assert.deepEqual(await get('c',67000),{rewards:[],next:null});
 assert.deepEqual(await get('a',67000),{rewards:[{id:'solo:'+id,at:1000,coins:2,v:3}],next:null});
 assert.deepEqual(await get('b',67000),{rewards:[{id:'solo:'+id,at:1000,coins:1,v:3}],next:null});
 const finished=await (await call('a',67000,null,'?id='+id)).json();
 assert.equal(finished.gardenCoins,2);
 assert.equal(finished.gardenCoinBonus,undefined);
 db.prepare("UPDATE duels SET round=json_remove(round,'$.gardenGold') WHERE id=?").run(id);
 assert.deepEqual(await get('a',67000),{rewards:[{id:'solo:'+id,at:1000,coins:5}],next:null});
 const insert=db.prepare('INSERT INTO duels(id,host,guest,created,starts,ends,duration,cancelled,round,host_answers,guest_answers) SELECT ?,host,guest,created,starts,ends,duration,?,round,host_answers,? FROM duels WHERE id=?');
 const picks=db.prepare('SELECT guest_answers FROM duels WHERE id=?').get(id).guest_answers;
 for(let n=0;n<43;n++)insert.run(crypto.randomUUID(),0,picks,id);
 insert.run(crypto.randomUUID(),1,picks,id);
 insert.run(crypto.randomUUID(),0,'[]',id);
 const a=await get('a',67000),b=await get('a',67000,'&beforeId='+a.next.id+'&beforeAt='+a.next.at);
 assert.equal(a.rewards.length,40);assert.equal(b.rewards.length,4);assert.equal(b.next,null);
 assert.equal(new Set([...a.rewards,...b.rewards].map(x=>x.id)).size,44);
 assert.equal((await gardenRewardsRequest(new Request(url+'&beforeId=unsound'),{DB},'a',67000)).status,400);
 assert.equal((await gardenRewardsRequest(new Request(url),{DB},null,67000)).status,401);
});

test('settled duels count every correct answer and a coin for each complete block of 3 consecutive correct answers',async()=>{
 const {db,DB,correct,call}=setup();
 const {id}=await (await call('a',1000,{action:'create',friend:'b',duration:60,wildcards:true})).json();
 assert.equal((await call('b',1000,{action:'accept',id,wildcards:true})).status,200);
 const {gardenRewardsRequest}=await import('../server/garden-rewards.js');
 const hit=async(uid,token,right=true)=>{
  const correctPick=correct(id,token),choice=right?correctPick:(correctPick+1)%4;
  assert.equal((await call(uid,6100+token,{action:'answer',id,token,choice})).status,200);
 };
 for(let n=0;n<8;n++){
  if(n===7)assert.equal((await call('a',6107,{action:'wildcard',id,token:n,kind:'discard'})).status,200);
  await hit('a',n,n!==3);
 }
 await hit('b',0);
 const live=await (await call('a',65000,null,'?id='+id)).json();
 assert.equal(live.gardenCoins,undefined);assert.equal(live.gardenCoinBonus,undefined);
 const result=await (await call('a',67000,null,'?id='+id)).json();
 assert.equal(result.result,'victory');assert.equal(result.self.correct,7);assert.equal(result.gardenCoinBonus,2);assert.equal(result.self.points,650);assert.equal(result.gardenCoinScoreBonus,1);assert.equal(result.gardenCoins,10);
 const req=new Request('https://example.org/api/garden-rewards?mode=solo');
 assert.deepEqual(await (await gardenRewardsRequest(req,{DB},'a',67000)).json(),{rewards:[{id:'solo:'+id,at:1000,coins:10,v:3}],next:null});
 db.prepare("UPDATE duels SET round=json_set(round,'$.gardenGold',2) WHERE id=?").run(id);
 assert.deepEqual(await (await gardenRewardsRequest(req,{DB},'a',67000)).json(),{rewards:[{id:'solo:'+id,at:1000,coins:9,v:2}],next:null});
});

test('new classic duels deprioritize questions answered by the invited player as well as the host',async()=>{
 const {call,db,play,correct,open}=setup();
 const first=await play();
 const prior=JSON.parse(db.prepare('SELECT round FROM duels WHERE id=?').get(first).round);
 for(let t=0;t<3;t++)assert.equal((await call('b',6100,{action:'answer',id:first,token:t,choice:correct(first,t)})).status,200);
 const next=await open(66001);
 const fresh=JSON.parse(db.prepare('SELECT round FROM duels WHERE id=?').get(next).round);
 const seen=new Set(prior.entries.slice(0,3).map(e=>e.i));
 assert.ok(fresh.entries.every(e=>!seen.has(e.i)));
 assert.equal((await call('b',66001,{action:'accept',id:next})).status,200);
 const nextA=await (await call('a',71001,null,'?id='+next)).json();
 const nextB=await (await call('b',71001,null,'?id='+next)).json();
 assert.deepEqual(nextA.question,nextB.question);
});

test('answer POST returns only the next active question with two database statements for the host',async()=>{
 const {db,call,correct,play,statements}=setup();const id=await play();
 statements.length=0;
 const response=await call('a',6600,{action:'answer',id,token:0,choice:correct(id,0)});
 assert.equal(response.status,200);
 const next=await response.json();
 assert.equal(next.self.correct,1);assert.equal(next.question.token,1);
 assert.deepEqual(Object.keys(next.question),['token','questionId','prompt','options','level']);
 assert.equal(next.review,undefined);assert.equal(next.timeline,undefined);
 assert.equal(next.question.answer,undefined);assert.equal(next.question.explanation,undefined);
 assert.equal(statements.length,2);
 assert.match(statements[0],/^SELECT/);assert.match(statements[1],/^UPDATE.* RETURNING \*/);
 assert.equal((await call('a',6600,{action:'answer',id,token:0,choice:correct(id,0)})).status,409);
 assert.equal((await call('a',99999,{action:'answer',id,token:1,choice:correct(id,1)})).status,409);
 db.close();
});

test('a finished clinical case does not block a new live mode before the old clock ends',async()=>{
 const {call,db}=setup();
 const create={action:'create',duration:600,topic:'medicina',friend:'b',mode:'boss'};
 const response=await call('a',1000,create);
 assert.equal(response.status,201);
 const {id}=await response.json();
 await call('b',1000,{action:'accept',id});
 for(const uid of ['a','b'])for(let token=0;token<3;token++){
  const answer=await call(uid,6200,{action:'answer',id,token,choice:0});
  assert.equal(answer.status,200);
 }
 const result=await (await call('a',6300,null,'?id='+id)).json();
 assert.equal(result.state,'finished');
 const old=db.prepare('SELECT * FROM duels WHERE id=?').get(id);
 assert.ok(old.ends>6300);
 const next=await call('a',6300,{...create,mode:'classic',topic:'mixto'});
 assert.equal(next.status,201);
 assert.deepEqual(db.prepare('SELECT * FROM duels WHERE id=?').get(id),old);
 assert.equal((await call('a',6301,create)).status,409,'an actually pending invitation still blocks duplicates');
 db.close();
});


test('Historic Rescate preserves lives, streak and earned points, spends all stock and still records the mistake',async()=>{
 const {call,correct,db}=setup();
 const {id}=await (await call('a',1000,{action:'create',friend:'b',duration:600,topic:'epidemiologia',shareComparison:true,wildcards:true})).json();
 await call('b',1000,{action:'accept',id,shareComparison:true,wildcards:true});
 const get=async(now=6200)=>(await call('a',now,null,'?id='+id)).json();
 const move=(action,token,extra)=>call('a',6200,{action,id,token,...extra});
 const answer=(token,right)=>move('answer',token,{choice:(correct(id,token)+Number(!right))%4});
 const rescue=token=>move('wildcard',token,{kind:'rescue'});
 assert.equal((await rescue(0)).status,409);
 for(let i=0;i<9;i++)assert.equal((await answer(i,true)).status,200);
 const before=await get();
 assert.equal(before.wildcards.stock,3);
 assert.equal(before.wildcards.choices.includes('rescue'),false);
 assert.equal((await rescue(9)).status,409);
 const hits=await Promise.all([answer(9,false),answer(9,false)]);
 assert.deepEqual(hits.map(r=>r.status).sort(),[200,409]);
 const ordinary=await hits.find(r=>r.ok).json();
 assert.equal(ordinary.wildcards.stock,3);
 assert.equal(ordinary.self.streak,0);
 db.prepare('UPDATE duels SET host_hint=? WHERE id=?').run(JSON.stringify([{kind:'rescue',token:9,slot:9,order:ordinary.version}]),id);
 const saved=await get();
 assert.equal(saved.ends,before.ends);
 assert.equal(saved.question.token,10);
 assert.equal(saved.self.errors,1);
 assert.equal(saved.self.livesLost,0);
 assert.equal(saved.self.streak,9);
 assert.equal(saved.self.points,900);
 assert.equal(saved.self.correct,9);
 assert.equal(saved.wildcards.stock,0);
 assert.equal((await rescue(10)).status,409);
 assert.equal((await answer(10,false)).status,200);
 const normal=await get();
 assert.equal(normal.rescueUsed,undefined);
 assert.equal(normal.self.livesLost,1);
 assert.equal(normal.self.errors,2);
 assert.equal(normal.self.streak,0);
 const final=await get(606000);
 assert.equal(final.review[9].points,0);
 assert.deepEqual(final.wildcardHistory,[{side:'host',index:9,kind:'rescue'}]);
 assert.equal(final.timeline.filter(e=>e.wildcard==='rescue').length,1);
 assert.equal(Object.keys(duelMistakes(final,'a')).length,2);
 assert.ok(Object.values(duelMistakes(final,'a')).some(q=>q.duel.endsWith(':9')));
});

test('New duels lose a life on a miss even with wildcards in stock',async()=>{
 const {call,correct}=setup();
 const {id}=await (await call('a',1000,{action:'create',friend:'b',duration:240,topic:'epidemiologia',wildcards:true})).json();
 await call('b',1000,{action:'accept',id,wildcards:true});
 const post=(action,token,extra)=>call('a',6200,{action,id,token,...extra});
 for(let i=0;i<3;i++)await post('answer',i,{choice:correct(id,i)});
 const next=await (await post('answer',3,{choice:correct(id,3)})).json();
 assert.equal(next.rescueUsed,undefined);
 assert.equal(next.self.points,400);
 assert.equal(next.self.streak,4);
 assert.equal(next.wildcards.stock,1);
 assert.equal(next.wildcards.active,null);
 for(let i=4;i<6;i++)await post('answer',i,{choice:correct(id,i)});
 const miss=await (await post('answer',6,{choice:(correct(id,6)+1)%4})).json();
 assert.equal(miss.rescueUsed,undefined);
 assert.equal(miss.self.errors,1);
 assert.equal(miss.self.streak,0);
 assert.equal(miss.wildcards.stock,2);
 assert.equal(miss.self.livesLost??miss.self.errors,1);
 const final=await (await call('a',246000,null,'?id='+id)).json();
 assert.equal(final.review[3].points,100);
 assert.deepEqual(final.wildcardHistory,[]);
});
