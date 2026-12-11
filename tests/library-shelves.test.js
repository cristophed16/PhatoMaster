import {test} from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act,useState} from 'react';
import {createRoot} from 'react-dom/client';

test('library shelf actions keep the ENAM collection separate and chapter editing preserves question identity and progress',async()=>{
 const output='src/components/Library.shelves-test.mjs';
 await build({entryPoints:['src/components/Library.jsx'],outfile:output,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:Library}=await import('../'+output);
 const dom=new JSDOM('<div id="root"></div>',{url:'https://pathomaster.example'});
 const old={window:globalThis.window,document:globalThis.document,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const base={id:'local-1',options:['Una','Otra'],answer:0,book:'Manual de clínica',chapter:'4',chapterTitle:'Exploración física',number:1,topic:'Semiología',concept:'Pulso',prompt:'¿Qué hallazgo se observa?',images:[],provenance:{label:'Archivo aportado'}};
 const enam={...base,id:'mock-enam',book:'ENAM 2025',chapter:'3',chapterTitle:'Pediatría',provenance:{label:'ENAM',bank:'ENAM 2025'}};
 const progress={attempts:[{id:'done',questionId:base.id,correct:true}],cards:{[base.id]:{difficulty:2,stability:3}}};
 const calls=[];let updated;
 function Screen(){
  const [data,setData]=useState({questions:[base,enam],...progress,settings:{retention:.9,libraryPresentation:{antigua:{label:'Mi colección privada',layout:'shelf',type:'edition'}}}});
  return React.createElement(Library,{data,commit:async next=>{updated=next;setData(next);},theme:'antigua',commitAppearance:async(theme,presentation)=>{updated={...data,settings:{...data.settings,libraryPresentation:{[theme]:presentation}}};setData(updated);},notify:()=>{},go:p=>calls.push(p),configure:(...args)=>calls.push(args)});
 }
 const root=createRoot(document.getElementById('root'));
 const button=name=>[...document.querySelectorAll('button')].find(e=>e.getAttribute('aria-label')===name||e.textContent.trim()===name);
 const click=async el=>act(async()=>{assert.ok(el);el.click();});
 try{
  await act(async()=>root.render(React.createElement(Screen)));
  assert.ok(document.querySelector('.shelf-enam'));
  assert.equal(document.querySelector('.shelf-heading h1').textContent,'Biblioteca');
  assert.equal(document.querySelector('.shelf-index').open,false);
  assert.equal(document.querySelector('.shelf-question'),null);
  const enamTrigger=button('Avance de Banco ENAM: 0 % respondido');
  assert.ok(enamTrigger.closest('.shelf-enam-cover'));
  await click(enamTrigger);
  assert.equal(enamTrigger.getAttribute('aria-expanded'),'true');
  assert.equal(document.querySelector('.shelf-enam-progress .shelf-preview-panel:not([hidden]) [role=progressbar]').getAttribute('aria-valuetext'),'0 de 1 preguntas respondidas');
  await click(enamTrigger);
  assert.equal(document.querySelectorAll('.shelf-volume').length,1);
  const pencil=button('Editar datos del capítulo: Exploración física');
  assert.ok(pencil.querySelector('svg'));assert.equal(pencil.textContent,'');
  await click(button('Explorar ENAM'));
  assert.ok(button('Ver preguntas de Pediatría'));
  assert.equal(button('Ver preguntas de Exploración física'),undefined);
  await click(button('Estudiar Pediatría'));
  assert.deepEqual(calls.pop(),['ENAM 2025::3','exam']);
  await click(button('Ver toda la biblioteca'));
  const progressButton=button('Avance de Exploración física: 100 % respondido');
  assert.equal(progressButton.getAttribute('aria-expanded'),'false');
  await click(progressButton);
  assert.equal(progressButton.getAttribute('aria-expanded'),'true');
  assert.equal(document.querySelector('.shelf-preview-panel:not([hidden]) [role=progressbar]').getAttribute('aria-valuetext'),'1 de 1 preguntas respondidas');
  await click(progressButton);
  assert.equal(progressButton.getAttribute('aria-expanded'),'false');
  await click(button('Repetir Exploración física'));
  assert.deepEqual(calls.pop(),['Manual de clínica::4','written',true]);
  await click(button('Editar datos del capítulo: Exploración física'));
  const editor=document.querySelector('[role=dialog]');
  assert.equal(document.activeElement,editor.querySelector('input'));
  await click(button('Cerrar edición'));
  assert.equal(document.querySelector('[role=dialog]'),null);
  assert.equal(updated,undefined);
  await click(button('Editar datos del capítulo: Exploración física'));
  await click(button('Guardar cambios'));
  assert.equal(updated.questions[0].id,base.id);
  assert.equal(updated.questions[1],enam);
  assert.equal(updated.attempts,progress.attempts);assert.equal(updated.cards,progress.cards);
  await click(button('Ver preguntas de Exploración física'));
  assert.equal(document.querySelectorAll('.shelf-question').length,1);
  assert.match(document.querySelector('.shelf-question').textContent,/En práctica/);
  await click(document.querySelector('.shelf-customize summary'));
  const settings=document.querySelector('.shelf-customize form');
  assert.equal(settings.elements.namedItem('libraryType').value,'edition');
  assert.equal(document.querySelector('.shelf-edition-plaque'),null);
  assert.equal(settings.elements.namedItem('libraryPlate'),null);
  assert.ok(document.querySelector('.shelf-cover-emblem[aria-hidden=true] svg'));
  await act(async()=>{
   const select=settings.elements.namedItem('libraryLayout');
   select.value='catalog';select.dispatchEvent(new dom.window.Event('change',{bubbles:true}));
   const type=settings.elements.namedItem('libraryType');
   type.value='mono';type.dispatchEvent(new dom.window.Event('change',{bubbles:true}));
  });
  await click(settings.querySelector('button'));
  assert.equal(updated.settings.libraryPresentation.antigua.label,'Mi colección privada');
  assert.equal(document.querySelector('.shelf-library').dataset.shelfLayout,'catalog');
  assert.equal(updated.settings.libraryPresentation.antigua.type,'mono');
  assert.equal(document.querySelector('.shelf-library').dataset.shelfType,'mono');
  assert.doesNotMatch(document.querySelector('.shelf-library').textContent,/Mi colección privada|Biblioteca antigua/);
  assert.equal(document.querySelector('.shelf-customize').open,false);
  assert.equal(updated.attempts,progress.attempts);

 }finally{
  await act(async()=>root.unmount());dom.window.close();
  Object.assign(globalThis,old);await unlink(output);
 }
});
