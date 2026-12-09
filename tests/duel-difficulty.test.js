import {test} from 'node:test';
import assert from 'node:assert/strict';
import {progressiveEntries,reasoningWeight} from '../server/duel-difficulty.js';

test('stages favor recognition before interpretation before a clinical decision',()=>{
 const easy={prompt:'¿En qué forma viaja la mayor parte del oxígeno en sangre?'};
 const middle={prompt:'Paciente con edema y hematuria, con creatinina elevada. ¿Qué síndrome presenta?'};
 const hard={prompt:'Posoperatorio reciente con disnea súbita y hallazgos discordantes de laboratorio. Considerando el antecedente y el resultado de la ecografía, ¿cuál es la conducta inicial?'};
 const pool={easy,middle,hard};
 assert.ok(reasoningWeight(easy)<reasoningWeight(middle));
 assert.ok(reasoningWeight(middle)<reasoningWeight(hard));
 assert.deepEqual(progressiveEntries(['hard','easy','middle'],id=>pool[id],{limit:6,shuffle:list=>[...list].reverse()}),[{i:'easy',level:1},{i:'middle',level:2},{i:'hard',level:3}]);
});

test('small banks do not duplicate questions or invent a third difficulty level',()=>{
 const result=progressiveEntries(['first','second'],()=>({prompt:'¿Qué significa?' }),{limit:6,shuffle:x=>[...x]});
 assert.deepEqual(result,[{i:'first',level:1},{i:'second',level:2}]);
 assert.deepEqual(progressiveEntries([],()=>null,{limit:6,shuffle:x=>[...x]}),[]);
});

test('fresh questions lead each difficulty stage; small pools repeat the least recent as needed',()=>{
 const pool=Array.from({length:12},(_,i)=>i);
 const lookup=id=>({prompt:'Dato '.repeat(id+1)+'¿Qué significa?'});
 const recent=new Map([[0,3],[1,1],[4,2],[5,1],[6,3],[8,2],[9,3],[10,1],[11,4]]);
 const entries=progressiveEntries(pool,lookup,{limit:6,shuffle:x=>[...x],recent});
 assert.deepEqual(entries.map(e=>e.i),[2,3,7,5,10,8]);
 assert.deepEqual(entries.map(e=>e.level),[1,1,2,2,3,3]);
 assert.equal(new Set(entries.map(e=>e.i)).size,6);
 assert.equal(progressiveEntries(pool.slice(0,3),lookup,{limit:9,shuffle:x=>[...x],recent}).length,3);
});
