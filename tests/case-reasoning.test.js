import test from 'node:test';
import assert from 'node:assert/strict';
import {getCaseReasoning} from '../src/core/caseReasoning.js';

const q=(prompt,options=['Uveítis','Celulitis orbitaria','Queratoconjuntivitis'],answer=1,provenance={})=>({prompt,options,answer,provenance});
const hits=(question,result=getCaseReasoning(question))=>result.spans.map(s=>question.prompt.normalize('NFC').slice(s.start,s.end));
const article={url:'https://pubmed.ncbi.nlm.nih.gov/34636796/',title:'Cohorte de celulitis preseptal y orbitaria'};

test('detects a clinically discriminative combination in the clinical stem and never highlights fever alone',()=>{
 const caseA=q('Con fiebre y edema, diplopía y exoftalmos. ¿Cuál es el diagnóstico?');
 const r=getCaseReasoning(caseA);
 assert.deepEqual(hits(caseA,r),['diplopía','exoftalmos']);
 assert.match(r.think,/nivel anatómico/i);
 assert.doesNotMatch(r.think,/celulitis/i);
 assert.match(r.why,/detrás del tabique orbitar/);
 assert.equal(r.source.url,article.url);
 assert.deepEqual(getCaseReasoning(q('Paciente con fiebre intensidad leve. ¿Qué diagnóstico sospechas?')).spans,[]);
});
test('does not claim a discriminatory pattern from a negated finding or mention in final question',()=>{
 for(const p of ['Con diplopía, pero sin exoftalmos. ¿Cuál es el diagnóstico?','Con fiebre y diplopía. ¿La presencia de exoftalmos confirmaría el diagnóstico?']){
  assert.equal(getCaseReasoning(q(p)).why,undefined);
 }
});
test('authored clues use exact source substrings, including accent folds, and check URL and literal key leaks',()=>{
 const stem='Varón con ojo rojo y pérdida aguda de visión. ¿Qué es?';
 const authored={findings:['ojo rojo','perdida aguda de vision'],think:'¿Qué hallazgo no encaja con una irritación de superficie?',why:'La pérdida de visión distingue este problema de una irritación leve de superficie.',source:{url:'https://www.rch.org.au/clinicalguide/guideline_index/Acute_eye_injury/',title:'Guía de trauma ocular'}};
 const good=q(stem,undefined,1,{caseReasoning:authored});
 assert.deepEqual(hits(good),['ojo rojo','pérdida aguda de visión']);
 assert.equal(getCaseReasoning(good).why,authored.why);
 const invalid=(patch)=>q(stem,undefined,1,{caseReasoning:{...authored,...patch}});
 for(const item of [invalid({source:{url:'javascript:alert(1)',title:'Fallo'}}),invalid({think:'Considera celulitis orbitaria.'}),invalid({findings:['ojo rojo','hallazgo inventado']})]){
  assert.equal(getCaseReasoning(item).why,undefined);
 }
});
test('a source-backed contrast is only prepared after a real incorrect selection',()=>{
 const question=q('Con fiebre y edema, diplopía y exoftalmos.',undefined,1,{optionCitations:[[article],[article],[]]});
 const notes=['No explica el desplazamiento ocular.','Encaja con diplopía y exoftalmos.','Nota sin enlace'];
 assert.equal(getCaseReasoning(question,{notes}).comparison,null);
 assert.equal(getCaseReasoning(question,{notes,selected:1}).comparison,null);
 assert.equal(getCaseReasoning(question,{notes,selected:2}).comparison,null);
 assert.deepEqual(getCaseReasoning(question,{notes,selected:0}).comparison,{alternative:'Uveítis',note:notes[0],refs:[article]});
});
