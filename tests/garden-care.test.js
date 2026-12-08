import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenPlotKey,stampGardenGrowth,gardenWaterRounds,WATER_INTERVAL} from '../src/core/gardenCare.js';
import {buildProgressGarden,gardenStudyQueue} from '../src/core/progressGarden.js';
import {gardenWallet,gardenStudyRewardEntries} from '../src/core/gardenNursery.js';
import {sessionGardenRewards} from '../src/core/sessionGardenRewards.js';

const t=Date.parse('2027-01-01T00:00:00Z'),day=WATER_INTERVAL;
const questions=Array.from({length:6},(_,i)=>({id:'q'+i,book:'ENAM 2025',chapter:'31',chapterTitle:'Bioética',answer:0,options:['A','B']}));
const key=gardenPlotKey(questions[0]);
const a=(question,correct,at,id='a-'+question+'-'+at)=>({questionId:'q'+question,correct,id,at:new Date(at).toISOString(),rating:correct?3:1});
const init={questions,attempts:questions.map((_,i)=>a(i,true,t)),settings:{}};
const row=(data,now)=>buildProgressGarden(data,{now})[0];
const round=(id,dueAt,right,offset=0)=>Array.from({length:5},(_,i)=>({...a(i,i<right,dueAt+offset+i,id+'-'+i),gardenGrowth:false,gardenWater:{id,key,dueAt,index:i}}));
const add=(d,attempts)=>({...d,attempts:[...d.attempts,...attempts]});

test('first drop appears at 24 hours; an ordinary correct answer or unfinished/failed watering never clears it',()=>{
 const dueAt=t+day,passed=round('pass',dueAt,3,100);
 assert.equal(row(init,dueAt-1).needsWater,false);
 assert.equal(row(init,dueAt).needsWater,true);
 const fail=add(init,[a(0,true,dueAt+1),...round('fail',dueAt,2,10),...passed.slice(0,4)]);
 assert.equal(row(fail,dueAt+500).needsWater,true);
 assert.equal(row(fail,dueAt+500).stage,3);
 assert.equal(gardenWallet(fail).balance,6);
 const report=sessionGardenRewards(fail,{attemptIds:round('fail',dueAt,2,10).map(a=>a.id)},dueAt+500);
 assert.deepEqual([report.watering,report.right,report.coins,report.plots[0].watered],[true,2,0,false]);
});
test('three of five distinct answers from one round clear the drop, grant gold once, and reset the timer',()=>{
 const dueAt=t+day,passed=round('pass',dueAt,3,100),end=dueAt+104;
 const d=add(init,[...round('fail',dueAt,2,10),...passed]);
 assert.deepEqual([row(d,end).needsWater,row(d,end).stage,row(d,end).waterDueAt],[false,4,end+day]);
 assert.equal(row(d,end+day-1).needsWater,false);
 assert.deepEqual([row(d,end+day).needsWater,row(d,end+day).stage],[true,4]);
 const report=sessionGardenRewards(d,{attemptIds:passed.map(a=>a.id)},end);
 assert.deepEqual([report.coins,report.plots[0].watered,gardenWallet(d).balance],[3,true,9]);
 assert.equal(gardenWallet(add(d,passed)).balance,9);
 assert.equal(gardenWallet({...d,questions:[]}).balance,9);
 assert.equal(gardenStudyRewardEntries(d.attempts).filter(e=>e.at===end).length,3);
});
test('parallel waterings in the same window and repeated questions do not stack rewards',()=>{
 const dueAt=t+day,first=round('one',dueAt,3,10),other=round('two',dueAt,5,50);
 const bogus=round('bogus',dueAt,5).map(a=>({...a,questionId:'q0'}));
 assert.equal(gardenWaterRounds([...bogus,...first,...other]).length,1);
 assert.equal(gardenWallet(add(init,[...bogus,...first,...other])).balance,9);
 const second=round('next',dueAt+14+day,5);
 assert.equal(gardenWallet(add(init,[...first,...second])).balance,14);
});
test('new first hits earn coins while growing, not after all questions have been answered',()=>{
 const prev={...init,attempts:questions.slice(0,4).map((_,i)=>a(i,true,t))};
 const full=add(prev,stampGardenGrowth(prev,[a(4,true,t+1),a(5,false,t+2)]));
 const missedBefore=stampGardenGrowth(full,[a(5,true,t+3)]);
 assert.equal(missedBefore[0].gardenGrowth,false);
 assert.equal(gardenWallet(add(full,missedBefore)).balance,5);
 assert.equal(gardenStudyQueue(row(full,t+day)).length,5);
 assert.equal(row({...full,questions:questions.slice(0,4)},t+day).needsWater,false);
});
