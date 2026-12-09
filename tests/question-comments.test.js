import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {questionCommentsRequest,COMMENT_LIMITS,isPublicQuestion} from '../server/question-comments.js';
function d1(){
 const db=new DatabaseSync(':memory:');
 for(const m of ['0000_friends','0002_duels','0007_social_profile','0010_question_comments'])db.exec(readFileSync(`drizzle/${m}.sql`,'utf8').replaceAll('--> statement-breakpoint',''));
 const stmt=(q,a)=>{const s=db.prepare(q);return {run:async()=>({meta:s.run(...a)}),first:async()=>s.get(...a)??null,all:async()=>({results:s.all(...a)})};};
 return {db,env:{QUESTION_COMMENTS:'on',DB:{prepare(q){return {bind(...a){return stmt(q,a);}};},async batch(ops){return Promise.all(ops.map(o=>o.run()));}}}};
}
const origin='https://pm.test',Q='enam-'+'b'.repeat(32),Q2='crimed-2026-mi-55';
let clock=1_000_000;
const get=(env,uid,query,owner=false)=>questionCommentsRequest(new Request(origin+'/api/comments?'+new URLSearchParams(query)),env,uid,{owner,now:clock}).then(async r=>({status:r.status,body:await r.json()}));
const post=(env,uid,body,owner=false)=>questionCommentsRequest(new Request(origin+'/api/comments',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)}),env,uid,{owner,now:clock+=1000}).then(async r=>({status:r.status,body:await r.json()}));

test('only universal bank questions are public',()=>{
 assert.ok(isPublicQuestion(Q));assert.ok(isPublicQuestion(Q2));
 assert.ok(!isPublicQuestion(crypto.randomUUID()),'imported questions stay private');
 assert.ok(!isPublicQuestion('enam-123'));
});

test('two accounts discuss one question; replies notify; votes are unique',async()=>{
 const {env,db}=d1();
 db.prepare("INSERT INTO profiles(uid,alias) VALUES('ana','Ana R.'),('beto','Beto')").run();
 const first=await post(env,'ana',{action:'post',qid:Q,body:'¿Por qué no es la C? <script>alert(1)</script>',kind:'doubt'});
 assert.equal(first.status,200);
 assert.equal(first.body.comment.author.name,'Ana R.');
 assert.equal(first.body.comment.kind,'doubt');
 const answer=await post(env,'beto',{action:'post',qid:Q,body:'Por el dato decisivo: https://www.who.int/',parent:first.body.comment.id});
 assert.equal(answer.status,200);
 const seenByBeto=await get(env,'beto',{qid:Q});
 assert.equal(seenByBeto.body.items.length,1);
 assert.equal(seenByBeto.body.items[0].replies,1);
 assert.equal(seenByBeto.body.following,true,'posting follows the discussion');
 assert.equal((await get(env,'ana',{replies:first.body.comment.id})).body.items[0].author.name,'Beto');
 const inbox=await get(env,'ana',{list:'notifications'});
 assert.equal(inbox.body.unread,1);
 assert.equal(inbox.body.items[0].author.name,'Beto');
 await post(env,'ana',{action:'read-notifications'});
 assert.equal((await get(env,'ana',{list:'notifications'})).body.unread,0);
 const id=first.body.comment.id;
 assert.equal((await post(env,'beto',{action:'vote',id})).body.helpful,1);
 assert.equal(db.prepare('SELECT count(*) n FROM comment_votes').get().n,1);
 assert.equal((await post(env,'beto',{action:'vote',id})).body.helpful,0,'second vote removes it');
 await post(env,'beto',{action:'vote',id});
 assert.equal((await post(env,'ana',{action:'vote',id})).status,400,'no self votes');
 assert.equal((await post(env,'beto',{action:'save',id})).body.saved,true);
 assert.equal((await get(env,'beto',{list:'saved'})).body.items[0].id,id);
 assert.equal((await get(env,'ana',{list:'mine'})).body.items[0].body.includes('<script>'),true,'stored as text; rendered as text by the client');
});

test('only the author edits or deletes; the owner may moderate',async()=>{
 const {env}=d1();
 const c=(await post(env,'ana',{action:'post',qid:Q,body:'Comentario original',kind:'pearl'})).body.comment;
 assert.equal((await post(env,'beto',{action:'edit',id:c.id,body:'hackeado'})).status,403);
 assert.equal((await post(env,'beto',{action:'delete',id:c.id})).status,403);
 const edited=await post(env,'ana',{action:'edit',id:c.id,body:'Comentario corregido',kind:'evidence'});
 assert.equal(edited.body.comment.body,'Comentario corregido');
 assert.ok(edited.body.comment.edited);
 assert.equal((await post(env,'beto',{action:'moderate',id:c.id,hidden:true})).status,403);
 assert.equal((await post(env,'owner',{action:'moderate',id:c.id,hidden:true},true)).status,200);
 assert.equal((await get(env,'beto',{qid:Q})).body.items[0].body,'');
 assert.equal((await get(env,'ana',{qid:Q})).body.items[0].body,'Comentario corregido','authors still see their own text');
 assert.equal((await post(env,'ana',{action:'delete',id:c.id})).status,200);
 assert.equal((await get(env,'beto',{qid:Q})).body.items.length,0,'deleted comments without replies disappear');
});

test('reports hide after three accounts; spam and abuse limits',async()=>{
 const {env}=d1();
 const c=(await post(env,'ana',{action:'post',qid:Q,body:'Dato incorrecto'})).body.comment;
 for(const u of ['b','c'])await post(env,u,{action:'report',id:c.id,reason:'incorrect'});
 await post(env,'b',{action:'report',id:c.id,reason:'incorrect'});
 assert.equal((await get(env,'z',{qid:Q})).body.items[0].hidden,false,'duplicate reports do not count twice');
 await post(env,'d',{action:'report',id:c.id,reason:'spam'});
 assert.equal((await get(env,'z',{qid:Q})).body.items[0].hidden,true);
 assert.equal((await post(env,'ana',{action:'post',qid:Q,body:'Dato incorrecto'})).status,409,'duplicate text');
 for(let i=0;i<COMMENT_LIMITS.perMinute;i++)await post(env,'spam',{action:'post',qid:Q,body:'mensaje '+i});
 const blocked=await post(env,'spam',{action:'post',qid:Q,body:'uno más'});
 assert.equal(blocked.status,429);
 assert.equal((await post(env,'ana',{action:'post',qid:crypto.randomUUID(),body:'privada'})).status,400);
 assert.equal((await post(env,'ana',{action:'post',qid:Q,body:'x'})).status,400);
 assert.equal((await post(env,'ana',{action:'post',qid:Q,body:'enlaces '+'https://a.com '.repeat(6)})).status,400);
 assert.equal((await post(env,'ana',{action:'post',qid:Q,body:'clase rara',kind:'otra'})).status,400);
 assert.equal((await get({...env,QUESTION_COMMENTS:'off'},'ana',{qid:Q})).status,503);
 assert.equal((await get({DB:env.DB},'ana',{qid:Q})).status,503,'off unless explicitly turned on');
});

test('the discussion stays closed while a duel with that question is open',async()=>{
 const {env,db}=d1();
 await post(env,'ana',{action:'post',qid:Q2,body:'La clave es B por el ECG'});
 db.prepare('INSERT INTO duels(id,host,guest,created,starts,ends,duration,round) VALUES(?,?,?,?,?,?,?,?)').run('d1','beto','carla',clock,clock,clock+600000,600,JSON.stringify({bank:'crimed',entries:[{i:Q2,opts:[0,1,2,3]}]}));
 assert.equal((await get(env,'beto',{qid:Q2})).status,423);
 assert.equal((await post(env,'beto',{action:'post',qid:Q2,body:'¿es la B?'})).status,423);
 assert.equal((await get(env,'ana',{qid:Q2})).status,200,'people outside the duel are unaffected');
 clock+=700000;
 assert.equal((await get(env,'beto',{qid:Q2})).body.items.length,1,'open again once the duel ends');
});
