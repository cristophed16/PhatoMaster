import test from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {build} from 'esbuild';

test('question comments keep substantive content and identify AI only once',async()=>{
 const file='src/components/question-comment.render-test.mjs';
 try{
  await build({entryPoints:['src/components/QuestionComment.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',logLevel:'silent'});
  const {default:Comment}=await import('../'+file);
  const placeholder='El comentario de esta pregunta requiere cotejo con el tomo. No se añadió una explicación de otro caso.';
  const heading='EXPLICACIÓN COMPLEMENTARIA · IA DE VERSIÓN PREVIA';
  const q={id:'enam-synthetic',book:'ENAM 2025',originalExplanation:placeholder,addedExplanation:heading+'\nFundamento del caso.',provenance:{kind:'ai',label:'Práctica · Cirugía de Tórax y Cardiovascular'}};
  const render=(question,compact)=>renderToStaticMarkup(React.createElement(Comment,{question,compact}));
  for(const compact of [true,false]){
   const onlyAi=render(q,compact);
   assert.match(onlyAi,/Cirugía de Tórax y Cardiovascular/);
   assert.match(onlyAi,/Fundamento del caso/);
   assert.equal(onlyAi.match(/Contenido generado por IA/g)?.length,1);
   assert.doesNotMatch(onlyAi,/requiere cotejo|VERSIÓN PREVIA|Comentario del libro/);
   assert.equal(render({...q,addedExplanation:''},compact),'');
   const mixed=render({...q,originalExplanation:'Comentario auténtico.',provenance:{kind:'bibliographic',label:'ENAM 2023 · Tomo 2, p. 30',textRevision:4,volume:2,commentPages:[30,31]}},compact);
   assert.match(mixed,/Comentario del libro.*?Tomo 2, pp\. 30–31.*?Comentario auténtico.*?Contenido generado por IA.*?Fundamento del caso/);
   assert.doesNotMatch(mixed,/VERSIÓN PREVIA/);
  }
 }finally{await unlink(file).catch(()=>{});}
});
