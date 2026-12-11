import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenPlotKey,stampGardenGrowth,gardenWaterRounds,gardenRoundOptions,WATER_INTERVAL} from '../src/core/gardenCare.js';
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

test('the bloom review opens a day after reaching half the bank, not after completing it',()=>{
 const halfAt=t+2*day;
 const partial={...init,attempts:[a(0,true,t+day),a(1,true,halfAt),a(2,true,halfAt)]};
 const before=row(partial,halfAt+day-1);
 assert.deepEqual([before.stage,before.covered,before.reassess],[3,3,false]);
 const hydrated=add(partial,round('pre-maturity',halfAt,3,100));
 const ready=row(hydrated,halfAt+day);
 assert.deepEqual([ready.stage,ready.covered,ready.reassess,ready.needsWater,ready.maturityAt],[3,5,true,false,halfAt+day]);
 const mode=gardenRoundOptions(ready,'maturity');
 assert.deepEqual(mode,{id:'maturity',key,dueAt:halfAt+day,rule:2,kind:'bloom',size:5});
 const fails=round('fail-maturity',halfAt+day,2,0).map((x,i)=>({...x,gardenWater:{...mode,id:'fail-maturity',index:i}}));
 const passes=round('maturity',halfAt+day,3,100).map((x,i)=>({...x,gardenWater:{...mode,index:i}}));
 assert.equal(row(add(hydrated,fails),halfAt+day+50).stage,3);
 const complete=add(hydrated,[...fails,...passes]);
 assert.equal(row(complete,halfAt+day+105).stage,4);
 assert.equal(gardenWallet(complete).balance,gardenWallet(hydrated).balance);
 assert.equal(row(complete,halfAt+5*day).stage,4);
});
test('half a bank reaches flowering and a successful next-day review gives fruit before full coverage',()=>{
 const half={...init,attempts:init.attempts.slice(0,3)};
 const readyAt=t+day,ready=row(half,readyAt);
 assert.deepEqual([ready.stage,ready.covered,ready.total,ready.reassess,ready.needsWater],[3,3,6,true,true]);
 const watered=add(half,round('half-bank-review',ready.waterDueAt,3,100));
 const mature=row(watered,readyAt+105);
 assert.deepEqual([mature.stage,mature.covered,mature.total],[4,5,6]);
});
test('a round that straddles the 24-hour boundary does not count as delayed recall',()=>{
 const early=round('straddle',t+day-2,5).map(x=>({...x,gardenWater:{...x.gardenWater,rule:2}}));
 assert.equal(row(add(init,early),t+day+2).stage,3);
 const qualify=round('scheduled',t+day,3).map(x=>({...x,gardenWater:{...x.gardenWater,rule:2}}));
 assert.equal(row(add(init,qualify),t+day+4).stage,4);
});
test('the drop appears at 24 h; leaves droop and sorting priority rises only at 72 h',()=>{
 assert.deepEqual([row(init,t+day).needsWater,row(init,t+day).wilted,row(init,t+day).priority],[true,false,4]);
 assert.equal(row(init,t+3*day-1).wilted,false);
 assert.deepEqual([row(init,t+3*day).needsWater,row(init,t+3*day).wilted,row(init,t+3*day).priority],[true,true,5]);
});
test('a short library can reach adult without changing the five-question watering rule',()=>{
 const short={...init,questions:questions.slice(0,2),attempts:init.attempts.slice(0,2)};
 const mode=gardenRoundOptions(row(short,t+day),'short');
 assert.equal(mode.size,2);
 const finished=add(short,[0,1].map(i=>({...a(i,true,t+day+i,'short-'+i),gardenWater:{...mode,index:i}})));
 assert.equal(row(finished,t+day+2).stage,4);
 assert.equal(gardenWallet(finished).balance,2);
});
