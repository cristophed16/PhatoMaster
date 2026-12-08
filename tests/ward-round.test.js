import {test} from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {wardCases} from '../src/core/ward-cases.js';

test('ward-round cases have 3–5 sequential, uniquely keyed decisions with all alternatives explained and a source',()=>{
 assert.ok(wardCases.length>=3);
 assert.deepEqual(new Set(wardCases.map(c=>c.id)).size,wardCases.length);
 for(const c of wardCases){
  assert.ok(c.steps.length>=3&&c.steps.length<=5);
  assert.equal(new Set(c.steps.map(s=>s.stage)).size,c.steps.length);
  for(const s of c.steps){
   assert.equal(s.options.length,4);
   assert.equal(new Set(s.options.map(o=>o.label)).size,4);
   assert.ok(s.options[s.answer]);
   assert.ok(s.options.every(o=>o.why.length>25));
   assert.match(s.source.url,/^https:\/\/(pmc\.ncbi\.nlm\.nih\.gov|professional\.heart\.org)\//);
  }
 }
});

test('solo ward round progressively reveals five decisions, seals the answers, then shows evidence and can restart',async()=>{
 const file='src/components/ward-round-render-test.mjs';
 await build({entryPoints:['src/components/WardRound.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:WardRound}=await import('../'+file);
 const dom=new JSDOM('<div id="app"></div>',{url:'https://example.org',pretendToBeVisual:true});
 const prev={window:globalThis.window,document:globalThis.document,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const el=document.querySelector('#app'),root=createRoot(el);
 let left=false;
 try{
  await act(async()=>root.render(React.createElement(WardRound,{onExit:()=>{left=true;}})));
  assert.equal(el.querySelectorAll('.pm-ward-grid article').length,wardCases.length);
  await act(async()=>el.querySelector('.pm-ward-secondary').click());
  assert.equal(left,true);
  await act(async()=>el.querySelector('[aria-label="Empezar caso: Respiración profunda"]').click());
  assert.match(el.textContent,/Decisión 1 de 5/);
  assert.match(document.activeElement.textContent,/Ingreso/);
  assert.equal(el.querySelector('button[type=submit]').disabled,true);
  assert.equal(el.querySelector('.pm-ward-source'),null);
  assert.equal(el.querySelectorAll('.pm-scratch-toggle').length,4);
  await act(async()=>el.querySelector('input[type=radio]').click());
  assert.equal(el.querySelector('button[type=submit]').disabled,false);
  await act(async()=>el.querySelector('[aria-label="Tachar alternativa A"]').click());
  assert.equal(el.querySelector('input[type=radio]').disabled,true);
  assert.equal(el.querySelector('button[type=submit]').disabled,true);
  await act(async()=>el.querySelector('[aria-label="Restaurar alternativa A"]').click());
  assert.equal(el.querySelector('input[type=radio]').disabled,false);
  assert.match(el.textContent,/Decisión 1 de 5/);
  for(const [i,choice] of [0,1,3,0,2].entries()){
   assert.equal(el.querySelector('progress').value,i);
   await act(async()=>el.querySelectorAll('input[type=radio]')[choice].click());
   assert.equal(el.querySelector('button[type=submit]').disabled,false);
   await act(async()=>el.querySelector('button[type=submit]').click());
   if(i<4){
    assert.match(el.textContent,new RegExp('Decisión '+(i+2)+' de 5'));
    assert.equal(el.querySelector('button[type=submit]').disabled,true);
    assert.equal(el.querySelector('.pm-ward-source'),null);
    assert.equal(el.querySelector('.pm-ward-chart').open,false);
   }
  }
  assert.match(el.textContent,/Resultado: 4 de 5 aciertos/);
  assert.equal(el.querySelectorAll('.pm-ward-review article').length,6);
  assert.equal(el.querySelectorAll('.pm-ward-source a').length,5);
  assert.equal(el.querySelectorAll('.pm-ward-analysis li.is-right').length,5);
  assert.equal(el.querySelectorAll('.pm-ward-analysis li.is-wrong').length,1);
  assert.equal(el.querySelector('.pm-ward-analysis li.is-wrong').closest('details').open,true);
  await act(async()=>el.querySelector('.pm-ward-review button').click());
  assert.match(el.textContent,/Decisión 1 de 5/);
  assert.equal(el.querySelector('.pm-ward-review'),null);
  await act(async()=>el.querySelector('.pm-ward-secondary').click());
  assert.equal(el.querySelectorAll('.pm-ward-grid article').length,wardCases.length);
 }finally{
  await act(async()=>root.unmount());
  Object.assign(globalThis,prev);dom.window.close();await unlink(file);
 }
});
