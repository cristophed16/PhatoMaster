import test from 'node:test';
import assert from 'node:assert/strict';
import {buildProgressGarden,gardenStageLabel,sortGardenMaturity} from '../src/core/progressGarden.js';
const qs=Array.from({length:6},(_,i)=>({id:'enam-test-'+i,book:'ENAM 2025',chapter:'14',chapterTitle:'Pediatría',topic:i<3?'Sepsis neonatal':'Crecimiento',options:['A','B'],answer:0}));
const crimed={...qs[0],id:'crimed-2026-pe-01',book:'CRIMED 2026',chapter:'ped',provenance:{bank:'CRIMED 2026'}};
const ans=(i,at,correct=true,id=i+'-'+at)=>({id,questionId:qs[i].id,at,correct});
const stamp=(day,hour='00')=>'2026-12-'+day+'T'+hour+':00:00Z';
const report=(attempts=[],date='08',extra={})=>buildProgressGarden({questions:[...qs,crimed],attempts,...extra},{now:stamp(date),timeZone:'UTC'});
const pedi=rows=>rows.find(row=>row.bank==='enam');

test('garden plots sort by growth stage and progress in either direction without mutating the list',()=>{
 const rows=[{key:'sprout-late',stage:1,covered:4,total:10},{key:'fruit',stage:4,covered:5,total:10},{key:'sprout-early',stage:1,covered:1,total:10},{key:'flower',stage:3,covered:8,total:10}];
 assert.deepEqual(sortGardenMaturity(rows).map(row=>row.key),['fruit','flower','sprout-late','sprout-early']);
 assert.deepEqual(sortGardenMaturity(rows,'asc').map(row=>row.key),['sprout-early','sprout-late','flower','fruit']);
 assert.deepEqual(rows.map(row=>row.key),['sprout-late','fruit','sprout-early','flower']);
});
test('the adult milestone uses species-aware labels for flowering plants',()=>{
 assert.equal(gardenStageLabel(4,'lavender'),'Lavanda adulta');
 assert.equal(gardenStageLabel(4,'tomato'),'Con fruto');
});
test('garden keeps five visual stages, separates banks and preserves previously earned fruit',()=>{
 const first=[ans(0,stamp('01')),ans(0,stamp('01','01'))],growing=[...first,ans(1,stamp('01'))],middle=[...growing,ans(2,stamp('01'))],complete=[...middle,...[3,4,5].map(i=>ans(i,stamp('01')))];
 const earlyRound=[...complete,...[0,1,2].map(i=>ans(i,stamp('01','22')))];
 const verified=[...earlyRound,...[0,1,2].map(i=>ans(i,stamp('03')))];
 assert.deepEqual([[],first,growing,middle,complete,earlyRound,verified].map(a=>pedi(report(a)).stage),[0,1,2,3,4,4,4]);
 const rows=report([...verified,ans(0,stamp('03','02'),false)]);
 assert.equal(pedi(rows).stage,4);assert.equal(rows.find(row=>row.bank==='crimed').stage,0);assert.equal(pedi(rows).covered,6);
});
test('accumulated growth milestones are 5%, 25%, 50%, and 80%',()=>{
 const base=Date.parse('2027-01-01T00:00:00Z');
 function atCoverage(total,covered){
  const questions=Array.from({length:total},(_,i)=>({id:'large-'+total+'-'+i,book:'ENAM 2027',chapter:'14',chapterTitle:'Pediatría',options:['A','B'],answer:0}));
  const attempts=questions.slice(0,covered).map((q,i)=>({id:'a-'+i,questionId:q.id,at:new Date(base+i*1000).toISOString(),correct:true}));
  return buildProgressGarden({questions,attempts},{now:base+30*86_400_000,timeZone:'UTC'})[0];
 }
 assert.equal(atCoverage(300,14).stage,0);assert.equal(atCoverage(300,15).stage,1);assert.equal(atCoverage(300,74).stage,1);assert.equal(atCoverage(300,75).stage,2);assert.equal(atCoverage(300,149).stage,2);
 assert.equal(atCoverage(300,150).stage,3);assert.equal(atCoverage(300,239).stage,3);const large=atCoverage(300,240);assert.equal(large.stage,4);
 assert.equal(atCoverage(40,1).stage,0);assert.equal(atCoverage(40,2).stage,1);assert.equal(atCoverage(40,10).stage,2);assert.equal(atCoverage(40,20).stage,3);assert.equal(atCoverage(40,31).stage,3);assert.equal(atCoverage(40,32).stage,4);
});
test('an incomplete adult plot gets a five-day drop and wilts on day seven without losing growth',()=>{
 const covered=[0,1,2,3,4].map(i=>ans(i,stamp('01'))),five=pedi(report(covered,'06')),seven=pedi(report(covered,'08'));
 assert.equal(five.stage,4);assert.equal(five.needsWater,true);assert.equal(five.wilted,false);assert.equal(five.daysSinceReview,5);
 assert.equal(seven.stage,4);assert.equal(seven.needsWater,true);assert.equal(seven.wilted,true);assert.equal(seven.covered,5);assert.equal(seven.daysSinceReview,7);
 const resumed=pedi(report([...covered,ans(0,stamp('07','23'),false)],'08'));
 assert.equal(resumed.stage,4);assert.equal(resumed.needsWater,false);assert.equal(resumed.wilted,false);
 const complete=pedi(report([...covered,ans(5,stamp('01'))],'28'));
 assert.equal(complete.stage,4);assert.equal(complete.needsWater,false);assert.equal(complete.wilted,false);
 for(const field of ['overdue','priority','reassess','waterDueAt','suggestions'])assert.equal(field in seven,false,field);
});
test('rapid-run attempts are not weighted twice and legacy runs still count distinct questions',()=>{
 const a=ans(0,stamp('01'));a.rapidRunId='run';
 const result=pedi(report([a],'08',{rapidRuns:[{id:'run',at:stamp('01'),answers:[{questionId:qs[0].id,correct:false},{questionId:qs[1].id,correct:true}]}]}));
 assert.equal(result.covered,2);assert.equal(result.sample,undefined);assert.equal(result.errors,undefined);
});
