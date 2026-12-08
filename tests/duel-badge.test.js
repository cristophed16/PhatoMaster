import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {deckVersion,questions} from '../server/duel-bank.js';
import {fischerQualifies,ensureFischerAward,readFischerProgress,readDuelWinsProgress} from '../server/duels.js';
import worker from '../server/index.js';

const now=Date.now();
const entries=Array.from({length:18},(_,i)=>({i,opts:questions[i].options.map((_,j)=>j)}));
const correct=entries.map(({i})=>questions[i].answer);
const wrong=entries.map(({i})=>(questions[i].answer+1)%questions[i].options.length);
const round=JSON.stringify({v:deckVersion,topic:'mixto',bank:'original',entries,wildcardRules:2});
const perfect=JSON.stringify(correct.slice(0,16));
const row=(patch={})=>({id:'base',host:'ana',guest:'leo',created:now-665000,starts:now-650000,ends:now-50000,duration:600,cancelled:0,round,host_answers:perfect,guest_answers:JSON.stringify(correct.slice(0,7)),...patch});

test('Fischer needs an actual 10-minute victory, no errors, and strictly more than 1500 actual points',()=>{
 assert.equal(fischerQualifies(row(),'ana',now),true);
 assert.equal(fischerQualifies(row(),'leo',now),false);
 assert.equal(fischerQualifies(row({host:'leo',guest:'ana',guest_answers:perfect,host_answers:'[]'}),'ana',now),true);
 for(const patch of [
  {duration:540},{cancelled:1},{starts:null},{ends:now+1000},
  {host_answers:JSON.stringify(correct.slice(0,15))},
  {guest_answers:perfect},{guest_answers:JSON.stringify(correct.slice(0,17))},
  {host_answers:JSON.stringify([...correct.slice(0,16),wrong[16]])},
  {round:JSON.stringify({v:deckVersion,bank:'original',entries})},
  {host_hint:JSON.stringify([{kind:'clinical',token:3,slot:3},{kind:'clinical',token:7,slot:7}])},
 ])assert.equal(fischerQualifies(row(patch),'ana',now),false,JSON.stringify(patch).slice(0,120));
 assert.equal(fischerQualifies(row({host_hint:JSON.stringify([{kind:'clinical',token:3,slot:3}])}),'ana',now),true);
});

test('64 qualifying victories across all history unlock once; only permitted friends can see it',async()=>{
 const database=new DatabaseSync(':memory:');
 for(const name of ['0000_friends','0002_duels','0003_duel_moves','0004_duel_wildcard','0007_social_profile','0008_duel_badges'])database.exec(readFileSync('drizzle/'+name+'.sql','utf8'));
 const DB={prepare(q){return{bind(...v){const s=database.prepare(q);return{run:async()=>({meta:s.run(...v)}),first:async()=>s.get(...v),all:async()=>({results:s.all(...v)})};}};}};
 const insert=database.prepare('INSERT INTO duels(id,host,guest,created,starts,ends,duration,cancelled,round,host_answers,guest_answers) VALUES(?,?,?,?,?,?,?,?,?,?,?)');
 const add=(n,patch={})=>insert.run(...Object.values(row({id:'round-'+n,created:now-8*86400000-n,...patch})));
 // Several disqualified matches force pagination, while one eligible win predates the recent list.
 add(998,{host_answers:JSON.stringify(correct.slice(0,15))});
 for(let i=0;i<63;i++)add(i);
 for(let i=0;i<5;i++)add(100+i,{guest_answers:perfect});
 assert.deepEqual(await readFischerProgress({DB},'ana',now),{earned:false,count:63});
 add(999,{created:now-60*86400000});
 assert.equal(await ensureFischerAward({DB},'ana',now),true);
 assert.equal(await ensureFischerAward({DB},'ana',now),true);
 assert.equal(database.prepare('SELECT count(*) n FROM duel_badge_awards WHERE uid=?').get('ana').n,1);
 assert.equal(await ensureFischerAward({DB},'leo',now),false);
 const origin='https://example.org';
 const fetchAs=(uid,path,body)=>worker.fetch(new Request(origin+path,{method:body?'POST':'GET',headers:{'oai-authenticated-user-id':uid,Origin:origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}),{DB});
 database.prepare('INSERT INTO profiles(uid,alias) VALUES(?,?)').run('ana','Ana');
 database.prepare('INSERT INTO profiles(uid,alias) VALUES(?,?)').run('leo','Leo');
 database.prepare('INSERT INTO friendships(a,b) VALUES(?,?)').run('ana','leo');
 const access=(await(await fetchAs('ana','/api/social-profile?logros=1')).json());
 assert.equal(access.fischer,true);assert.equal(access.fischerProgress,64);
 const friends=async user=>(await(await fetchAs(user,'/api/friends')).json()).friends;
 assert.equal((await friends('leo'))[0].achievements,null);
 const asOf=Math.floor((now-5*3600000)/86400000);
 await fetchAs('ana','/api/social-profile',{action:'profile',version:access.version,profile:{showProfile:true,showAchievements:true,featured:['fischer-64']},metrics:{attempts:0,correct:0,explored:0,streak:0,bestStreak:0,sessions:0,asOf}});
 assert.equal((await friends('leo'))[0].achievements[0].label,'Odio la medicina');
 assert.deepEqual((await friends('leo'))[0].social.featured,['fischer-64']);
 assert.deepEqual(await friends('outsider'),[]);
});

test('Mente de arena counts ten distinct past victories from both duel formats, and shares only when allowed',async()=>{
 const database=new DatabaseSync(':memory:');
 for(const name of ['0000_friends','0002_duels','0003_duel_moves','0004_duel_wildcard','0007_social_profile','0008_duel_badges'])database.exec(readFileSync('drizzle/'+name+'.sql','utf8'));
 const DB={prepare(q){return{bind(...v){const s=database.prepare(q);return{run:async()=>({meta:s.run(...v)}),first:async()=>s.get(...v),all:async()=>({results:s.all(...v)})};}};}};
 const insert=database.prepare('INSERT INTO duels(id,host,guest,created,starts,ends,duration,cancelled,round,host_answers,guest_answers) VALUES(?,?,?,?,?,?,?,?,?,?,?)');
 const host=JSON.stringify([correct[0],wrong[1]]),guest=JSON.stringify([wrong[0]]);
 const add=(id,extra={})=>insert.run(...Object.values(row({id,created:now-19*86400000,host_answers:host,guest_answers:guest,duration:60,...extra})));
 for(let i=0;i<8;i++)add('won-'+i);
 add('tie',{guest_answers:host});
 add('loss',{guest_answers:perfect});
 add('cancelled',{cancelled:1});
 add('ongoing',{ends:now+10000});
 const asyncRound=JSON.stringify({...JSON.parse(round),timing:'correspondence',hostTurnStart:now-700000,guestTurnStart:now-650000});
 add('correspondence',{created:now-790000,duration:600,round:asyncRound});
 add('abandoned',{created:now-790000,duration:600,round:asyncRound,guest_answers:'[]'});
 assert.deepEqual(await readDuelWinsProgress({DB},'ana',now),{earned:false,count:9});
 assert.deepEqual(await readDuelWinsProgress({DB},'ana',now),{earned:false,count:9});
 const origin='https://example.org';
 const fetchAs=(uid,path,body)=>worker.fetch(new Request(origin+path,{method:body?'POST':'GET',headers:{'oai-authenticated-user-id':uid,Origin:origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}),{DB});
 database.exec("INSERT INTO profiles(uid,alias) VALUES('ana','Ana'),('leo','Leo'); INSERT INTO friendships(a,b) VALUES('ana','leo');");
 const profile={name:'Ana',showProfile:true,showAchievements:true,rewards:{avatar:'mente-de-arena-avatar'},featured:['duel-wins-10']};
 const metrics={attempts:0,correct:0,explored:0,streak:0,bestStreak:0,sessions:0,asOf:Math.floor((now-5*3600000)/86400000)};
 const prefs=()=>fetchAs('ana','/api/social-profile?logros=1').then(r=>r.json());
 const save=(version,changes={})=>fetchAs('ana','/api/social-profile',{action:'profile',profile:{...profile,...changes},version,metrics}).then(r=>r.json());
 const shared=()=>fetchAs('leo','/api/friends').then(r=>r.json()).then(x=>x.friends[0]);
 let p=await prefs();assert.equal(p.duelWinsProgress,9);p=await save(p.version);
 assert.equal((await shared()).social.rewards,undefined);
 add('won-as-guest',{host:'leo',guest:'ana',host_answers:guest,guest_answers:host});
 p=await prefs();assert.equal(p.duelWins,true);assert.equal(p.duelWinsProgress,10);
 assert.equal(p.fischer,false);
 await prefs();
 assert.equal(database.prepare("SELECT count(*) n FROM duel_badge_awards WHERE uid='ana' AND badge='duel-wins-10'").get().n,1);
 p=await save(p.version);
 assert.equal((await shared()).social.rewards.avatar,'mente-de-arena-avatar');
 assert.deepEqual((await shared()).social.featured,['duel-wins-10']);
 await save(p.version,{showAchievements:false});
 assert.equal((await shared()).social.rewards,undefined);
});
