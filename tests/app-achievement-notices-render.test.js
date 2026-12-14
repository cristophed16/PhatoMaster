import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unlink} from 'node:fs/promises';
import 'fake-indexeddb/auto';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {freshState} from '../src/core/storage.js';

test('an award received on the study page appears on the app-wide profile launcher',async()=>{
 const file='src/App.award-notice-test.mjs';
 await build({entryPoints:['src/App.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:App}=await import('../'+file);
 const dom=new JSDOM('<div id="root"></div>',{url:'https://pathomaster.example/#estudio',pretendToBeVisual:true});
 const original=new Map();
 const set=(key,value)=>{original.set(key,Object.getOwnPropertyDescriptor(globalThis,key));Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});};
 set('window',dom.window);set('document',dom.window.document);set('navigator',dom.window.navigator);set('localStorage',dom.window.localStorage);set('IS_REACT_ACT_ENVIRONMENT',true);
 dom.window.scrollTo=()=>{};dom.window.HTMLElement.prototype.scrollIntoView=()=>{};
 const samples=JSON.parse(readFileSync('public/pilot.json','utf8')).slice(0,5);
 let remote={...freshState(samples),enamBankRevision:45,enamPracticeRevision:1,attempts:[]};
 window.localStorage.setItem('pathomaster:achievement-notices:award-journey',JSON.stringify({ready:['study','duelWins','fischer'],read:[]}));
 let serverVersion=1;
 set('fetch',async(path,opt)=>{
  if(path==='/api/me')return Response.json({uid:'award-journey',alias:'Cris',owner:false});
  if(path==='/pilot.json')return Response.json(samples);
  if(path==='/api/enam-manifest')return new Response(null,{status:404});
  if(path.startsWith('/api/social-profile'))return Response.json({fischer:false,duelWins:false,fischerProgress:0,duelWinsProgress:0});
  if(path==='/api/sync-progress'){
   if(opt?.method==='POST'){const {questions,...progress}=JSON.parse(opt.body).data;remote={...remote,...progress};}
   return Response.json({version:serverVersion,data:{...remote,questions:[]}});
  }
  if(path==='/api/sync'){if(opt?.method==='POST')remote={...remote,...JSON.parse(opt.body).data};return Response.json({version:serverVersion,data:remote});}
  return new Response(null,{status:404});
 });
 const root=createRoot(document.getElementById('root'));
 const wait=async fn=>{for(let i=0;i<70&&!fn();i++)await act(async()=>{await new Promise(r=>setTimeout(r,15));});assert.ok(fn());};
 try{
  await act(async()=>root.render(React.createElement(App)));
  const launcher=()=>document.querySelector('.pm-profile-mobile');
  await wait(()=>launcher()&&document.body.textContent.includes('Sincronizado con tu cuenta'));
  assert.equal(launcher().querySelector('.pm-achievement-notice-count'),null);
  remote={...remote,attempts:samples.slice(0,3).map((q,i)=>({id:'new-'+i,questionId:q.id,at:'2026-12-01T00:00:0'+i+'Z',rating:3,correct:true}))};serverVersion=2;
  await act(async()=>window.dispatchEvent(new dom.window.Event('focus')));
  await wait(()=>launcher()?.querySelector('.pm-achievement-notice-count')?.textContent==='2');
  assert.match(launcher().getAttribute('aria-label'),/2 logros nuevos/);
  await act(async()=>launcher().click());
  const link=document.querySelector('[aria-label="Logros: 2 nuevos"]');
  assert.ok(link);
  await act(async()=>link.click());
  assert.equal(launcher().querySelector('.pm-achievement-notice-count').textContent,'2');
  await act(async()=>document.querySelector('.pm-award-notices li button').click());
  await wait(()=>launcher()?.querySelector('.pm-achievement-notice-count')?.textContent==='1');
  assert.equal(document.querySelectorAll('.pm-award-notices li').length,1);
 }finally{
  await act(async()=>{root.unmount();await new Promise(r=>setTimeout(r,120));});
  for(const [key,d] of original)d?Object.defineProperty(globalThis,key,d):delete globalThis[key];
  dom.window.close();await unlink(file);
 }
});
