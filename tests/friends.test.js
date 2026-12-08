import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../server/index.js';
test('private summaries, single-use invitation and bilateral revocation',async()=>{
 const db=new DatabaseSync(':memory:');db.exec(readFileSync('drizzle/0000_friends.sql','utf8'));db.exec(readFileSync('drizzle/0007_social_profile.sql','utf8'));db.exec(readFileSync('drizzle/0008_duel_badges.sql','utf8'));
 const DB={prepare(q){return {bind(...v){const s=db.prepare(q);return {run:()=>({meta:s.run(...v)}),first:()=>s.get(...v),all:()=>({results:s.all(...v)})};}};},batch:async ss=>ss.map(s=>s.run())};
 const call=(u,b)=>worker.fetch(new Request('https://example.org/api/friends',{method:b?'POST':'GET',headers:{Origin:'https://example.org','Content-Type':'application/json',...(u?{'oai-authenticated-user-id':u}:{})},body:b?JSON.stringify(b):undefined}),{DB});
 assert.equal((await call(null)).status,401);
 for(const uid of ['a','b','c'])assert.equal((await call(uid,{action:'share',alias:uid,attempts:3,correct:2,explored:2})).status,200);
 await call('a',{action:'invite'});const code=(await (await call('a')).json()).me.invite;
 assert.equal((await call('b',{action:'join',code})).status,200);
 assert.equal((await call('c',{action:'join',code})).status,400);
 for(const [uid,count] of [['a',1],['b',1],['c',0]])assert.equal((await (await call(uid)).json()).friends.length,count);
 await call('b',{action:'remove',friend:'a'});
 assert.equal((await (await call('a')).json()).friends.length,0);
});
