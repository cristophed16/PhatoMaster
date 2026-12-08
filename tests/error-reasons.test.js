import test from 'node:test';
import assert from 'node:assert/strict';
import {setErrorReason,reasonFor} from '../src/core/errorReasons.js';
import {getErrorBank} from '../src/core/errorBank.js';
import {mergeStates} from '../src/core/sync.js';

const at='2026-12-01T12:00:00Z';
const miss={id:'m1',questionId:'q1',correct:false,selected:0,rating:1,mode:'exam',at};
const hit={...miss,id:'h',correct:true,rating:3};
const base={questions:[{id:'q1'},{id:'q2'}],attempts:[miss,hit],cards:{},settings:{retention:.9}};

test('reason is optional and editable on only a missed attempt, without regrading',()=>{
 assert.equal(reasonFor(miss),null);
 assert.throws(()=>setErrorReason(base,'h','misread',100));
 assert.throws(()=>setErrorReason(base,'m1','other',100));
 const added=setErrorReason(base,'m1','misread',100);
 assert.equal(reasonFor(added.attempts[0]),'misread');
 const {errorReflection,...unchanged}=added.attempts[0];assert.deepEqual(unchanged,miss);
 assert.equal(added.cards,base.cards);assert.equal(added.attempts[1],hit);
 const cleared=setErrorReason(added,'m1',null,100);
 assert.equal(reasonFor(cleared.attempts[0]),null);
 assert.ok(cleared.attempts[0].errorReflection.at>errorReflection.at);
});

test('sync keeps the latest reason and a deliberate removal from either device',async()=>{
 const old=setErrorReason(base,'m1','unknown',100);
 const recent=setErrorReason(base,'m1','between-two',200);
 const left=await mergeStates(recent,old),right=await mergeStates(old,recent);
 assert.equal(reasonFor(left.attempts.find(x=>x.id==='m1')),'between-two');
 assert.deepEqual(left.attempts,right.attempts);
 const cleared=setErrorReason(left,'m1',null,300);
 const roundtrip=await mergeStates(old,cleared);
 assert.equal(reasonFor(roundtrip.attempts.find(x=>x.id==='m1')),null);
 assert.equal(roundtrip.attempts.length,2);
 assert.deepEqual(roundtrip.cards,left.cards);
});

test('the error bank counts labeled attempts without assigning reasons to old misses',()=>{
 const oldMiss={...miss,id:'m2',at:'2026-11-30T12:00:00Z'};
 const noRecall={...hit,id:'m3',questionId:'q2',written:'no',rating:1};
 let state={...base,attempts:[oldMiss,miss,noRecall]};
 state=setErrorReason(state,'m1','misread',100);
 state=setErrorReason(state,'m3','misread',101);
 const bank=getErrorBank(state,{now:new Date('2026-12-07'),timeZone:'UTC'});
 const q1=bank.records.find(r=>r.id==='q1'),q2=bank.records.find(r=>r.id==='q2');
 assert.equal(q1.misses,2);assert.deepEqual(q1.reasonCounts,{misread:1});
 assert.equal(q2.misses,1);assert.deepEqual(q2.reasonCounts,{misread:1});
});
