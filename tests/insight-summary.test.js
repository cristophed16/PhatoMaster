import {test} from 'node:test';
import assert from 'node:assert/strict';
import {insightSummary} from '../src/core/insightSummary.js';
import {groups} from '../src/core/scheduler.js';

test('insights preserve chapter counts, distinct questions, score and stable concept ranking',()=>{
 const questions=Array.from({length:75},(_,i)=>({
  id:'q'+i,book:'Prueba',chapter:String(i%3),chapterTitle:'Capítulo '+i%3,concept:'Concepto '+i%23
 }));
 const attempts=Array.from({length:600},(_,i)=>({questionId:'q'+(i%80),correct:i%3===0}));
 attempts.push({...attempts[0],correct:false});
 const actual=insightSummary(questions,attempts);
 const tally=rows=>({attempts:rows.length,correct:rows.filter(a=>a.correct).length});
 const chapters=groups({questions}).map(({questions,...group})=>{
  const ids=new Set(questions.map(q=>q.id)),rows=attempts.filter(a=>ids.has(a.questionId));
  return {...group,total:ids.size,...tally(rows),explored:new Set(rows.map(a=>a.questionId)).size};
 });
 const concepts=[...new Set(questions.map(q=>q.concept))].map(concept=>{
  const ids=new Set(questions.filter(q=>q.concept===concept).map(q=>q.id));
  return {concept,...tally(attempts.filter(a=>ids.has(a.questionId)))};
 }).filter(x=>x.attempts).sort((a,b)=>(b.attempts-b.correct)-(a.attempts-a.correct)).slice(0,20);
 assert.deepEqual(actual.chapters,chapters);
 assert.deepEqual(actual.concepts,concepts);
 assert.equal(actual.questionConcept('q24'),'Concepto 1');
 assert.equal(actual.questionConcept('missing'),undefined);
});
