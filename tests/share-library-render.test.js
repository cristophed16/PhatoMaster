import test from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';

test('sharing keeps a long book label usable and requires explicit confirmation before making a link',async()=>{
 const out='src/components/share-library.render-test.mjs';
 const dom=new JSDOM('<div id="root"></div>',{url:'https://pathomaster.example'});
 const prev={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 const title='Manual '.repeat(8)+'X'.repeat(50), second='Apuntes de clínica';
 const q=(id,book)=>({id,book,chapter:'1',prompt:'¿Cuál es el hallazgo del caso?',options:['Primero','Segundo'],answer:0,images:[],notes:'Nota privada'});
 let root,posted;
 try{
  await build({entryPoints:['src/components/ShareLibrary.jsx'],outfile:out,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:ShareLibrary}=await import('../'+out);
  const hash='#invitacion-biblioteca='+'a'.repeat(64);
  const expires=Date.parse('2026-12-12T00:00:00Z');
  const fetch=async(_url,init)=>{
   if(init?.method==='POST'){posted=JSON.parse(init.body);return Response.json({id:'test',hash,expires});}
   return Response.json({links:[]});
  };
  Object.assign(globalThis,{window:dom.window,document:dom.window.document,fetch,IS_REACT_ACT_ENVIRONMENT:true});
  root=createRoot(document.querySelector('#root'));
  await act(async()=>root.render(React.createElement(ShareLibrary,{data:{questions:[q('x',title),q('y',second)]}})));
  assert.match(document.querySelector('.pm-share-privacy').textContent,/Tu progreso, tus notas privadas y tus respuestas no se comparten/);
  const form=document.querySelector('form');
  const [first,_,confirmation]=form.querySelectorAll('input[type=checkbox]');
  const action=form.querySelector('button[type=submit]');
  assert.equal(first.closest('label').querySelector('span').textContent,title);
  assert.equal(action.disabled,true);
  await act(async()=>first.click());
  await act(async()=>confirmation.click());
  assert.equal(action.disabled,false);
  await act(async()=>action.click());
  assert.equal(posted.action,'create');assert.equal(posted.confirm,true);
  assert.deepEqual(posted.questions.map(q=>q.book),[second]);
  assert.doesNotMatch(JSON.stringify(posted),/Nota privada/);
  assert.equal(document.querySelector('.pm-share-copy input[readonly]').value,'https://pathomaster.example/'+hash);
 }finally{
  if(root)await act(async()=>root.unmount());
  Object.assign(globalThis,prev);dom.window.close();await unlink(out).catch(()=>{});
 }
});
