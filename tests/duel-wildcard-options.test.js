import test from 'node:test';
import assert from 'node:assert/strict';
import {clinicalCue,discardedOptions} from '../server/duel-wildcards.js';
test('new double discard and previously recorded single discard coexist without reshuffling',()=>{
 assert.deepEqual(discardedOptions({options:[0,3]}),[0,3]);
 assert.deepEqual(discardedOptions({option:0}),[0]);
 assert.deepEqual(discardedOptions(null),[]);
});
test('noncurated vignettes get literal findings, conceptual questions get a reasoning prompt but no key',()=>{
 const prompt='Caso de prueba. TSH 14 y T4 libre 0,5. ¿Qué dato conviene interpretar?';
 const options=['Primera opción','Segunda opción','Tercera opción','Cuarta opción'];
 const cue=clinicalCue({prompt,options,answer:0,explanation:'Explicación reservada.'});
 assert.equal(cue.kind,'finding');
 for(const exact of cue.text.split(' · '))assert.ok(prompt.includes(exact.slice(1,-1)));
 const general=clinicalCue({prompt:'¿Qué diseño corresponde a esta pregunta?',options,answer:1,topic:'epidemiologia',explanation:'Explicación reservada.'});
 assert.equal(general.kind,'guide');assert.match(general.text,/qué se midió/);
 assert.doesNotMatch(general.text,/Segunda opción|Explicación reservada/);
});
