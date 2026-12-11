export {DUEL_WINS_BADGE,FISCHER_BADGE,privateProfile,achievementsFor} from '../../server/social-profile-shape.js';
import {gardenWallet,GARDEN_SPECIES} from './gardenNursery.js';
import {SPECIALTY_TARGET,specialtyCounts} from './specialtyMastery.js';
export const signoutReturn='/?sesion=cerrada';
export const signoutHref='/signout-with-chatgpt?return_to='+encodeURIComponent(signoutReturn);

const dayOf=ms=>Math.floor((ms-5*3600000)/86400000); // Study calendar in Peru.
export function studyMetrics(data,now=Date.now(),surgeryCatalog=null){
 const history=data?.attempts||[];
 const asOf=dayOf(now),days=new Set(),seen=new Set(),solved=new Set(),missedAt=new Map(),solvedAt=new Map();
 let correct=0;
 for(const a of history){
  const time=Date.parse(a.at),id=a.questionId;
  if(a.correct===true){correct++;if(id)solved.add(id);}
  if(id){
   seen.add(id);
   if(Number.isFinite(time)){
    if(a.correct===true)solvedAt.set(id,Math.max(solvedAt.get(id)??-Infinity,time));
    if(a.correct===false)missedAt.set(id,Math.min(missedAt.get(id)??Infinity,time));
   }
  }
  const day=dayOf(time);
  if(Number.isSafeInteger(day)&&day<=asOf)days.add(day);
 }
 let bestStreak=0,streak=0,previous=null,run=0;
 for(const day of [...days].sort((a,b)=>a-b)){
  run=day===previous+1?run+1:1;previous=day;
  bestStreak=Math.max(bestStreak,run);
  if(day===asOf||day===asOf-1)streak=run;
 }
 let recovered=0;for(const [id,time] of missedAt)if((solvedAt.get(id)??-Infinity)>time)recovered++;
 const streakIds=new Set();let answerStreak=0;
 const ordered=history.map((attempt,index)=>({attempt,index,ms:Date.parse(attempt.at)||0}));
 if(ordered.some((a,i)=>i>0&&a.ms<ordered[i-1].ms))ordered.sort((a,b)=>a.ms-b.ms||a.index-b.index);
 for(const {attempt:a} of ordered){
  if(a.correct===false)streakIds.clear();
  else if(a.correct===true&&a.questionId){streakIds.add(a.questionId);answerStreak=Math.max(answerStreak,streakIds.size);}
 }
 const garden=data?.settings?.garden;
 const hasPlants=garden&&(Object.keys(garden.bought||{}).length||Object.keys(garden.plantClaims||{}).length||Object.keys(garden.potted||{}).length||garden.duelEarned);
 const specialties=specialtyCounts(data);
 const hasSpecialtyPlants=Object.values(specialties).some(count=>count>=SPECIALTY_TARGET);
 const owned=hasPlants||hasSpecialtyPlants?gardenWallet(data).owned:null;
 const plantsUnlocked=owned?GARDEN_SPECIES.filter(s=>(s.price>0||s.earn)&&owned.has(s.id)).length:0;
 let surgery;
 if(surgeryCatalog?.total>0){
  const canonical=new Set();
  for(const id of solved){const member=surgeryCatalog.localToCanonical.get(id);if(member)canonical.add(member);}
  surgery={total:surgeryCatalog.total,correct:canonical.size};
 }
 const runs=data?.rapidRuns||[];
 let strongRuns=0,perfectRuns=0;
 for(const run of runs){
  if(run.retry||!Array.isArray(run.answers)||run.answers.length<5)continue;
  const right=run.answers.filter(a=>a.correct===true).length;
  if(5*right>=4*run.answers.length)strongRuns++;
  if(right===run.answers.length)perfectRuns++;
 }
 return {attempts:history.length,correct,explored:seen.size,streak,bestStreak,sessions:runs.length,asOf,distinctCorrect:solved.size,activeDays:days.size,recovered,strongRuns,perfectRuns,answerStreak,plantsUnlocked,...(surgery?{surgery}:{}),...(Object.keys(specialties).length?{specialties}:{})};
}
export async function socialProfileRequest(body,{awards=false}={}){
 const r=await fetch('/api/social-profile'+(!body&&awards?'?logros=1':''),body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 const result=await r.json().catch(()=>null);
 if(!r.ok||!result){const e=new Error(result?.error||'No se pudo actualizar la visibilidad para amigos.');e.status=r.status;throw e;}
 return result;
}

// Dates come from the qualifying attempt, never from the day the card was opened.
export function rewardMilestoneDates(data,now=Date.now()){
 const dated=(value)=>{const ms=Date.parse(value);return Number.isFinite(ms)&&ms<=now?ms:null;};
 const perfect=(data?.rapidRuns||[]).filter(run=>!run.retry&&run.answers?.length>=5&&run.answers.every(x=>x.correct===true))
  .map(run=>dated(run.at)).filter(x=>x!==null).sort((a,b)=>a-b)[0];
 const previous=new Map(),corrected=new Set();let fifth;
 const attempts=(data?.attempts||[]).map(a=>({...a,ms:dated(a.at)})).filter(a=>a.questionId&&a.ms!==null).sort((a,b)=>a.ms-b.ms);
 for(const a of attempts){
  if(a.correct===false&&!previous.has(a.questionId))previous.set(a.questionId,a.ms);
  if(a.correct!==true||!(previous.get(a.questionId)<a.ms)||corrected.has(a.questionId))continue;
  corrected.add(a.questionId);
  if(corrected.size===5){fifth=a.ms;break;}
 }
 return {pleno:perfect===undefined?null:new Date(perfect).toISOString(),segunda:fifth===undefined?null:new Date(fifth).toISOString()};
}
