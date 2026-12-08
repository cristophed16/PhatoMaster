import test from 'node:test';
import assert from 'node:assert/strict';
import {slowRapidCorrect} from '../src/core/rapidTiming.js';

const run={id:'r1',answers:[
 {questionId:'a',correct:true},{questionId:'b',correct:true},{questionId:'c',correct:false},
 {questionId:'d',correct:true},{questionId:'e',correct:true},
]};
const attempt=(questionId,seconds,rapidRunId='r1')=>({rapidRunId,questionId,seconds});

test('slow right answers are measured relative to the pace of a well-recorded round',()=>{
 const {cutoff,matches}=slowRapidCorrect(run,[
  attempt('a',20),attempt('b',80),attempt('c',95),attempt('d',60.4),attempt('e',40),
 ]);
 assert.equal(cutoff,76);
 assert.deepEqual([...matches],[['b',80]]);
 const fast=slowRapidCorrect(run,[attempt('a',4),attempt('b',5),attempt('d',6),attempt('e',10)]);
 assert.equal(fast.cutoff,45);
 assert.equal(fast.matches.size,0);
});

test('legacy, missing, or invalid time never appears as slow; sparse data uses a fixed minute',()=>{
 const {cutoff,matches}=slowRapidCorrect(run,[
  attempt('a',60),attempt('b',59.99),attempt('c',0),attempt('d',NaN),
  attempt('e',190,'r0'),attempt('f',500),attempt('e','90'),
 ]);
 assert.equal(cutoff,60);
 assert.deepEqual([...matches],[['a',60]]);
 assert.equal(slowRapidCorrect(run,[]).matches.size,0);
});
