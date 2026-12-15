import test from 'node:test';
import assert from 'node:assert/strict';
import {calibrationMap,confidenceLevel} from '../src/core/calibration.js';

const q=(id,chapterTitle)=>({id,chapterTitle,prompt:'P '+id,options:['a','b'],answer:0});
const a=(id,questionId,correct,rest)=>({id,questionId,correct,at:'2026-03-01T10:00:00Z',...rest});

test('la seguridad retrospectiva manda sobre la probabilidad declarada',()=>{
 assert.equal(confidenceLevel({retrospectiveConfidence:'hesitant',confidence:90}),'hesitant');
 assert.equal(confidenceLevel({confidence:85}),'verySure');
 assert.equal(confidenceLevel({confidence:40}),'hesitant');
 assert.equal(confidenceLevel({confidence:60}),'sure');
 assert.equal(confidenceLevel({confidence:null}),null);
});

test('detecta sobreconfianza por especialidad y no cuenta intentos sin seguridad',()=>{
 const questions=[q('c1','Cardiología'),q('n1','Neumología')];
 const attempts=[
  a('1','c1',false,{retrospectiveConfidence:'verySure'}),a('2','c1',false,{retrospectiveConfidence:'verySure'}),
  a('3','c1',true,{retrospectiveConfidence:'verySure'}),a('3','c1',true,{retrospectiveConfidence:'verySure'}),
  a('4','n1',true,{retrospectiveConfidence:'hesitant'}),a('5','n1',true,{retrospectiveConfidence:'hesitant'}),
  a('6','n1',true,{retrospectiveConfidence:'hesitant'}),a('7','n1',true,{}),
 ];
 const map=calibrationMap({questions,attempts});
 assert.equal(map.total,6,'sin duplicados ni intentos sin seguridad');
 assert.deepEqual(map.overall.verySure,{n:3,correct:1});
 assert.equal(map.rows[0].verdict,'over');
 assert.equal(map.rows[1].verdict,'under');
 const before=JSON.stringify(attempts);calibrationMap({questions,attempts});
 assert.equal(JSON.stringify(attempts),before,'solo lectura');
});

test('sin respuestas con seguridad no hay filas',()=>{
 assert.deepEqual(calibrationMap({questions:[],attempts:[]}).rows,[]);
});

test('no declara calibración ajustada hasta reunir tres respuestas en cada nivel',()=>{
 const questions=Array.from({length:9},(_,i)=>q('p'+i,'Pediatría'));
 const attempts=[
  ...[0,1,2].map(i=>a('v'+i,'p'+i,true,{retrospectiveConfidence:'verySure'})),
  ...[3,4,5].map(i=>a('h'+i,'p'+i,false,{retrospectiveConfidence:'hesitant'})),
 ];
 const partial=calibrationMap({questions,attempts});
 assert.equal(partial.rows[0].verdict,'few','dos niveles con tres respuestas no bastan para declarar calibración ajustada');
 attempts.push(...[6,7,8].map(i=>a('s'+i,'p'+i,true,{retrospectiveConfidence:'sure'})));
 const complete=calibrationMap({questions,attempts});
 assert.equal(complete.rows[0].verdict,'calibrated');
});
