import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {clinicalMedia,visualPrompt} from '../src/core/clinicalMedia.js';
import {CRIMED_VISUAL,crimedScopeLabel} from '../src/core/crimed.js';
import {buildNewQueue} from '../src/core/scheduler.js';
import {crimedPayload} from './fixtures/crimed-sample.js';

const book=crimedPayload().questions;
const get=id=>book.find(q=>q.id.endsWith(id));
test('Visual route remains private to CRIMED, separated, new-only and not part of chained ordering',()=>{
 const peek=get('mi-50'),imposter={...peek,book:'different bank'};
 const data={questions:[...book,imposter],cards:{},attempts:[{questionId:peek.id,correct:true}]};
 const queue=buildNewQueue(data,{chapter:CRIMED_VISUAL,limit:50});
 assert.equal(queue.length,7);
 assert.ok(!queue.includes(peek.id)&&queue.every(id=>!id.includes('-px-')));
 assert.equal(crimedScopeLabel(data,CRIMED_VISUAL),'CRIMED · casos con imágenes');
 assert.equal(clinicalMedia(imposter,'after'),null);
});
test('Gottron reveals only after answering and rotates photographs on review',()=>{
 const q=get('mi-50');
 assert.equal(clinicalMedia(q,'before'),null);
 const first=clinicalMedia(q,'after',0),next=clinicalMedia(q,'after',1);
 assert.notEqual(first.src,next.src);
 assert.ok(first.point);
 assert.match(first.description,/nudillos/);
 for(const image of [first,next])assert.ok(fs.existsSync('public'+image.src)&&image.url.startsWith('https://commons.wikimedia.org'));
});
test('Interpretation replaces only the already-named finding, with a text-only alternative on the next attempt',()=>{
 const q={...get('mi-11'),prompt:'Varón con cinco semanas de tos, hemoptisis y cavitación apical. ¿Qué precauciones se instalan de inmediato?'};
 const figure=clinicalMedia(q,'before',0);
 assert.match(visualPrompt(q,q.prompt,figure),/Observa la radiografía/);
 assert.doesNotMatch(visualPrompt(q,q.prompt,figure),/cavitación/);
 assert.equal(visualPrompt(q,q.prompt,clinicalMedia(q,'before',1)),q.prompt);
 const urgent=get('ci-44');
 assert.equal(clinicalMedia(urgent,'before'),null);
 assert.match(clinicalMedia(urgent,'after').description,/sin esperar/);
});
