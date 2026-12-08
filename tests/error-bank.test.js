import test from 'node:test';
import assert from 'node:assert/strict';
import {errorBankQueue,getErrorBank,reviewDay} from '../src/core/errorBank.js';
import {mergeStates} from '../src/core/sync.js';

const q=(id)=>({id,chapterTitle:'Pediatría',prompt:'Pregunta '+id});
const r=(id,questionId,at,correct,rest={})=>({id,questionId,at,correct,rating:correct?3:1,...rest});
const timeZone='America/Lima';
const date=(day)=>day+'T14:00:00Z';
const run=(attempts,now,questions=[q('a'),q('b'),q('c')])=>getErrorBank({questions,attempts},{now,timeZone});

test('a missed answer just before midnight in Peru can be retried today and the window closes at local, not UTC midnight',()=>{
 const attempt=r('one','a','2026-12-04T04:57:00Z',false,{rapidRunId:'rapido'});
 let bank=run([attempt],'2026-12-04T04:59:00Z');
 assert.equal(reviewDay(attempt.at,timeZone),'2026-12-03');
 assert.deepEqual(errorBankQueue(bank,{kind:'today'}),['a']);
 assert.deepEqual(errorBankQueue(bank,{kind:'due'}),[]);
 assert.equal(bank.scheduled[0].dueDay,'2026-12-04');
 bank=run([attempt],'2026-12-04T05:00:00Z');
 assert.deepEqual(errorBankQueue(bank,{kind:'today'}),[]);
 assert.deepEqual(errorBankQueue(bank,{kind:'due'}),['a']);
});

test('same-day success clears the immediate retry but not the scheduled check',()=>{
 const wrong=r('one','a','2026-12-04T15:00:00Z',false),right=r('two','a','2026-12-04T17:00:00Z',true);
 const bank=run([right,wrong],'2026-12-04T18:00:00Z');
 assert.equal(bank.todayErrors.length,0);
 assert.equal(bank.todayCorrected.length,1);
 assert.equal(bank.records[0].streak,0);
 assert.equal(bank.records[0].dueDay,'2026-12-05');
 assert.deepEqual(errorBankQueue(run([right,wrong],date('2026-12-05')),{kind:'due'}),['a']);
});

test('late independent review moves the schedule forward, while off-cycle and partial answers do not',()=>{
 const history=[
  r('one','a',date('2026-11-01'),false),
  r('two','a',date('2026-11-10'),true,{written:'partial'}),
  r('three','a',date('2026-11-11'),true),
  r('four','a',date('2026-11-12'),true),
 ];
 let bank=run(history,date('2026-11-12'));
 assert.equal(bank.records[0].streak,1);
 assert.equal(bank.records[0].dueDay,'2026-11-14');
 assert.equal(run(history,date('2026-11-20')).due.length,1);
 // A new miss resets the streak; fully correct later spaced attempts complete the cycle.
 history.push(r('new-miss','a',date('2026-11-21'),true,{written:'no'}));
 bank=run(history,date('2026-11-21'));
 assert.equal(bank.records[0].streak,0);
 assert.equal(bank.records[0].misses,2);
 assert.equal(bank.records[0].dueDay,'2026-11-22');
 for(const [i,d] of ['2026-11-22','2026-11-25','2026-12-02','2026-12-16'].entries())history.push(r('ok-'+i,'a',date(d),true));
 bank=run(history,date('2026-12-16'));
 assert.equal(bank.records.length,1);
 assert.equal(bank.records[0].streak,4);
 assert.equal(bank.records[0].dueDay,null);
 assert.equal(bank.due.length,0);
 assert.equal(bank.frequent.length,1);
});

test('unfinished errors from prior devices persist, recurring errors get priority, and deleted items never enter practice',async()=>{
 const old=r('old','a',date('2026-03-01'),false);
 const same=r('rec1','b',date('2026-04-01'),false);
 const base={questions:[q('a'),q('b'),q('c')],attempts:[old,same],cards:{},settings:{retention:.9}};
 const remote={...base,attempts:[old,r('rec2','b',date('2026-04-03'),false),r('deleted','unknown',date('2026-02-01'),false),r('right-only','c',date('2026-03-02'),true)]};
 const merged=await mergeStates(base,remote);
 const bank=getErrorBank(merged,{now:date('2026-06-01'),timeZone});
 assert.deepEqual(errorBankQueue(bank,{kind:'due',limit:1}),['b']);
 assert.deepEqual(errorBankQueue(bank,{kind:'due'}),['b','a']);
 assert.deepEqual(errorBankQueue(bank,{kind:'all',questionId:'a'}),['a']);
 assert.equal(bank.records.find(x=>x.id==='a').misses,1);
 assert.equal(bank.records.find(x=>x.id==='b').misses,2);
 assert.equal(bank.records.some(x=>x.id==='unknown'),false);
});

test('due dates advance over year boundaries and daylight-saving calendar changes',()=>{
 const row=q('a'),losing=r('one','a','2026-12-31T16:00:00Z',false);
 assert.equal(getErrorBank({questions:[row],attempts:[losing]},{now:'2026-12-31T21:00:00Z',timeZone}).scheduled[0].dueDay,'2027-01-01');
 const dst=getErrorBank({questions:[row],attempts:[r('dst','a','2026-03-08T04:30:00Z',false)]},{now:'2026-03-08T06:00:00Z',timeZone:'America/New_York'});
 assert.equal(dst.today,'2026-03-08');
 assert.equal(dst.due[0].dueDay,'2026-03-08');
});
