import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,unlink} from 'node:fs/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {gardenWallet,editGardenNursery} from '../src/core/gardenNursery.js';

test('Vivero → Logros claims only on click and the plant selector stays in frame',async()=>{
 const file='src/components/garden-claim-ui.test.mjs',dom=new JSDOM('<div id="root"></div>',{url:'https://pathomaster.example'});
 const old=new Map();
 for(const [k,value] of Object.entries({window:dom.window,document:dom.window.document,localStorage:dom.window.localStorage,IS_REACT_ACT_ENVIRONMENT:true})){
  old.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{configurable:true,writable:true,value});
 }
 const d=dom.window.HTMLDialogElement.prototype;
 d.showModal=function(){this.setAttribute('open','');};
 d.close=function(){this.removeAttribute('open');};
 let root;
 try{
  await build({entryPoints:['src/components/ProgressGarden.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:Garden}=await import('../'+file);
  const questions=['Cardiología','Pediatría'].flatMap(chapterTitle=>Array.from({length:30},(_,i)=>({id:chapterTitle+i,chapterTitle})));
  const fixture={questions,attempts:questions.map(q=>({id:q.id,questionId:q.id,correct:true,at:'2027-01-02T12:00:00Z'})),settings:{}};
  function Demo(){
   const [data,setData]=useState(fixture);
   const rows=[{key:'enam::ENAM 2027::cardio',title:'Cardiología',bank:'enam',stage:3,total:30,covered:23,wilted:false}];
   return React.createElement(Garden,{rows,selected:rows[0].key,onSelect:()=>{},wallet:gardenWallet(data),onGardenAction:async action=>{
    setData(current=>editGardenNursery(current,action,new Set(),Date.parse('2027-01-04T12:00:00Z')));return true;
   },onLibrary:()=>{},onRapidHistory:()=>{}});
  }
  root=createRoot(document.querySelector('#root'));
  await act(async()=>root.render(React.createElement(Demo)));
  assert.ok(document.querySelector('.pg-stage>.pg-plant'),'la planta seleccionada conserva una ilustración completa');
  assert.equal(document.querySelector('.pg-detail-actions select'),null,'la selección ya no es un menú de texto nativo');
  const picker=document.querySelector('.pg-plant-current');assert.ok(picker.querySelector('.pg-plant'));assert.doesNotMatch(picker.textContent,/Automática/);
  await act(async()=>picker.click());
  const tomatera=[...document.querySelectorAll('.pg-plant-options [role=option]')].find(x=>x.textContent.includes('Tomatera'));
  assert.ok(tomatera?.querySelector('.pg-plant-option-art .pg-plant'),'el submenú identifica cada planta con su ilustración');
  assert.equal(document.querySelector('.pg-plant-options [role=option] strong')?.textContent,'Tomatera','no se ofrece una opción artificial «Automática»');
  const css=await readFile('src/components/progress-garden.css','utf8');
  assert.match(css,/\.pg-plant-popover\{[^}]*left:0;right:auto;[^}]*width:min\(25rem,calc\(100vw - 2rem\)\)/,'el selector se alinea al control y limita su ancho al viewport');
  assert.match(css,/\.pg-plant-options button\{[^}]*background:var\(--pg-paper\)/,'las opciones tienen una superficie sólida legible');
  assert.match(css,/\.pg-plot\{--pg-plot-top:1\.85rem;--pg-art-height:/,'la gota tiene un margen común a todas las parcelas');
  const open=document.querySelector('.pg-nursery-open');
  assert.match(open.getAttribute('aria-label'),/2 plantas por desbloquear/);
  await act(async()=>open.click());
  assert.ok(document.querySelector('.pg-nursery-filter [aria-label="Logros · 2 plantas por desbloquear"][aria-pressed="true"]'));
  const claim=document.querySelector('[aria-label="Desbloquear Dedalera (digital)"]');
  assert.ok(claim);assert.match(claim.closest('li').textContent,/Ganada el/);
  await act(async()=>claim.click());
  assert.match(open.getAttribute('aria-label'),/1 planta por desbloquear/);
  assert.equal(document.querySelector('[aria-label="Desbloquear Dedalera (digital)"]'),null);
  await act(async()=>document.querySelector('[aria-label="Ver ficha de Dedalera (digital)"]').click());
  assert.match(document.querySelector('.pg-preview-dialog[open]').textContent,/Ganada el .*Desbloqueada el /);
 }finally{
  if(root)await act(async()=>root.unmount());
  for(const [k,desc] of old)if(desc)Object.defineProperty(globalThis,k,desc);else delete globalThis[k];
  dom.window.close();await unlink(file).catch(()=>{});
 }
});
