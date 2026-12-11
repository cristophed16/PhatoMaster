import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {freshState,selectProfile,saveState,loadState} from '../src/core/storage.js';
import {atelierProgress,sealAtelierCompletions} from '../src/core/atelier.js';
import {setAccountTimeZone} from '../src/core/accountTime.js';
import {receiptPricesOf,sculptureById} from '../src/core/atelierCatalog.js';
import {atelierPurchase,normalizeAtelier} from '../src/core/atelierLedger.js';
import {gardenWallet} from '../src/core/gardenNursery.js';

// Datos aislados e identificados: perfil «atelier-persist-*», preguntas «atelier-persist-*».
const DAY=86400000,START=Date.parse('2026-01-05T14:00:00Z'),at=d=>new Date(START+d*DAY).toISOString();
const q=(id,chapterTitle='Dermatología')=>({id:'atelier-persist-'+id,chapterTitle,prompt:id});
let n=0;const att=(id,d,correct)=>({id:'ap-'+(n++),questionId:'atelier-persist-'+id,at:at(d),correct,rating:correct?3:1});
const cycle=(id,d)=>[att(id,d,false),att(id,d+1,true),att(id,d+4,true),att(id,d+11,true),att(id,d+25,true)];
const zone=id=>({retention:.9,sessionSize:10,reviewZone:{id,at:1,source:'user'}});

test('saveState escribe el recibo de fase V en la base local sin abrir el Atelier, y lo conserva tras borrar el material',async()=>{
 selectProfile('atelier-persist-1',false);
 const all=cycle('a',0);
 let s=await saveState({...freshState([q('a')]),settings:zone('America/Lima'),attempts:all.slice(0,-1)});
 assert.equal(s.settings.atelier,undefined);
 s=await saveState({...s,attempts:all});
 assert.equal((await loadState()).settings.atelier.completed.dermatologia.at,Date.parse(at(25)));
 s=await saveState({...s,questions:[]});
 const derm=atelierProgress(await loadState(),{now:at(400)}).specialties.find(x=>x.id==='dermatologia');
 assert.equal(derm.phase,5);assert.equal(derm.finalUnlocked,true);
});

test('un cambio de zona que completa la obra sin intentos nuevos la sella al guardar',async()=>{
 // Fallo a las 23:30 de Tokio; aciertos a las 00:30 de Tokio de los días que completan el ciclo.
 // En Tokio cada acierto cae el día programado; en Lima (14 h antes) caen el mismo día del fallo.
 const miss=Date.parse('2026-03-01T14:30:00Z'),h=x=>new Date(miss+x*3600000).toISOString();
 const id='atelier-persist-zona';
 const hits=[0,3,10,24].map((k,i)=>({id:"zp-"+i,questionId:id,at:h(1+k*24),correct:true,rating:3}));
 const base={...freshState([{id,chapterTitle:'Dermatología',prompt:'z'}]),settings:zone('America/Lima'),
  attempts:[{id:'zp-m',questionId:id,at:h(0),correct:false,rating:1},...hits]};
 const derm=d=>atelierProgress(d,{now:'2026-04-30T00:00:00Z'}).specialties.find(x=>x.id==='dermatologia');
 assert.notEqual(derm(base).phase,5,'en Lima el ciclo no se completa');
 const tokyo=setAccountTimeZone(base,'Asia/Tokyo',10);
 assert.equal(derm(tokyo).phase,5,'en Tokio sí');
 const sealed=sealAtelierCompletions(base,tokyo);
 assert.ok(sealed.settings.atelier.completed.dermatologia,'el cambio de zona sella la finalización');
 // Volver a Lima no la retira: la fase V es permanente.
 const back=setAccountTimeZone(sealed,'America/Lima',20);
 assert.equal(derm(back).phase,5);
});

test('reasignar una pregunta a otra especialidad también sella al guardar',()=>{
 const before={...freshState([q('r','Cardiología')]),settings:zone('America/Lima'),attempts:cycle('r',0)};
 const after={...before,questions:[q('r','Dermatología')]};
 const out=sealAtelierCompletions(before,after);
 assert.ok(out.settings.atelier.completed.dermatologia);
});

test('precio anterior en prior: el recibo sigue siendo válido tras subir el precio, retirar la obra o hacerla gratuita',()=>{
 assert.deepEqual([...receiptPricesOf({price:200,prior:[160]})].sort(),[160,200]);
 assert.deepEqual([...receiptPricesOf({price:200,prior:[160],ready:false})].sort(),[160,200]);
 assert.deepEqual([...receiptPricesOf({price:0,free:true,prior:[160]})],[160]);
 assert.equal(receiptPricesOf({price:0,free:true}),null);
 assert.equal(receiptPricesOf(undefined),null,'una entrada eliminada invalida el recibo: nunca se elimina una obra vendida');
 assert.deepEqual(atelierPurchase('sculpture:david',{at:5,price:110}),{at:5,price:110});
 assert.equal(atelierPurchase('sculpture:david',{at:5,price:111}),null);
});

test('relojes desfasados: comportamiento actual documentado (una compra anterior a sus monedas no se reconoce)',()=>{
 // Riesgo aceptado por EDITH (RESPUESTA_EDITH_4.md §4). Esta prueba fija el comportamiento actual.
 const qs=Array.from({length:120},(_,i)=>q('m'+i));
 const earned=qs.map((x,i)=>({id:'cm-'+i,questionId:x.id,at:at(10),correct:true,rating:3}));
 const ok={...freshState(qs),attempts:earned,settings:{...zone('America/Lima'),atelier:{bought:{'sculpture:david':{at:Date.parse(at(11)),price:110}}}}};
 assert.ok(gardenWallet(ok).atelierOwned.has('sculpture:david'));
 const skewed={...ok,settings:{...ok.settings,atelier:{bought:{'sculpture:david':{at:Date.parse(at(9)),price:110}}}}};
 const w=gardenWallet(skewed);
 assert.equal(w.atelierOwned.has('sculpture:david'),false);
 assert.equal(w.balance,120,'sin sobregiro: el oro no se descuenta');
});

test('saveState sella la fase V al cambiar la zona de cuenta, al reasignar una especialidad y al reimportar una pregunta',async()=>{
 const derm=d=>atelierProgress(d,{now:'2026-06-30T00:00:00Z'}).specialties.find(x=>x.id==='dermatologia');
 // Zona: mismo historial que la prueba anterior; en Lima no completa, en Tokio sí.
 selectProfile('atelier-persist-zona',false);
 const miss=Date.parse('2026-03-01T14:30:00Z'),h=x=>new Date(miss+x*3600000).toISOString(),id='atelier-persist-z2';
 const attempts=[{id:'z2-m',questionId:id,at:h(0),correct:false,rating:1},...[0,3,10,24].map((k,i)=>({id:'z2-'+i,questionId:id,at:h(1+k*24),correct:true,rating:3}))];
 let s=await saveState({...freshState([{id,chapterTitle:'Dermatología',prompt:'z'}]),settings:zone('America/Lima'),attempts});
 assert.equal(s.settings.atelier,undefined);
 s=await saveState(setAccountTimeZone(s,'Asia/Tokyo',10));
 assert.ok((await loadState()).settings.atelier.completed.dermatologia,'zona');
 // Reasignación: el ciclo completo estaba en Cardiología y pasa a Dermatología.
 selectProfile('atelier-persist-reasigna',false);
 s=await saveState({...freshState([q('r2','Cardiología')]),settings:zone('America/Lima'),attempts:cycle('r2',0)});
 assert.ok(s.settings.atelier.completed.cardiologia);
 s=await saveState({...s,questions:[q('r2','Dermatología')]});
 assert.ok((await loadState()).settings.atelier.completed.dermatologia,'reasignación');
 // Reimportación: los intentos estaban guardados sin la pregunta; al volver, su historial completa la obra.
 selectProfile('atelier-persist-reimporta',false);
 s=await saveState({...freshState([]),settings:zone('America/Lima'),attempts:cycle('i1',0)});
 assert.equal(s.settings.atelier,undefined);
 s=await saveState({...s,questions:[q('i1')]});
 assert.ok((await loadState()).settings.atelier.completed.dermatologia,'reimportación');
 assert.equal(derm(await loadState()).phase,5);
});

test('normalizeAtelier conserva un recibo con precio anterior de una obra real del catálogo',()=>{
 const david=sculptureById.get('david');
 sculptureById.set('david',{...david,price:150,prior:[david.price]});
 try{
  const ledger=normalizeAtelier({bought:{'sculpture:david':{at:5,price:david.price},'sculpture:atenea':{at:6,price:1}}});
  assert.deepEqual(ledger.bought,{'sculpture:david':{at:5,price:david.price}});
  assert.ok(atelierPurchase('sculpture:david',{at:7,price:150}),'el precio nuevo también es válido');
  const qs=Array.from({length:200},(_,i)=>q('np'+i));
  const data={...freshState(qs),settings:{...zone('America/Lima'),atelier:{bought:{'sculpture:david':{at:Date.parse(at(2)),price:david.price}}}},
   attempts:qs.map((x,i)=>({id:'np-'+i,questionId:x.id,at:at(1),correct:true,rating:3}))};
  const w=gardenWallet(data);
  assert.ok(w.atelierOwned.has('sculpture:david'));assert.equal(w.balance,200-david.price,'se cobra el precio pagado, no el nuevo');
 }finally{sculptureById.set('david',david);}
});
