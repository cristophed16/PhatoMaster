import {NAMEPLATE_PRICE} from '../../server/nameplate-catalog.js';
import {mergeNameplates} from './nameplateLedger.js';
import {errorReviewRewardEntries} from './errorReviewCoins.js';
import {gardenDuelId,hasGardenStreakRewards,validGardenRewardAmount} from '../../server/garden-reward-rules.js';
import {cleanGardenHit,gardenWaterRounds} from './gardenCare.js';
import {studyStars,studyStarCoins} from './studyStars.js';
import {SPECIALTY_TARGET,SPECIALTY_TRACKS,specialtyCounts,specialtyMilestoneDates,specialtyOfTitle} from './specialtyMastery.js';
import {normalizeAtelier} from './atelierLedger.js';
import {FREE_SCULPTURES} from './atelierCatalog.js';
export const GARDEN_SPECIES=Object.freeze([
 {id:'tomato',name:'Tomatera',price:0,palette:['#147444','#70b541','#ed553a']},
 {id:'strawberry',name:'Fresa',price:0,palette:['#107548','#81bd48','#ed4264']},
 {id:'lavender',name:'Lavanda',price:0,palette:['#287b52','#8eb757','#9b5ae3']},
 {id:'sunflower',name:'Girasol',price:50,legacyPrice:12,prior:[16],tier:'selecta',palette:['#277443','#8eb63a','#ffbb26']},
 {id:'blueberry',name:'Arándano',price:56,legacyPrice:18,prior:[24],tier:'selecta',palette:['#167268','#67bc91','#6989ed']},
 {id:'tulip',name:'Tulipán granate',price:62,tier:'selecta'},
 {id:'iris',name:'Iris cobalto',price:68,tier:'selecta'},
 {id:'aloe',name:'Aloe de coral',price:74,tier:'selecta'},
 {id:'jade',name:'Planta de jade',price:80,tier:'selecta'},
 {id:'olive',name:'Olivo',price:90,legacyPrice:24,prior:[32],tier:'reserva',palette:['#4b762b','#b8c968','#acc64a']},
 {id:'dahlia',name:'Dalia carmesí',price:100,tier:'reserva'},
 {id:'bougainvillea',name:'Buganvilla',price:110,tier:'reserva'},
 {id:'camellia',name:'Camelia de porcelana',price:120,tier:'reserva'},
 {id:'jacaranda',name:'Jacarandá',price:135,prior:[42],tier:'reserva'},
 {id:'hydrangea',name:'Hortensia celeste',price:150,tier:'coleccion'},
 {id:'magnolia',name:'Magnolia rosada',price:165,tier:'coleccion'},
 {id:'copper-maple',name:'Arce de cobre',price:180,prior:[52],tier:'coleccion'},
 {id:'ginkgo',name:'Ginkgo dorado',price:200,tier:'coleccion'},
 {id:'baobab',name:'Baobab esmeralda',price:220,tier:'singular'},
 {id:'ceibo',name:'Ceibo coral',price:245,tier:'singular'},
 {id:'willow',name:'Sauce de plata',price:270,tier:'singular'},
 {id:'moon-bonsai',name:'Bonsái lunar',price:300,prior:[64],tier:'singular'},
 {id:'phoenix',name:'Fénix de otoño',price:350,tier:'singular'},
 // Especies de logro: no se compran; se ganan con 30 aciertos distintos en su especialidad.
 ...SPECIALTY_TRACKS.map(t=>({id:t.plant,name:t.plantName,price:0,tier:'logro',earn:t.id})),
]);
const byId=new Map(GARDEN_SPECIES.map(s=>[s.id,s]));
// Fondos del jardín: se compran con las mismas monedas y se equipan en la tarjeta de la planta activa.
export const GARDEN_SCENES=Object.freeze([
 {id:'clasico',name:'Clásico',price:0,tint:null,legend:'Al alba, una voz antigua despierta bajo la tierra. «Echa raíces sin prisa», susurra, y el jardín abre sus puertas.'},
 {id:'zen',name:'Patio zen',price:500,tint:'#c9bc9e',legend:'La luna se inclina sobre el estanque. En cada onda viaja un deseo que solo florece cuando el corazón guarda silencio.'},
 {id:'invernadero',name:'Invernadero',price:500,tint:'#8fb59e',legend:'Tras los cristales duerme un amanecer eterno. Las hojas lo recuerdan y, al rozarlas, encienden la noche con su fulgor.'},
 {id:'claustro',name:'Claustro botánico',price:500,tint:'#cc9a74',legend:'Bajo los arcos, la fuente pronuncia nombres perdidos. Quien escucha descubre que cada semilla guarda una pequeña memoria.'},
 {id:'crepusculo',name:'Crepúsculo',price:500,tint:'#6c5f93',legend:'Cuando el cielo viste su manto violeta, luciérnagas abren un sendero. Síguelas: al final aguarda un jardín que aún no tiene nombre.'},
 {id:'pradera',name:'Pradera suave',price:500,tint:'#9ec086',legend:'El viento recorre la hierba y deja un secreto en cada flor. Ninguna raíz se inclina; todas conocen el camino de regreso.'},
]);
const sceneById=new Map(GARDEN_SCENES.map(s=>[s.id,s]));
const scenePurchase=(id,r)=>{const scene=sceneById.get(id);return scene?.price&&validTime(r?.at)&&r.price===scene.price?{at:r.at,price:r.price}:null;};
const free=GARDEN_SPECIES.filter(s=>s.price===0&&!s.earn);
const validTime=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;

export function defaultGardenPlant(row){
 const title=String(row?.title||'').toLowerCase();
 if(/pediatr|neonat/.test(title))return 'strawberry';
 if(/cardio|cirug/.test(title))return 'tomato';
 if(/psiquiatr|ginecol|obstetric/.test(title))return 'lavender';
 let hash=0;
 for(const c of String(row?.key||''))hash=(Math.imul(31,hash)+c.codePointAt(0))>>>0;
 return free[hash%free.length].id;
}

function purchaseOf(id,record){
 const variety=byId.get(id);
 if(!variety?.price)return null;
 // v159 stored only the purchase time. Those receipts retain their original price.
 if(variety.legacyPrice&&validTime(record))return {at:record,price:variety.legacyPrice};
 return validTime(record?.at)&&(record.price===variety.price||variety.prior?.includes(record.price))?{at:record.at,price:record.price}:null;
}
const rewardId=id=>/^(solo|group):/.test(id)&&gardenDuelId(id.split(':')[1])&&id.split(':').length===2;
function duelCoins(records){
 const out={};
 for(const [id,r] of Object.entries(records||{})){
  if(rewardId(id)&&validTime(r?.at)&&validGardenRewardAmount(r.coins,r.v))out[id]={at:r.at,coins:r.coins,...(hasGardenStreakRewards(r.v)?{v:r.v}:{})};
 }
 return out;
}
function mergeDuelCoins(a,b){
 const left=duelCoins(a),right=duelCoins(b),out={};
 for(const id of [...new Set([...Object.keys(left),...Object.keys(right)])].sort()){
  const l=left[id],r=right[id];
  out[id]=!r||l&&(l.coins>r.coins||l.coins===r.coins&&(l.at<r.at||l.at===r.at&&(l.v||1)>=(r.v||1)))?l:r;
 }
 return out;
}
// Estrellas: el registro guarda los intentos reales y, al cerrar antes, las omisiones;
// estrellas y monedas se recalculan con los intentos sincronizados.
const starSessionId=id=>/^study:[\w:-]{1,100}$/.test(id);
function studyStarRecords(records){
 const out={};
 for(const [id,r] of Object.entries(records||{}).slice(0,5000)){
  if(!starSessionId(id)||!validTime(r?.at)||!Array.isArray(r.ids))continue;
  const ids=[...new Set(r.ids.filter(x=>typeof x==='string'&&x.length>0&&x.length<=100))].slice(0,200);
  if(ids.length)out[id]={at:r.at,ids,...(Number.isSafeInteger(r.omitted)&&r.omitted>0&&ids.length+r.omitted<=200?{omitted:r.omitted}:{})};
 }
 return out;
}
function retainedEarned(records){
 const out=new Map();
 for(const r of Array.isArray(records)?records:[]){
  if(typeof r?.id!=='string'||!r.id||r.id.length>256||!validTime(r.at)||!Number.isInteger(r.coins)||r.coins<1||r.coins>100)continue;
  const prior=out.get(r.id);
  if(!prior||r.at<prior.at)out.set(r.id,{id:r.id,at:r.at,coins:r.coins});
 }
 return [...out.values()].sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id)).slice(0,10000);
}
function mergeRetainedEarned(a,b){return retainedEarned([...retainedEarned(a),...retainedEarned(b)]);}
function mergeStudyStars(a,b){
 const left=studyStarRecords(a),right=studyStarRecords(b),out={};
 for(const id of [...new Set([...Object.keys(left),...Object.keys(right)])].sort()){
  const l=left[id],r=right[id];
  out[id]=!r||l&&(l.at<r.at||l.at===r.at&&(l.ids.join()<r.ids.join()||l.ids.join()===r.ids.join()&&(l.omitted||0)>=(r.omitted||0)))?l:r;
 }
 return out;
}
export function gardenStarRewardEntries(records,attempts=[]){
 const byId=new Map();
 for(const a of attempts||[])if(a?.id)byId.set(a.id,a);
 const claimed=new Set(),out=[];
 for(const [id,r] of Object.entries(studyStarRecords(records)).sort((x,y)=>x[1].at-y[1].at||x[0].localeCompare(y[0]))){
  const ids=r.ids.filter(x=>!claimed.has(x));
  ids.forEach(x=>claimed.add(x));
  const known=ids.filter(x=>byId.has(x));
  if(known.length<ids.length)continue; // Espera a que lleguen todos sus intentos.
  const right=known.filter(x=>byId.get(x).correct===true).length,total=r.omitted?r.ids.length+r.omitted:ids.length;
  const stars=studyStars(right,total),coins=studyStarCoins(stars,ids.length);
  out.push({id,at:r.at,stars,right,total,coins});
 }
 return out;
}
export function addStudyStars(data,{id,at,ids,omitted}){
 const prior=data.settings.garden;
 if(studyStarRecords(prior?.studyStars)[id])return data;
 const saved=mergeGardenNursery(prior,{studyStars:{[id]:{at,ids,omitted}}});
 if(!saved.studyStars?.[id])return data;
 return {...data,settings:{...data.settings,garden:saved}};
}
export const studyStarSessionId=attemptIds=>attemptIds?.length?'study:'+attemptIds[0]:null;
// Preserve garden earnings when a book and its study history are deliberately removed.
export function retainGardenBookRewards(data,questionIds){
 const ids=new Set(questionIds),ledger=normalize(data?.settings?.garden);
 const combined=gardenReviewEarnings(data?.attempts,ledger.retainedEarned);
 const study=combined.study.filter(r=>ids.has(r.questionId));
 const affected=Object.entries(ledger.studyStars||{}).filter(([,r])=>r.ids.some(id=>ids.has(id))).map(([id])=>id);
 const stars=gardenStarRewardEntries(ledger.studyStars,data?.attempts).filter(r=>affected.includes(r.id)&&r.coins>0);
 const rounds=new Set((data?.attempts||[]).filter(a=>ids.has(a.questionId)&&a.errorCoinRound).map(a=>a.errorCoinRound));
 // Preserve the whole earned round so removing a different question cannot undo its bonus.
 const errorReview=combined.corrections.filter(r=>rounds.has(r.round));
 const archived=[...study,...stars,...errorReview].filter(r=>r.coins>0).map(r=>({id:r.id,at:r.at,coins:r.coins}));
 const studyStars=Object.fromEntries(Object.entries(ledger.studyStars||{}).filter(([id])=>!affected.includes(id)));
 const legacyClaims=Object.fromEntries(gardenPlantRewards(data,ledger).filter(r=>r.legacy&&validTime(r.earnedAt))
  .map(r=>[r.plant,{earnedAt:r.earnedAt,claimedAt:r.earnedAt,legacy:true}]));
 const plantClaims=mergePlantClaims(ledger.plantClaims,legacyClaims);
 return {...data,settings:{...data.settings,garden:{
  ...ledger,
  ...(Object.keys(plantClaims).length?{plantClaims}:{}),
  ...(Object.keys(studyStars).length?{studyStars}:{}),
  ...(archived.length?{retainedEarned:mergeRetainedEarned(ledger.retainedEarned,archived)}:{}),
 }}};
}
// Existing earned plants keep their ownership across the switch from auto-grant.
const SPECIALTY_AUTO_GRANT_END=Date.parse('2026-12-11T18:32:27Z');
function normalizePlantClaims(records){
 return Object.fromEntries(SPECIALTY_TRACKS.flatMap(({plant})=>{
  const r=records?.[plant];
  if(!validTime(r?.claimedAt))return [];
  return [[plant,{claimedAt:r.claimedAt,...(validTime(r.earnedAt)&&r.earnedAt<=r.claimedAt?{earnedAt:r.earnedAt}:{}),...(r.legacy===true?{legacy:true}:{})}]];
 }));
}
function mergePlantClaims(left,right){
 return Object.fromEntries(SPECIALTY_TRACKS.flatMap(({plant})=>{
  const l=left?.[plant],r=right?.[plant];
  if(!l&&!r)return [];
  const earnedDates=[l?.earnedAt,r?.earnedAt].filter(validTime);
  const claimedAt=Math.min(l?.claimedAt??Infinity,r?.claimedAt??Infinity);
  const earnedAt=Math.min(...earnedDates);
  return [[plant,{claimedAt,...(earnedAt<=claimedAt?{earnedAt}:{}),...(l?.legacy||r?.legacy?{legacy:true}:{})}]];
 }));
}
export function gardenPlantRewards(data,ledger=normalize(data?.settings?.garden),counts=specialtyCounts(data)){
 const dates=specialtyMilestoneDates(data,counts);
 const potted=new Map();
 for(const {id,at} of Object.values(ledger.potted))if(id)potted.set(id,Math.min(potted.get(id)??Infinity,at));
 return SPECIALTY_TRACKS.map(track=>{
  const earnedAt=dates[track.id],claim=ledger.plantClaims?.[track.plant],pottedAt=potted.get(track.plant);
  const legacy=!claim&&(validTime(earnedAt)&&earnedAt<=SPECIALTY_AUTO_GRANT_END||validTime(pottedAt));
  const eligible=(counts[track.id]||0)>=SPECIALTY_TARGET;
  const owned=!!claim||legacy;
  return {...track,awardId:'esp-'+track.id,earnedAt:claim?.earnedAt??earnedAt,
   claimedAt:claim&&!claim.legacy?claim.claimedAt:undefined,legacy:legacy||claim?.legacy===true,owned,pending:eligible&&!owned};
 });
}
export const gardenPlantDate=at=>validTime(at)?new Intl.DateTimeFormat('es-PE',{dateStyle:'medium',timeZone:'America/Lima'}).format(at):'';

function normalize(x){
 const bought={},potted={};
 for(const [id,record] of Object.entries(x?.bought||{})){
  const proof=purchaseOf(id,record);
  if(proof)bought[id]=typeof record==='number'?record:proof;
 }
 for(const [key,p] of Object.entries(x?.potted||{}).slice(0,1000))
  if(/^(enam|crimed|library)::/.test(key)&&key.length<=512&&validTime(p?.at)&&(p.id===null||byId.has(p.id)))potted[key]={id:p.id,at:p.at};
 const duelEarned=duelCoins(x?.duelEarned);
 const scenes=normalizeScenes(x?.scenes);
 const studyStars=studyStarRecords(x?.studyStars);
 const retained=retainedEarned(x?.retainedEarned),plantClaims=normalizePlantClaims(x?.plantClaims);
 return {bought,potted,...(Object.keys(plantClaims).length?{plantClaims}:{}),...(Object.keys(duelEarned).length?{duelEarned}:{}),...(scenes?{scenes}:{}),...(Object.keys(studyStars).length?{studyStars}:{}),...(retained.length?{retainedEarned:retained}:{})};
}
function normalizeScenes(x){
 const bought={};
 for(const [id,r] of Object.entries(x?.bought||{})){const proof=scenePurchase(id,r);if(proof)bought[id]=proof;}
 const e=x?.equipped,equipped=sceneById.has(e?.id)&&validTime(e?.at)?{id:e.id,at:e.at}:null;
 return Object.keys(bought).length||equipped?{bought,...(equipped?{equipped}:{})}:null;
}
function mergeScenes(a,b){
 const bought={};
 for(const id of [...new Set([...Object.keys(a?.bought||{}),...Object.keys(b?.bought||{})])].sort()){
  const l=a?.bought?.[id],r=b?.bought?.[id];
  bought[id]=!r||l&&l.at>=r.at?l:r;
 }
 const l=a?.equipped,r=b?.equipped;
 const equipped=!r||l&&(l.at>r.at||l.at===r.at&&l.id>=r.id)?l:r;
 return normalizeScenes({bought,equipped});
}
export function mergeGardenNursery(a,b){
 if(!a&&!b)return undefined;
 const left=normalize(a),right=normalize(b),bought={},potted={};
 for(const id of [...new Set([...Object.keys(left.bought),...Object.keys(right.bought)])].sort()){
  const l=left.bought[id],r=right.bought[id];
  const a=purchaseOf(id,l),b=purchaseOf(id,r);
  bought[id]=!b||a&&(a.at>b.at||a.at===b.at&&a.price<=b.price)?l:r;
 }
 for(const key of [...new Set([...Object.keys(left.potted),...Object.keys(right.potted)])].sort().slice(0,1000)){
  const l=left.potted[key],r=right.potted[key];
  potted[key]=!r||l&&(l.at>r.at||l.at===r.at&&String(l.id)>String(r.id))?l:r;
 }
 const duelEarned=mergeDuelCoins(left.duelEarned,right.duelEarned);
 const scenes=mergeScenes(left.scenes,right.scenes);
 const studyStars=mergeStudyStars(left.studyStars,right.studyStars);
 const retainedEarned=mergeRetainedEarned(left.retainedEarned,right.retainedEarned);
 const plantClaims=mergePlantClaims(left.plantClaims,right.plantClaims);
 return {bought,potted,...(Object.keys(plantClaims).length?{plantClaims}:{}),...(Object.keys(duelEarned).length?{duelEarned}:{}),...(scenes?{scenes}:{}),...(Object.keys(studyStars).length?{studyStars}:{}),...(retainedEarned.length?{retainedEarned}:{})};
}

export function addGardenDuelRewards(data,rewards){
 if(!Array.isArray(rewards)||!rewards.length)return data;
 const prior=data.settings.garden;
 const incoming=Object.fromEntries(rewards.filter(r=>r&&typeof r.id==='string').map(({id,...r})=>[id,r]));
 const saved=mergeGardenNursery(prior,{duelEarned:incoming});
 if(JSON.stringify(saved.duelEarned||{})===JSON.stringify(mergeDuelCoins(prior?.duelEarned)))return data;
 return {...data,settings:{...data.settings,garden:saved}};
}

export function firstGardenStudyCoins(attempts=[]){
 const first=new Map();
 for(const a of attempts){
  const at=Date.parse(a.at);
  if(!a.questionId||!cleanGardenHit(a)||!validTime(at))continue;
  const prior=first.get(a.questionId);
  if(!prior||at<prior.at||at===prior.at&&String(a.id||'')<String(prior.id||''))first.set(a.questionId,{...a,at});
 }
 return first;
}
// A finished or saved garden session credits actual correct answers, even
// for an already-covered plot; skipped questions never become attempts.
export function markGardenReinforcement(data,ids){
 const selected=new Set(ids);
 if(!selected.size)return data;
 let changed=false;
 const attempts=(data.attempts||[]).map(a=>{
  if(!selected.has(a.id)||!cleanGardenHit(a)||a.gardenReinforcement===true)return a;
  changed=true;return {...a,gardenReinforcement:true};
 });
 return changed?{...data,attempts}:data;
}
export function gardenStudyRewardEntries(attempts){
 const entries=new Map();
 for(const a of firstGardenStudyCoins(attempts).values()){
  if(a.gardenGrowth!==false)entries.set(a.id||a.questionId,{...a,coins:1});
 }
 for(const round of gardenWaterRounds(attempts)){
  for(const hit of round.hits){
   // Credit a successful round once, on its final answer, without paying twice for a first hit.
   if(!entries.has(hit.id))entries.set(hit.id,{...hit,at:round.at,coins:1});
  }
 }
 // The attempt ID is unique; never pay twice if the same answer also advanced the plot.
 for(const a of attempts||[]){
  if(a.gardenReinforcement!==true||!a.id||!a.questionId||entries.has(a.id)||!cleanGardenHit(a))continue;
  const at=Date.parse(a.at);
  if(validTime(at))entries.set(a.id,{...a,at,coins:1});
 }
 return [...entries.values()];
}
export function gardenReviewEarnings(attempts,retained){
 const corrections=errorReviewRewardEntries(attempts,retained);
 const correctionAttempts=new Set(corrections.map(r=>r.attemptId));
 const archived=new Set((retained||[]).map(r=>r.id));
 // One answer can correct an error and advance its plant, but earns only one base coin.
 const study=gardenStudyRewardEntries(attempts).filter(r=>!correctionAttempts.has(r.id)&&
  !(r.errorCoinRound&&archived.has('error-review:'+r.questionId)));
 return {study,corrections};
}
export function gardenWallet(data){
 const ledger=normalize(data?.settings?.garden);
 const retained=retainedEarned(ledger.retainedEarned);
 const {study:fromStudy,corrections:fromErrorReview}=gardenReviewEarnings(data?.attempts,retained);
 const fromDuels=Object.values(ledger.duelEarned||{});
 const fromStars=gardenStarRewardEntries(ledger.studyStars,data?.attempts).filter(r=>r.coins>0);
 const retainedIds=new Set(retained.map(r=>r.id));
 const currentStudy=fromStudy.filter(r=>!retainedIds.has(r.id||r.questionId));
 const currentStars=fromStars.filter(r=>!retainedIds.has(r.id));
 const counts=specialtyCounts(data),plantRewards=gardenPlantRewards(data,ledger,counts);
 const earnedAt=[...currentStudy,...fromDuels,...currentStars,...fromErrorReview,...retained].sort((a,b)=>a.at-b.at),owned=new Set([...free.map(x=>x.id),...plantRewards.filter(r=>r.owned).map(r=>r.plant)]);
 let cursor=0,unlockedBalance=0,spent=0;
 const scenes=new Set(['clasico']);
 const atelierOwned=new Set([...FREE_SCULPTURES.map(id=>'sculpture:'+id),'scene:marmol']);
 const nameplateLedger=mergeNameplates(data?.settings?.nameplates),nameplates=new Set();
 const receipts=[
  ...Object.entries(nameplateLedger?.bought||{}).map(([nameplate,at])=>({id:'nameplate:'+nameplate,nameplate,at,price:NAMEPLATE_PRICE})),
  ...Object.entries(ledger.bought).map(([id,record])=>({id,...purchaseOf(id,record)})),
  ...Object.entries(ledger.scenes?.bought||{}).map(([id,record])=>({id:'scene:'+id,scene:id,...record})),
  ...Object.entries(normalizeAtelier(data?.settings?.atelier).bought).map(([key,record])=>({id:'atelier:'+key,key,...record})),
 ];
 for(const {id,scene,key,nameplate,at,price} of receipts.sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  while(cursor<earnedAt.length&&earnedAt[cursor].at<=at)unlockedBalance+=earnedAt[cursor++].coins;
  if(unlockedBalance-spent<price)continue; // Deterministic after concurrent purchases; never an overdraft.
  spent+=price;
  if(nameplate)nameplates.add(nameplate);else if(key)atelierOwned.add(key);else if(scene)scenes.add(scene);else owned.add(id);
 }
 const chosen=ledger.scenes?.equipped?.id;
 const studyTotal=currentStudy.reduce((n,r)=>n+r.coins,0),duelTotal=fromDuels.reduce((n,r)=>n+r.coins,0),starTotal=currentStars.reduce((n,r)=>n+r.coins,0),retainedTotal=retained.reduce((n,r)=>n+r.coins,0);
 return {owned,atelierOwned,nameplates,nameplateBadge:nameplates.has(nameplateLedger?.equipped?.id)?nameplateLedger.equipped.id:null,balance:studyTotal+duelTotal+starTotal+retainedTotal+fromErrorReview.reduce((n,r)=>n+r.coins,0)-spent,ledger,specialties:counts,plantRewards,scenes,scene:scenes.has(chosen)?chosen:'clasico'};
}
export function equippedGardenPlant(row,wallet){
 const chosen=wallet.ledger.potted[row?.key]?.id;
 if(wallet.owned.has(chosen))return chosen;
 // Sin elección: la parcela de una especialidad luce su planta de logro si ya se ganó.
 const field=specialtyOfTitle(row?.title),earned=field&&SPECIALTY_TRACKS.find(t=>t.id===field)?.plant;
 return earned&&wallet.owned.has(earned)?earned:defaultGardenPlant(row);
}

export function editGardenNursery(data,action,keySet,now=Date.now()){
 if(!validTime(now))throw Error('Fecha no válida.');
 const {owned,balance,ledger,plantRewards,scenes,scene}=gardenWallet(data);
 const species=byId.get(action.id);
 if(action.kind==='claim-plant'){
  const reward=plantRewards.find(r=>r.plant===action.id);
  if(reward?.owned)return data;
  if(!reward?.pending)throw Error('Primero cumple el requisito del logro.');
  const earnedAt=reward.earnedAt;
  ledger.plantClaims={...ledger.plantClaims,[reward.plant]:{claimedAt:Math.max(now,earnedAt??0),...(validTime(earnedAt)?{earnedAt}:{})}};
 }else if(action.kind==='buy'){
  if(!species?.price||species.earn)throw Error('Esta planta no está a la venta.');
  if(owned.has(species.id))return data;
  if(balance<species.price)throw Error('Todavía no tienes suficientes monedas de oro.');
  ledger.bought[species.id]={at:now,price:species.price};
 }else if(action.kind==='plant'){
  if(!keySet.has(action.key)||!/^(enam|crimed|library)::/.test(action.key)||action.key.length>512)throw Error('Esta parcela ya no está disponible.');
  if(action.id!==null&&(!species||!owned.has(species.id)))throw Error('Primero desbloquea esta planta.');
  const previous=ledger.potted[action.key];
  if(previous?.id===action.id)return data;
  ledger.potted[action.key]={id:action.id,at:Math.max(now,(previous?.at??-1)+1)};
 }else if(action.kind==='buy-scene'){
  const backdrop=sceneById.get(action.id);
  if(!backdrop?.price)throw Error('Este fondo no está a la venta.');
  if(scenes.has(backdrop.id))return data;
  if(balance<backdrop.price)throw Error('Todavía no tienes suficientes monedas de oro.');
  ledger.scenes={...ledger.scenes,bought:{...ledger.scenes?.bought,[backdrop.id]:{at:now,price:backdrop.price}}};
 }else if(action.kind==='equip-scene'){
  if(!scenes.has(action.id))throw Error('Primero desbloquea este fondo.');
  if(scene===action.id)return data;
  const previous=ledger.scenes?.equipped;
  ledger.scenes={bought:ledger.scenes?.bought||{},equipped:{id:action.id,at:Math.max(now,(previous?.at??-1)+1)}};
 }else throw Error('Acción desconocida.');
 return {...data,settings:{...data.settings,garden:mergeGardenNursery(ledger,null)}};
}
