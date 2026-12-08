import test from 'node:test';
import assert from 'node:assert/strict';
import {clinicalClues} from '../src/core/clinicalClues.js';

const hits=(p,o)=>clinicalClues(p,o).map(c=>p.normalize('NFC').slice(c.start,c.end));

test('Pistas del caso conserva tiempos, síntomas y hallazgos objetivos con sus unidades',()=>{
 const p='Mujer de 34 años, de Lima. Desde hace 3 años presenta tristeza, irritabilidad, fatiga e insomnio. Examen: FC 130 lpm; sin disnea. ¿Cuál es el diagnóstico más probable?';
 const cues=hits(p);
 assert.ok(cues.includes('Desde hace 3 años'));
 assert.ok(cues.includes('tristeza, irritabilidad, fatiga e insomnio'));
 assert.ok(cues.includes('FC 130 lpm'));
 assert.ok(cues.includes('sin disnea'));
 assert.ok(!cues.some(x=>x.includes('Lima')||x.includes('34 años')||x.includes('diagnóstico')));
});

test('Excluye texto literal de alternativas incluso si coincide con pistas y preserva la negación',()=>{
 const p='Paciente con fiebre durante 2 días y hematuria. Niega dolor torácico ni disnea. ¿Qué hallazgo de fiebre confirma el diagnóstico?';
 const cues=hits(p,{options:['Hematuria','Dolor torácico','Otro']});
 assert.ok(cues.includes('durante 2 días'));
 assert.ok(!cues.some(s=>s.match(/hematuria|dolor torácico|disnea|confirma/i)));
});

test('Pistas editoriales no señalan una alternativa ni crecen sin límite',()=>{
 const p='Consulta en Lima por visión borrosa. FC 130; FR 36. ¿Cuál de estas opciones es correcta?';
 assert.deepEqual(hits(p,{editorial:['visión borrosa','Lima'],options:['Visión borrosa'],limit:1}),['Lima']);
 assert.deepEqual(hits('¿Qué enfermedad puede producir fiebre?'),[]);
 assert.deepEqual(hits('Paciente con fiebre.',{limit:0}),[]);
});
