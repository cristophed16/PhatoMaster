import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {groupDuelRequest} from '../server/group-duels.js';
import {questions} from '../server/duel-bank.js';
import worker from '../server/index.js';

function setup(){
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync('drizzle/0000_friends.sql','utf8'));
 for(const uid of ['a','b','c','d','e','f','g','h','i'])db.prepare('INSERT INTO profiles(uid,alias) VALUES(?,?)').run(uid,uid.toUpperCase());
 for(const uid of ['b','c','d','e','f','g','h'])db.prepare('INSERT INTO friendships VALUES(?,?)').run('a',uid);
 const statements=[];
 const DB={prepare(q){statements.push(q);return {bind(...args){const s=db.prepare(q);return {run:()=>({meta:s.run(...args)}),first:()=>s.get(...args),all:()=>({results:s.all(...args)})};}}}};
 const req=(b,path='',origin='https://test.test',uid)=>new Request('https://test.test/api/group-duels'+path,{method:b?'POST':'GET',headers:{Origin:origin,'Content-Type':'application/json',...(uid?{'oai-authenticated-user-id':uid}:{})},body:b?JSON.stringify(b):undefined});
 const call=(uid,t,b,path='',origin,opts)=>groupDuelRequest(req(b,path,origin,uid),{DB},uid,t,opts);
 const read=async(uid,t,id)=>({body:await (await call(uid,t,null,'?id='+id)).json()});
 const create=async(extra={})=>{
  const r=await call('a',1000,{action:'create',friends:['b','c','d'],duration:60,lives:3,...extra});
  assert.equal(r.status,201);
  return r.json();
 };
 const open=async()=>{
  const room=await create();
  for(const uid of ['b','c'])assert.equal((await call(uid,1001,{action:'accept',id:room.id})).status,200);
  const r=await call('a',1002,{action:'start',id:room.id});
  assert.equal(r.status,200);return r.json();
 };
 const correct=(id,idx)=>{
  const deck=JSON.parse(db.prepare('SELECT deck FROM group_duels WHERE id=?').get(id).deck),q=deck[idx];
  return q.opts.indexOf(questions[q.id].answer);
 };
 return {db,req,DB,call,read,create,open,correct,statements};
}

test('group lobby requires three players, shows only invitations addressed to friends, and fixes one shared start',async()=>{
 const {DB,req,call,read,create,db}=setup();
 assert.equal((await worker.fetch(req(),{DB})).status,401);
 const bad=extra=>({action:'create',friends:['b','c'],duration:60,lives:3,...extra});
 assert.equal((await call('a',1000,bad({friends:['b']}))).status,400);
 assert.equal((await call('a',1000,bad({friends:['b','b']}))).status,400);
 assert.equal((await call('a',1000,bad({friends:['b','i']}))).status,409);
 assert.equal((await call('a',1000,bad({duration:660}))).status,400);
 assert.equal((await call('a',1000,bad({}),'','https://offsite.test')).status,403);
 const {id}=await create();
 assert.deepEqual(await (await call('i',1001)).json(),{rooms:[]});
 assert.equal((await call('i',1001,null,'?id='+id)).status,404);
 assert.equal((await call('e',1001,null,'?id='+id)).status,404);
 assert.equal((await call('b',1001,{action:'start',id})).status,403);
 assert.equal((await call('a',1001,{action:'start',id})).status,409);
 assert.equal((await call('b',1002,{action:'accept',id})).status,200);
 assert.equal((await call('c',1002,{action:'accept',id})).status,200);
 assert.equal((await call('d',1002,{action:'decline',id})).status,200);
 const start=await (await call('a',1005,{action:'start',id})).json();
 assert.equal(start.state,'countdown');assert.equal(start.starts,6005);assert.equal(start.ends,66005);
 assert.equal(start.players.length,3);assert.equal(start.question,undefined);
 assert.equal((await call('d',1006,{action:'accept',id})).status,404);
 const payloads=[];
 for(const uid of ['a','b','c']){
  const {body}=await read(uid,6005,id);
  assert.equal(body.state,'playing');
  assert.deepEqual(Object.keys(body.question),['token','questionId','prompt','options','level']);
  assert.equal(body.ranking,undefined);assert.equal(body.review,undefined);
  assert.equal(body.players.some(p=>'answers'in p),false);
  payloads.push(body.question);
 }
 assert.deepEqual(payloads,[payloads[0],payloads[0],payloads[0]]);
 db.exec("DELETE FROM friendships WHERE a='a' AND b='c'");
 assert.equal((await call('c',6006,null,'?id='+id)).status,404);
 assert.equal((await call('c',6006,{action:'answer',id,token:0,choice:1})).status,404);
 assert.deepEqual(await (await call('c',6007)).json(),{rooms:[]});
});

test('concurrent players cannot overwrite each other; scoring and final comparison are private until the common deadline',async()=>{
 const {call,read,open,correct}=setup();
 const {id,starts,ends}=await open();
 const pick=(uid,t,choice=correct(id,t),at=starts+100)=>call(uid,at,{action:'answer',id,token:t,choice});
 assert.equal((await pick('a',0,4)).status,400);
 assert.equal((await pick('a',0,correct(id,0),starts-1)).status,409);
 const results=await Promise.all([pick('a',0),pick('b',0),pick('a',0),pick('c',0)]);
 assert.deepEqual(results.map(r=>r.status).sort(),[200,200,200,409]);
 assert.equal((await pick('a',1)).status,200);
 for(let i=1;i<4;i++)assert.equal((await pick('c',i,(correct(id,i)+1)%4)).status,200);
 assert.equal((await pick('c',4)).status,409);
 const {body:waiting}=await read('c',starts+200,id);
 assert.equal(waiting.state,'playing');assert.equal(waiting.self.eliminated,true);
 assert.equal(waiting.question,undefined);assert.equal(waiting.review,undefined);assert.equal(waiting.practice,undefined);
 assert.equal((await pick('b',1,correct(id,1),ends)).status,409);
 const {body:final}=await read('c',ends,id);
 assert.equal(final.state,'finished');
 assert.deepEqual(final.ranking.map(p=>[p.uid,p.points,p.rank]),[['a',200,1],['b',100,2],['c',100,3]]);
 assert.deepEqual(final.review[0].picks,[final.review[0].answer,final.review[0].answer,final.review[0].answer]);
 assert.deepEqual(final.review[2].picks,[null,null,(correct(id,2)+1)%4]);
 assert.deepEqual(final.practice.map(q=>[q.index,q.answer]),Array.from({length:final.totalQuestions-4},(_,i)=>[i+4,correct(id,i+4)]));
 assert.equal((await read('a',ends,id)).body.practice,undefined);
 assert.equal((await pick('c',4,final.practice[0].answer,ends+1)).status,409);
 assert.deepEqual((await read('c',ends+1,id)).body.ranking,final.ranking);
 assert.equal((await call('i',ends,null,'?id='+id)).status,404);
 assert.deepEqual((await (await call('a',ends)).json()).rooms.map(r=>r.state),['finished']);
});

test('eight players can start and a cancelled lobby never reveals its deck',async()=>{
 const {call,read,create}=setup();
 const friends=['b','c','d','e','f','g','h'];
 const {id}=await create({friends,duration:600,lives:5});
 await Promise.all(friends.map(uid=>call(uid,1001,{action:'accept',id})));
 const r=await (await call('a',1002,{action:'start',id})).json();
 assert.equal(r.players.length,8);assert.equal(r.lives,5);
 const {id:other}=await create({friends:['b','c']});
 assert.equal((await call('a',1001,{action:'cancel',id:other})).status,200);
 assert.equal((await call('b',1001,{action:'accept',id:other})).status,409);
 assert.equal((await read('b',1002,other)).body.question,undefined);
});

test('ENAM group rooms work for a regular account and are scoped to participants',async()=>{
 const {call}=setup();
 const noteFor=option=>({text:'Justificación: '+option,source:'https://pubmed.ncbi.nlm.nih.gov/2/'});
 const byId=new Map(questions.slice(0,3).map((q,i)=>['q'+(i+1),{...q,examReference:'ENAM 2020 · Tomo 1, p. 30',recovery:{notes:q.options.map((option,j)=>q.answer===j?null:noteFor(option))}}]));
 const opts={owner:true,loadLibrary:async()=>({topics:[{id:'mixto',label:'Mixto',count:3}],byId,idsFor:()=>[...byId.keys()]})};
 const input={action:'create',friends:['b','c'],duration:60,lives:3,bank:'enam'};
 const reader={...opts,owner:false};
 const catalog=await call('a',1000,null,'?catalog=1',undefined,reader);
 assert.ok((await catalog.json()).banks.some(b=>b.id==='enam'));
 const made=await call('a',1000,input,'',undefined,reader);
 assert.equal(made.status,201);
 const {id}=await made.json();
 for(const uid of ['b','c'])await call(uid,1001,{action:'accept',id},'',undefined,{...opts,owner:false});
 await call('a',1002,{action:'start',id},'',undefined,opts);
 const r=await call('b',6002,null,'?id='+id,undefined,{...opts,owner:false});
 assert.equal(r.status,200);
 const active=await r.json();
 assert.ok(active.question.prompt);
 assert.doesNotMatch(JSON.stringify(active),/optionNotes|Justificación/);
 await call('b',6003,{action:'answer',id,token:0,choice:0},'',undefined,reader);
 const final=await call('b',66002,null,'?id='+id,undefined,reader).then(r=>r.json());
 const q=final.review[0];
 assert.deepEqual(q.optionNotes,q.options.map((option,j)=>j===q.answer?null:noteFor(option)));
 assert.equal((await call('d',6002,null,'?id='+id,undefined,opts)).status,404);
});

test('group rewards retain official rankings and add a coin for each complete streak block only at settlement',async()=>{
 const {db,DB,open,call,read,correct}=setup();
 const {gardenRewardsRequest}=await import('../server/garden-rewards.js');
 const request=new Request('https://test.test/api/garden-rewards?mode=group');
 const get=async(uid,t)=>(await gardenRewardsRequest(request,{DB},uid,t)).json();
 assert.deepEqual(await get('a',1000),{rewards:[],next:null});
 const {id,starts,ends}=await open();
 for(const [uid,token] of [['a',0],['a',1],['a',2],['a',3],['a',4],['a',5],['b',0]])assert.equal((await call(uid,starts+2,{action:'answer',id,token,choice:correct(id,token)})).status,200);
 assert.deepEqual(await get('a',ends-1),{rewards:[],next:null});
 assert.deepEqual(await get('a',ends),{rewards:[{id:'group:'+id,at:1000,coins:9,v:3}],next:null});
 assert.deepEqual(await get('b',ends),{rewards:[{id:'group:'+id,at:1000,coins:1,v:3}],next:null});
 assert.deepEqual(await get('c',ends),{rewards:[],next:null});
 assert.deepEqual(await get('i',ends),{rewards:[],next:null});
 const {body}=await read('a',ends,id);
 assert.equal(body.gardenCoins,9);assert.equal(body.gardenCoinScoreBonus,1);assert.equal(body.gardenCoinBonus,2);assert.equal(body.ranking[0].points,600);
 const rec=db.prepare('SELECT players FROM group_duels WHERE id=?').get(id);
 const previous=JSON.parse(rec.players).map(({gardenGold,...p})=>p);
 db.prepare('UPDATE group_duels SET players=? WHERE id=?').run(JSON.stringify(previous),id);
 assert.deepEqual(await get('a',ends),{rewards:[{id:'group:'+id,at:1000,coins:5}],next:null});
});

test('the next group deck skips recent questions answered by a returning guest when the pool permits',async()=>{
 const {db,call,open,correct}=setup();
 const room=await open();
 const starting=JSON.parse(db.prepare('SELECT deck FROM group_duels WHERE id=?').get(room.id).deck);
 assert.equal((await call('b',room.starts,{action:'answer',id:room.id,token:0,choice:correct(room.id,0)})).status,200);
 const r=await call('a',room.ends+1,{action:'create',friends:['b','c'],duration:60,lives:3});
 assert.equal(r.status,201);
 const next=await r.json();
 const deck=JSON.parse(db.prepare('SELECT deck FROM group_duels WHERE id=?').get(next.id).deck);
 assert.ok(deck.every(e=>e.id!==starting[0].id));
});

test('answer POST returns only the next active question with two database statements for the host',async()=>{
 const {db,call,correct,open,statements}=setup();const {id}=await open();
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
