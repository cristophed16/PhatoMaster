import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,unlink} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {build} from 'esbuild';
import {GARDEN_SPECIES} from '../src/core/gardenNursery.js';
import {buildProgressGarden} from '../src/core/progressGarden.js';

test('sunflower opens its heads at the 80% adult milestone and keeps wilting separate from growth',async()=>{
 const outfile='src/GardenPlant.render-test.mjs';
 try{
  await build({entryPoints:['src/components/GardenPlant.jsx'],outfile,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:GardenPlant}=await import('../'+outfile);
  // A wilt is a removable display state; it never rewrites species geometry.
  for(const {id} of GARDEN_SPECIES)for(const stage of [0,1,2,3,4]){
   const svg=props=>renderToStaticMarkup(React.createElement(GardenPlant,{id,stage,animate:true,...props}));
   const wilted=svg({wilted:true}),healthy=svg({wilted:false});
   assert.match(wilted,/data-wilted="true"/);assert.equal(wilted.replace(' data-wilted="true"',''),healthy,id+' · '+stage);
  }
  const motion=await readFile(new URL('../src/components/progress-garden.css',import.meta.url),'utf8');
  assert.doesNotMatch(motion.match(/@keyframes pg-leaf-open[^\n]+/)[0],/rotate|skew/);
  const questions=Array.from({length:22},(_,i)=>({id:'bio-'+i,book:'ENAM 2025',chapter:'2',chapterTitle:'Bioética',options:['A','B'],answer:0}));
  const now=Date.parse('2027-01-20T00:00:00Z');
  const attempts=questions.slice(0,17).map((q,i)=>({id:'initial-'+i,questionId:q.id,at:new Date(now-8*86400000).toISOString(),correct:true}));
  const render=(list,at=now,options={})=>{
   const [row]=buildProgressGarden({questions,attempts:list,settings:options.settings||{}},{now:at,...options});
   return renderToStaticMarkup(React.createElement(GardenPlant,{id:'sunflower',stage:row.stage,animate:false,wilted:row.wilted}));
  };
  const buds=render(attempts);
  assert.equal((buds.match(/data-sunflower-head="bud"/g)||[]).length,3);
  const adultAttempts=[...attempts,...questions.slice(17,18).map((q,i)=>({id:'adult-'+i,questionId:q.id,at:new Date(now).toISOString(),correct:true}))];
  const adult=render(adultAttempts);
  assert.equal((adult.match(/data-sunflower-head="open"/g)||[]).length,3);
  const resting=render(adultAttempts,now+8*86400000);
  assert.equal((resting.match(/data-sunflower-head="open"/g)||[]).length,3);
  assert.doesNotMatch(resting,/data-wilted="true"/);
  const highConfidenceMiss={id:'miss-after-growth',questionId:questions[0].id,at:new Date(now).toISOString(),correct:false,retrospectiveConfidence:'verySure'};
  const priority={id:questions[0].id,misses:1,lastMissAt:now,lastMissDay:'2027-01-20',dueDay:'2027-01-21'};
  const clinicallyAtRisk=render([...adultAttempts,highConfidenceMiss],now,{errorBanks:[{records:[priority]}],wiltConfig:{priorityCount:1}});
  assert.equal((clinicallyAtRisk.match(/data-sunflower-head="open"/g)||[]).length,3);
  assert.match(clinicallyAtRisk,/data-wilted="true"/);
 }finally{await unlink(outfile).catch(()=>{});}
});
