import test from 'node:test';
import assert from 'node:assert/strict';
import {SPECIALTY_TARGET,SPECIALTY_TRACKS,specialtyCounts,specialtyOfQuestion,specialtyOfTitle,earnedSpecialtyPlants} from '../src/core/specialtyMastery.js';
import {GARDEN_SPECIES,editGardenNursery,gardenWallet,equippedGardenPlant,mergeGardenNursery} from '../src/core/gardenNursery.js';
import {gardenStageLabel} from '../src/core/progressGarden.js';
import {achievementsFor,validSocialMetrics,preserveSocialMilestones} from '../server/social-profile-shape.js';

const now=Date.parse('2026-12-08T13:00:00Z');
const at=i=>new Date(now-600000+i*1000).toISOString();
const q=(id,chapterTitle)=>({id,book:'ENAM 2025',chapter:'1',chapterTitle,options:['A','B'],answer:0});
// n preguntas distintas de un capítulo, cada una acertada.
function solved(n,title,prefix='q'){
 const questions=Array.from({length:n},(_,i)=>q(prefix+i,title));
 const attempts=questions.map((x,i)=>({id:'a-'+prefix+i,questionId:x.id,at:at(i),correct:true,written:null}));
 return {questions,attempts};
}
const base=()=>({settings:{sessionSize:10,retention:.9},questions:[],attempts:[]});

// El dibujo de cada planta lo comprueba garden-botanical-render.test.js.
test('each of the 13 specialty tracks has its own earned plant in the nursery',()=>{
 assert.equal(SPECIALTY_TRACKS.length,13);
 const plants=SPECIALTY_TRACKS.map(t=>t.plant);
 assert.equal(new Set(plants).size,13);
 for(const t of SPECIALTY_TRACKS){
  const s=GARDEN_SPECIES.find(x=>x.id===t.plant);
  assert.ok(s,t.plant);
  assert.equal(s.price,0);assert.equal(s.tier,'logro');assert.equal(s.earn,t.id);
 }
 assert.equal(SPECIALTY_TRACKS.find(t=>t.id==='infectologia').plant,'fleming-mushroom');
 assert.equal(SPECIALTY_TRACKS.find(t=>t.id==='medicina-interna').plant,'cinchona');
 assert.equal(SPECIALTY_TRACKS.find(t=>t.id==='ginecologia').plant,'peony');
 assert.equal(SPECIALTY_TRACKS.find(t=>t.id==='cardiologia').plant,'foxglove');
});

test('chapter titles map to one specialty, accents and case aside, the most specific first',()=>{
 assert.equal(specialtyOfTitle('Enfermedades infecciosas'),'infectologia');
 assert.equal(specialtyOfTitle('INFECTOLOGÍA'),'infectologia');
 assert.equal(specialtyOfTitle('Cardiología'),'cardiologia');
 assert.equal(specialtyOfTitle('Neurología pediátrica'),'pediatria');
 assert.equal(specialtyOfTitle('Ginecología y obstetricia'),'ginecologia');
 assert.equal(specialtyOfTitle('Medicina interna'),'medicina-interna');
 assert.equal(specialtyOfTitle('Cirugía'),null);
 assert.equal(specialtyOfTitle(''),null);
 assert.equal(specialtyOfQuestion(q('x','Hepatología')),'gastroenterologia');
});

test('only distinct questions answered correctly count; repeats and misses do not',()=>{
 const s={...base(),...solved(3,'Infectología')};
 s.attempts.push({...s.attempts[0],id:'again'},{id:'miss',questionId:'q1',at:at(9),correct:false});
 s.questions.push(q('m0','Cardiología'));
 s.attempts.push({id:'m',questionId:'m0',at:at(10),correct:false},{id:'ghost',questionId:'unknown',at:at(11),correct:true});
 assert.deepEqual(specialtyCounts(s),{infectologia:3});
});

test('the plant is earned at 30 distinct correct answers, not at 29, and can never be bought',()=>{
 const almost={...base(),...solved(SPECIALTY_TARGET-1,'Infectología')};
 assert.ok(!gardenWallet(almost).owned.has('fleming-mushroom'));
 assert.equal(gardenWallet(almost).specialties.infectologia,29);
 assert.deepEqual([...earnedSpecialtyPlants({infectologia:29})],[]);
 const done={...base(),...solved(SPECIALTY_TARGET,'Infectología')};
 const w=gardenWallet(done);
 assert.ok(w.owned.has('fleming-mushroom'));
 assert.equal(w.balance,30,'the coins from studying are untouched');
 assert.throws(()=>editGardenNursery(almost,{kind:'buy',id:'fleming-mushroom'},new Set(),now),/no está a la venta/);
 assert.throws(()=>editGardenNursery(done,{kind:'buy',id:'fleming-mushroom'},new Set(),now),/no está a la venta/);
});

test('a specialty plot shows its earned plant unless the student chose another one',()=>{
 const key='enam::ENAM 2025::1',row={key,title:'Infectología'},other={key:'enam::ENAM 2025::2',title:'Cirugía'};
 const done={...base(),...solved(SPECIALTY_TARGET,'Infectología')};
 const w=gardenWallet(done);
 assert.equal(equippedGardenPlant(row,w),'fleming-mushroom');
 assert.notEqual(equippedGardenPlant(other,w),'fleming-mushroom');
 assert.notEqual(equippedGardenPlant(row,gardenWallet({...base(),...solved(5,'Infectología')})),'fleming-mushroom');
 const chosen=editGardenNursery(done,{kind:'plant',id:'tomato',key},new Set([key]),now);
 assert.equal(equippedGardenPlant(row,gardenWallet(chosen)),'tomato');
});

test('profile achievements unlock at the same 30 and the server keeps only valid, monotonic counts',()=>{
 const metrics={attempts:40,correct:35,explored:35,streak:1,bestStreak:2,sessions:3,asOf:20000,distinctCorrect:35};
 const off=achievementsFor({...metrics,specialties:{infectologia:29}}).find(a=>a.id==='esp-infectologia');
 assert.equal(off.unlocked,false);assert.equal(off.current,29);assert.equal(off.target,30);
 assert.equal(achievementsFor({...metrics,specialties:{infectologia:30}}).find(a=>a.id==='esp-infectologia').unlocked,true);
 assert.match(off.description,/Hongo de Fleming/);
 assert.deepEqual(validSocialMetrics({...metrics,specialties:{infectologia:30,cardiologia:0}}).specialties,{infectologia:30});
 assert.equal(validSocialMetrics({...metrics}).specialties,undefined,'older clients omit the field');
 assert.equal(validSocialMetrics({...metrics,specialties:{cirugia:3}}),null,'unknown key');
 assert.equal(validSocialMetrics({...metrics,specialties:{infectologia:36}}),null,'more than distinct correct');
 assert.equal(validSocialMetrics({...metrics,specialties:[1]}),null);
 const before=validSocialMetrics({...metrics,specialties:{infectologia:30,neumologia:4}});
 const older=validSocialMetrics({...metrics,attempts:41});
 assert.deepEqual(preserveSocialMilestones(before,older).specialties,{infectologia:30,neumologia:4});
 const grown=validSocialMetrics({...metrics,attempts:42,specialties:{infectologia:31}});
 assert.deepEqual(preserveSocialMilestones(before,grown).specialties,{infectologia:31,neumologia:4},'merged by maximum');
});

test('specialty plants name their stages by their own anatomy',()=>{
 assert.equal(gardenStageLabel(3,'foxglove'),'Con capullos');
 assert.equal(gardenStageLabel(4,'foxglove'),'En flor');
 assert.equal(gardenStageLabel(4,'fleming-mushroom'),'Colonia madura');
 assert.equal(gardenStageLabel(4,'horsetail'),'Con estróbilos');
 assert.equal(gardenStageLabel(2,'peony'),'En crecimiento');
 assert.equal(gardenStageLabel(3,'sunflower'),'Con capullos');
 assert.equal(gardenStageLabel(4,'tomato'),'Con fruto');
 for(const t of SPECIALTY_TRACKS)assert.notEqual(gardenStageLabel(4,t.plant),'Con fruto',t.plant);
});

test('todas las especies del vivero tienen leyenda e historia', async()=>{
 const {GARDEN_LORE}=await import('../src/components/garden-lore.js');
 for(const s of GARDEN_SPECIES){
  const l=GARDEN_LORE[s.id];
  assert.ok(l&&l.legend&&l.historyLabel&&l.history,'falta la leyenda de '+s.id);
 }
});

test('a new plant waits in Logros until claimed, retains both dates and merges without charging coins',()=>{
 const date=Date.parse('2027-01-02T12:00:00Z');
 const claimAt=Date.parse('2027-01-04T12:00:00Z');
 const card=solved(SPECIALTY_TARGET,'Cardiología','cardio');
 const peds=solved(SPECIALTY_TARGET,'Pediatría','ped');
 const input={...base(),questions:[...card.questions,...peds.questions],
  attempts:[...card.attempts,...peds.attempts].map((a,i)=>({...a,at:new Date(date+i*1000).toISOString()})).reverse()};
 const pending=w=>w.plantRewards.filter(r=>r.pending).map(r=>r.plant);
 const plant='foxglove',action={kind:'claim-plant',id:plant};
 const wallet=gardenWallet(input);
 assert.deepEqual(pending(wallet),['foxglove','chamomile']);
 assert.equal(wallet.owned.has(plant),false);
 assert.throws(()=>editGardenNursery(input,{kind:'claim-plant',id:'peony'},new Set(),claimAt),/requisito/);
 assert.throws(()=>editGardenNursery(input,{kind:'plant',key:'enam::ENAM 2025::1',id:plant},new Set(['enam::ENAM 2025::1']),claimAt),/desbloquea/);
 const claimed=editGardenNursery(input,action,new Set(),claimAt);
 const newWallet=gardenWallet(claimed);
 assert.deepEqual(pending(newWallet),['chamomile']);
 assert.equal(newWallet.owned.has(plant),true);
 assert.equal(newWallet.balance,wallet.balance);
 const reward=newWallet.plantRewards.find(r=>r.plant===plant);
 assert.equal(reward.earnedAt,date+29_000);
 assert.equal(reward.claimedAt,claimAt);
 assert.strictEqual(editGardenNursery(claimed,action,new Set(),claimAt+1000),claimed);
 const second=editGardenNursery(input,action,new Set(),claimAt+1000);
 const merged=mergeGardenNursery(second.settings.garden,claimed.settings.garden);
 assert.deepEqual(merged,mergeGardenNursery(claimed.settings.garden,second.settings.garden));
 assert.equal(merged.plantClaims[plant].claimedAt,claimAt);
 assert.ok(gardenWallet({...base(),settings:{garden:merged}}).owned.has(plant),'without a downloaded bank, the receipt still grants ownership');
});
