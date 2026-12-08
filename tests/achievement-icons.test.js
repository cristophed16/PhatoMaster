import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('the four achievement illustrations are native, independent SVG assets',()=>{
 for(const name of ['buen-ojo-clinico','criterio-amplio','terreno-conocido','vuelta-al-caso']){
  const art=readFileSync('public/achievement-icons/'+name+'.svg','utf8');
  assert.match(art,/viewBox="0 0 128 128"/);
  assert.doesNotMatch(art,/<(?:image|script|foreignObject)\b|data:image|href=["']https?:/i);
 }
});
test('the stylized radiograph represents five distinct rays and discrete hand bones',()=>{
 const art=readFileSync('public/achievement-icons/terreno-conocido.svg','utf8');
 const byDigit=Object.fromEntries([...art.matchAll(/data-dedo="([^"]+)">([^]*?)<\/g>/g)].map(([,id,body])=>[id,(body.match(/<path /g)||[]).length]));
 assert.deepEqual(byDigit,{pulgar:2,indice:3,medio:3,anular:3,menique:3});
 assert.equal((art.match(/data-region="metacarpos">([^]*?)<\/g>/)[1].match(/<path /g)||[]).length,5);
 assert.equal((art.match(/data-hueso=/g)||[]).length,8);
});
