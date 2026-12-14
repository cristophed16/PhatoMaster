import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {questions,questionIndices} from '../server/duel-bank.js';
import {duelRequest} from '../server/duels.js';
import {duelNovelty,noveltyFilter} from '../server/duel-novelty.js';
import {syncRequest} from '../server/sync.js';

test('similar clinical questions are excluded but a different reasoning task is retained',()=>{
 const base={id:'one',prompt:'Lactante con cataratas, ictericia, vómitos y hepatomegalia tras iniciar fórmula láctea. ¿Cuál es el diagnóstico más probable?',options:['Galactosemia','Hipotiroidismo','Fructosemia','Hepatitis'],answer:0};
 const similar={...base,id:'two',prompt:'Lactante con ictericia, cataratas, vómitos y hepatomegalia después de iniciar fórmula láctea. ¿Qué diagnóstico es más probable?'};
 const mechanism={...base,id:'three',prompt:'Lactante con cataratas, ictericia, vómitos y hepatomegalia tras iniciar fórmula láctea. ¿Qué enzima explica el cuadro?',options:['GALT','G6PD','PAH','LDH']};
 const data=[base,similar,mechanism];
 assert.deepEqual(noveltyFilter([0,1,2],i=>data[i]),[0,2]);
 assert.deepEqual(noveltyFilter([1,2],i=>data[i],{studied:new Set(['one']),exposed:[base]}),[2]);
 assert.deepEqual(noveltyFilter([0],i=>data[i],{studied:new Set(['one'])}),[]);
});
function setup(){
 const db=new DatabaseSync(':memory:');
 for(const name of ['0000_friends','0001_sync','0002_duels','0003_duel_moves','0004_duel_wildcard','0006_sync_progress','0009_duel_history_indexes'])db.exec(readFileSync('drizzle/'+name+'.sql','utf8'));
 for(const id of ['a','b','c'])db.prepare('INSERT INTO profiles(uid,alias) VALUES (?,?)').run(id,id);
 db.exec("INSERT INTO friendships VALUES ('a','b')");
 const DB={prepare(q){return {bind(...params){const s=db.prepare(q);return {first:()=>s.get(...params),all:()=>({results:s.all(...params)}),run:()=>({meta:s.run(...params)})};}}}};
 DB.batch=async statements=>Promise.all(statements.map(statement=>statement.run()));
 const env={DB};
 const save=(uid,ids,progress=true)=>syncRequest(new Request('https://site.test/sync',{method:'POST',headers:{Origin:'https://site.test'},body:JSON.stringify({version:null,data:{schemaVersion:1,questions:[],attempts:ids.map(questionId=>({questionId})),cards:{},settings:{}}})}),env,uid,{progress});
 const request=(uid,t,data)=>duelRequest(new Request('https://site.test/api/duels',{method:'POST',headers:{Origin:'https://site.test','Content-Type':'application/json'},body:JSON.stringify(data)}),env,uid,t);
 const ids=id=>JSON.parse(db.prepare('SELECT round FROM duels WHERE id=?').get(id).round).entries.map(q=>q.i);
 return {db,env,save,request,ids};
}
test('invitation excludes synchronized studies of both accounts and rechecks on accept',async()=>{
 const {save,request,ids,db}=setup();
 const first=questionIndices('mixto')[0],second=questionIndices('mixto')[1];
 assert.equal((await save('a',[questions[first].id],false)).status,200);
 const response=await request('a',1000,{action:'create',friend:'b',duration:60,topic:'mixto'});
 assert.equal(response.status,201);
 const pending=await response.json();
 const deck=ids(pending.id);
 assert.ok(!deck.includes(first));assert.equal(pending.question,undefined);
 assert.equal((await save('b',[questions[deck[0]].id,questions[second].id])).status,200);
 const accepted=await request('b',1001,{action:'accept',id:pending.id});
 assert.equal(accepted.status,200);
 assert.ok([first,second,deck[0]].every(i=>!ids(pending.id).includes(i)));
 const ready=await accepted.json();
 assert.ok(!('studied' in ready));assert.ok(!('exposed' in ready));
 db.close();
});
test('history crosses solo and group with no 30-day or 16-game cutoff',async()=>{
 const {env,db}=setup(),time=90*86400000;
 const insert=db.prepare("INSERT INTO duels(id,host,guest,created,starts,ends,duration,round,host_answers,guest_answers) VALUES (?,'a','b',?,?,?,?,?,'[0]','[]')");
 for(let i=0;i<144;i++)insert.run('historic-'+i,1000+i,2000+i,62000+i,60,JSON.stringify({v:1,entries:[{i:i===0?2:0,opts:[0,1,2,3]}]}));
 db.prepare("INSERT INTO group_duels(id,host,created,duration,lives,bank,topic_label,players,deck,starts,ends) VALUES ('group','c',3000,60,3,'original','Grupo',?,?,8000,68000)").run(
  JSON.stringify([{uid:'c',status:'ready',answers:[0]},{uid:'b',status:'ready',answers:[1]}]),JSON.stringify([{id:4,opts:[0,1,2,3]}]));
 const {exposed}=await duelNovelty(env,['a','b'],time,async()=>{throw Error('unexpected bank');},'original',null);
 for(const i of [0,2,4])assert.ok(exposed.some(q=>q.id===questions[i].id));
 db.close();
});
test('an exhausted topic does not produce a duel with reused questions',async()=>{
 const {db,save,request}=setup();
 const taken=questionIndices('epidemiologia').map(i=>questions[i].id);
 assert.equal((await save('b',taken)).status,200);
 const response=await request('a',1000,{action:'create',friend:'b',duration:60,topic:'epidemiologia'});
 assert.equal(response.status,409);
 assert.match((await response.json()).error,/«Mixto»/);
 assert.equal(db.prepare('SELECT count(*) AS n FROM duels').get().n,0);
 db.close();
});
