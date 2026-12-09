import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {groups} from '../src/core/scheduler.js';
import {insightSummary} from '../src/core/insightSummary.js';

const questions=Array.from({length:3254},(_,i)=>({
 id:'q'+i,book:'Banco ficticio',chapter:String(i%38),chapterTitle:'Capítulo '+i%38,concept:'Concepto '+i%1000
}));
const tally=rows=>({attempts:rows.length,correct:rows.filter(a=>a.correct).length});
function original(questions,attempts){
 const chapters=groups({questions}).map(({questions,...chapter})=>{
  const ids=new Set(questions.map(q=>q.id)),rows=attempts.filter(a=>ids.has(a.questionId));
  return {...chapter,total:questions.length,...tally(rows),explored:new Set(rows.map(a=>a.questionId)).size};
 });
 const concepts=[...new Set(questions.map(q=>q.concept))].map(concept=>{
  const ids=new Set(questions.filter(q=>q.concept===concept).map(q=>q.id));
  return {concept,...tally(attempts.filter(a=>ids.has(a.questionId)))};
 }).filter(x=>x.attempts).sort((a,b)=>(b.attempts-b.correct)-(a.attempts-a.correct)).slice(0,20);
 return {chapters,concepts};
}
function median(run){
 for(let i=0;i<3;i++)run();
 const samples=Array.from({length:15},()=>{const started=performance.now();run();return performance.now()-started;});
 return +samples.sort((a,b)=>a-b)[7].toFixed(2);
}
const results=[];
for(const size of [10,100,1000,10000]){
 const attempts=Array.from({length:size},(_,i)=>({questionId:'q'+(i%questions.length),correct:i%3===0}));
 const a=original(questions,attempts),b=insightSummary(questions,attempts);
 assert.deepEqual(a,{chapters:b.chapters,concepts:b.concepts});
 results.push({attempts:size,beforeMs:median(()=>original(questions,attempts)),afterMs:median(()=>insightSummary(questions,attempts))});
}
console.table(results);
