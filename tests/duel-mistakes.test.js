import test from 'node:test';
import assert from 'node:assert/strict';
import {duelMistakes,mergeDuelMistakes,updateDuelMistakes} from '../src/core/duelMistakes.js';
import {mergeStates} from '../src/core/sync.js';
const q={questionId:'enam-1',prompt:'Caso clínico',options:['A','B'],answer:0,selected:1,explanation:'Por qué es A'};
const base={id:'match-1',starts:1000,state:'finished',bank:'enam'};
test('takes only the player’s official incorrect selections from completed room details',()=>{
 const review=[q,{...q,questionId:'correct',selected:0},{...q,questionId:'blank',selected:null},{...q,questionId:'invalid',selected:-1}];
 assert.deepEqual(duelMistakes({...base,state:'playing',review},'a'),{});
 assert.deepEqual(Object.keys(duelMistakes({...base,review},'a')),['enam-1']);
 const group={...base,players:[{uid:'a'},{uid:'b'},{uid:'c'}],review:[{...q,picks:[0,null,1]}]};
 assert.deepEqual(duelMistakes(group,'a',true),{});
 assert.deepEqual(duelMistakes(group,'b',true),{});
 assert.deepEqual(duelMistakes(group,'x',true),{});
 assert.deepEqual(Object.keys(duelMistakes(group,'c',true)),['enam-1']);
});
test('reopening a match is idempotent, a later mistake becomes pending, and study data stay intact',async()=>{
 const first=duelMistakes({...base,review:[q]},'a');
 const snapshot={questions:[],cards:{},attempts:[],settings:{},rapidRuns:[]};
 const pending=updateDuelMistakes(snapshot,first);
 assert.equal(updateDuelMistakes(pending,first),pending);
 assert.equal(pending.attempts,snapshot.attempts);
 assert.equal(pending.cards,snapshot.cards);
 assert.equal(pending.questions,snapshot.questions);
 const reviewed=updateDuelMistakes(pending,{'enam-1':{...first['enam-1'],reviewed:true}});
 assert.equal(updateDuelMistakes(reviewed,first),reviewed);
 for(const [a,b] of [[pending,reviewed],[reviewed,pending]])assert.equal((await mergeStates(a,b)).settings.duelMistakes['enam-1'].reviewed,true);
 const later=duelMistakes({...base,id:'match-2',starts:2000,review:[q]},'a');
 assert.equal(mergeDuelMistakes(reviewed.settings.duelMistakes,later)['enam-1'].reviewed,false);
});
test('legacy questions have stable keys across option shuffles; removal of CRIMED is respected',()=>{
 const legacy={...q,questionId:undefined};
 const rows=duelMistakes({...base,bank:'crimed',review:[legacy]},'a');
 const shuffled=duelMistakes({...base,bank:'crimed',review:[{...legacy,options:['B','A'],answer:1,selected:0}]},'a');
 assert.deepEqual(Object.keys(rows),Object.keys(shuffled));
 const off={settings:{crimedBankDisabled:true}};
 assert.equal(updateDuelMistakes(off,rows),off);
});
