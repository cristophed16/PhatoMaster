import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {unlink} from 'node:fs/promises';
const [base]=JSON.parse(fs.readFileSync('public/pilot.json','utf8'));
const enam={...base,id:'enam-'+'a'.repeat(32),book:'ENAM 2025',options:['Opción A','Opción B','Opción C','Opción D'],answer:0,
 originalExplanation:'Comentario médico del libro.',distractors:['Razón de la clave.','Razón del distractor B.','',''],
 provenance:{kind:'bibliographic',bank:'ENAM 2025',label:'ENAM 2021 · Tomo 2, p. 244',textRevision:3,optionEvidence:['didactic','book',null,null]}};
test('answer feedback lives in the options: no redundant ENAM key boxes, explanation intact',async()=>{
 const file=new URL('../src/components/Study.feedback-test.mjs',import.meta.url);
 try{
  await build({entryPoints:['src/components/Study.jsx'],outfile:fileURLToPath(file),bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:Study}=await import(file.href);
  const render=selected=>renderToStaticMarkup(React.createElement(Study,{data:{questions:[enam],cards:{},attempts:[],settings:{retention:.9}},session:{index:0,queue:[enam.id],mode:'exam',stage:'feedback',selected,attemptId:'fb',answerText:'',reasoning:''}}));
  for(const selected of [0,1]){
   const html=render(selected);
   assert.doesNotMatch(html,/Coincide con la clave ENAM|No coincide con la clave ENAM|La clave ENAM es|Compara el dato decisivo|class="feedback /);
   assert.match(html,/class="option correct[^"]*"[^>]*>.*?<span class="pm-key-tag">Clave ENAM<\/span>/);
   assert.match(html,/Comentario médico del libro\./);
   assert.match(html,/Razón del distractor B\./);
   assert.match(html,/Alternativa por alternativa/);
   const notes=html.slice(html.indexOf('option-feedback'),html.indexOf('</ol>',html.indexOf('option-feedback')));
   assert.equal((notes.match(/<li class="answer-note/g)||[]).length,2,'only explained options are repeated below');
   assert.doesNotMatch(notes,/Tu elección|answer-note-labels|Nota de estudio/,'no labels already shown in the options');
   assert.match(html,/class="pm-saved"|Programa tu siguiente repaso/);
   assert.match(html,/class="panel qt"/);
   assert.match(html,/role="tab"[^>]*aria-selected="true"[^>]*>Explicación</);
   assert.doesNotMatch(html,/>Comentarios</,'public comments are off by default');
   assert.match(html,/role="tab"[^>]*aria-selected="false"[^>]*>Mis notas</);
  }
  assert.match(render(1),/class="option  wrong"[^>]*>.*?aria-label="Tu elección, incorrecta"/);
  assert.match(render(1),/role="status">Respuesta incorrecta\. Correcta: A</);
  assert.match(render(0),/role="status">Respuesta correcta</);
  const imported={...enam,id:crypto.randomUUID(),book:'Mis apuntes',provenance:{kind:'imported'}};
  const privateHtml=renderToStaticMarkup(React.createElement(Study,{data:{questions:[imported],cards:{},attempts:[],settings:{retention:.9}},session:{index:0,queue:[imported.id],mode:'exam',stage:'feedback',selected:0,attemptId:'fb2',answerText:'',reasoning:''}}));
  assert.doesNotMatch(privateHtml,/>Comentarios</,'private banks never get a public discussion');
  assert.match(privateHtml,/>Mis notas</);
  assert.doesNotMatch(renderToStaticMarkup(React.createElement(Study,{data:{questions:[enam],cards:{},attempts:[],settings:{retention:.9}},session:{index:0,queue:[enam.id],mode:'exam',stage:'options',selected:null,attemptId:'fb3',answerText:'',reasoning:''}})),/role="tab"/,'nothing before answering');
 }finally{await unlink(file).catch(()=>{});}
});
