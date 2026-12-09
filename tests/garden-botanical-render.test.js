import {test} from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {build} from 'esbuild';
import {GARDEN_SPECIES} from '../src/core/gardenNursery.js';

test('every species renders a valid, repeatable SVG in every stage',async()=>{
 const outfile='.garden-botanical-render-test.mjs';
 try{
  await build({entryPoints:['src/components/GardenPlant.jsx'],outfile,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:GardenPlant}=await import('../'+outfile);
  for(const {id} of GARDEN_SPECIES)for(const stage of [0,1,2,3,4]){
   const svg=()=>renderToStaticMarkup(React.createElement(GardenPlant,{id,stage}));
   const first=svg();
   assert.match(first,new RegExp('data-species="'+id+'"'),id+' · '+stage);
   assert.doesNotMatch(first,/NaN|undefined|Infinity/,id+' · '+stage);
   assert.equal(svg(),first,id+' · '+stage+' is deterministic');
  }
 }finally{await unlink(outfile).catch(()=>{});}
});
