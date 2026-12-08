import test from 'node:test';
import assert from 'node:assert/strict';
import {buildNewQueue,buildRepeatQueue,unansweredQuestions} from '../src/core/scheduler.js';
import {getErrorBank,errorBankQueue} from '../src/core/errorBank.js';
import {finishRapid,newRapidSession,newRapidRetry,pickRapid} from '../src/core/rapid.js';
import {mergeStates} from '../src/core/sync.js';

const now=new Date('2026-12-05T00:00:00Z');
const make=(i,chapter='24')=>({id:'q'+i,topic:chapter==='24'?'Neumología':'Cirugía',chapter,book:'ENAM 2025',options:['Uno','Dos'],answer:0});
const makeData=(n=26)=>({questions:Array.from({length:n},(_,i)=>make(i)),attempts:[],cards:{},rapidRuns:[],settings:{retention:.9}});
const modeOpts={chapter:'ENAM 2025::24',random:()=>.5};
const attempt=(id,correct,at='2026-12-02T15:00:00Z')=>({id:'attempt-'+id,questionId:id,correct,at,rating:correct?3:1});

test('New 10- and 20-question sessions exclude correct and incorrect attempts in every mode',()=>{
 const d=makeData();
 d.questions.push(make(99,'7'));
 d.attempts=[attempt('q0',true),attempt('q1',false)];
 d.cards.q1={dueAt:'2026-12-03'};
 d.rapidRuns=[{answers:[{questionId:'q2',correct:false},{questionId:'q3',correct:true}]}];
 d.cards.q4={lastReviewAt:'2026-12-02T15:00:00Z'};
 d.cards.q5={dueAt:'2026-12-05T00:00:00Z'}; // An unreviewed card is still new.
 const original=structuredClone(d);
 for(const mode of ['written','exam','rapid'])for(const limit of [10,20]){
  const queue=buildNewQueue(d,{...modeOpts,mode,limit,now});
  assert.equal(queue.length,limit);
  assert.equal(new Set(queue).size,limit);
  assert.ok(queue.every(id=>!['q0','q1','q2','q3','q4','q99'].includes(id)));
 }
 assert.ok(unansweredQuestions(d,modeOpts.chapter).some(q=>q.id==='q5'));
 assert.deepEqual(d,original);
 assert.deepEqual(errorBankQueue(getErrorBank(d,{now,timeZone:'UTC'})),['q1']);
});
test('A shorter selection is not filled with answered questions, even when all are due',()=>{
 const d=makeData(4);
 d.attempts=[attempt('q0',true),attempt('q1',false)];
 assert.deepEqual(new Set(buildNewQueue(d,{limit:20})),new Set(['q2','q3']));
 d.attempts.push(attempt('q2',true),attempt('q3',false));
 assert.deepEqual(buildNewQueue(d,{limit:10}),[]);
 assert.equal(unansweredQuestions(d).length,0);
});
test('An explicit rapid retry still includes the missed question; a new session does not',async()=>{
 const d=makeData(3);
 let s=newRapidSession(['q0','q1'],'all','Todos',now.getTime(),'run');
 s=pickRapid(s,0,now.getTime()+1000);s=pickRapid(s,1,now.getTime()+2000);
 const {data,run}=await finishRapid(d,s);
 assert.deepEqual(buildNewQueue(data,{mode:'rapid',limit:10}),['q2']);
 assert.deepEqual(newRapidRetry(run,data.questions,now.getTime()+3000,'retry').queue,['q1']);
});
test('Past answers received through synchronization do not recur in a new session',async()=>{
 const local=makeData(3),remote=makeData(3);
 local.attempts=[attempt('q0',true)];
 remote.attempts=[attempt('q1',false)];
 const merged=await mergeStates(local,remote);
 assert.deepEqual(buildNewQueue(merged,{mode:'exam',limit:10}),['q2']);
 assert.equal(merged.attempts.length,2);
});


test('Scope replay picks each answered item once, never new or outside the scope, and leaves all prior grades untouched',()=>{
 const d=makeData(0);
 d.questions=[...Array.from({length:6},(_,i)=>make(i,'16')),make(7,'24')];
 d.attempts=[attempt('q0',true),attempt('q0',false),attempt('q1',false),attempt('q7',true)];
 d.cards.q2={reps:2};d.rapidRuns=[{answers:[{questionId:'q3',correct:false},{questionId:'q4',correct:true}]}];
 const original=structuredClone(d),scope='enam:bas';
 for(const mode of ['written','exam','rapid']){
  const queue=buildRepeatQueue(d,{chapter:scope,mode,limit:10,random:()=>.5});
  assert.equal(queue.length,5);
  assert.deepEqual(new Set(queue),new Set(['q0','q1','q2','q3','q4']));
  assert.deepEqual(buildNewQueue(d,{chapter:scope,mode,limit:10}),['q5']);
 }
 assert.deepEqual(d,original);
});
