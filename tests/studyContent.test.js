import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {getStudyContent,requiresChoice} from '../src/core/studyContent.js';
const pilot=JSON.parse(fs.readFileSync('public/pilot.json'));
test('every pilot option has substantive feedback; both stages preserve the keyed options',()=>{
 for(const q of pilot){
  const written=getStudyContent(q,true),shown=getStudyContent(q,false);
  assert.ok(written.notes.every(n=>typeof n==='string'&&n.trim().length>5),q.id);
  if(/entre las opciones|enumerad[oa]s|de los siguientes|de las siguientes/i.test(q.prompt))assert.ok(requiresChoice(q),q.id);
  assert.deepEqual(written.notes,shown.notes);assert.ok(shown.notes[q.answer]);
 }
});
test('old saved pilot data receives the receptor and mediator corrections without a database reset',()=>{
 const q=pilot[55];assert.match(getStudyContent(q,true).prompt,/Qué mediador/);assert.match(getStudyContent(q,false).prompt,/Qué mediador/);
 assert.match(getStudyContent(pilot[1],true).prompt,/endosómicos/);
 const foreign={...q,id:'custom',distractors:[]};assert.ok(getStudyContent(foreign,false).notes.every(n=>!n));
});
