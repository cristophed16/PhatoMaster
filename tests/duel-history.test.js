import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {duelRequest} from '../server/duels.js';
import {groupDuelRequest} from '../server/group-duels.js';
import {deckVersion,questions} from '../server/duel-bank.js';

const now=9e8,old=now-30*86400000;
const migration=readFileSync('drizzle/0009_duel_history_indexes.sql','utf8');
const entries=Array.from({length:9},(_,i)=>({i,opts:[0,1,2,3]}));
const deck=JSON.stringify({v:deckVersion,entries,topic:'mixto',compare:true});
const correct=JSON.stringify([questions[0].answer]);
function setup(){
 const db=new DatabaseSync(':memory:'),queries=[];
 for(const name of ['0000_friends','0002_duels','0003_duel_moves','0004_duel_wildcard'])db.exec(readFileSync('drizzle/'+name+'.sql','utf8'));
 db.exec("INSERT INTO profiles(uid,alias) VALUES('a','Local'),('b','Segundo'),('c','Tercero'),('z','Intruso'); INSERT INTO friendships VALUES('a','b'),('a','c')");
 const DB={prepare(q){queries.push(q);return {bind(...a){const s=db.prepare(q);return {all:()=>({results:s.all(...a)}),first:()=>s.get(...a),run:()=>({meta:s.run(...a)})};}}}};
 const solo=(scope,uid='a',opts)=>duelRequest(new Request('https://example.invalid/api/duels?'+scope),{DB},uid,now,opts);
 const group=(scope,uid='a',body)=>groupDuelRequest(new Request('https://example.invalid/api/group-duels?'+scope,{method:body?'POST':'GET',headers:{Origin:'https://example.invalid','Content-Type':'application/json'},body:body&&JSON.stringify(body)}),{DB},uid,now);
 const insert=db.prepare("INSERT INTO duels(id,host,guest,created,starts,ends,duration,round,host_answers) VALUES(?,?,?,?,?,?,60,?,?)");
 return {db,queries,solo,group,insert};
}
async function body(call,path,uid){
 const r=await call(path,uid);
 assert.equal(r.status,200);
 return r.json();
}
test('solo: active first; old history has five rows, stable cursor, no extra queries, and details only by id',async()=>{
 const {db,queries,solo,insert}=setup();
 try{
  for(let i=0;i<17;i++)insert.run('past-'+String(i).padStart(2,'0'),i%2?'a':'b',i%2?'b':'a',old,old+100,old+60100,deck,correct);
  insert.run('pending','b','a',now-30,null,null,deck,'[]');
  insert.run('countdown','a','b',now-20,now+50,now+60050,deck,'[]');
  const correspondence=JSON.stringify({...JSON.parse(deck),timing:'correspondence'});
  const oldInvite=now-36*3600000;
  insert.run('postal-ready','b','a',oldInvite,oldInvite+100,oldInvite+48*3600000,correspondence,'[]');
  insert.run('postal-pending','b','a',oldInvite+10,null,null,correspondence,'[]');
  insert.run('expired','b','a',oldInvite,null,null,deck,'[]');
  insert.run('cancelled','b','a',now-29,null,null,deck,'[]');
  db.prepare("UPDATE duels SET cancelled=1 WHERE id='cancelled'").run();
  insert.run('not-mine','b','c',now-10,null,null,deck,'[]');
  const before=db.prepare('SELECT * FROM duels ORDER BY id').all();
  db.exec(migration);
  assert.deepEqual(db.prepare('SELECT * FROM duels ORDER BY id').all(),before);
  const live=await body(solo,'scope=active');assert.deepEqual(live.duels.map(d=>d.id),['countdown','pending','postal-pending','postal-ready']);
  const invite=await body(solo,'scope=invites');assert.deepEqual(invite.duels.map(d=>d.id),['pending','postal-pending']);
  const first=await body(solo,'scope=history');
  assert.equal(first.duels.length,5);assert.ok(first.nextCursor);
  assert.deepEqual(first.duels.map(d=>[d.id,d.result]),[['past-16','defeat'],['past-15','victory'],['past-14','defeat'],['past-13','victory'],['past-12','defeat']]);
  assert.equal(queries.length,3);
  for(const item of first.duels){
   for(const key of ['review','question','winner','players','round','host_answers','guest_answers','opponentUid','timeline','practice'])assert.ok(!(key in item));
  }
  insert.run('inserted-later','a','b',old+1,old+101,old+60101,deck,correct);
  let cursor=first.nextCursor,items=first.duels;
  while(cursor){const next=await body(solo,'scope=history&cursor='+cursor);items.push(...next.duels);cursor=next.nextCursor;}
  assert.equal(items.length,17);
  assert.equal(new Set(items.map(d=>d.id)).size,17);
  const detail=await body(solo,'id=past-00');assert.equal(detail.review.length,1);assert.ok(detail.review[0].explanation);
  assert.deepEqual((await body(solo,'scope=history','z')).duels,[]);
  assert.equal((await solo('id=past-00','z')).status,404);
  assert.equal((await solo('scope=history&cursor=bogus!')).status,400);
  assert.equal((await solo('scope=active&cursor='+first.nextCursor)).status,400);
 }finally{db.close();}
});
test('group: schema-only indexes cover existing rooms and preserve access',async()=>{
 const {db,queries,group}=setup();
 const player=(uid,status='ready')=>({uid,alias:uid.toUpperCase(),status,answers:[],correct:0,errors:0});
 const fixed=JSON.stringify([player('a'),player('b'),player('c')]);
 const roomsDeck=JSON.stringify(entries.map(({i,opts})=>({id:i,opts})));
 try{
  // Legacy schema is created on the first original request; migration must also work on that schema.
  await body(group,'');
  const put=db.prepare("INSERT INTO group_duels(id,host,created,duration,lives,bank,topic_label,players,deck,starts,ends) VALUES(?,'a',?,60,3,'original','Tema',?,?,?,?)");
  const id=i=>'00000000-0000-4000-a000-'+String(i).padStart(12,'0');
  for(let i=0;i<12;i++)put.run(id(i),old,fixed,roomsDeck,old+100,old+60100);
  const before=db.prepare('SELECT * FROM group_duels ORDER BY id').all();
  db.exec(migration);
  assert.deepEqual(db.prepare('SELECT * FROM group_duels ORDER BY id').all(),before);
  assert.equal(db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='index' AND name LIKE 'group_player_%_history'").get().n,8);
  put.run(id(12),now-10,JSON.stringify([player('a'),player('b','invited'),player('c','invited')]),roomsDeck,null,null);
  queries.length=0;
  assert.deepEqual((await body(group,'scope=invites','b')).rooms.map(r=>r.id),[id(12)]);
  assert.deepEqual((await body(group,'scope=active','b')).rooms.map(r=>r.id),[id(12)]);
  const first=await body(group,'scope=history','b');
  assert.deepEqual(first.rooms.map(r=>r.id),[11,10,9,8,7].map(id));assert.ok(first.nextCursor);
  assert.equal(queries.length,3);
  assert.ok(first.rooms.every(r=>!('players' in r)&&!('review' in r)&&!('deck' in r)));
  const second=await body(group,'scope=history&cursor='+first.nextCursor,'b');
  assert.deepEqual(second.rooms.map(r=>r.id),[6,5,4,3,2].map(id));
  assert.deepEqual((await body(group,'scope=history&cursor='+second.nextCursor,'b')).rooms.map(r=>r.id),[1,0].map(id));
  assert.equal((await group('', 'b',{action:'accept',id:id(12)})).status,200);
  assert.deepEqual((await body(group,'scope=invites','b')).rooms,[]);
  assert.equal(JSON.parse(db.prepare('SELECT players FROM group_duels WHERE id=?').get(id(12)).players).find(p=>p.uid==='b').status,'ready');
  assert.equal((await group('', 'c',{action:'accept',id:id(12)})).status,200);
  assert.equal((await group('', 'a',{action:'start',id:id(12)})).status,200);
  assert.equal(db.prepare('SELECT starts FROM group_duels WHERE id=?').get(id(12)).starts,now+5000);
  db.exec("DELETE FROM friendships WHERE a='a' AND b='b'");
  assert.deepEqual((await body(group,'scope=history','b')).rooms,[]);
  assert.deepEqual((await body(group,'scope=active','b')).rooms,[]);
  assert.deepEqual((await body(group,'scope=history','z')).rooms,[]);
  assert.equal((await group('id='+id(0),'b')).status,404);
 }finally{db.close();}
});

test('solo shows the cosmetic badge of a current friend without sending a user id or extra reads',async()=>{
 const {db,queries,solo,insert}=setup();
 try{
  db.exec(migration+readFileSync('drizzle/0007_social_profile.sql','utf8'));
  db.prepare('INSERT INTO social_profiles VALUES(?,?,?,?,?,?,?,?)').run('b','1',0,0,0,JSON.stringify({nameplateBadge:'cayetano'}),null,'today');
  insert.run('badge-match','a','b',old,old+100,old+60100,deck,correct);
  const page=await body(solo,'scope=history&badges=1');
  assert.equal(page.duels[0].opponentBadge,'cayetano');
  assert.equal(page.duels[0].opponentUid,undefined);
  assert.equal(queries.length,1);
  db.exec("DELETE FROM friendships WHERE a='a' AND b='b'");
  assert.equal((await body(solo,'scope=history&badges=1')).duels[0].opponentBadge,undefined);
 }finally{db.close();}
});
