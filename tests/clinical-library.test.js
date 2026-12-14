import test from 'node:test';
import assert from 'node:assert/strict';
import {findClinicalDuplicates,normalizeCase,parseClinicalText} from '../src/core/clinicalLibrary.js';

test('normaliza el caso sin completar secciones ausentes',()=>{
 const c=normalizeCase({title:'Caso de prueba',sections:{presentation:'Texto original'}},{book:'Libro privado',chapter:'1'},'manual');
 assert.equal(c.title,'Caso de prueba');assert.equal(c.sections.presentation,'Texto original');assert.equal(c.sections.diagnosis,undefined);assert.equal(c.reviewRequired,false);
});
test('marca duplicados por libro, cap�tulo y t�tulo',()=>{
 const a=normalizeCase({title:'Caso A'},{book:'Libro',chapter:'2'}),b=normalizeCase({title:'caso a'},{book:'Libro',chapter:'2'});
 assert.equal(findClinicalDuplicates([b],[a])[0].duplicate,true);
});
test('conserva texto desconocido para revisi�n y no inventa diagn�sticos',()=>{
 const parsed=parseClinicalText('Presentaci�n del paciente:\nDolor abdominal.\n\nDiagn�stico final:\nTexto no clasificado');
 assert.equal(parsed.sections.presentation,'Dolor abdominal.');assert.equal(parsed.sections.diagnosis,undefined);assert.match(parsed.review[0],/Diagn�stico final/);
});

