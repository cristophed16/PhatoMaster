import test from 'node:test';
import assert from 'node:assert/strict';
import {ATELIER_RULESETS,atelierPhase,atelierProgress,atelierQueue,editAtelier,mergeAtelier,recordAtelierCompletions} from '../src/core/atelier.js';
import {ATELIER_SCULPTURES,FREE_SCULPTURES} from '../src/core/atelierCatalog.js';
import {accountTimeZone,mergeReviewZone,setAccountTimeZone,withInferredZone} from '../src/core/accountTime.js';
import {getErrorBank} from '../src/core/errorBank.js';
import {mergeStates} from '../src/core/sync.js';

// Datos aislados e identificados: preguntas «atelier-test-*», zona fija de Lima.
const timeZone='America/Lima';
const DAY=86400000,START=Date.parse('2026-01-05T14:00:00Z');
const at=day=>new Date(START+day*DAY).toISOString();
const q=(id,chapterTitle='Dermatología')=>({id:'atelier-test-'+id,chapterTitle,prompt:'Pregunta '+id});
let seq=0;
const miss=(qid,day)=>({id:'att-'+(seq++),questionId:'atelier-test-'+qid,at:at(day),correct:false,rating:1});
const hit=(qid,day,rest={})=>({id:'att-'+(seq++),questionId:'atelier-test-'+qid,at:at(day),correct:true,rating:3,...rest});
// Fallo el día d y cuatro aciertos espaciados (1, 3, 7 y 14 días): «Ciclo completado».
const cure=(qid,d)=>[hit(qid,d+1),hit(qid,d+4),hit(qid,d+11),hit(qid,d+25)];
const cycle=(qid,d)=>[miss(qid,d),...cure(qid,d)];
const settings=extra=>({retention:.9,sessionSize:10,reviewZone:{id:timeZone,at:1,source:'user'},...extra});
const state=(questions,attempts,extra={})=>({questions,attempts,cards:{},settings:settings(extra)});
const derm=(data,now=at(400))=>atelierProgress(data,{now}).specialties.find(s=>s.id==='dermatologia');

test('usuario sin preguntas respondidas: todas las especialidades sin evaluar, sin fase ni división por cero',()=>{
 const p=atelierProgress(state([q('a')],[]),{now:at(1)});
 assert.equal(p.specialties.length,13);
 for(const s of p.specialties){
  assert.equal(s.status,'sin-evaluar');assert.equal(s.phase,null);assert.equal(s.percent,null);
  assert.equal(s.finalUnlocked,false);assert.equal(s.action,null);
 }
});

test('usuario sin errores registrados: evaluada sin errores, no se declara obra terminada',()=>{
 const s=derm(state([q('a'),q('b')],[hit('a',0),hit('b',0)]));
 assert.equal(s.status,'sin-errores');assert.equal(s.E,0);assert.equal(s.phase,null);
 assert.equal(s.finalUnlocked,false);assert.equal(s.evaluated,2);assert.equal(s.firstAttemptErrorRate,0);
});

test('un único error pendiente: fase I, 0 %, acción Desbastar',()=>{
 const s=derm(state([q('a')],[miss('a',0)]));
 assert.deepEqual([s.E,s.S,s.P,s.phase,s.percent,s.status,s.action],[1,0,1,1,0,'pendientes','Desbastar']);
});

test('umbrales exactos con aritmética entera y 99,9 % sin finalización',()=>{
 const r=ATELIER_RULESETS[0];
 assert.equal(atelierPhase(0,4,r),1);
 assert.equal(atelierPhase(1,4,r),2);
 assert.equal(atelierPhase(2,4,r),3);
 assert.equal(atelierPhase(8,9,r),3);   // 88,9 %
 assert.equal(atelierPhase(9,10,r),4);  // 90 %
 assert.equal(atelierPhase(999,1000,r),4);
 assert.equal(atelierPhase(1000,1000,r),5);
 assert.equal(atelierPhase(0,0,r),null);
});

test('evolución entre fases y finalización exclusivamente con cero pendientes',()=>{
 const qs=[q('a'),q('b'),q('c'),q('d')];
 const base=[miss('a',0),miss('b',0),miss('c',0),miss('d',0)];
 const phaseWith=n=>derm(state(qs,[...base,...['a','b','c','d'].slice(0,n).flatMap(id=>cure(id,0))]));
 assert.deepEqual([0,1,2,3].map(n=>phaseWith(n).phase),[1,2,3,3]);
 const done=phaseWith(4);
 assert.equal(done.phase,5);assert.equal(done.finalUnlocked,true);assert.equal(done.conservation,'impecable');
 assert.equal(done.completedAt,Date.parse(at(25)));assert.equal(done.action,'Contemplar');
 assert.equal(done.percent,100);assert.equal(done.restorations,0);
});

test('acierto el mismo día o adelantado no supera el error (D1, D2, D8)',()=>{
 const s=derm(state([q('a')],[miss('a',0),hit('a',0),hit('a',0),hit('a',1),hit('a',2)]));
 assert.equal(s.S,0);assert.equal(s.P,1);assert.equal(s.phase,1);
});

test('respuesta escrita parcial no cuenta como acierto limpio (D3)',()=>{
 const s=derm(state([q('a')],[miss('a',0),hit('a',1,{written:'partial'}),hit('a',4,{written:'partial'}),hit('a',11,{written:'partial'}),hit('a',25,{written:'partial'})]));
 assert.equal(s.S,0);
});

test('repetir un error no duplica pendientes; reaparición de un superado pasa de S a P sin subir E',()=>{
 let s=derm(state([q('a')],[miss('a',0),miss('a',0),miss('a',2)]));
 assert.equal(s.E,1);assert.equal(s.P,1);
 const qs=[q('a'),q('b')];
 const before=derm(state(qs,[...cycle('a',0),...cycle('b',0)]));
 assert.deepEqual([before.E,before.S,before.P],[2,2,0]);
 s=derm(state(qs,[...cycle('a',0),...cycle('b',0),miss('a',40)]));
 assert.deepEqual([s.E,s.S,s.P],[2,1,1]);
 const dup=miss('a',40);
 s=derm(state(qs,[...cycle('a',0),...cycle('b',0),dup,{...dup}]));
 assert.equal(s.E,2);
});

test('histéresis del ejemplo del documento: 100 superados y nuevos errores',()=>{
 const ids=Array.from({length:112},(_,i)=>'h'+i);
 const qs=ids.map(id=>q(id));
 const done=ids.slice(0,100).flatMap(id=>cycle(id,0));
 const errors=n=>ids.slice(100,100+n).map(id=>miss(id,50));
 let s=derm(state(qs,[...done,...errors(1)]));
 assert.equal(s.conservation,'impecable');assert.equal(s.percent,99);assert.equal(s.action,'Revisar errores');
 s=derm(state(qs,[...done,...errors(10)]));
 assert.equal(s.conservation,'impecable');assert.equal(s.phase,5);
 s=derm(state(qs,[...done,...errors(12)]));
 assert.equal(s.conservation,'limpieza');assert.equal(s.action,'Limpiar');assert.equal(s.phase,5);
 // Recupera ≥ 95 % (107/112): sigue en mantenimiento.
 const cured=n=>ids.slice(100,100+n).flatMap(id=>cure(id,50));
 s=derm(state(qs,[...done,...errors(12),...cured(7)]));
 assert.ok(s.percent>=95);assert.equal(s.conservation,'limpieza');assert.equal(s.restorations,0);
 s=derm(state(qs,[...done,...errors(12),...cured(12)]));
 assert.equal(s.conservation,'impecable');assert.equal(s.restorations,1);assert.equal(s.percent,100);
});

test('mantenimiento exactamente al 90 % y restauración avanzada por debajo del 50 %',()=>{
 const nine=Array.from({length:10},(_,i)=>'n'+i);
 let s=derm(state(nine.map(id=>q(id)),[...nine.slice(0,9).flatMap(id=>cycle(id,0)),miss('n9',60)]));
 assert.equal(s.percent,90);assert.equal(s.conservation,'limpieza');
 const ids=['r0','r1','r2','r3','r4'],qs=ids.map(id=>q(id));
 const base=[...cycle('r0',0),...cycle('r1',0),miss('r2',60),miss('r3',60),miss('r4',60)];
 s=derm(state(qs,base));
 assert.equal(s.conservation,'restauracion');assert.equal(s.action,'Restaurar');assert.equal(s.phase,5);
 s=derm(state(qs,[...base,...cure('r2',60)]));
 assert.equal(s.percent,60);assert.equal(s.conservation,'limpieza');
 s=derm(state(qs,[...base,...cure('r2',60),...cure('r3',60),...cure('r4',60)]));
 assert.equal(s.conservation,'impecable');assert.equal(s.restorations,1);
});

test('el paso del tiempo no deteriora ni cambia el estado; la reproducción es idempotente',()=>{
 const ids=['t0','t1','t2'],qs=ids.map(id=>q(id));
 const data=state(qs,[...cycle('t0',0),...cycle('t1',0),miss('t2',30)]);
 const a=derm(data,at(60)),b=derm(data,at(3000));
 assert.equal(a.conservation,b.conservation);assert.equal(a.phase,b.phase);assert.equal(a.restorations,b.restorations);
 const shuffled={...data,attempts:[...data.attempts].reverse()};
 assert.deepEqual(derm(shuffled,at(60)),a);
});

test('permanencia de la fase V: el recibo sobrevive a eliminar material; sin recibo se recalcula (D3)',()=>{
 const qs=[q('a'),q('b')];
 const data=state(qs,[...cycle('a',0),...cycle('b',0)]);
 const progress=atelierProgress(data,{now:at(100)});
 const saved=recordAtelierCompletions(data,progress);
 assert.equal(recordAtelierCompletions(saved,atelierProgress(saved,{now:at(100)})),saved);
 const removed={...saved,questions:[]};
 const s=derm(removed);
 assert.equal(s.phase,5);assert.equal(s.finalUnlocked,true);assert.equal(s.recorded,true);
 assert.equal(s.completedAt,Date.parse(at(25)));
 assert.equal(derm({...data,questions:[]}).phase,null);
});

test('una obra terminada nunca vuelve a fases anteriores ni genera otra escultura',()=>{
 const qs=Array.from({length:6},(_,i)=>q('p'+i));
 const data=state(qs,[...cycle('p0',0),...[1,2,3,4,5].map(i=>miss('p'+i,40))]);
 const s=derm(data);
 assert.equal(s.percent,16.6);assert.equal(s.phase,5);assert.equal(s.conservation,'restauracion');
 const p=atelierProgress(data,{now:at(400)});
 assert.equal(p.specialties.filter(x=>x.id==='dermatologia').length,1);
});

test('preguntas sin especialidad no cuentan; cada especialidad tiene un único espacio (D4)',()=>{
 const p=atelierProgress(state([q('x','Capítulo sin especialidad'),q('y','Cardiología')],[miss('x',0),miss('y',0)]),{now:at(5)});
 assert.equal(p.specialties.reduce((n,s)=>n+s.E,0),1);
 assert.equal(p.specialties.find(s=>s.id==='cardiologia').E,1);
});

test('tasa de error en primeros intentos es distinta del porcentaje de superados',()=>{
 const s=derm(state([q('a'),q('b'),q('c'),q('d')],[...cycle('a',0),hit('b',0),hit('c',0),hit('d',0)]));
 assert.equal(s.firstAttemptErrorRate,.25);assert.equal(s.percent,100);assert.equal(s.evaluated,4);
});

test('sesión dirigida: solo pendientes de la especialidad, vencidos primero',()=>{
 const data=state([q('a'),q('b'),q('c','Cardiología')],[miss('a',0),miss('b',9),miss('c',0)]);
 const bank=getErrorBank(data,{now:at(2),timeZone});
 assert.deepEqual(atelierQueue(bank,'dermatologia'),['atelier-test-a']);
 const later=getErrorBank(data,{now:at(9),timeZone});
 assert.deepEqual(atelierQueue(later,'dermatologia'),['atelier-test-a','atelier-test-b']);
 assert.deepEqual(atelierQueue(later,'cardiologia'),['atelier-test-c']);
});

test('exactamente tres obras gratuitas, disponibles desde el inicio y equipables en cualquier especialidad',()=>{
 assert.equal(ATELIER_SCULPTURES.filter(s=>s.free).length,3);
 assert.deepEqual(FREE_SCULPTURES,['cratera','cabeza-cicladica','gato-egipcio']);
 const data=state([q('a')],[miss('a',0)]);
 const s=derm(data);
 assert.ok(FREE_SCULPTURES.includes(s.sculpture));
 assert.throws(()=>editAtelier(data,{kind:'equip',specialty:'dermatologia',id:'david'},10),/colección/);
});

test('cambiar escultura, material o escenario no modifica el progreso académico',()=>{
 const qs=[q('a'),q('b')],data=state(qs,[...cycle('a',0),miss('b',30)]);
 const before=derm(data);
 let next=editAtelier(data,{kind:'equip',specialty:'dermatologia',id:'gato-egipcio'},1000);
 next=editAtelier(next,{kind:'material',specialty:'dermatologia',id:'carrara'},1001);
 next=editAtelier(next,{kind:'scene',id:'marmol'},1002);
 const after=derm(next);
 assert.equal(after.sculpture,'gato-egipcio');
 for(const k of ['E','S','P','phase','percent','conservation','restorations','completedAt','history'])assert.deepEqual(after[k],before[k]);
 assert.equal(editAtelier(next,{kind:'equip',specialty:'dermatologia',id:'gato-egipcio'},2000),next);
});

test('fusión de la personalización: gana la elección más reciente y la primera finalización más antigua',()=>{
 const a={equipped:{dermatologia:{id:'cratera',at:5}},completed:{dermatologia:{at:900}},scene:{id:'marmol',at:1}};
 const b={equipped:{dermatologia:{id:'gato-egipcio',at:7}},completed:{dermatologia:{at:800}},equippedJunk:1};
 const m=mergeAtelier(a,b);
 assert.equal(m.equipped.dermatologia.id,'gato-egipcio');
 assert.equal(m.completed.dermatologia.at,800);
 assert.deepEqual(mergeAtelier(a,b),mergeAtelier(b,a));
 assert.deepEqual(mergeAtelier(m,m),m);
 assert.deepEqual(mergeAtelier({equipped:{inventada:{id:'cratera',at:1},dermatologia:{id:'no-existe',at:1}}},null).equipped,{});
});

test('sincronización entre dispositivos conserva personalización, recibos y zona de cuenta',async()=>{
 const qs=[q('a')];
 const local={...state(qs,[miss('a',0)],{atelier:{equipped:{dermatologia:{id:'cratera',at:10}}},reviewZone:{id:'America/Lima',at:50,source:'inferred'}}),schemaVersion:1,revision:3,settingsUpdatedAt:'2026-01-02'};
 const remote={...state(qs,[miss('a',0)],{atelier:{completed:{dermatologia:{at:123}}},reviewZone:{id:'Europe/Madrid',at:40,source:'inferred'}}),schemaVersion:1,revision:1,settingsUpdatedAt:'2026-01-01'};
 const merged=await mergeStates(local,remote);
 assert.equal(merged.settings.atelier.equipped.dermatologia.id,'cratera');
 assert.equal(merged.settings.atelier.completed.dermatologia.at,123);
 assert.equal(merged.settings.reviewZone.id,'Europe/Madrid');
 const again=await mergeStates(merged,remote);
 assert.deepEqual(again.settings.atelier,merged.settings.atelier);
});

test('zona horaria de cuenta (D6): inferida una vez, la del primer dispositivo gana, la del usuario prevalece',()=>{
 const fresh={settings:{}};
 const inferred=withInferredZone(fresh,'America/Lima',100);
 assert.equal(accountTimeZone(inferred),'America/Lima');
 assert.equal(withInferredZone(inferred,'Asia/Tokyo',200),inferred);
 assert.equal(mergeReviewZone({id:'Asia/Tokyo',at:200,source:'inferred'},{id:'America/Lima',at:100,source:'inferred'}).id,'America/Lima');
 const chosen=setAccountTimeZone(inferred,'Europe/Madrid',50);
 assert.equal(chosen.settings.reviewZone.source,'user');
 assert.equal(mergeReviewZone(chosen.settings.reviewZone,{id:'America/Lima',at:1,source:'inferred'}).id,'Europe/Madrid');
 assert.equal(mergeReviewZone({id:'Europe/Madrid',at:5,source:'user'},{id:'Asia/Tokyo',at:9,source:'user'}).id,'Asia/Tokyo');
 assert.throws(()=>setAccountTimeZone(inferred,'Marte/Olimpo',1),/no válida/);
});

test('el banco usa la zona de cuenta cuando no se indica otra: el día de un fallo cerca de medianoche',()=>{
 const attempt={id:'z1',questionId:'atelier-test-a',at:'2026-12-04T04:57:00Z',correct:false,rating:1};
 const lima=getErrorBank({questions:[q('a')],attempts:[attempt],settings:{reviewZone:{id:'America/Lima',at:1,source:'user'}}},{now:'2026-12-05T00:00:00Z'});
 const utc=getErrorBank({questions:[q('a')],attempts:[attempt],settings:{reviewZone:{id:'UTC',at:1,source:'user'}}},{now:'2026-12-05T00:00:00Z'});
 assert.equal(lima.records[0].lastMissDay,'2026-12-03');
 assert.equal(utc.records[0].lastMissDay,'2026-12-04');
});

test('rendimiento con un banco grande: 13 especialidades, 20 000 intentos',()=>{
 const titles=['Dermatología','Cardiología','Neurología','Pediatría','Nefrología'];
 const qs=Array.from({length:4000},(_,i)=>q('big'+i,titles[i%titles.length]));
 const attempts=qs.flatMap((x,i)=>cycle('big'+i,i%60));
 const t=performance.now();
 const p=atelierProgress(state(qs,attempts),{now:at(400)});
 const ms=performance.now()-t;
 assert.equal(p.specialties.find(s=>s.id==='dermatologia').E,800);
 assert.ok(ms<2000,'tardó '+Math.round(ms)+' ms');
});
