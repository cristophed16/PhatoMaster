import test from 'node:test';
import assert from 'node:assert/strict';
import {caseTitle} from '../src/core/caseTitle.js';

const options=['Ejercicio intenso como única intervención','Levodopa','Antiinflamatorio no esteroideo en monoterapia','Glucocorticoide sistémico'];
const exact='Mujer con debilidad proximal simétrica progresiva y creatina cinasa elevada; además tiene pápulas de Gottron. No hay fármacos causales ni infección. ¿Qué inicia el control de la inflamación muscular?';
const q=(prompt,choices=options)=>({prompt,options:choices,answer:choices.length-1});

test('CRIMED title uses the three discriminating findings present in the exact case',()=>{
 assert.equal(caseTitle(q(exact)),'Debilidad proximal simétrica progresiva + Creatina cinasa elevada + Pápulas de Gottron');
 assert.doesNotMatch(caseTitle(q(exact)),/heliotropo|chal|glucocorticoide|dermatomiositis/i);
});
test('Does not extract a clue from the question request, repeat an option or turn a negation positive',()=>{
 assert.equal(caseTitle(q('Mujer con debilidad proximal. No presenta pápulas de Gottron. ¿Qué cuadro cursa con heliotropo y signo del chal?')),'');
 const title=caseTitle(q(exact,[...options,'Pápulas de Gottron']));
 assert.doesNotMatch(title,/Gottron/i);
 assert.equal(caseTitle(q('¿Cuál es la capital del Perú?',['Lima','Cusco'])),'');
 assert.equal(caseTitle(q('Paciente con fiebre. ¿Cuál es el diagnóstico?')),'');
});
test('Treats similar results at different positions as distinct only when clinically different',()=>{
 assert.equal(caseTitle(q('Paciente con presión arterial de 82/58 mmHg. Persiste con presión de 82/58 mmHg. ¿Qué se hace?')),'');
 assert.equal(caseTitle(q('Paciente con diarrea, mucosas secas e hipotensión ortostática. ¿Qué se hace?')),'Mucosas secas + Hipotensión ortostática');
});
