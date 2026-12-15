import test,{before,after,afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {act,createElement} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {gardenWallet} from '../src/core/gardenNursery.js';

// Interacciones locales. JSDOM no calcula las dimensiones de los elementos.
const file='src/components/audit-ui.test.mjs';
let ui,dom,root;
const original=new Map();
const data={questions:[],attempts:[],settings:{},cards:{}};
const row={key:'enam::audit-325',title:'Especialidad de prueba con un título extenso',bank:'enam',total:30,covered:23,stage:3};
const gardenProps={rows:[row],selected:row.key,onSelect:()=>{},onLibrary:()=>{},onRapidHistory:()=>{},wallet:gardenWallet(data)};
const click=element=>act(async()=>element.click());
const render=(Component,props)=>act(async()=>{
 if(!root)root=createRoot(document.getElementById('root'));
 root.render(createElement(Component,props));
});

before(async()=>{
 await build({stdin:{contents:['ProgressGarden','StudyHome','Atelier','MyProfile','Library'].map(name=>'export {default as '+name+'} from "./'+name+'.jsx";').join('\n'),resolveDir:process.cwd()+'/src/components'},
  outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 dom=new JSDOM('<div id="root"></div>',{url:'https://audit.example/'});
 const w=dom.window;
 for(const [key,value] of Object.entries({window:w,document:w.document,navigator:w.navigator,localStorage:w.localStorage,IS_REACT_ACT_ENVIRONMENT:true})){
  original.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
  Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});
 }
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;};
 w.HTMLElement.prototype.scrollIntoView=()=>{};
 w.scrollTo=()=>{};
 ui=await import('../'+file);
});
afterEach(async()=>{if(root)await act(async()=>root.unmount());root=null;});
after(async()=>{
 for(const [key,descriptor] of original)if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
 dom?.window.close();
 await unlink(file).catch(()=>{});
});

test('Jardín · el mismo grupo de controles accesibles en los seis fondos',async()=>{
 for(const scene of ['clasico','zen','claustro','pradera','invernadero','crepusculo']){
  await render(ui.ProgressGarden,{...gardenProps,wallet:{...gardenProps.wallet,scene}});
  const header=document.querySelector('.pg[data-scene="'+scene+'"] .pg-hero');
  assert.equal(header.querySelectorAll('.pg-audio>button').length,3);
  assert.equal(header.querySelectorAll('.pg-audio>button[aria-pressed]').length,2);
  assert.match(header.querySelector('.pg-nursery-open').getAttribute('aria-label'),/^Vivero · /);
  assert.equal(header.querySelectorAll('.pg-hero-scene').length,scene==='clasico'?0:1);
  assert.equal(header.querySelectorAll('.pg-header-owned').length,1);
 }
});

test('Jardín · el selector permite cancelar sin cambiar la planta y devuelve el foco',async()=>{
 const actions=[];
 await render(ui.ProgressGarden,{...gardenProps,onGardenAction:action=>actions.push(action)});
 const trigger=document.querySelector('.pg-plant-current');
 await click(trigger);
 const panel=document.querySelector('dialog.pg-plant-popover[open]');
 assert.equal(document.activeElement,panel.querySelector('[aria-selected=true]'));
 const last=[...panel.querySelectorAll('[role=option]')].at(-1);
 document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown',{key:'End',bubbles:true}));
 assert.equal(document.activeElement,last);
 await act(async()=>panel.dispatchEvent(new window.Event('cancel',{cancelable:true})));
 assert.equal(document.activeElement,trigger);
 assert.equal(trigger.getAttribute('aria-expanded'),'false');
 assert.deepEqual(actions,[]);
 await click(trigger);
 await click(document.querySelector('.pg-plant-options [role=option]'));
 assert.equal(actions.length,1);
 assert.equal(actions[0].kind,'plant');
 assert.equal(actions[0].key,row.key);
 assert.equal(document.activeElement,trigger);
});

test('Inicio · el anillo de una sesión pausada representa su propia cola, con textos en singular',async()=>{
 await render(ui.StudyHome,{data,session:{queue:['uno','dos'],index:1},metrics:{streak:1},due:0,errorCount:1,duelInvites:[{}]});
 assert.match(document.querySelector('.pm-glass-streak-summary>strong').textContent,/1 día/);
 assert.match(document.querySelector('.pm-glass-challenge').textContent,/1 reto pendiente/);
 assert.match(document.querySelector('.pm-glass-errors').textContent,/error por resolver/);
 assert.equal(document.querySelector('.pm-home-chart-filters'),null);
 const arc=document.querySelector('.pm-ring-value');
 assert.equal(Number(arc.style.strokeDashoffset),Number(arc.style.strokeDasharray)/2);
 assert.equal(document.querySelector('.pm-glass-primary').textContent,'Continuar sesión');
});

test('Atelier · los selectores se ajustan al área visual al ampliar y al rotar',async()=>{
 const viewport=Object.assign(new window.EventTarget(),{width:195,height:138,offsetLeft:16,offsetTop:8});
 window.visualViewport=viewport;
 await render(ui.Atelier,{data,wallet:gardenProps.wallet,commit:async()=>{},notify:()=>{},onStudy:()=>{}});
 await click([...document.querySelectorAll('.at-tabs button')].find(b=>b.textContent==='Tienda'));
 const trigger=document.querySelector('.at-filters .at-tool-btn');
 await click(trigger);
 const panel=document.querySelector('.at-pop[role=dialog]');
 assert.equal(panel.style.maxWidth,'171px');
 assert.equal(panel.style.maxHeight,'114px');
 viewport.width=320;
 viewport.dispatchEvent(new window.Event('resize'));
 assert.equal(panel.style.maxWidth,'296px');
 await act(async()=>document.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true})));
 assert.equal(document.querySelector('.at-pop'),null);
 assert.equal(document.activeElement,trigger);
});

test('Perfil · una semana con un único día activo no atribuye respuestas a los otros seis',async()=>{
 const value={};
 await render(ui.MyProfile,{value,attempts:[]});
 assert.equal(document.querySelectorAll('.pm-profile-week-bars [data-empty=true]').length,7);
 assert.ok(document.querySelector('.pm-profile-week-empty'));
 await render(ui.MyProfile,{value,metrics:{streak:1},attempts:[{at:new Date().toISOString()}]});
 assert.equal(document.querySelectorAll('.pm-profile-week-bars [data-empty=true]').length,6);
 assert.equal(document.querySelector('.pm-profile-week-bars [data-empty=true] i').style.height,'0%');
 assert.equal(document.querySelector('.pm-profile-week-bars>div:last-child i').style.height,'100%');
 assert.equal(document.querySelector('.pm-profile-week-empty'),null);
 assert.match(document.querySelector('.pm-profile-streak-pill').textContent,/1 día de racha/);
});

test('Perfil · la planta muestra solo la especialidad y se puede desmarcar sin abrir otra vista',async()=>{
 const opened=[];
 const rows=[row,{...row,key:'otra',title:'Oftalmología',stage:0}];
 await render(ui.MyProfile,{value:{},gardenRows:rows,gardenWallet:gardenProps.wallet,onOpenGarden:key=>opened.push(key)});
 const board=document.querySelector('.pm-vitrine-diorama');
 const [planted,empty]=board.querySelectorAll('.pm-vitrine-specimen');
 const label=()=>board.querySelector('.pm-vitrine-specialty');
 const count=document.querySelector('.pm-vitrine-caption p').textContent;
 for(const plant of [planted,empty]){
  await click(plant);
  assert.equal(board.querySelectorAll('.pm-vitrine-specialty').length,1);
  assert.equal(label().textContent,plant===planted?row.title:rows[1].title);
  assert.equal(label().style.getPropertyValue('--anchor-x'),plant.style.left);
  assert.equal(label().style.getPropertyValue('--anchor-y'),plant.style.top);
  assert.equal(document.querySelector('.pm-vitrine-caption p').textContent,count);
  assert.equal(plant.getAttribute('aria-pressed'),'true');
 }
 await act(async()=>empty.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true})));
 assert.equal(label(),null);
 await click(planted);
 await click(board);
 assert.equal(label(),null);
 await click(planted);
 await click(planted);
 assert.equal(label(),null);
 assert.deepEqual(opened,[]);
});

test('Biblioteca · el título largo conserva su espacio entre el emblema y los controles de la portada',async()=>{
 const title='Evaluación clínica integral y diagnóstico diferencial en otorrinolaringología';
 const question={id:'prueba',book:'Libro',chapter:'1',chapterTitle:title,number:1,prompt:'Prueba',options:['Una','Otra'],answer:0,images:[]};
 for(const theme of [undefined,'antigua','atlas','guardia']){
  for(const layout of theme?['catalog','shelf']:['shelf']){
   const settings={libraryPresentation:{[theme]:{layout,type:'edition'}}};
   await render(ui.Library,{theme,data:{...data,questions:[question],settings}});
   const host=document.querySelector('.shelf-volume-top');
   assert.equal(host.querySelector('.shelf-cover>.shelf-cover-title').textContent,title);
   assert.ok(host.querySelector(':scope>.shelf-pencil'));
   assert.ok(host.querySelector(':scope>.shelf-preview-trigger'));
   assert.equal(Boolean(host.querySelector('.shelf-cover-emblem')),Boolean(theme));
  }
 }
});

test('Jardín · el arte, el nombre y la fase de cada parcela ocupan elementos independientes',async()=>{
 for(const scene of ['clasico','zen','claustro','pradera','invernadero','crepusculo']){
  await render(ui.ProgressGarden,{...gardenProps,wallet:{...gardenProps.wallet,scene}});
  const plot=document.querySelector('button.pg-plot');
  const [art,title,phase]=plot.children;
  assert.ok(art.matches('.pg-vignette'));
  assert.equal(art.querySelector('.pg-plant').getAttribute('preserveAspectRatio'),'xMidYMax meet');
  assert.equal(title.textContent,row.title);
  assert.ok(phase.matches('.pg-state'));
 }
});

test('Inicio · el simulacro es una acción principal y el gráfico global usa el primer intento por pregunta',async()=>{
 const questions=[
  {id:'cardio-1',chapterTitle:'Cardiología',book:'ENAM',chapter:'1'},
  {id:'cardio-2',chapterTitle:'Cardiología',book:'ENAM',chapter:'1'},
  {id:'pedia-1',chapterTitle:'Pediatría',book:'ENAM',chapter:'2'},
  {id:'sin-esp',chapterTitle:'Sin clasificación',book:'ENAM',chapter:'3'}
 ];
 const attempts=[
  {questionId:'cardio-1',correct:false,retrospectiveConfidence:'verySure',at:'2026-04-02T00:00:00Z'},
  {questionId:'cardio-2',correct:true,at:'2026-04-02T00:00:00Z'},
  {questionId:'pedia-1',correct:true,retrospectiveConfidence:'hesitant',at:'2026-04-02T00:00:00Z'},
  {questionId:'cardio-1',correct:true,at:'2026-04-03T00:00:00Z',atelierAnticipation:true},
  {questionId:'sin-esp',correct:true,at:'2026-04-02T00:00:00Z'}
 ];
 let destination='';
 await render(ui.StudyHome,{data:{questions,attempts},metrics:{},go:page=>{destination=page},onSimulation:()=>{destination='simulation-hub'}});
 const primary=document.querySelector('.pm-home-simulation');
 assert.ok(primary);
 assert.match(primary.textContent,/Simulacro/);
 await click(primary);
 assert.equal(destination,'simulation-hub');
 const rows=[...document.querySelectorAll('.pm-home-specialty-chart li')];
 assert.equal(rows.length,2);
 assert.match(rows[0].textContent,/Cardiología/);
 assert.match(rows[0].textContent,/2 preguntas · 1\/2 aciertos/);
 assert.match(rows[1].textContent,/Pediatría/);
 assert.match(rows[1].textContent,/1 pregunta · 1\/1 aciertos/);
 assert.equal(document.querySelectorAll('.pm-home-specialty-chart progress').length,2);
 await click([...document.querySelectorAll('.pm-home-chart-filters button')].find(button=>button.textContent==='Fallos'));
 const byFailures=[...document.querySelectorAll('.pm-home-specialty-chart li')];
 assert.match(byFailures[0].textContent,/Cardiología/);
 assert.match(byFailures[0].textContent,/1 fallo · 2 respondidas/);
 assert.match(byFailures[1].textContent,/0 fallos · 1 respondida/);
 await click([...document.querySelectorAll('.pm-home-chart-filters button')].find(button=>button.textContent==='Precisión'));
 assert.match(document.querySelector('.pm-home-specialty-chart li').textContent,/Cardiología/);
 await click([...document.querySelectorAll('.pm-home-chart-filters button')].find(button=>button.textContent==='Alta confianza'));
 assert.match(document.querySelector('.pm-home-specialty-chart li').textContent,/1 fallo con alta confianza/);
});

test('Inicio · la racha reutiliza el espacio para mostrar actividad diaria real en la zona de la cuenta',async()=>{
 const now=Date.now(),recent=[0,1].map((days,index)=>({id:`week-${index}`,questionId:`q-${index}`,correct:index===0,at:new Date(now-days*86400000).toISOString()}));
 await render(ui.StudyHome,{data:{questions:[],attempts:recent,settings:{reviewZone:{id:'America/Lima',at:1,source:'user'}}},metrics:{streak:8}});
 const activity=document.querySelector('.pm-glass-week-activity');
 assert.ok(activity);
 assert.equal(activity.querySelectorAll('li').length,7);
 assert.match(document.querySelector('.pm-glass-streak-summary').textContent,/2 días activos · 2 respuestas esta semana/);
 assert.equal([...activity.querySelectorAll('.pm-week-count')].filter(el=>el.textContent==='1').length,2);
});
