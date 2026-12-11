import {test} from 'node:test';
import assert from 'node:assert/strict';
import {achievementsFor,studyMetrics,privateProfile,signoutHref,signoutReturn} from '../src/core/private-profile.js';
import {nextRoute,routeFor,hashes} from '../src/core/navigation.js';

test('private profile has safe defaults, validated styles and bounded display names',()=>{
 assert.deepEqual(privateProfile(),{name:'',avatar:'initials',color:'blue',banner:'aurora',bio:'',focus:'',showProfile:false,showProgress:false,showAchievements:false,featured:[]});
 assert.deepEqual(privateProfile({name:'   Dra.   Ángel  ',avatar:'scope',color:'plum'}),{...privateProfile(),name:'Dra. Ángel',avatar:'scope',color:'plum'});
 const sanitized=privateProfile({name:'x\u202e'+ '🙋'.repeat(85),avatar:'https://some.example/file',color:'url(unsafe)'});
 assert.equal(Array.from(sanitized.name).length,48);
 assert.ok(!sanitized.name.includes('\u202e'));assert.equal(sanitized.avatar,'initials');assert.equal(sanitized.color,'blue');
});

test('profile has a real internal route and logout uses the platform-owned, same-origin endpoint',()=>{
 const page=nextRoute(routeFor('',null),'profile');
 assert.equal(page.depth,1);assert.equal(hashes.profile,'#mi-perfil');
 assert.equal(routeFor('#mi-perfil',null).page,'profile');
 const exit=new URL(signoutHref,'https://pathomaster.example');
 assert.equal(exit.origin,'https://pathomaster.example');assert.equal(exit.pathname,'/signout-with-chatgpt');
 assert.equal(exit.searchParams.get('return_to'),signoutReturn);
 assert.equal(signoutReturn,'/?sesion=cerrada');
});

test('study badges reflect distinct answers and not the activity calendar',()=>{
 const now=Date.parse('2026-12-08T12:30:00Z');
 const attempts=[
  {id:'1',questionId:'a',correct:true,at:'2026-12-06T20:00:00Z'},
  {id:'2',questionId:'a',correct:false,at:'2026-12-07T01:00:00Z'},
  {id:'3',questionId:'b',correct:true,at:'2026-12-07T12:00:00Z'},
  {id:'4',questionId:'c',correct:true,at:'2026-12-08T15:00:00Z'}];
 const values=studyMetrics({attempts,rapidRuns:[{id:'r1'}]},now);
 assert.equal(values.attempts,4);
 assert.equal(values.explored,3);
 assert.equal(values.correct,3);
 assert.equal(values.streak,3);
 assert.equal(values.bestStreak,3);
 assert.equal(values.answerStreak,2);
 const late=studyMetrics({attempts},now+4*86400000);
 assert.equal(late.streak,0);assert.equal(late.bestStreak,3);
 assert.deepEqual(achievementsFor(values).filter(a=>a.unlocked&&['first','habit','rapid'].includes(a.id)).map(a=>a.id),['first','rapid']);
 assert.deepEqual(privateProfile({featured:['first','first','bad','habit','rapid','weekly'],showProgress:'yes',bio:'x'.repeat(200),banner:'unknown'}).featured,['first','habit','rapid']);
});

test('100 achievements are organized in 10 strictly increasing series, keeping the eight old identifiers',()=>{
 const every=achievementsFor({});
 assert.equal(every.length,114);
 assert.equal(new Set(every.map(a=>a.id)).size,114);
 assert.equal(new Set(every.map(a=>a.label)).size,114);
 const all=every.filter(a=>a.series!=='specialty');
 assert.equal(all.length,100);
 const series=Object.groupBy(all,r=>r.series);
 assert.equal(Object.keys(series).length,10);
 for(const stages of Object.values(series)){
  assert.deepEqual(stages.map(a=>a.level),[1,2,3,4,5,6,7,8,9,10]);
  assert.ok(stages.every((a,i)=>!i||a.target>stages[i-1].target));
  assert.equal(new Set(stages.map(a=>a.tier)).size,5);
 }
 assert.deepEqual(Object.fromEntries(all.filter(a=>['first','explorer','century','precise','habit','weekly','rapid','rapid-five'].includes(a.id)).map(a=>[a.id,a.target])),
  {first:1,explorer:25,century:100,precise:50,habit:3,weekly:7,rapid:1,'rapid-five':5});
});

test('recovered questions require a later correct attempt, and scoring badges count only qualifying new rapid rounds',()=>{
 const at=i=>'2026-12-0'+i+'T12:00:00Z';
 const a=(questionId,correct,i)=>({questionId,correct,at:at(i)});
 const attempts=[a('a',true,1),a('a',false,2),a('b',false,1),a('b',true,2),a('b',true,3),a('c',true,1),a('c',false,1)];
 const run=(size,right,retry)=>({answers:Array.from({length:size},(_,i)=>({correct:i<right})),...(retry&&{retry:{round:1}})});
 const rapidRuns=[run(4,4),run(5,3),run(5,4),run(6,6),run(5,5,true)];
 const m=studyMetrics({attempts,rapidRuns},Date.parse(at(4)));
 assert.equal(m.distinctCorrect,3);
 assert.equal(m.activeDays,3);
 assert.equal(m.recovered,1);
 assert.equal(m.strongRuns,2);
 assert.equal(m.perfectRuns,1);
 assert.equal(m.sessions,5);
 assert.equal(achievementsFor(m).find(a=>a.id==='recover-1').unlocked,false);
 assert.equal(achievementsFor({...m,recovered:5}).find(a=>a.id==='recover-1').unlocked,true);
 assert.equal(achievementsFor(m).find(a=>a.id==='recover-2').unlocked,false);
});

test('no achievement requires the passage of days',()=>{
 const effort={attempts:12000,correct:10000,explored:2000,distinctCorrect:1800,recovered:800,answerStreak:30,plantsUnlocked:9,sessions:400,strongRuns:300,perfectRuns:250};
 const fast=achievementsFor({...effort,activeDays:1,bestStreak:1});
 assert.deepEqual(fast,achievementsFor({...effort,activeDays:365,bestStreak:365}));
 assert.ok(fast.find(a=>a.id==='practice-10').unlocked);
 assert.ok(fast.find(a=>a.id==='streak-5').unlocked);
 assert.ok(fast.find(a=>a.id==='days-5').unlocked);
 assert.equal(fast.find(a=>a.id==='days-6').unlocked,false);
 assert.ok(fast.every(a=>!('daysRequired' in a)&&!/días|semanas|meses/i.test(a.description)));
});

test('Garden collection excludes starter plants and only counts earned or bought species',()=>{
 const at=Date.parse('2026-12-04T12:00:00Z');
 const base={attempts:[],questions:[],settings:{garden:{retainedEarned:[{id:'old-reward',at,coins:50}],bought:{sunflower:{at:at+1,price:50},blueberry:{at:at+2,price:56}}}}};
 assert.equal(studyMetrics(base,at+10).plantsUnlocked,1);
 assert.equal(studyMetrics({},at+10).plantsUnlocked,0);
 assert.equal(achievementsFor(studyMetrics(base,at+10)).find(a=>a.id==='days-1').unlocked,true);
});

test('profile shop, privacy, editor, and awards have independent history entries',()=>{
 for(const [page,hash] of [['profile-shop','#tienda'],['profile-privacy','#privacidad'],['profile-edit','#editar-perfil'],['profile-awards','#logros']]){
  const route=nextRoute(routeFor('#mi-perfil',null),page);
  assert.equal(route.depth,1);
  assert.equal(route.prevPage,'profile');
  assert.equal(routeFor(hash,null).page,page);
 }
});
