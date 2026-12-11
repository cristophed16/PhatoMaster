import test from 'node:test';
import assert from 'node:assert/strict';
import {hasStudyFlag,markedQuestions,markedQueue,mergeStudyFlags,setStudyFlag} from '../src/core/studyFlags.js';
import {mergeStates} from '../src/core/sync.js';
import {hashes,routeFor} from '../src/core/navigation.js';
const sample=()=>({questions:[{id:'lucky'},{id:'missed'},{id:'untried'}],attempts:[],cards:{},settings:{sessionSize:10,garden:{}}});
test('a flag is independent of an answer, keeps a lucky correct question and clears only on request',()=>{
 const original=sample();
 let marked=setStudyFlag(original,'lucky',true,100);
 marked={...marked,attempts:[{questionId:'lucky',correct:true}]};
 assert.deepEqual(marked.attempts,[{questionId:'lucky',correct:true}]);
 assert.equal(hasStudyFlag(marked.settings.studyFlags,'lucky'),true);
 assert.deepEqual(markedQueue(marked),['lucky']);
 assert.strictEqual(setStudyFlag(marked,'lucky',true,111),marked);
 const cleared=setStudyFlag(marked,'lucky',false,101);
 assert.deepEqual(markedQueue(cleared),[]);
 assert.equal(cleared.settings.studyFlags.lucky.active,false);
 assert.deepEqual(cleared.attempts,marked.attempts);
});
test('settings merge resolves concurrent marks independently, and only the newest explicit choice wins',async()=>{
 const original=sample();
 const a=setStudyFlag(original,'lucky',true,100), b=setStudyFlag(original,'missed',true,120);
 const merged=await mergeStates({...a,settingsUpdatedAt:'2026-12-01'},{...b,settingsUpdatedAt:'2026-12-09'});
 assert.deepEqual(markedQueue(merged),['lucky','missed']);
 assert.deepEqual(markedQueue(merged,{id:'missed'}),['missed']);
 assert.deepEqual(markedQueue(merged,{id:'untried'}),[]);
 const clear=setStudyFlag(merged,'lucky',false,80);
 assert.equal(clear.settings.studyFlags.lucky.at,101);
 assert.deepEqual(Object.keys(mergeStudyFlags(a.settings.studyFlags,clear.settings.studyFlags)),['lucky','missed']);
 assert.equal(hasStudyFlag(mergeStudyFlags(clear.settings.studyFlags,a.settings.studyFlags),'lucky'),false);
 assert.equal(hasStudyFlag(mergeStudyFlags(a.settings.studyFlags,{lucky:{at:100,active:false}}),'lucky'),false);
 assert.equal(hasStudyFlag(mergeStudyFlags(clear.settings.studyFlags,{lucky:{at:102,active:true}}),'lucky'),true);
});
test('route points to its own view; flags for unavailable questions or malformed entries are ignored',()=>{
 const data={...sample(),settings:{studyFlags:{gone:{active:true,at:90},lucky:{active:'yes',at:20},missed:{active:true,at:1}}}};
 assert.deepEqual(markedQuestions(data).map(q=>q.id),['missed']);
 assert.strictEqual(setStudyFlag(data,'gone',true,100),data);
 assert.equal(routeFor(hashes.marked,null).page,'marked');
});
