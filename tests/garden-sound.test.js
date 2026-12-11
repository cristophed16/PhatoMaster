import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenSoundEvent} from '../src/core/gardenSoundEvents.js';
const row=(key,stage,needsWater=false)=>({key,stage,needsWater});

test('la primera visita no suena y guarda la foto del jardín',()=>{
 const {event,snapshot}=gardenSoundEvent(null,[row('a',2,true)],[]);
 assert.equal(event,null);
 assert.deepEqual(snapshot,{plots:{a:[2,1]},earned:[]});
});
test('crecer, regar y ganar un logro suenan con esa prioridad',()=>{
 const prev=gardenSoundEvent(null,[row('a',2,true),row('b',1)],[]).snapshot;
 assert.equal(gardenSoundEvent(prev,[row('a',2,false),row('b',1)],[]).event,'water');
 assert.equal(gardenSoundEvent(prev,[row('a',2,false),row('b',2)],[]).event,'grow');
 assert.equal(gardenSoundEvent(prev,[row('a',2,false),row('b',2)],['peony']).event,'achievement');
});
test('sin cambios, parcelas nuevas o fotos dañadas no suenan',()=>{
 const prev=gardenSoundEvent(null,[row('a',2)],['peony']).snapshot;
 assert.equal(gardenSoundEvent(prev,[row('a',2)],['peony']).event,null);
 assert.equal(gardenSoundEvent(prev,[row('a',2),row('nueva',4)],['peony']).event,null);
 assert.equal(gardenSoundEvent(prev,[row('a',1)],['peony']).event,null);
 assert.equal(gardenSoundEvent({plots:'x'},[row('a',4)],[]).event,null);
 assert.equal(gardenSoundEvent({plots:{a:'x'}},[row('a',4)],[]).event,null);
});
