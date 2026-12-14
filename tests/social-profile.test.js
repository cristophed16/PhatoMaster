import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../server/index.js';
const origin='https://pathomaster.example';
function setup(){
 const db=new DatabaseSync(':memory:');
 for(const migration of ['0000_friends','0007_social_profile','0008_duel_badges'])db.exec(readFileSync('drizzle/'+migration+'.sql','utf8'));
 const DB={prepare(q){return{bind(...v){const s=db.prepare(q);return{run:async()=>({meta:s.run(...v)}),first:async()=>s.get(...v),all:async()=>({results:s.all(...v)})};}};},batch:async list=>{const result=[];for(const op of list)result.push(await op.run());return result;}};
 const call=(uid,path='/api/friends',body,base=origin)=>{
  const headers={'Origin':base,'Content-Type':'application/json'};if(uid)headers['oai-authenticated-user-id']=uid;
  return worker.fetch(new Request(origin+path,{headers,method:body?'POST':'GET',body:body?JSON.stringify(body):undefined}),{DB});
 };
 return {call,db};
}
const metrics={attempts:56,correct:51,explored:32,streak:3,bestStreak:3,answerStreak:3,distinctCorrect:3,sessions:1,asOf:Math.floor((Date.now()-5*3600000)/86400000)};

test('private by default; publishing and revoking exposes only fields selected to accepted friends',async()=>{
 const {call,db}=setup();
 for(const uid of ['ana','leo','no-amigo']){
  assert.equal((await call(uid,'/api/friends',{action:'setup',alias:uid})).status,200);
 }
 db.prepare('INSERT INTO friendships(a,b) VALUES(?,?)').run('ana','leo');
 const summary=async uid=>(await(await call(uid)).json()).friends;
 assert.equal((await summary('leo'))[0].progress,null);
 const profile={name:'Dra. Ana',avatar:'brain',color:'teal',banner:'nocturno',bio:'Me gusta la cardiología',focus:'Medicina',showProfile:true,showAchievements:true,showProgress:false,featured:['habit','weekly'],email:'privado@example.org'};
 const show=await call('ana','/api/social-profile',{action:'profile',version:null,profile,metrics});
 assert.equal(show.status,200);const access=await show.json();
 const publicView=(await summary('leo'))[0];
 assert.equal(publicView.social.name,'Dra. Ana');assert.equal(publicView.progress,null);
 assert.deepEqual(publicView.social.featured,['habit']);
 assert.equal(publicView.achievements.find(x=>x.id==='habit').series,'streak');
 assert.doesNotMatch(JSON.stringify(publicView),/privado@example.org|"attempts":56/);
 assert.deepEqual(await summary('no-amigo'),[]);
 assert.equal((await call('', '/api/social-profile')).status,401);
 const update=await call('ana','/api/social-profile',{action:'profile',version:access.version,profile:{...profile,showProgress:true,showAchievements:false},metrics});
 const v=await update.json();const s=(await summary('leo'))[0];
 assert.equal(s.progress.explored,32);assert.equal(s.achievements,null);assert.deepEqual(s.social.featured,[]);
 assert.equal((await call('ana','/api/social-profile',{action:'profile',version:access.version,profile})).status,409);
 assert.equal((await call('ana','/api/social-profile',{action:'profile',version:v.version,profile:{showProfile:false}})).status,200);
 assert.equal((await(await call('ana','/api/social-profile',{action:'progress',metrics})).json()).shared,false);
 assert.equal((await summary('leo'))[0].social,null);assert.equal((await summary('leo'))[0].progress,null);
 assert.equal((await call('leo','/api/friends',{action:'remove',friend:'ana'})).status,200);
 assert.deepEqual(await summary('leo'),[]);
});

test('old explicitly shared totals remain visible until withdrawn, and cannot override a private profile',async()=>{
 const {call,db}=setup();
 await call('ana','/api/friends',{action:'setup',alias:'ana'});
 await call('leo','/api/friends',{action:'setup',alias:'leo'});
 db.prepare('INSERT INTO friendships(a,b) VALUES(?,?)').run('ana','leo');
 const legacy=()=>call('ana','/api/friends',{action:'share',alias:'ana',attempts:12,correct:6,explored:5});
 assert.equal((await legacy()).status,200);
 const read=async()=>((await(await call('leo')).json()).friends[0]);
 assert.equal((await read()).progress.correct,6);
 assert.equal((await(await call('ana','/api/social-profile')).json()).legacy,true);
 assert.equal((await call('ana','/api/social-profile',{action:'profile',version:null,profile:{showProfile:false}},'https://other.example')).status,403);
 assert.equal((await call('ana','/api/social-profile',{action:'profile',version:null,profile:{showProfile:false}})).status,200);
 assert.equal((await legacy()).status,200);
 assert.equal((await read()).progress,null);
});

test('older clients cannot remove a visible new milestone by sending the prior metric shape',async()=>{
 const {call,db}=setup();
 await call('leo','/api/friends',{action:'setup',alias:'leo'});
 const access=await call('ana','/api/social-profile',{action:'profile',version:null,profile:{name:'Ana',showProfile:true,showAchievements:true},metrics:{...metrics,distinctCorrect:20,activeDays:8,recovered:16,strongRuns:1,perfectRuns:1}});
 assert.equal(access.status,200);
 db.prepare('INSERT INTO friendships(a,b) VALUES(?,?)').run('ana','leo');
 const read=async()=>((await(await call('leo')).json()).friends[0]);
 assert.ok((await read()).achievements.some(x=>x.id==='recover-2'));
 const update=await call('ana','/api/social-profile',{action:'progress',metrics:{...metrics,attempts:57}});
 assert.equal(update.status,200);
 const next=await read();
 assert.ok(next.achievements.some(x=>x.id==='recover-2'));
 assert.ok(next.achievements.some(x=>x.id==='perfect-1'));
 assert.equal(next.progress,null);
});

test('selected cosmetic rewards are earned, explicitly shared, and never reveal library choices or milestone dates',async()=>{
 const {call,db}=setup();
 await call('leo','/api/friends',{action:'setup',alias:'Leo'});
 const m={...metrics,bestStreak:7,activeDays:7,distinctCorrect:20,recovered:5,strongRuns:1,perfectRuns:1};
 const profile={name:'Ana',showProfile:true,showAchievements:true,rewards:{title:'gran-maestro',frame:'tablero',cover:'fischer-nocturno',avatar:'gran-maestro-avatar',library:'antigua',milestone:'segunda',completedAt:'discarded'}};
 const publish=async(version,p)=>{const r=await call('ana','/api/social-profile',{action:'profile',version,profile:p,metrics:m});assert.equal(r.status,200);return r.json();};
 let access=await publish(null,profile);
 db.prepare('INSERT INTO friendships(a,b) VALUES(?,?)').run('ana','leo');
 const read=async()=>((await(await call('leo')).json()).friends[0]);
 assert.deepEqual((await read()).social.rewards,{milestone:'segunda'});
 db.prepare('INSERT INTO duel_badge_awards(uid,badge,awarded_at) VALUES(?,?,?)').run('ana','fischer-64',new Date().toISOString());
 access=await publish(access.version,{...profile,rewards:{cover:'fischer-nocturno'}});
 assert.deepEqual((await read()).social.rewards,{cover:'fischer-nocturno'});
 access=await publish(access.version,profile);
 assert.deepEqual((await read()).social.rewards,{title:'gran-maestro',frame:'tablero',cover:'fischer-nocturno',avatar:'gran-maestro-avatar',milestone:'segunda'});
 assert.doesNotMatch(JSON.stringify(await read()), /discarded|antigua|awarded_at/);
 await publish(access.version,{...profile,showAchievements:false});
 assert.equal((await read()).social.rewards,undefined);
 assert.equal((await read()).achievements,null);
});

test('collectible nameplate reaches accepted friends without opening a private profile or exposing coins',async()=>{
 const {call,db}=setup();
 for(const id of ['ana','leo','otro'])await call(id,'/api/friends',{action:'setup',alias:id});
 db.prepare('INSERT INTO friendships(a,b) VALUES(?,?)').run('ana','leo');
 const get=async uid=>(await(await call(uid)).json()).friends;
 const endpoint='/api/social-profile';
 let r=await call('ana',endpoint,{action:'nameplate',version:null,id:'cayetano'});
 assert.equal(r.status,200);let own=await r.json();
 let friend=(await get('leo'))[0];
 assert.equal(friend.nameplateBadge,'cayetano');assert.equal(friend.social,null);assert.equal(friend.progress,null);
 assert.equal(own.showProfile,false);assert.deepEqual(await get('otro'),[]);
 assert.equal((await call('ana',endpoint,{action:'nameplate',version:own.version,id:'unknown'})).status,400);
 r=await call('ana',endpoint,{action:'profile',version:own.version,profile:{name:'Ana',showProfile:true}});
 assert.equal(r.status,200);own=await r.json();
 friend=(await get('leo'))[0];assert.equal(friend.nameplateBadge,'cayetano');assert.equal(friend.social.name,'Ana');
 assert.doesNotMatch(JSON.stringify(friend),/price|balance|bought/);
 r=await call('ana',endpoint,{action:'nameplate',version:own.version,id:null});
 assert.equal(r.status,200);friend=(await get('leo'))[0];
 assert.equal(friend.nameplateBadge,undefined);assert.equal(friend.social.name,'Ana');
});
