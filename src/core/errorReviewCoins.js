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
 return out;
}
