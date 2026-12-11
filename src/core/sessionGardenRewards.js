import {buildProgressGarden,gardenPlotKey,gardenPriorities} from './progressGarden.js';
import {equippedGardenPlant,gardenReviewEarnings,gardenWallet} from './gardenNursery.js';
import {achievementsFor,studyMetrics} from './private-profile.js';

const valid=a=>Number.isFinite(Date.parse(a.at));
const simplify=(row,wallet)=>({key:row.key,title:row.title,bank:row.bank,stage:row.stage,covered:row.covered,total:row.total,wilted:row.wilted,needsWater:row.needsWater,id:equippedGardenPlant(row,wallet)});
const urgency=r=>r.wilted?'Riego urgente':r.needsWater?'Necesita agua':r.reassess?'Lista para madurar':r.overdue?'Por repasar':r.priority?'Refuerza este tema':r.covered?'Sigue cultivando':'Por sembrar';

// An announcement is read-only. Reopening a results page cannot grant any reward.
export function sessionGardenRewards(data,{attemptIds=[],runId=null,specialty=null}={},now=Date.now()){
 if(!data)return null;
 const ids=new Set(attemptIds),matches=a=>ids.has(a.id)||!!runId&&a.rapidRunId===runId;
 const attempts=(data.attempts||[]).filter(valid),runs=(data.rapidRuns||[]).filter(valid);
 const matched=attempts.filter(matches),run=runId?runs.find(r=>r.id===runId):null;
 if(!matched.length&&!run&&!specialty)return null;
 const end=Math.min(now,run?Date.parse(run.at):matched.length?Math.max(...matched.map(a=>Date.parse(a.at))):now);
 const after={...data,attempts:attempts.filter(a=>Date.parse(a.at)<=end),rapidRuns:runs.filter(r=>Date.parse(r.at)<=end)};
 const before={...after,attempts:after.attempts.filter(a=>!matches(a)),rapidRuns:after.rapidRuns.filter(r=>r.id!==runId)};
 const changedIds=new Set(matched.map(a=>a.questionId));
 for(const a of run?.answers||[])changedIds.add(a.questionId);
 const touched=new Set((data.questions||[]).filter(q=>changedIds.has(q.id)).map(gardenPlotKey));
 const wallet=gardenWallet(data),options={now:new Date(end)};
 const afterRows=buildProgressGarden(after,options);
 const old=new Map((touched.size?buildProgressGarden(before,options):[]).map(r=>[r.key,r]));
 const plots=afterRows.filter(r=>touched.has(r.key)).map(r=>{
  const prev=old.get(r.key);
  return {...simplify(r,wallet),priorStage:prev?.stage??0,added:Math.max(0,r.covered-(prev?.covered??0)),watered:r.lastWatered!=null&&r.lastWatered!==prev?.lastWatered};
 }).sort((a,b)=>(b.stage-b.priorStage)-(a.stage-a.priorStage)||b.added-a.added||Number(b.watered)-Number(a.watered));
 const liveRows=end===now?afterRows:buildProgressGarden(data,{now:new Date(now)});
 const candidates=liveRows.filter(r=>!touched.has(r.key)&&(r.priority>0||r.fresh.length>0));
 const priority=gardenPriorities(candidates,3);
 const preferred=candidates.filter(r=>!priority.includes(r)).sort((a,b)=>Number(b.title===specialty)-Number(a.title===specialty)||a.stage-b.stage||a.title.localeCompare(b.title,'es'));
 const suggestions=[...priority,...preferred].slice(0,3).map(r=>({...simplify(r,wallet),reason:urgency(r)}));
 const existing=new Set(achievementsFor(studyMetrics(before,end)).filter(a=>a.unlocked).map(a=>a.id));
 const achievements=matched.length||run?achievementsFor(studyMetrics(after,end)).filter(a=>a.unlocked&&!existing.has(a.id)).map(a=>({id:a.id,title:a.label})): [];
 const earnings=gardenReviewEarnings(after.attempts,wallet.ledger.retainedEarned);
 const correctionRewards=earnings.corrections.filter(r=>ids.has(r.attemptId));
 const coins=earnings.study.filter(a=>matches(a)).length+correctionRewards.reduce((sum,r)=>sum+r.coins,0);
 const errorStreakBonus=correctionRewards.reduce((sum,r)=>sum+r.bonus,0);
 const watering=matched.length===5&&matched.every(a=>a.gardenWater?.kind!=='bloom'&&a.gardenWater?.id&&a.gardenWater.id===matched[0].gardenWater.id);
 return {coins,...(errorStreakBonus?{errorStreakBonus}:{}),plots,suggestions,achievements,watering,attempted:run?.answers?.length??matched.length,right:run?.answers?.filter(a=>a.correct).length??matched.filter(a=>a.correct).length};
}
