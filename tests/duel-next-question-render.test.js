import test from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';

for(const group of [false,true])test(`answer stays responsive while a stale detail GET waits (${group?'group':'solo'})`,async()=>{
 const file=`src/components/duel-next-${group}.render-test.mjs`;
 await build({entryPoints:[`src/components/${group?'GroupDuels':'Duels'}.jsx`],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:Room}=await import('../'+file);
 const dom=new JSDOM('<div id="app"></div>',{url:'https://example.org',pretendToBeVisual:true});
 const previous={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const el=document.querySelector('#app'),root=createRoot(el);
 const serverNow=Date.now(),id='match-1',endpoint='/api/'+(group?'group-duels':'duels');
 const before={id,state:'playing',role:'host',host:'Cris',topic:'Prueba',opponent:'Ana',opponentUid:'b',serverNow,
  starts:serverNow-5000,ends:serverNow+55000,duration:60,lives:3,totalQuestions:2,version:1,
  players:[{uid:'a',alias:'Cris',status:'ready'},{uid:'b',alias:'Ana',status:'ready'},{uid:'c',alias:'Leo',status:'ready'}],
  self:{alias:'Cris',correct:0,errors:0,answered:0,points:0},
  question:{token:0,prompt:'Primera pregunta',options:['Uno','Dos']}};
 const after={...before,serverNow:serverNow+2,version:2,self:{...before.self,correct:1,answered:1,points:100},
  question:{token:1,prompt:'Segunda pregunta',options:['Tres','Cuatro']}};
 const read=Promise.withResolvers(),write=Promise.withResolvers();
 let details=0,answers=0;
 globalThis.fetch=async(path,init)=>{
  if(path===endpoint+'?id='+id){
   if(++details===1)return Response.json(before);
   await read.promise;return Response.json(before);
  }
  if(path===endpoint&&init?.method==='POST'){
   assert.deepEqual(JSON.parse(init.body),{action:'answer',id,token:0,choice:0});
   assert.equal(init.priority,'high');answers++;await write.promise;return Response.json(after);
  }
  if(path==='/api/friends')return Response.json({friends:[]});
  if(path===endpoint+'?catalog=1')return Response.json({banks:[]});
  throw Error(path);
 };
 try{
  const props=group?{roomId:id,accountId:'a',open:()=>{},refresh:()=>{throw Error('Unnecessary room-list refresh');}}:{initialRoom:id,accountId:'a'};
  await act(async()=>root.render(React.createElement(Room,props)));
  assert.match(el.textContent,/Primera pregunta/);
  await act(async()=>window.dispatchEvent(new window.Event('focus')));
  assert.equal(details,2);
  await act(async()=>{const choice=el.querySelector('.duel-answer');choice.click();choice.click();});
  assert.equal(answers,1);
  assert.match(el.textContent,/Enviando…/);
  assert.doesNotMatch(el.textContent,/Segunda pregunta|Acierto/);
  assert.ok(el.querySelector('.duel-answer-picked'));
  assert.ok([...el.querySelectorAll('.duel-answer')].every(b=>b.disabled));
  await act(async()=>write.resolve());
  assert.match(el.textContent,/Segunda pregunta/);
  assert.match(el.textContent,/Acierto · \+100 pts/);
  assert.doesNotMatch(el.textContent,/Enviando…|Primera pregunta/);
  assert.equal(details,2,'no extra GET to advance');
  await act(async()=>read.resolve());
  assert.match(el.textContent,/Segunda pregunta/, 'late old GET must not rewind the duel');
 }finally{
  read.resolve();write.resolve();await act(async()=>root.unmount());dom.window.close();Object.assign(globalThis,previous);await unlink(file);
 }
});
