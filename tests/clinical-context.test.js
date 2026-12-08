import assert from 'node:assert/strict';
import test from 'node:test';
import {clinicalContext} from '../src/core/clinicalContext.js';
test('editorial clinical context keeps exact terms, action prefixes and evidence links',()=>{
 assert.match(clinicalContext('Administrar NITROFURANTOÍNA.').text,/cistitis/);
 assert.equal(clinicalContext('Nitrofurantoína 100 mg cada 6 h'),undefined);
 assert.equal(clinicalContext('descartar apendicitis'),undefined);
 assert.match(clinicalContext('Apendicitis aguda').url,/PMC7386163/);
 assert.match(clinicalContext('Pancreatitis aguda').text,/tres/);
});
