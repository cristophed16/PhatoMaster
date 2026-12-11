import test from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';

test('Banco de errores keeps a duel-only review and clears only a correct retry',async()=>{
 const file='src/components/duel-mistake-bank-ui.render-test.mjs';
 await build({entryPoints:['src/components/ErrorBank.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:ErrorBank}=await import('../'+file);
 const dom=new JSDOM('<div id="root"></div>',{url:'https://example.test'});
 const before={window:globalThis.window,document:globalThis.document,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const el=document.getElementById('root'),root=createRoot(el);
 const row={at:1000,bank:'enam',duel:'solo:abc:0',prompt:'Caso del duelo',options:['Acierto','Distractor'],selected:1,answer:0,explanation:'Motivo clínico'};
 let review=[],rated=0;
 try{
  await act(async()=>root.render(React.createElement(ErrorBank,{bank:{due:[],todayErrors:[],records:[],frequent:[],scheduled:[]},duelMistakes:{q:row},tab:'duels',start:()=>rated++,onDuelReview:(...args)=>review.push(args)})));
  assert.match(el.textContent,/Desaciertos de duelos/);
  await act(async()=>[...el.querySelectorAll('button')].find(b=>b.textContent==='Repasar').click());
  assert.doesNotMatch(el.textContent,/Motivo clínico/);
  await act(async()=>el.querySelectorAll('.option')[1].click());
  assert.match(el.textContent,/Inténtalo otra vez/);
  assert.deepEqual(review,[]);
  await act(async()=>el.querySelectorAll('.option')[0].click());
  assert.match(el.textContent,/Motivo clínico/);
  assert.deepEqual(review,[['q',row]]);assert.equal(rated,0);
 }finally{await act(async()=>root.unmount());dom.window.close();Object.assign(globalThis,before);await unlink(file);}
});
