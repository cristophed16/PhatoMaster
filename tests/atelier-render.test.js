import test from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {gardenWallet} from '../src/core/gardenNursery.js';

// Datos sintéticos aislados: preguntas «atelier-render-*».
const DAY=86400000,START=Date.parse('2026-03-02T14:00:00Z'),at=d=>new Date(START+d*DAY).toISOString();
let n=0;const att=(q,d,correct)=>({id:'r'+(n++),questionId:q,at:at(d),correct,rating:correct?3:1});
function fixture(){
 const questions=[],attempts=[];
 const add=(title,id)=>{const q='atelier-render-'+id;questions.push({id:q,chapterTitle:title,prompt:q});return q;};
 for(let i=0;i<3;i++){const q=add('Dermatología','d'+i);attempts.push(att(q,0,false),att(q,1,true),att(q,4,true),att(q,11,true),att(q,25,true));}
 for(let i=0;i<2;i++){const q=add('Cardiología','c'+i);attempts.push(att(q,2,false));}
 for(let i=0;i<150;i++){const q=add('Hematología','h'+i);attempts.push(att(q,3,true));}
 return {schemaVersion:1,revision:0,questions,attempts,cards:{},settings:{retention:.9,sessionSize:10,reviewZone:{id:'America/Lima',at:1,source:'user'}}};
}

test('Atelier: taller, ficha con sesión dirigida, museo y compra en la tienda con el saldo compartido',async()=>{
 const outfile='src/components/Atelier.render-test.mjs';
 let root,dom;
 const navigatorConfig=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 try{
  await build({entryPoints:['src/components/Atelier.jsx'],outfile,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:Atelier}=await import('../'+outfile);
  dom=new JSDOM('<div id="root"></div>',{url:'https://pathomaster.example'});
  globalThis.window=dom.window;globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:dom.window.navigator});
  globalThis.IS_REACT_ACT_ENVIRONMENT=true;
  let data=fixture();const studied=[],notes=[];
  const commit=async next=>{data=next;render();return next;};
  root=createRoot(document.querySelector('#root'));
  const render=()=>root.render(React.createElement(Atelier,{data,wallet:gardenWallet(data),commit,notify:m=>notes.push(m),onStudy:s=>studied.push(s),onBack:()=>{}}));
  await act(async()=>render());
  const body=()=>document.body.textContent;
  const button=t=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===t||b.getAttribute('aria-label')?.startsWith(t));
  assert.match(body(),/Mi taller/);
  assert.match(body(),/Dermatología/);assert.match(body(),/Cardiología/);
  assert.doesNotMatch([...document.querySelectorAll('.at-grid .at-plaque strong')].map(x=>x.textContent).join('|'),/Hematología/,'no se muestran cursos sin errores');
  assert.match(body(),/Fase V · Obra final/);assert.match(body(),/2 errores pendientes/);
  assert.ok(data.settings.atelier?.completed?.dermatologia,'la primera finalización queda registrada');
  // Ficha: Cardiología tiene pendientes → acción académica «Desbastar» abre la sesión dirigida.
  await act(async()=>button('Cardiología').click());
  assert.match(body(),/Errores únicos históricos/);
  assert.match(body(),/Error en primeros intentos/);
  const action=document.querySelector('.at-act');
  assert.equal(action.getAttribute('aria-label'),'Desbastar');assert.equal(action.textContent.trim(),'','la acción es un icono, sin texto');
  // Ampliar desde el taller muestra la fase actual (no la obra final) y su cartela histórica.
  await act(async()=>document.querySelector('.at-ficha-image').click());
  assert.match(document.querySelector('.at-zoom-stage img').getAttribute('src'),/\/fase[1-4]-grande\.webp$/);
  assert.ok(document.querySelector('.at-label-text').textContent.length>80,'cartela con leyenda histórica');
  await act(async()=>[...document.querySelectorAll('.at-close')].at(-1).click());
  assert.equal(document.querySelectorAll('.at-dialog').length,1,'cerrar la ampliación deja la ficha abierta');
  await act(async()=>button('Desbastar').click());
  assert.deepEqual(studied,['cardiologia']);
  await act(async()=>button('Cerrar').click());
  // Orden del taller: selector emergente (sin menú nativo) y flecha que invierte el sentido.
  assert.equal(document.querySelectorAll('.at select').length,0,'sin menús desplegables nativos');
  const names=()=>[...document.querySelectorAll('.at-grid .at-plaque strong')].map(x=>x.textContent);
  await act(async()=>button('Ordenar').click());
  assert.ok(document.querySelector('.at-pop[role=dialog]'),'se abre la lámina de opciones');
  await act(async()=>[...document.querySelectorAll('.at-pop [role=radio]')].find(b=>b.textContent==='Nombre').click());
  assert.equal(document.querySelector('.at-pop'),null,'elegir una opción cierra la lámina');
  const asc=names();assert.deepEqual(asc,[...asc].sort((a,b)=>a.localeCompare(b,'es')));
  await act(async()=>document.querySelector('.at-tool-dir').click());
  assert.deepEqual(names(),[...asc].reverse());
  // Museo: distingue colección y obras terminadas.
  await act(async()=>button('Mi museo').click());
  assert.equal(document.querySelectorAll('.at-grid-museo .at-niche').length,3);assert.match(body(),/Terminada en Dermatología/);
 assert.doesNotMatch(body(),/El conocimiento no se encuentra terminado|Intuición|Claridad|Integración/,'sin lema ni alegorías');
  // Tienda: comprar descuenta del saldo compartido y no toca el progreso.
  await act(async()=>button('Tienda').click());
  const before=gardenWallet(data).balance;
  await act(async()=>button('Adquirir David').click());
  assert.equal(gardenWallet(data).balance,before-110);
  assert.ok(gardenWallet(data).atelierOwned.has('sculpture:david'));
  assert.doesNotMatch(body(),/Próximamente|Zikaras/,'las obras sin recursos no aparecen');
 assert.equal(document.querySelectorAll('.at-soon').length,0);
 assert.doesNotMatch(body(),/cinco fases|no adelantan fases/,'la tienda no revela las fases ni explica de más');
  assert.equal(document.querySelectorAll('button[aria-label^="Adquirir El pensador (Zikaras)"]').length,0);
 }finally{
  if(root)await act(async()=>root.unmount());
  dom?.window.close();
  delete globalThis.window;delete globalThis.document;delete globalThis.localStorage;
  if(navigatorConfig)Object.defineProperty(globalThis,'navigator',navigatorConfig);
  await unlink(outfile).catch(()=>{});
 }
});
