import {test} from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';

test('Duelos renders friend selection, countdown, a locked out player, and the final private review',async()=>{
 const file='src/components/duel.render-test.mjs';
 await build({entryPoints:['src/components/FriendsHub.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:FriendsHub}=await import('../'+file);
 const dom=new JSDOM('<div id="app"></div>',{url:'https://example.org',pretendToBeVisual:true});
 const prev={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const base={id:'match-1',role:'guest',opponent:'Alex',opponentUid:'a',duration:180,serverNow:5000,starts:10000,ends:190000,version:0,self:{errors:0,correct:0}};
 const recover={index:0,prompt:'Caso de prueba',options:['Opción uno','Opción dos','Opción tres'],selected:1,canRetry:false};
 const fischer={banner:'nocturno',rewards:{frame:'tablero',cover:'fischer-nocturno'}};
 const other={banner:'clinica',rewards:{frame:'constancia',cover:'pulso-preciso-cover',avatar:'pulso-preciso-avatar'}};
 let rivalShared=true,rematchRequests=0;
 let state={...base,state:'pending'};
 globalThis.fetch=async(path,init)=>{
  path=path.replace('&badges=1','');
  if(path==='/api/duels?catalog=1')return Response.json({topics:[{id:'mixto',label:'Mixto',count:100},{id:'pediatria',label:'Pediatría',count:14}],bossTopics:[{id:'mixto',label:'Caso sorpresa',count:2}]});
  if(path==='/api/friends')return Response.json({me:{alias:'Cris'},friends:[{uid:'a',alias:'Alex',nameplateBadge:'cayetano',social:rivalShared?fischer:null},{uid:'other',alias:'Alex',social:other}]});
  if(path==='/api/duels?scope=active')return Response.json({duels:[state]});
  if(path==='/api/duels?scope=history')return Response.json({nextCursor:'test-cursor',duels:['victory','defeat','tie','none',undefined].map((result,i)=>({
   ...base,id:'history-'+i,opponent:'Historial '+i,state:'finished',result,
  }))});
  if(path==='/api/duels?scope=history&cursor=test-cursor')return Response.json({nextCursor:null,duels:[{...base,id:'history-6',opponent:'Partida anterior',state:'finished'}]});
  if(init?.method==='POST'){
   const b=JSON.parse(init.body);
   if(b.action==='recover'){
    assert.equal(b.token,0);
    if(b.choice===2)return Response.json({correct:false});
    state={...state,recovery:state.recovery.map(q=>({...q,savedRetry:{right:b.choice}})),review:state.review?.map(q=>q.selected===1?{...q,recoverySolved:true,optionNotes:[null,{text:"Descarte en el análisis final"}]}:q)};
    return Response.json({correct:true,solution:{summary:'Motivo ampliado',book:'Comentario original',examReference:'ENAM 2023 · Tomo 1, p. 48',notes:[null,{text:'Distractor revisado'},null],pearl:{text:'Matiz clínico',source:'https://www.cdc.gov/'},source:'https://www.cdc.gov/',mini:'Caso nuevo',miniAnswer:'Respuesta nueva',miniSource:'https://www.cdc.gov/'}});
   }
   if(b.action==='practiceAnswer'){
    assert.deepEqual(b,{action:'practiceAnswer',id:'match-1',token:4,choice:1});
    state={...state,version:state.version+1,studyPractice:{completed:1,total:1,question:null}};
   }
   else if(b.action==='hint'){assert.equal(b.token,0);state={...state,hint:{unlocked:true,used:true,hidden:0},question:{...state.question,options:[null,'Opción dos']}};}
   else if(b.action==='wildcard'){
    assert.deepEqual(b,{action:'wildcard',id:'match-1',token:0,kind:'skip'});
    state={...state,version:3,wildcards:{stock:2,choices:[],active:{kind:'skip',remaining:3}},question:{...state.question,token:1}};
   }
   else if(b.action==='rematch'){rematchRequests++;assert.equal(b.id,'match-1');state={...base,id:'revancha-1',role:'host',state:'pending',topicLabel:'Pediatría',totalQuestions:14};}
   else if(b.action==='accept'){assert.equal(b.wildcards,true);state={...base,state:'countdown',version:1};}
   else{
    assert.deepEqual(b,{action:'answer',id:'match-1',token:0,choice:1});
    state={...base,state:'playing',serverNow:11200,version:6,self:{errors:3,correct:1,eliminated:true},recovery:[recover],studyPractice:{phase:'practice',completed:0,total:1,question:{index:4,prompt:'Pregunta pendiente de prueba',options:['Alternativa de práctica A','Alternativa de práctica B']}}};
   }
  }
  return Response.json(state);
 };
 const el=document.querySelector('#app'),root=createRoot(el);
 const button=str=>[...el.querySelectorAll('button')].find(x=>x.textContent.includes(str));
 const click=async(str)=>act(async()=>{const b=button(str);assert.ok(b,str);b.click();});
 const refresh=async()=>act(async()=>window.dispatchEvent(new window.Event('focus')));
 try{
  const captured=[];
  function Screen(){
   const [page,go]=React.useState('friends');
   return React.createElement(FriendsHub,{data:{attempts:[]},showDuels:page==='duels',go,ownProfile:other,accountId:'cris-test',onDuelMistakes:(result,uid)=>captured.push([result,uid])});
  }
  await act(async()=>root.render(React.createElement(Screen)));
  assert.equal(el.querySelector('h1').textContent,'Amigos');
  assert.match(el.textContent,/Solo tú ves este resumen/i);
  assert.ok(el.querySelector('button[aria-label="Ver perfil de Alex"]'));
  assert.ok(el.querySelector('nav[aria-label="Vistas de Amigos"]'));
  await click('Retar a duelo');
  assert.equal(button('Duelos').getAttribute('aria-pressed'),'true');
  assert.equal(el.querySelector('h1').textContent,'Amigos');
  assert.equal(el.querySelector('#duel-lobby-title').textContent,'Arena clínica.');
  assert.ok([...el.querySelectorAll('h3')].some(heading=>heading.textContent==='Últimos duelos'));
  assert.equal(el.querySelector('.duel-lobby-art').getAttribute('aria-hidden'),'true');
  assert.equal(el.querySelector('select').value,'a');
  assert.equal(button('Enviar reto').disabled,false);
  const modes=el.querySelector('.duel-mode-picker');
  assert.equal(modes.querySelector('legend').textContent,'Modo de juego');
  assert.equal(modes.querySelectorAll('.duel-mode-options label').length,2);
  const boss=modes.querySelector('input[value=boss]');
  await act(async()=>boss.click());
  assert.equal(boss.checked,true);
  assert.match(el.textContent,/Área del caso.*Caso sorpresa/);
  await act(async()=>modes.querySelector('input[value=classic]').click());
  const lifeInput=n=>el.querySelector('input[name="duel-lives"][value="'+n+'"]');
  assert.equal(lifeInput(3).checked,true);
  await act(async()=>lifeInput(5).click());
  assert.equal(lifeInput(5).checked,true);
  assert.deepEqual(
   [...el.querySelectorAll('.duel-list .duel-status-pill')].map(badge=>badge.textContent),
   ['Reto recibido','Victoria','Derrota','Empate','Sin ganador','Terminada']
  );
  assert.doesNotMatch(el.textContent,/Partida anterior/);
  await click('Cargar duelos anteriores');
  assert.match(el.textContent,/Partida anterior/);
  assert.equal(button('Cargar duelos anteriores'),undefined);
  assert.ok(el.querySelector('.duel-list .duel-status-defeat'));
  assert.ok(el.querySelector('.duel-list .duel-status-victory'));
  assert.equal(el.querySelectorAll('select option').length,15);
  assert.equal(el.querySelector('option[value="600"]').textContent,'10 minutos');
  await click('Alex');
  const faceoff=el.querySelector('[aria-label="Cara a cara"]');
  assert.match(faceoff.textContent,/VS.*Alex/);
  assert.doesNotMatch(faceoff.textContent,/aciertos/);
  assert.equal(faceoff.querySelector('[data-side=rival] .duel-station-cover').dataset.rewardCover,'fischer-nocturno');
  assert.ok(faceoff.querySelector('[data-side=rival] [data-reward-frame=tablero] [data-fischer-crown=top]'));
  assert.ok(faceoff.querySelector('[data-side=rival] .duel-station-name [data-nameplate=cayetano]'));
  assert.equal(faceoff.querySelector('[data-side=self] .duel-station-cover').dataset.rewardCover,'pulso-preciso-cover');
  assert.ok(faceoff.querySelector('[data-side=self] [data-reward-frame=constancia]'));
  await click('Aceptar y empezar');
  assert.match(el.textContent,/Prepárate/);
  assert.doesNotMatch(el.textContent,/Revisa tus respuestas/);
  state={...base,state:'playing',serverNow:11100,version:1,self:{alias:'Cris',correct:3,errors:0,streak:3},rival:{alias:'Alex',correct:2,errors:1,streak:0},hint:{unlocked:true,used:false,hidden:null},question:{token:0,level:2,prompt:'Caso de prueba',options:['Opción uno','Opción dos']}};
  await refresh();
  const scaling=el.querySelector('.duel-text-control');
  assert.equal(scaling.textContent,'A−100%A+');
  for(let i=0;i<3;i++)await act(async()=>scaling.querySelector('[aria-label="Agrandar texto"]').click());
  assert.equal(scaling.textContent,'A−150%A+');
  assert.equal(window.localStorage.getItem('pathomaster:duel-text:cris-test'),'150');
  assert.equal(el.querySelector('.duel-experience').style.getPropertyValue('--duel-reading-scale'),'1.5');
  assert.ok(scaling.querySelector('[aria-label="Agrandar texto"]').disabled);
  const arena=el.querySelector('[aria-label="Marcador en vivo"]');
  assert.ok(arena.querySelector('[data-side=self] [data-premium-avatar="pulso-preciso-avatar"] .pm-premium-avatar-pulse'));
  assert.match(arena.textContent,/3\/3 vidas/);
  assert.match(arena.textContent,/2\/3 vidas/);
  assert.match(arena.textContent,/En racha · 3/);
  assert.match(arena.textContent,/Alex/);
  assert.match(arena.textContent,/Vas arriba/);
  assert.equal(arena.querySelectorAll('.duel-station').length,2);
  assert.equal(arena.querySelector('[data-side=rival] .duel-station-cover').dataset.rewardCover,'fischer-nocturno');
  const previousState=state;
  state={...state,lives:5,version:2,self:{...state.self,errors:3}};
  await refresh();
  assert.match(arena.textContent,/2\/5 vidas/);
  assert.match(arena.textContent,/4\/5 vidas/);
  assert.equal(arena.querySelectorAll('[data-side=self] .duel-station-hearts svg').length,5);
  state={...previousState,version:2};
  rivalShared=false;await refresh();
  assert.equal(arena.querySelector('[data-side=rival] .duel-station-cover'),null);
  assert.equal(arena.querySelector('[data-side=rival] [data-reward-frame]'),null);
  assert.ok(arena.querySelector('[data-side=rival] .duel-station-name [data-nameplate=cayetano]'));
  assert.equal(arena.querySelector('[data-side=self] .duel-station-cover').dataset.rewardCover,'pulso-preciso-cover');
  rivalShared=true;await refresh();
  assert.match(el.textContent,/Nivel 2 · Intermedia/);
  assert.equal(el.querySelector('.duel-question legend .duel-case-text').textContent,'Caso de prueba');
  assert.equal(el.querySelectorAll('.pm-scratch-toggle').length,2);
  await act(async()=>el.querySelector('[aria-label="Tachar alternativa A"]').click());
  assert.equal(el.querySelector('.duel-answer').disabled,true);
  assert.equal(el.querySelector('.duel-answer-discarded'),null);
  assert.doesNotMatch(el.textContent,/Perdiste una vida/);
  await act(async()=>el.querySelector('[aria-label="Restaurar alternativa A"]').click());
  assert.equal(el.querySelector('.duel-answer').disabled,false);
  await click('Descartar alternativas');
  assert.match(el.textContent,/Una alternativa incorrecta descartada/);
  assert.equal(el.querySelector('.duel-answer-discarded'),null);
  assert.equal(el.querySelectorAll('.pm-scratch-toggle').length,1);
  assert.equal(button('Descartar alternativas'),undefined);
  state={...state,version:2,hint:undefined,wildcards:{stock:3,choices:['discard','clinical','skip'],active:null}};
  await refresh();
  const tactic=name=>el.querySelector(`.duel-tactics button[aria-label="${name}"]`);
  assert.equal(el.querySelector('.duel-tactics-stock').getAttribute('aria-label'),'3 de 3 comodines disponibles');
  assert.ok(tactic('Descarte doble').querySelector('svg'));
  assert.equal(tactic('Pista clínica'),null);
  assert.equal(el.querySelectorAll('.duel-tactics button').length,2);
  assert.equal(tactic('Rescate'),null);
  await act(async()=>tactic('Salto táctico').click());
  assert.match(el.querySelector('.duel-tactics-note').textContent,/Vuelve en 3/);
  assert.ok(el.querySelectorAll('.duel-tactics button:disabled').length===2);
  state={...state,version:4,wildcards:{stock:2,choices:[],active:{kind:'skip',remaining:0},returned:true},question:{...state.question,token:0}};
  await refresh();
  assert.match(el.querySelector('.duel-tactics-note').textContent,/Volvió la pregunta/);
  await click('Opción dos');
  assert.match(el.textContent,/Agotaste tus vidas/);
  assert.match(el.textContent,/Práctica del duelo/);
  const liveReview=el.querySelector('[aria-label="Tiempo de recuperación"]');
  const livePractice=el.querySelector('[aria-label="Práctica sin puntos"]');
  assert.ok(liveReview.compareDocumentPosition(livePractice)&dom.window.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.ok([...liveReview.querySelectorAll('.duel-retry-option')].every(option=>option.disabled));
  assert.equal(livePractice.querySelector('.duel-retry-option[data-result=miss]'),null);
  assert.equal(el.querySelector('.duel-recovery-answer'),null);
  assert.equal(el.querySelector('.duel-feedback-chip').textContent,'Perdiste una vida');
  assert.match(el.textContent,/0\/3 vidas/);
  assert.equal(el.querySelectorAll('.duel-answer').length,0);
  await click('Continuar la prueba');
  assert.match(el.querySelector('.duel-private-practice').textContent,/Pregunta pendiente de prueba/);
  await click('Alternativa de práctica A');
  assert.match(el.querySelector('.duel-private-practice').textContent,/Pregunta pendiente de prueba/);
  await click('Alternativa de práctica B');
  assert.match(el.querySelector('.duel-private-practice').textContent,/La comparación se abre al finalizar/);
  assert.doesNotMatch(el.textContent,/Comparar respuestas|Revisión entre ambos|desacierto en común/);
  state={...base,state:'finished',serverNow:190000,version:9,studyPractice:state.studyPractice,jointRecovery:undefined,gardenCoins:12,gardenCoinBonus:2,gardenCoinScoreBonus:3,wildcardHistory:[{index:0,side:'guest',kind:'skip'},{index:0,side:'host',kind:'clinical'},{index:0,side:'guest',kind:'rescue'}],players:{host:{alias:'Alex',correct:2,errors:1},guest:{alias:'Cris',correct:1,errors:3,eliminated:true}},winner:'host',comparison:true,recovery:[{...recover,canRetry:true}],timeline:[{index:0,side:'guest',kind:'last-life',host:2,guest:1}],highlight:{index:0,side:'guest',kind:'last-life',prompt:'Caso de prueba'},review:[{prompt:'Caso de prueba',options:['Opción uno','Opción dos'],selected:1,opponentSelected:0,answer:0,explanation:'Motivo breve',source:'https://www.cdc.gov/',recoverySolved:false}]};
  await refresh();
  assert.match(el.querySelector('.duel-result-mast').textContent,/Alex ganó/);
  assert.equal(captured.length,1);assert.equal(captured[0][0].state,'finished');assert.equal(captured[0][1],'cris-test');
  assert.doesNotMatch(el.textContent,/Continuar la prueba/);
  const finalArena=el.querySelector('[aria-label="Marcador final"]');
  assert.match(finalArena.querySelector('[data-side=rival]').textContent,/Ganador/);
  assert.match(el.textContent,/Comparar respuestas/);
  const log=el.querySelector('.duel-tactics-log');
  assert.equal(log.querySelectorAll('button svg').length,3);
  assert.ok(log.querySelector('button[aria-label="Tú · Salto táctico · Pregunta 1"]'));
  assert.ok(log.querySelector('button[aria-label="Tú · Rescate · Pregunta 1"]'));
  assert.ok(log.querySelector('button[aria-label="Alex · Pista clínica · Pregunta 1"]'));
  assert.match(el.querySelector('.duel-replay').textContent,/Tú perdiste tu última vida aquí.*Jugada clave/);
  const recovery=el.querySelector('[aria-label="Tiempo de recuperación"]');
  assert.doesNotMatch(recovery.textContent,/Motivo ampliado|Comentario original|Matiz clínico/);
  assert.equal(el.querySelector('.duel-review .correct'),null,'la clave queda oculta en la comparación hasta recuperar el error');
  await click('Opción tres');
  assert.equal(recovery.querySelectorAll('[data-result=miss]').length,2);
  assert.doesNotMatch(recovery.textContent,/Motivo ampliado/);
  assert.match(recovery.textContent,/Esa no es/);
  await click('Opción uno');
  assert.match(recovery.textContent,/Comentario original.*Motivo ampliado.*Distractor revisado.*Matiz clínico/);
  await refresh();
  assert.match(recovery.querySelector('[data-result=hit]').textContent,/Opción uno/);
  await act(async()=>recovery.querySelector('.duel-recovery-mini summary').click());
  assert.match(el.querySelector('details.duel-recovery-mini').textContent,/Caso nuevo/);
  assert.equal(recovery.querySelector('.duel-recovery-mini details').open,false);
  await act(async()=>recovery.querySelector('.duel-recovery-mini details summary').click());
  assert.match(el.querySelector('details.duel-recovery-mini').textContent,/Respuesta nueva/);
  assert.match(el.textContent,/Repetición del duelo/);
  await click('Tú perdiste tu última vida aquí.');
  assert.equal(el.querySelector('[data-decisive]').open,true);
  assert.match(el.querySelector('.duel-compare-line').textContent,/Tú: B · ErrorAlex: A · Acierto/);
  assert.equal(el.querySelector('.duel-review .correct').textContent,'A. Opción uno (correcta) (Alex)');
  assert.equal(el.querySelector('.duel-review .incorrect').textContent,'B. Opción dos (tú)');
  assert.match(el.querySelector('.duel-review .duel-option-analysis').textContent,/B\. Opción dos.*Descarte en el análisis final/);
  const frozen=finalArena.textContent;
  assert.match(el.querySelector('.duel-private-practice').textContent,/El marcador no cambió/);
  assert.equal(el.querySelector('[aria-label="Revisión entre ambos"]'),null);
  assert.match(el.querySelector('.duel-review').textContent,/A. Opción uno \(correcta\)/);
  assert.equal(finalArena.textContent,frozen);
  const dialog=()=>el.querySelector('dialog.duel-reward-dialog[open]');
  assert.equal(dialog(),null);
  button('Terminar duelo').focus();
  await click('Terminar duelo');
  assert.match(dialog().textContent,/¡Felicidades!.*\+12.*2 de racha.*3 por puntaje/);
  assert.match(document.activeElement.textContent,/¡Felicidades!/);
  await act(async()=>dialog().dispatchEvent(new window.Event('cancel',{cancelable:true})));
  assert.equal(document.activeElement,button('Terminar duelo'));
  assert.equal(dialog(),null);
  await click('Terminar duelo');
  await click('Salir');
  assert.equal(dialog(),null);
  assert.ok(button('Alex'));
  await click('Alex');
  await click('Pedir la revancha');
  assert.equal(rematchRequests,0);
  assert.match(dialog().textContent,/\+12/);
  await click('Ver resultado');
  assert.equal(rematchRequests,0);
  await click('Pedir la revancha');
  await click('Enviar revancha');
  assert.equal(rematchRequests,1);
  assert.equal(dialog(),null);
  assert.match(el.textContent,/Pediatría/);
  assert.match(el.textContent,/Tu amigo verá el reto en Amigos/);
 }finally{
  await act(async()=>root.unmount());dom.window.close();Object.assign(globalThis,prev);
  await unlink(file);
 }
});
