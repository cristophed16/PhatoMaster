import test from 'node:test';
import assert from 'node:assert/strict';
import {collabRequest,CollabError} from '../src/core/collabApi.js';

test('the notes deadline includes the response body, not just headers',async(t)=>{
 let signal,started=false;
 t.mock.method(globalThis,'fetch',async(_url,options)=>{
  signal=options.signal;
  return {status:200,ok:true,text(){started=true;return new Promise(()=>{});}};
 });
 await assert.rejects(collabRequest('/api/notes',{query:{list:'notes'},timeout:15}),e=>
  e instanceof CollabError&&e.status===0&&/tardó demasiado/.test(e.message));
 assert.equal(started,true);
 assert.equal(signal.aborted,true);
});

test('a notes fetch aborts when leaving the view and an unreadable successful response is an error',async(t)=>{
 let signal;
 const request=t.mock.method(globalThis,'fetch',async(_url,options)=>{
  signal=options.signal;
  return {status:200,ok:true,text:()=>new Promise(()=>{})};
 });
 const controller=new AbortController();
 const pending=collabRequest('/api/notes',{signal:controller.signal,timeout:1000});
 controller.abort();
 await assert.rejects(pending,{name:'AbortError'});
 assert.equal(signal.aborted,true);
 request.mock.mockImplementation(async()=>new Response('<html>Inicia sesión</html>'));
 await assert.rejects(collabRequest('/api/notes'),{status:502});
 request.mock.mockImplementation(async()=>Response.json({error:'Inicia sesión en PathoMaster.'},{status:401}));
 await assert.rejects(collabRequest('/api/notes'),{status:401,message:'Inicia sesión en PathoMaster.'});
});
