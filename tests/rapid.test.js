import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildQueue} from '../src/core/scheduler.js';
import {freshState} from '../src/core/storage.js';
import {finishRapid,newRapidSession,newRapidRetry,rapidRetryQueue,clockText,rapidCompletionProgress,pauseRapid,pickRapid,moveRapid,previousRapid,rapidElapsed,rapidScore,resumeRapid,validateRapidRuns} from '../src/core/rapid.js';
import {mergeStates} from '../src/core/sync.js';
import {validateBackup} from '../src/core/importer.js';
const questions=JSON.parse(readFileSync('public/pilot.json','utf8')).slice(0,10);
const data=()=>freshState(questions);
const start=Date.parse('2026-12-04T12:00:00Z');

test('tap advances without grading, pauses active time and only finishes after all picks',async()=>{
 const d=data(),ids=questions.slice(0,3).map(q=>q.id);
 let s=newRapidSession(ids,'Robbins::3','Inflamación',start,'r1');
 s=pickRapid(s,questions[0].answer,start+4000);
 assert.equal(s.index,1);assert.equal(s.picks[ids[0]],questions[0].answer);
 assert.equal(s.pendingResults,false);assert.equal(rapidElapsed(s,start+4000),4000);
 assert.equal(Object.hasOwn(s,'correct'),false);assert.equal(d.attempts.length,0);
 await assert.rejects(finishRapid(d,s),/Responde todas/);
 s=pauseRapid(s,start+7500);assert.equal(rapidElapsed(s,start+60000),7500);
 assert.equal(pickRapid(s,questions[1].answer,start+60000),s);
 s=resumeRapid(s,start+60000);
 s=moveRapid(s,0,start+62000);
 s=pickRapid(s,questions[0].answer,start+63000);
 assert.equal(s.index,1);
 s=pickRapid(s,(questions[1].answer+1)%questions[1].options.length,start+65500);
 assert.equal(s.index,2);
 s=pickRapid(s,questions[2].answer,start+68000);
 assert.equal(s.pendingResults,true);assert.equal(s.runningSince,null);
 const result=await finishRapid(d,s);
 assert.equal(result.run.answers.length,3);assert.equal(rapidScore(result.run),67);
 assert.equal(clockText(result.run.elapsedMs),'00:15');
 assert.equal(result.data.attempts.length,3);assert.equal(result.data.attempts[1].rating,1);
 assert.equal(result.data.attempts[0].rating,3);
 assert.equal(result.data.attempts.reduce((a,x)=>a+x.seconds,0),15.5);
 assert.deepEqual(await finishRapid(result.data,s),{data:result.data,run:result.run,already:true});
});
test('rapid runs are merged once and history compares same scope and length',async()=>{
 const d=data(),[q,r]=questions;
 const make=async(id,at,scope,n)=>{let s=newRapidSession(questions.slice(0,n).map(x=>x.id),scope,'Tema',at,id);
  for(const [i,x] of questions.slice(0,n).entries())s=pickRapid(s,x.answer,at+1000*(i+1));
  return (await finishRapid(d,s)).data;
 };
 const a=await make('r1',start,'all',2),b=await make('r2',start+60000,'all',2),c=await make('r3',start+120000,'peds',2);
 const merged=await mergeStates(await mergeStates(a,b),c);
 assert.deepEqual(merged.rapidRuns.map(x=>x.id),['r3','r2','r1']);assert.equal(merged.attempts.length,6);
 assert.equal(previousRapid(merged.rapidRuns[1],merged.rapidRuns).id,'r1');
 assert.equal(previousRapid(merged.rapidRuns[0],merged.rapidRuns),undefined);
 assert.equal((await mergeStates(merged,a)).rapidRuns.length,3);
 assert.ok(validateRapidRuns(merged.rapidRuns));
 assert.equal(validateBackup({format:'pathomaster-backup',version:1,engine:{model:'FSRS-6'},data:merged}).rapidRuns.length,3);
 assert.throws(()=>validateBackup({format:'pathomaster-backup',version:1,engine:{model:'FSRS-6'},data:{...merged,rapidRuns:[{answers:[]}]}}),/Historial de repaso/);
});
test('rapid queue preserves selected material and behaves as a shuffled exam',()=>{
 const d=data(),cfg={chapter:questions[0].book+'::'+questions[0].chapter,mode:'rapid',limit:5};
 const x=buildQueue(d,{...cfg,random:()=>.99}),y=buildQueue(d,{...cfg,random:()=>.99,previousFirst:x[0]});
 assert.equal(x.length,5);assert.notEqual(x[0],y[0]);assert.equal(new Set(y).size,5);
});

test('retry rounds use only the immediately preceding errors and preserve the original exam',async()=>{
 const d=data(),chosen=questions.slice(0,3);
 const wrong=q=>(q.answer+1)%q.options.length;
 let s=newRapidSession(chosen.map(q=>q.id),'all','Todos',start,'original');
 s=pickRapid(s,wrong(chosen[0]),start+1000);
 s=pickRapid(s,chosen[1].answer,start+2000);
 s=pickRapid(s,wrong(chosen[2]),start+3000);
 const first=await finishRapid(d,s);
 let retry=newRapidRetry(first.run,questions,start+6000,'retry-1',()=>.99);
 assert.deepEqual(retry.queue,[chosen[0].id,chosen[2].id]);
 assert.deepEqual(retry.retry,{rootId:'original',parentId:'original',round:1,omitted:0});
 assert.deepEqual(retry.picks,{});assert.equal(rapidElapsed(retry,start+6000),0);
 retry=pickRapid(retry,chosen[0].answer,start+7000);
 await assert.rejects(finishRapid(first.data,retry),/Responde todas/);
 retry=pickRapid(retry,wrong(chosen[2]),start+9000);
 const second=await finishRapid(first.data,retry);
 let last=newRapidRetry(second.run,questions,start+12000,'retry-2');
 assert.deepEqual(last.queue,[chosen[2].id]);assert.equal(last.retry.round,2);
 assert.equal(last.retry.parentId,'retry-1');assert.equal(last.retry.rootId,'original');
 last=pickRapid(last,chosen[2].answer,start+13000);
 const done=await finishRapid(second.data,last);
 assert.equal(rapidScore(done.run),100);assert.equal(newRapidRetry(done.run,questions),null);
 assert.deepEqual(done.data.rapidRuns.map(r=>r.answers.length),[1,2,3]);
 assert.equal(rapidScore(first.run),33);
 assert.equal(done.data.attempts.length,6);
 assert.ok(validateRapidRuns(done.data.rapidRuns));
 const separate={...first.run,id:'same-size-exam',at:new Date(start+20000).toISOString(),answers:second.run.answers};
 assert.equal(previousRapid(separate,done.data.rapidRuns),undefined);
 const missing=rapidRetryQueue(first.run,[chosen[0],chosen[1]]);
 assert.deepEqual(missing,{queue:[chosen[0].id],missing:1});
 assert.equal(newRapidRetry(first.run,[chosen[0]],start+14000,'partial').retry.omitted,1);
 assert.equal(newRapidRetry(first.run,[chosen[1]]),null);
});

import {briefRapidReason} from '../src/core/rapid.js';
test('correct-answer previews limit a reviewed rationale to one complete sentence',()=>{
 assert.equal(briefRapidReason('   El patrón del caso orienta la clave. Más detalles.  '),'El patrón del caso orienta la clave.');
 assert.equal(briefRapidReason('La cifra es de 2.5 unidades. El control permite valorar la evolución.'),'La cifra es de 2.5 unidades.');
 assert.equal(briefRapidReason('Elige la vía indicada, p. ej. cuando el cuadro lo requiere. Hay otros criterios.'),'Elige la vía indicada, p. ej. cuando el cuadro lo requiere.');
 assert.equal(briefRapidReason(null),'');
});

test('completion reports saved progress without counting repeat questions twice',async()=>{
 const chosen=questions.slice(0,2);
 const doRound=async(base,id,begin)=>{
  let s=newRapidSession(chosen.map(q=>q.id),'all','Todos',begin,id);
  for(const [i,q] of chosen.entries())s=pickRapid(s,q.answer,begin+(i+1)*1000);
  return finishRapid(base,s);
 };
 const first=await doRound(data(),'progress-before',start);
 assert.deepEqual(first.run.progress,{before:0,after:2,total:questions.length});
 const repeat=await doRound(first.data,'progress-repeat',start+60_000);
 assert.deepEqual(repeat.run.progress,{before:2,after:2,total:questions.length});
 assert.deepEqual(rapidCompletionProgress(repeat.data,first.run),first.run.progress);
 const {progress,...legacy}=first.run;
 assert.deepEqual(rapidCompletionProgress(repeat.data,legacy),first.run.progress);
 assert.equal(validateRapidRuns([{...first.run,progress:{before:3,after:2,total:10}}]),false);
});
