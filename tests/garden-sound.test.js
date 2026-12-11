import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenSoundEvent} from '../src/core/gardenSoundEvents.js';
const row=(key,stage)=>({key,stage});

test('la primera visita no suena y guarda la etapa de cada parcela',()=>{
 const {event,snapshot}=gardenSoundEvent(null,[row('a',2)],[]);
 assert.equal(event,null);
 assert.deepEqual(snapshot,{plots:{a:[2]},earned:[]});
});
test('crecer y ganar un logro siguen sonando; estados antiguos de sed no generan avisos',()=>{
 const old={plots:{a:[2,1],b:[1,1]},earned:[]};
 assert.equal(gardenSoundEvent(old,[{...row('a',2),needsWater:true},row('b',1)],[]).event,null);
 assert.equal(gardenSoundEvent(old,[{...row('a',2),needsWater:true},row('b',2)],[]).event,'grow');
 assert.equal(gardenSoundEvent(old,[{...row('a',2),needsWater:true},row('b',2)],['peony']).event,'achievement');
});
test('sin cambios, parcelas nuevas o fotos dañadas no suenan',()=>{
 const prev=gardenSoundEvent(null,[row('a',2)],['peony']).snapshot;
 assert.equal(gardenSoundEvent(prev,[row('a',2)],['peony']).event,null);
 assert.equal(gardenSoundEvent(prev,[row('a',2),row('nueva',4)],['peony']).event,null);
 assert.equal(gardenSoundEvent(prev,[row('a',1)],['peony']).event,null);
 assert.equal(gardenSoundEvent({plots:'x'},[row('a',4)],[]).event,null);
 assert.equal(gardenSoundEvent({plots:{a:'x'}},[row('a',4)],[]).event,null);
});
