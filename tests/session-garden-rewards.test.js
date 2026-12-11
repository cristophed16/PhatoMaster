import test from 'node:test';
import assert from 'node:assert/strict';
import {sessionGardenRewards} from '../src/core/sessionGardenRewards.js';
import {freshState} from '../src/core/storage.js';
import {gardenWallet} from '../src/core/gardenNursery.js';
const now=Date.parse('2026-12-08T21:00:00Z');
const q=(id,chapter,title)=>({id,book:'ENAM 2025',chapter,chapterTitle:title,options:['A','B'],answer:0});
const questions=[q('m1','17','Cardiología'),q('m2','17','Cardiología'),q('m3','17','Cardiología'),q('n1','24','Neumología'),q('n2','24','Neumología'),q('u1','10','Urología')];
const a=(id,questionId,correct,ms,extra={})=>({id,questionId,correct,at:new Date(ms).toISOString(),rating:correct?3:1,...extra});

test('study completion attributes only first clean hits and shows changed plants plus other suggestions',()=>{
 const data=freshState(questions);
 data.attempts=[a('old-miss','m1',false,now-10000),a('one','m1',true,now-9000),a('two','m2',true,now-8000),a('later','n1',true,now-7000)];
 const r=sessionGardenRewards(data,{attemptIds:['one','two']},now);
 assert.equal(r.coins,2);
 assert.equal(gardenWallet(data).balance,3);
 assert.equal(r.plots[0].title,'Cardiología');
 assert.equal(r.plots[0].priorStage,2);
 assert.equal(r.plots[0].stage,3);
 assert.equal(r.plots[0].added,1);
 assert.equal(r.right,2);
 assert.ok(r.suggestions.every(x=>x.title!=='Cardiología'));
 assert.ok(r.suggestions.some(x=>x.title==='Urología'));
 assert.deepEqual(sessionGardenRewards(data,{attemptIds:['one','two']},now),r);
 assert.equal(data.attempts.length,4);
});
test('reopened rapid results do not count mirrored, partial, known or later hits',()=>{
 const data=freshState(questions);
 const t=now-200;
 data.attempts=[a('old','m1',true,t-1000),a('session-1','m1',true,t,{rapidRunId:'run'}),
  a('session-2','m2',true,t,{rapidRunId:'run',written:'partial'}),a('future','u1',true,t+100)];
 data.rapidRuns=[{id:'run',at:new Date(t).toISOString(),answers:[{questionId:'m1',correct:true},{questionId:'m2',correct:true}]}];
 const r=sessionGardenRewards(data,{runId:'run'},now);
 assert.equal(r.coins,0);
 assert.equal(r.attempted,2);
 assert.equal(r.plots.length,1);
 assert.equal(r.plots[0].added,1);
 assert.ok(r.achievements.every(x=>typeof x.title==='string'));
});
test('standalone cases can point to an actual plot without claiming library coins or growth',()=>{
 const r=sessionGardenRewards(freshState(questions),{specialty:'Neumología'},now);
 assert.equal(r.coins,0);
 assert.equal(r.plots.length,0);
 assert.equal(r.suggestions[0].title,'Neumología');
});
