import test from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';

test('Mi biblioteca and Mis notas share the existing flag and include external snapshots',async()=>{
 const file='src/components/private-notes-ui.test.mjs';
 await build({stdin:{contents:"export {default} from './src/components/library/MyLibrary.jsx';export {setCollabOwner} from './src/core/collabApi.js';",resolveDir:process.cwd()},outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:MyLibrary,setCollabOwner}=await import('../'+file);
 const dom=new JSDOM('<div id="root"></div>',{url:'https://pm.test'});
 const original={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch,localStorage:globalThis.localStorage,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,localStorage:dom.window.localStorage,IS_REACT_ACT_ENVIRONMENT:true});
 window.scrollTo=()=>{};
 const root=createRoot(document.getElementById('root')),calls=[];
 let failList=true,slow=false,finishList;
 const unmapped='enam-'+'a'.repeat(32);
 setCollabOwner('cris-test');
 globalThis.fetch=async(url,init)=>{
  calls.push([url,init?.method]);
  if(url==='/api/notes?list=notes'){
   if(failList){failList=false;return Response.json({error:'No se pudo cargar la lista.'},{status:503});}
   if(slow)return new Promise(resolve=>{finishList=resolve;});
   return Response.json({items:[{qid:'external-1',excerpt:'Nota privada',updated:11,specialty:'Epidemiología'}],cursor:null});
  }
  if(url==='/api/notes?list=note-specialties&ids='+unmapped)return Response.json({items:[{qid:unmapped,specialty:'Cardiología'}]});
  assert.equal(url,'/api/notes?qid=external-1');
  return Response.json({note:{body:'Nota privada',updated:11},in:[],collections:[],images:false});
 };
 const external={id:'external-1',prompt:'Pregunta externa marcada',options:['Uno','Dos'],chapterTitle:'Duelo'};
 const data={questions:[],settings:{studyFlags:{'external-1':{active:true,at:10}},studyFlagSnapshots:{'external-1':{at:10,question:external}}}};
 const changes=[],find=text=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===text);
 try{
  await act(async()=>root.render(React.createElement(MyLibrary,{data,notify:()=>{},onStudyFlag:(...args)=>changes.push(args)})));
  assert.deepEqual(calls,[]);
  assert.ok(find('Anotaciones'));assert.ok(find('Colecciones'));assert.match(document.querySelector('.pm-lib-open').textContent,/Pregunta externa marcada/);
  await act(async()=>document.querySelector('.pm-lib-open').click());
  assert.equal(find('Comentarios'),undefined);
  await act(async()=>find('Mis notas').click());
  for(let i=0;i<30&&!document.querySelector('.pm-study-flag');i++)await act(async()=>new Promise(r=>setTimeout(r,15)));
  assert.match(document.body.textContent,/Nota privada/);
  const flag=document.querySelector('.pm-study-flag');assert.equal(flag?.getAttribute('aria-pressed'),'true');
  await act(async()=>flag.click());
  assert.deepEqual(changes[0].slice(0,2),['external-1',false]);
  assert.equal(changes[0][2].id,'external-1');
  assert.deepEqual(calls,[['/api/notes?qid=external-1','GET']]);
  await act(async()=>find('Mi biblioteca').click());
  await act(async()=>find('Anotaciones').click());
  assert.match(document.body.textContent,/No se pudo cargar la lista/);
  assert.doesNotMatch(document.body.textContent,/Cargando/);
  await act(async()=>find('Reintentar').click());
  assert.match(document.querySelector('.pm-lib-excerpt').textContent,/Nota privada/);
  assert.equal(calls.filter(([url])=>url==='/api/notes?list=notes').length,2);
  assert.doesNotMatch(document.body.textContent,/Pregunta externa marcada/);
  assert.match(document.querySelector('.pm-postit-footer').textContent,/Epidemiología/);
  assert.doesNotMatch(document.querySelector('.pm-postit-footer').textContent,/Duelo/);
  const select=document.querySelector('.pm-postit-colors select');
  await act(async()=>{select.value='mint';select.dispatchEvent(new window.Event('change',{bubbles:true}));});
  assert.equal(document.querySelector('.pm-postit').dataset.tone,'mint');
  assert.match(globalThis.localStorage.getItem('pm-post-it-colors-v1:cris-test'),/mint/);
  assert.equal(calls.filter(([url])=>url.includes('qid')).length,1,'recoloring does not open the question or fetch a note');
  await act(async()=>document.querySelector('.pm-postit-origin').click());
  assert.match(document.body.textContent,/Pregunta externa marcada/);
  await act(async()=>find('Mi biblioteca').click());
  assert.equal(document.querySelector('.pm-postit').dataset.tone,'mint');
  await act(async()=>find('Marcadas').click());
  slow=true;
  await act(async()=>find('Anotaciones').click());
  assert.match(document.querySelector('.pm-lib-excerpt').textContent,/Nota privada/);
  assert.doesNotMatch(document.body.textContent,/Cargando|Actualizando/);
  await act(async()=>new Promise(r=>setTimeout(r,1050)));
  assert.match(document.body.textContent,/Actualizando/);
  await act(async()=>finishList(Response.json({items:[{qid:'external-1',excerpt:'Nota actualizada',updated:22,specialty:'Epidemiología'},{qid:unmapped,excerpt:'Otra nota de duelo',updated:21}],cursor:null})));
  assert.match(document.querySelector('.pm-lib-excerpt').textContent,/Nota actualizada/);
  assert.doesNotMatch(document.body.textContent,/Actualizando/);
  assert.match(document.querySelectorAll('.pm-postit-footer')[1].textContent,/Cardiología/);
  setCollabOwner('');
  assert.equal(globalThis.localStorage.getItem('pm-annotation-previews-v1'),null);
 }finally{await act(async()=>root.unmount());dom.window.close();Object.assign(globalThis,original);await unlink(file);}
});
