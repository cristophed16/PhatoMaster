import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {acknowledgeProgress,hasPendingProgress,saveState,freshState,selectProfile} from '../src/core/storage.js';
import {createSyncCoordinator} from '../src/core/sync.js';

test('only unseen local progress is pending; confirmation cannot erase a newer write',async()=>{
 selectProfile('pending-progress-one',false);
 let state=await saveState(freshState([]));
 assert.equal(await hasPendingProgress(),false);
 state=await saveState({...state,questions:[{id:'book-question'}]});
 assert.equal(await hasPendingProgress(),false);
 state=await saveState({...state,attempts:[{id:'a',correct:true}]});
 const first=state.revision;
 state=await saveState({...state,attempts:[{id:'a',correct:true,retrospectiveConfidence:'verySure'}]});
 await acknowledgeProgress(first);
 assert.equal(await hasPendingProgress(),true);
 await acknowledgeProgress(state.revision);
 assert.equal(await hasPendingProgress(),false);
 await saveState({...state,attempts:[...state.attempts,{id:'b'}]},{fromSync:true});
 assert.equal(await hasPendingProgress(),false);
});
test('progress confirmation is available while the library is still waiting',async()=>{
 const local={...freshState([]),revision:2};
 const calls=[];
 let finish;
 const library=new Promise(resolve=>{finish=resolve;});
 const sync=createSyncCoordinator({
  load:async()=>local,onProgressVerified:async rev=>calls.push(['verified',rev]),
  readWrite:async(body,_send,route)=>{
   if(route==='/api/sync'){calls.push(['library']);await library;}
   return {version:1,data:route==='/api/sync-progress'?{...local,questions:[]}:local};
  }
 });
 const done=sync();
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(calls,[['verified',2],['library']]);
 finish();
 await done;
});
test('an unavailable server never acknowledges local progress',async()=>{
 const local={...freshState([]),revision:5};
 const sync=createSyncCoordinator({load:async()=>local,onProgressVerified:async()=>assert.fail('unexpected confirmation'),readWrite:async()=>{throw Error('offline');}});
 assert.match((await sync()).progressError.message,/offline/);
});
