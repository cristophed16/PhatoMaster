import test from 'node:test';
import assert from 'node:assert/strict';
import {errorReviewRewardEntries} from '../src/core/errorReviewCoins.js';
import {gardenWallet,retainGardenBookRewards} from '../src/core/gardenNursery.js';
import {sessionGardenRewards} from '../src/core/sessionGardenRewards.js';
import {mergeStates} from '../src/core/sync.js';

const now=Date.parse('2026-12-10T13:00:00Z');
const attempt=(n,questionId,correct,round='round')=>({id:'attempt-'+n,questionId,at:new Date(now+n*1000).toISOString(),correct,rating:correct?3:1,retention:.9,mode:'exam',gardenGrowth:false,...(round&&{errorCoinRound:round})});
const state=attempts=>({revision:1,schemaVersion:1,settings:{retention:.9,sessionSize:10},attempts,questions:[],cards:{}});
test('error rounds pay one coin per new correction and use the exact three-hit duel bonus',()=>{
 const a=[attempt(0,'old',true,null),...Array.from({length:6},(_,i)=>attempt(i+1,'q'+i,true))];
 assert.deepEqual(errorReviewRewardEntries(a).map(r=>r.coins),[1,1,2,1,1,2]);
 const copy=state(a), report=sessionGardenRewards(copy,{attemptIds:a.slice(1).map(x=>x.id)},now+10000);
 assert.equal(report.coins,8);
 assert.equal(report.errorStreakBonus,2);
 assert.equal(gardenWallet(copy).balance,8);
 assert.deepEqual(sessionGardenRewards(copy,{attemptIds:a.slice(1).map(x=>x.id)},now+10000),report);
});
test('a miss or new round resets the bonus and the same question cannot claim it a second time',async()=>{
 const left=state([attempt(1,'a',true),attempt(2,'b',true),attempt(3,'miss',false),attempt(4,'c',true),attempt(5,'d',true)]);
 const right=state([attempt(6,'e',true,'other'),attempt(7,'a',true,'other'),attempt(8,'f',true,'other'),attempt(9,'g',true,'other')]);
 const combined=await mergeStates(left,right);
 assert.deepEqual(errorReviewRewardEntries(combined.attempts).map(r=>r.coins),[1,1,1,1,1,1,1]);
 assert.equal(gardenWallet(combined).balance,7);
 assert.equal(gardenWallet(await mergeStates(right,left)).balance,7);
});
test('Atelier recovery of a previously missed question awards exactly one coin',()=>{
 const attempts=[{id:'first',questionId:'a',at:new Date(now).toISOString(),correct:false},{id:'recovered',questionId:'a',at:new Date(now+1000).toISOString(),correct:true,reevaluationResult:'recovered'}];
 assert.deepEqual(errorReviewRewardEntries(attempts).map(r=>r.coins),[1]);
 assert.equal(gardenWallet(state(attempts)).balance,1);
});
test('deleting study material retains already earned coins, including a whole-round bonus',()=>{
 const a=[attempt(1,'a',true),attempt(2,'b',true),attempt(3,'c',true)];
 const original=state(a);
 const kept=retainGardenBookRewards(original,['a']);
 const after={...kept,attempts:a.slice(1)};
 assert.equal(gardenWallet(after).balance,4);
 assert.equal(gardenWallet({...after,attempts:[...after.attempts,attempt(4,'a',true,'later')]}).balance,4);
});
