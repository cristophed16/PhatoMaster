import test from 'node:test';
import assert from 'node:assert/strict';
import {starGoal,studyStars,studyStarCoins} from '../src/core/studyStars.js';
import {addStudyStars,gardenWallet,gardenStarRewardEntries,mergeGardenNursery,studyStarSessionId} from '../src/core/gardenNursery.js';

test('metas redondeadas a favor del jugador salvo decimal mayor que 0,51',()=>{
 assert.equal(starGoal(5,.7),3);  // 3,5 → 3
 assert.equal(starGoal(5,.5),2);  // 2,5 → 2
 assert.equal(starGoal(7,.7),5);  // 4,9 → 5
 assert.equal(starGoal(7,.5),3);  // 3,5 → 3
 assert.equal(starGoal(10,.7),7);
 assert.equal(starGoal(8,.7),6);  // 5,6 → 6
 assert.equal(starGoal(3,.5),1);  // 1,5 → 1
});
test('estrellas según aciertos',()=>{
 assert.equal(studyStars(5,5),3);
 assert.equal(studyStars(4,5),2);
 assert.equal(studyStars(3,5),2);
 assert.equal(studyStars(2,5),1);
 assert.equal(studyStars(1,5),0);
 assert.equal(studyStars(7,10),2);
 assert.equal(studyStars(6,10),1);
 assert.equal(studyStars(4,10),0);
 assert.equal(studyStars(0,0),0);
});
test('una moneda por estrella solo desde 5 preguntas',()=>{
 assert.equal(studyStarCoins(3,5),3);
 assert.equal(studyStarCoins(3,4),0);
});

const now=Date.parse('2026-12-09T13:00:00Z');
const at=(i,correct)=>({id:'s-'+i,questionId:'q-'+i,at:new Date(now-60000+i*1000).toISOString(),correct,written:null,gardenGrowth:false});
const base=attempts=>({settings:{retention:.9},attempts,questions:[]});

test('la sesión suma monedas por sus estrellas al saldo',()=>{
 const attempts=[at(0,true),at(1,true),at(2,true),at(3,true),at(4,false)];
 const ids=attempts.map(a=>a.id),id=studyStarSessionId(ids);
 const before=gardenWallet(base(attempts)).balance;
 const after=addStudyStars(base(attempts),{id,at:now,ids});
 assert.equal(gardenWallet(after).balance,before+2);
 assert.equal(addStudyStars(after,{id,at:now+5,ids}),after,'no se cobra dos veces');
 const [entry]=gardenStarRewardEntries(after.settings.garden.studyStars,attempts);
 assert.deepEqual({stars:entry.stars,coins:entry.coins,right:entry.right,total:entry.total},{stars:2,coins:2,right:4,total:5});
});
test('un intento no cuenta en dos sesiones y se espera a que lleguen los intentos',()=>{
 const attempts=[0,1,2,3,4].map(i=>at(i,true));
 const ids=attempts.map(a=>a.id);
 const ledger={studyStars:{'study:a':{at:now,ids},'study:b':{at:now+1,ids}}};
 const entries=gardenStarRewardEntries(ledger.studyStars,attempts);
 assert.equal(entries.reduce((n,e)=>n+e.coins,0),3);
 assert.equal(gardenStarRewardEntries({'study:c':{at:now,ids:[...ids,'falta']}},attempts).length,0);
});
test('la fusión entre dispositivos conserva las sesiones de ambos',()=>{
 const m=mergeGardenNursery({studyStars:{'study:a':{at:1,ids:['x']}}},{studyStars:{'study:b':{at:2,ids:['y']},'malo':{at:3,ids:['z']}}});
 assert.deepEqual(Object.keys(m.studyStars),['study:a','study:b']);
});

test('cerrar con omisiones reduce las estrellas sin crear intentos y conserva la calificación al sincronizar',()=>{
 const attempts=[0,1,2,3,4].map(i=>at(i,true));
 const ids=attempts.map(a=>a.id),id=studyStarSessionId(ids),original=base(attempts);
 const saved=addStudyStars(original,{id,at:now,ids,omitted:2});
 const merged=mergeGardenNursery({},saved.settings.garden);
 assert.equal(merged.studyStars[id].omitted,2);
 assert.deepEqual(gardenStarRewardEntries(merged.studyStars,attempts),[{id,at:now,stars:2,right:5,total:7,coins:2}]);
 assert.equal(saved.attempts,original.attempts,'las omisiones no crean intentos ni errores');
 assert.deepEqual(gardenStarRewardEntries(merged.studyStars,attempts.slice(0,-1)),[]);
 const small=addStudyStars(base(attempts.slice(0,3)),{id,at:now,ids:ids.slice(0,3),omitted:2});
 assert.equal(gardenStarRewardEntries(small.settings.garden.studyStars,attempts)[0].coins,0,'se conserva el mínimo de cinco respuestas para el bono');
});
