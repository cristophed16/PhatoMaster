import {advanceGardenStreak} from '../../server/garden-reward-rules.js';

const rewardPrefix='error-review:';

// A saved attempt is the source of truth. Reopening a summary cannot credit coins.
export function errorReviewRewardEntries(attempts=[],retained=[]){
 const claimed=new Set(retained.filter(r=>r.id.startsWith(rewardPrefix)).map(r=>r.id));
 const rows=[];
 for(const a of attempts){
  const round=a.errorCoinRound,at=Date.parse(a.at);
  if(typeof round!=='string'||!round||typeof a.questionId!=='string'||!a.questionId||!Number.isFinite(at))continue;
  rows.push({a,at,round});
 }
 // Resolve duplicate corrections across devices in the same deterministic order.
 rows.sort((x,y)=>x.at-y.at||String(x.a.id).localeCompare(String(y.a.id)));
 const streaks=new Map(),out=[];
 for(const {a,at,round} of rows){
  const id=rewardPrefix+a.questionId,eligible=a.correct===true&&!claimed.has(id);
  const {streak,bonus}=advanceGardenStreak(streaks.get(round)||0,0,eligible);
  streaks.set(round,streak);
  if(!eligible)continue;
  claimed.add(id);
  out.push({id,attemptId:a.id,questionId:a.questionId,round,at,coins:1+bonus,bonus});
 }
 // Library reevaluation records the result on the original attempt, so the
 // correction earns one practical coin once per question, never per render.
 const recovered=[...(attempts||[])].filter(a=>a.reevaluationResult==='recovered'&&typeof a.questionId==='string'&&a.questionId&&Number.isFinite(Date.parse(a.at))).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||String(a.id).localeCompare(String(b.id)));
 for(const a of recovered){
  const id=rewardPrefix+a.questionId;if(claimed.has(id))continue;
  const at=Date.parse(a.at);claimed.add(id);out.push({id,attemptId:a.id,questionId:a.questionId,round:null,at,coins:1,bonus:0});
 }
 out.sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
 return out;
}
