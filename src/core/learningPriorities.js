import {scheduler,hydrate} from './scheduler.js';
import {reviewDay} from './errorBank.js';

export const DEFAULT_GARDEN_WILT={priorityCount:2,retentionGap:.15};
const confidenceOf=attempt=>{
 const level=attempt?.retrospectiveConfidence;
 if(level==='verySure'||level==='sure'||level==='hesitant')return level;
 const value=attempt?.confidence;
 return Number.isFinite(value)?value>=80?'verySure':value<=40?'hesitant':'sure':null;
};

// Estimate current retrievability with the same FSRS forgetting curve and desired
// retention already used by the scheduler. This does not schedule or mutate cards.
export async function estimateRetrievability(cards,retention=.9,now=new Date()){
 const fsrs=await scheduler(retention),time=+new Date(now),out={};
 for(const [id,card] of Object.entries(cards||{})){
  if(!card?.lastReviewAt)continue;
  const elapsed=Math.max(0,(time-new Date(card.lastReviewAt))/86_400_000);
  out[id]=fsrs.model.forgettingCurve(hydrate(card),elapsed);
 }
 return out;
}

// Shared deterministic learning-needs view for the Garden and future Museum.
// Confidence is a secondary signal and never changes an FSRS card or rating.
export function buildLearningPriorities(data,{now=new Date(),retentionEstimates={},errorBanks=[],targetRetention=data?.settings?.retention??.9}={}){
 const time=+new Date(now),today=reviewDay(now),latest=new Map();
 for(const attempt of data?.attempts||[]){
  const at=Date.parse(attempt.at),prior=latest.get(attempt.questionId);
  if(!Number.isFinite(at)||at>time||prior&&prior.at>at)continue;
  latest.set(attempt.questionId,{...attempt,at});
 }
 const errors=new Map();
 for(const bank of errorBanks)for(const item of bank?.records||[]){
  const prior=errors.get(item.id);
  if(!prior||item.misses>prior.misses||item.lastMissAt>prior.lastMissAt)errors.set(item.id,item);
 }
 const byId=new Map();
 for(const question of data?.questions||[]){
  const id=question.id,attempt=latest.get(id),record=errors.get(id),card=data.cards?.[id],confidence=confidenceOf(attempt);
  const activeError=!!record&&(!!record.dueDay||record.lastMissDay===today&&!record.todayRetried);
  const highConfidenceError=activeError&&attempt?.correct===false&&confidence==='verySure';
  const recurrentError=activeError&&(record.misses||0)>1;
  const currentRetention=Number.isFinite(retentionEstimates[id])?retentionEstimates[id]:null;
  const lowRetention=currentRetention!==null&&currentRetention<targetRetention;
  const due=!!card?.dueAt&&Number.isFinite(Date.parse(card.dueAt))&&Date.parse(card.dueAt)<=time;
  const fragileCorrect=attempt?.correct===true&&confidence==='hesitant';
  const reasons=[];
  if(highConfidenceError)reasons.push('high-confidence-error');
  if(recurrentError)reasons.push('recurrent-error');
  if(lowRetention)reasons.push('low-retention');
  if(activeError)reasons.push('unresolved-error');
  if(due)reasons.push('fsrs-due');
  if(fragileCorrect)reasons.push('low-confidence-correct');
  const priority=highConfidenceError?0:recurrentError?1:lowRetention?2:activeError?3:due?4:fragileCorrect?5:Infinity;
  if(priority!==Infinity)byId.set(id,{id,priority,reasons,confidence,currentRetention,targetRetention,
   highConfidenceError,recurrentError,lowRetention,activeError,due,fragileCorrect,
   overdueMs:due?time-Date.parse(card.dueAt):0,misses:record?.misses||0});
 }
 return byId;
}

export function sortLearningPriorities(items){
 return [...items].sort((a,b)=>a.priority-b.priority||b.overdueMs-a.overdueMs||
  (a.currentRetention??1)-(b.currentRetention??1)||b.misses-a.misses||a.id.localeCompare(b.id));
}

// These are adjustable product heuristics, not scientifically validated cutoffs.
export function gardenWilted(needs,{targetRetention=.9,config={}}={}){
 const priorityCount=Math.max(1,Math.floor(config.priorityCount||DEFAULT_GARDEN_WILT.priorityCount));
 const gap=Number.isFinite(config.retentionGap)?Math.max(0,Math.min(.5,config.retentionGap)):DEFAULT_GARDEN_WILT.retentionGap;
 const critical=needs.filter(item=>item.highConfidenceError||item.recurrentError).length;
 const degraded=needs.some(item=>item.currentRetention!==null&&item.currentRetention<targetRetention-gap);
 return critical>=priorityCount||degraded;
}
