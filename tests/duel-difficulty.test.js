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
