import test from 'node:test';
import assert from 'node:assert/strict';
import {buildProgressGarden,gardenPriorities,gardenStudyQueue,sortGardenMaturity} from '../src/core/progressGarden.js';
const qs=Array.from({length:6},(_,i)=>({id:'enam-test-'+i,book:'ENAM 2025',chapter:'14',chapterTitle:'Pediatría',topic:i<3?'Sepsis neonatal':'Crecimiento',options:['A','B'],answer:0}));
const crimed={...qs[0],id:'crimed-2026-pe-01',book:'CRIMED 2026',chapter:'ped',provenance:{bank:'CRIMED 2026'}};
const ans=(i,at,correct=true,id=i+'-'+at)=>({id,questionId:qs[i].id,at,correct});
const stamp=(day,hour='00')=>'2026-12-'+day+'T'+hour+':00:00Z';
test('garden plots sort by growth stage and progress in either direction without mutating the list',()=>{
 const rows=[
  {key:'sprout-late',stage:1,covered:4,total:10},
  {key:'fruit',stage:4,covered:5,total:10},
  {key:'sprout-early',stage:1,covered:1,total:10},
  {key:'flower',stage:3,covered:8,total:10},
 ];
 assert.deepEqual(sortGardenMaturity(rows).map(row=>row.key),['fruit','flower','sprout-late','sprout-early']);
 assert.deepEqual(sortGardenMaturity(rows,'asc').map(row=>row.key),['sprout-early','sprout-late','flower','fruit']);
 assert.deepEqual(rows.map(row=>row.key),['sprout-late','fruit','sprout-early','flower']);
});
const report=(attempts=[],date='08',extra={})=>buildProgressGarden({questions:[...qs,crimed],attempts,...extra},{now:stamp(date),timeZone:'UTC'});
const pedi=rows=>rows.find(row=>row.bank==='enam');
test('garden shows five growth stages, keeps ENAM and CRIMED separate, and uses distinct questions',()=>{
 const first=[ans(0,stamp('01')),ans(0,stamp('01','01'))];
 const growing=[...first,ans(1,stamp('01'))];
 const middle=[...growing,ans(2,stamp('01'))];
 const complete=[...middle,...[3,4,5].map(i=>ans(i,stamp('01')))];
 const earlyRound=[...complete,...[0,1,2].map(i=>ans(i,stamp('01','22')))];
 const verified=[...earlyRound,...[0,1,2].map(i=>ans(i,stamp('03')))];
 assert.deepEqual([[],first,growing,middle,complete,earlyRound,verified].map(a=>pedi(report(a)).stage),[0,1,2,3,3,3,4]);
 const rows=report([...verified,ans(0,stamp('03','02'),false)]);
 assert.equal(pedi(rows).stage,4);
 assert.equal(rows.find(row=>row.bank==='crimed').stage,0);
 assert.equal(pedi(rows).covered,6);
});
test('garden stages use 5%, 25%, and 50% of distinct questions, with fruit ready a day after 50%',()=>{
 const base=Date.parse('2027-01-01T00:00:00Z');
 function atCoverage(total,covered,now=base+2*86_400_000){
  const questions=Array.from({length:total},(_,i)=>({id:'large-'+total+'-'+i,book:'ENAM 2027',chapter:'14',chapterTitle:'Pediatría',options:['A','B'],answer:0}));
  const attempts=questions.slice(0,covered).map((q,i)=>({id:'a-'+i,questionId:q.id,at:new Date(base+i*1000).toISOString(),correct:true}));
  return buildProgressGarden({questions,attempts},{now,timeZone:'UTC'})[0];
 }
 assert.equal(atCoverage(300,14).stage,0);
 assert.equal(atCoverage(300,15).stage,1);
 assert.equal(atCoverage(300,74).stage,1);
 assert.equal(atCoverage(300,75).stage,2);
 assert.equal(atCoverage(300,149).stage,2);
 const halfLarge=atCoverage(300,150);
 assert.equal(halfLarge.stage,3);
 assert.equal(halfLarge.maturityAt,base+149_000+86_400_000);
 assert.equal(atCoverage(40,1).stage,0);
 assert.equal(atCoverage(40,2).stage,1);
 assert.equal(atCoverage(40,10).stage,2);
 assert.equal(atCoverage(40,20).stage,3);
});
test('a pending drop keeps earned fruit and a single correct answer does not clear it',()=>{
 const full=qs.map((_,i)=>ans(i,stamp('01')));
 const verified=[...full,...[0,1,2].map(i=>ans(i,stamp('03')))];
 const missed=[...verified,ans(0,stamp('05'),false)];
 const due=pedi(report(missed,'08'));
 assert.deepEqual([due.stage,due.wilted,due.overdue],[4,true,1]);
 const recovered=pedi(report([...missed,ans(0,stamp('07'))],'08'));
 assert.deepEqual([recovered.stage,recovered.wilted,recovered.overdue],[4,true,0]);
 const stale=buildProgressGarden({questions:qs,attempts:verified},{now:stamp('28'),timeZone:'UTC'})[0];
 assert.deepEqual([stale.stage,stale.wilted,stale.overdue],[4,true,0]);
});
test('error recommendations weight the distinct recent sample; prefer due and fresh related questions',()=>{
 const a=ans(0,stamp('05'),false);
 a.errorReflection={reason:'between-two',at:1};
 const reportRows=report([a,ans(1,stamp('05'),false),ans(3,stamp('06')),ans(3,stamp('07'))]);
 const row=gardenPriorities(reportRows)[0];
 assert.equal(row.sample,3);
 assert.equal(row.errors,2);
 assert.equal(row.topic.title,'Sepsis neonatal');
 assert.equal(row.commonReason,'between-two');
 assert.deepEqual(gardenStudyQueue(row,3,()=>0),[qs[0].id,qs[1].id,qs[2].id]);
 assert.equal(gardenPriorities(report([ans(0,stamp('08'),false)]),3).length,0);
});
test('rapid-run attempts are not weighted twice, and a legacy run still counts',()=>{
 const a=ans(0,stamp('01'));
 a.rapidRunId='run';
 const result=pedi(report([a],'08',{rapidRuns:[{id:'run',at:stamp('01'),answers:[{questionId:qs[0].id,correct:false},{questionId:qs[1].id,correct:true}]}]}));
 assert.equal(result.covered,2);assert.equal(result.sample,2);assert.equal(result.errors,0);
});
