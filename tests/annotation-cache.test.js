import test from 'node:test';
import assert from 'node:assert/strict';
import {readAnnotationCache,writeAnnotationCache,keepAnnotationCacheFor} from '../src/core/annotationCache.js';
import {studyNotesRequest} from '../server/study-notes.js';

test('annotation previews store at most one verified account and never save a note body',()=>{
 const storage=new Map(),descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)
 }});
 try{
  const sample={items:[{qid:'id-1',updated:21,excerpt:'x'.repeat(220),body:'not a preview'}],cursor:'21:id-1'};
  writeAnnotationCache('owner-a',sample,30);
  const stored=readAnnotationCache('owner-a',31);
  assert.equal(stored.items[0].excerpt.length,180);
  assert.equal(stored.items[0].body,undefined);
  assert.equal(readAnnotationCache('owner-b',31),null);
  assert.equal(readAnnotationCache('',31),null);
  assert.equal(readAnnotationCache('owner-a',8*86400000),null);
  keepAnnotationCacheFor('owner-b');
  assert.equal(readAnnotationCache('owner-a',31),null);
  writeAnnotationCache('owner-b',{items:[]},30);
  assert.deepEqual(readAnnotationCache('owner-b',31),{items:[],cursor:null});
  keepAnnotationCacheFor('');
  assert.equal(storage.size,0);
 }finally{if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);else delete globalThis.localStorage;}
});

test('a tab from a different account may not download a notes list',async()=>{
 const req=new Request('https://example.com/api/notes?list=notes',{headers:{'X-PM-Notes-Account':'owner-a'}});
 const response=await studyNotesRequest(req,{DB:{prepare(){assert.fail('No private query on account mismatch');}}},'owner-b');
 assert.equal(response.status,409);
});
