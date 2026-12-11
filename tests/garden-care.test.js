import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenPlotKey,stampGardenGrowth,gardenWaterRounds,WATER_INTERVAL} from '../src/core/gardenCare.js';
import {buildProgressGarden} from '../src/core/progressGarden.js';
import {gardenWallet} from '../src/core/gardenNursery.js';
import {sessionGardenRewards} from '../src/core/sessionGardenRewards.js';

const t=Date.parse('2026-12-01T00:00:00Z'),day=WATER_INTERVAL;
const questions=Array.from({length:6},(_,i)=>({id:'q'+i,book:'ENAM 2025',chapter:'31',chapterTitle:'Bioética',answer:0,options:['A','B']}));
const key=gardenPlotKey(questions[0]);
const a=(question,correct,at,id='a-'+question+'-'+at)=>({questionId:'q'+question,correct,id,at:new Date(at).toISOString(),rating:correct?3:1});
const init={questions,attempts:questions.map((_,i)=>a(i,true,t)),settings:{}};
const row=(data,now)=>buildProgressGarden(data,{now})[0];
const round=(id,dueAt,right,offset=0)=>Array.from({length:5},(_,i)=>({...a(i,i<right,dueAt+offset+i,id+'-'+i),gardenGrowth:false,gardenWater:{id,key,dueAt,index:i}}));
const add=(d,attempts)=>({...d,attempts:[...d.attempts,...attempts]});

test('new progress awards retain first-hit eligibility and stop creating it after full coverage',()=>{
 const prev={...init,attempts:questions.slice(0,4).map((_,i)=>a(i,true,t))};
 const first=stampGardenGrowth(prev,[a(4,true,t+1),a(5,false,t+2)]);
 const repeat=stampGardenGrowth({...prev,attempts:[...prev.attempts,...first]},[a(5,true,t+3)]);
 assert.deepEqual(first.map(x=>x.gardenGrowth),[true,true]);assert.equal(repeat[0].gardenGrowth,false);
 assert.equal(gardenWallet(add(prev,[...first,...repeat])).balance,5);
});
test('legacy successful watering records retain already earned coins without active care state',()=>{
 const dueAt=t+day,passed=round('legacy',dueAt,3,100),legacy=add(init,passed);
 assert.equal(gardenWaterRounds(legacy.attempts).length,1);
 assert.equal(gardenWallet(legacy).balance,9);
 const grown=row(legacy,dueAt+200);
 assert.equal(grown.stage,4);assert.equal(grown.needsReinforcement,false);assert.equal(grown.wilted,false);
 for(const field of ['overdue','waterDueAt','priority'])assert.equal(field in grown,false);
});
test('old fruit milestones remain visible without any new maintenance requirement',()=>{
 const full={...init,attempts:questions.map((_,i)=>a(i,true,t))};
 const verified=add(full,[...questions.slice(0,3).map((_,i)=>a(i,true,t+2*day+i))]);
 const historicalRound=round('bloom',t+3*day,3,100).map((x,i)=>({...x,gardenWater:{...x.gardenWater,kind:'bloom',size:5,index:i}}));
 const mature=add(verified,historicalRound);
 assert.equal(row(mature,t+5*day).stage,4);
 assert.equal(gardenWallet(mature).balance>=6,true);
});
test('garden session summary announces growth and rewards without care prompts or suggestions',()=>{
 const attempts=[a(0,true,t+day,'new-0'),a(1,false,t+day+1000,'new-1')];
 const data={questions,attempts:[],settings:{},rapidRuns:[]};
 const report=sessionGardenRewards({...data,attempts},{attemptIds:attempts.map(x=>x.id)},t+day+2000);
 assert.equal(report.plots.length,1);
 for(const field of ['watering','suggestions'])assert.equal(field in report,false);
 for(const field of ['watered','needsWater','wilted'])assert.equal(field in report.plots[0],false);
});
