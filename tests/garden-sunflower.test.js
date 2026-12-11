import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,unlink} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {build} from 'esbuild';
import {GARDEN_SPECIES} from '../src/core/gardenNursery.js';
import {buildProgressGarden,gardenPlotKey} from '../src/core/progressGarden.js';

test('Bioética keeps its species artwork; old maintenance records do not create new adult-stage progress',async()=>{
 const outfile='src/GardenPlant.render-test.mjs';
 try{
  await build({entryPoints:['src/components/GardenPlant.jsx'],outfile,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:GardenPlant}=await import('../'+outfile);
  // Every renderer ignores old thirst flags, including all phases and cutouts.
  for(const {id} of GARDEN_SPECIES)for(const stage of [0,1,2,3,4]){
   const svg=props=>renderToStaticMarkup(React.createElement(GardenPlant,{id,stage,animate:true,...props}));
   assert.equal(svg({wilted:true}),svg({wilted:false}),id+' · '+stage);
  }
  const motion=await readFile(new URL('../src/components/progress-garden.css',import.meta.url),'utf8');
  assert.doesNotMatch(motion.match(/@keyframes pg-leaf-open[^\n]+/)[0],/rotate|skew/);
  const questions=Array.from({length:22},(_,i)=>({id:'bio-'+i,book:'ENAM 2025',chapter:'2',chapterTitle:'Bioética',options:['A','B'],answer:0}));
  const full=Date.parse('2027-01-01T00:00:00Z'),due=full+86400000;
  const attempts=questions.map((q,i)=>({id:'initial-'+i,questionId:q.id,at:new Date(full-22+i+1).toISOString(),correct:true}));
  const key=gardenPlotKey(questions[0]);
  const render=(now,list=attempts)=>{
   const [row]=buildProgressGarden({questions,attempts:list},{now});
   return renderToStaticMarkup(React.createElement(GardenPlant,{id:'sunflower',stage:row.stage,animate:false}));
  };
  for(const now of [full,due-1,due]){
   const svg=render(now);
   assert.equal((svg.match(/data-sunflower-head="bud"/g)||[]).length,3);
   assert.doesNotMatch(svg,/data-sunflower-head="open"/);
  }
  const followup=questions.slice(0,5).map((q,i)=>({id:'review-'+i,questionId:q.id,at:new Date(due+i).toISOString(),correct:i<3,gardenWater:{key,id:'review',dueAt:due,rule:2,index:i}}));
  // v171 could record a watering that started too early. That record is still a
  // valid watering for rewards but cannot open flowers.
  const premature=followup.map((a,i)=>({...a,at:new Date(full+5+i).toISOString(),gardenWater:{key,id:'old-water',dueAt:full,index:i}}));
  assert.doesNotMatch(render(full+11,[...attempts,...premature]),/data-sunflower-head="open"/);
  assert.match(render(due+5,[...attempts,...premature]),/data-sunflower-head="bud"/);
  const noNewThreshold=render(due+5,[...attempts,...followup]);
  assert.equal((noNewThreshold.match(/data-sunflower-head="open"/g)||[]).length,0);
  assert.equal((noNewThreshold.match(/data-sunflower-head="bud"/g)||[]).length,3);
 }finally{await unlink(outfile).catch(()=>{});}
});
