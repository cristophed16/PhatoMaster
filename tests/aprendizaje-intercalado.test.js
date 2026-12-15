import test from 'node:test';
import assert from 'node:assert/strict';
import {buildInterleavedQueue,interleavedGroups} from '../src/core/interleaving.js';

const q=(id,chapter)=>({id,book:'Robbins',chapter,chapterTitle:'Capítulo '+chapter,prompt:'Caso clínico '+id+' con datos suficientes para distinguirlo',options:['a','b','c','d'],answer:0,concept:'c'+id,topic:'t'+id});
const seq=()=>{let i=0;return()=>((i++*7919)%97)/97;};
const questions=[...['a1','a2','a3','a4'].map(id=>q(id,'1')),...['b1','b2','b3'].map(id=>q(id,'2')),...['c1','c2'].map(id=>q(id,'3'))];

test('alterna capítulos ya empezados y no repite capítulo seguido',()=>{
 const attempts=[{id:'x1',questionId:'a1',correct:true,at:'2026-03-01T10:00:00Z'},{id:'x2',questionId:'b1',correct:false,at:'2026-03-01T10:00:00Z'}];
 const queue=buildInterleavedQueue({questions,attempts,cards:{}},{limit:10,random:seq()});
 assert.ok(queue.length>=4);
 assert.ok(!queue.some(id=>id.startsWith('c')),'el capítulo 3 no se ha empezado');
 const chapters=queue.map(id=>id[0]);
 for(let i=1;i<4;i++)assert.notEqual(chapters[i],chapters[i-1]);
 assert.ok(!queue.includes('a1')&&!queue.includes('b1'),'respondidas y no vencidas quedan para FSRS');
});

test('las tarjetas vencidas de FSRS entran primero en su capítulo',()=>{
 const attempts=[{id:'x1',questionId:'a1',correct:false,at:'2026-03-01T10:00:00Z'},{id:'x2',questionId:'b1',correct:true,at:'2026-03-01T10:00:00Z'}];
 const cards={a1:{dueAt:'2026-03-02T00:00:00Z'},b1:{dueAt:'2026-04-01T00:00:00Z'}};
 const groups=interleavedGroups({questions,attempts,cards},{now:new Date('2026-03-05T00:00:00Z'),random:seq()});
 assert.equal(groups.find(g=>g.id==='Robbins::1').items[0].id,'a1');
});

test('la categoría de la última respuesta vencida usa su fecha, no el orden del array',()=>{
 const attempts=[
  {id:'newer',questionId:'a1',correct:false,at:'2026-03-04T10:00:00Z'},
  {id:'older',questionId:'a1',correct:true,at:'2026-03-01T10:00:00Z'},
  {id:'b1',questionId:'b1',correct:true,at:'2026-03-01T10:00:00Z'},
 ];
 const cards={a1:{dueAt:'2026-03-02T00:00:00Z'}};
 const groups=interleavedGroups({questions,attempts,cards},{now:new Date('2026-03-05T00:00:00Z'),random:seq()});
 assert.equal(groups.find(group=>group.id==='Robbins::1').items[0].id,'a1');
});

test('con un solo capítulo empezado no hay sesión intercalada',()=>{
 const attempts=[{id:'x1',questionId:'a1',correct:true,at:'2026-03-01T10:00:00Z'}];
 assert.deepEqual(buildInterleavedQueue({questions,attempts,cards:{}},{random:seq()}),[]);
});
