import {isMissedAttempt} from './errorReasons.js';

// Garden-only space for consolidation. The stored FSRS date and grades are
// untouched; if FSRS asks for a longer interval, the Garden honours it.
export const GARDEN_CONFIDENT_PAUSE=86_400_000;
export const isGardenStudy=session=>!!(session?.gardenStudy||session?.gardenReview||session?.gardenWater);
export const usesStudyScene=session=>!!session&&session.mode!=='rapid'&&!session.duel&&(session.fromLibrary===true||isGardenStudy(session));

export function gardenProtectedQuestions(data,now=Date.now()){
 const latest=new Map();
 const put=(id,at,correct,confident,source)=>{
  const ms=Date.parse(at),previous=latest.get(id);
  if(!id||!Number.isFinite(ms)||ms>now||previous&&(previous.ms>ms||previous.ms===ms&&(previous.source>source||previous.source===source&&previous.correct===false)))return;
  latest.set(id,{ms,correct,confident,source});
 };
 for(const run of data?.rapidRuns||[])for(const answer of run.answers||[]){
  if(typeof answer.correct==='boolean')put(answer.questionId,run.at,!isMissedAttempt(answer),false,0);
 }
 for(const attempt of data?.attempts||[]){
  const level=attempt.retrospectiveConfidence;
  const confident=level!=null?level==='verySure':Number.isFinite(attempt.confidence)&&attempt.confidence>=80;
  if(typeof attempt.correct==='boolean'||isMissedAttempt(attempt)){
   put(attempt.questionId,attempt.at,attempt.correct===true&&!isMissedAttempt(attempt)&&attempt.written!=='partial',confident,1);
  }
  if(attempt.reevaluationResult==='recovered'){
   put(attempt.questionId,attempt.reevaluatedAt,true,attempt.reevaluationConfidence==='verySure',2);
  }
 }
 const protectedUntil=new Map();
 for(const [id,row] of latest)if(row.correct&&row.confident){
  const due=Date.parse(data.cards?.[id]?.dueAt),until=Math.max(row.ms+GARDEN_CONFIDENT_PAUSE,Number.isFinite(due)?due:0);
  if(until>now)protectedUntil.set(id,until);
 }
 return protectedUntil;
}

// A paused queue may have been generated before a later success synced from
// elsewhere. Revalidate only unsubmitted items and leave past answers intact.
export function refreshGardenSession(session,protectedUntil,savedAttempts=[]){
 const unchanged={session,done:false};
 if(!isGardenStudy(session)||!protectedUntil.size)return unchanged;
 const method=session.learning;
 const reevaluation=method?.phase==='reevaluation';
 const queue=reevaluation?method.gardenRetryQueue||method.errors:session.queue;
 const index=reevaluation?method.reevaluationIndex:session.index;
 if(!queue?.[index])return unchanged;
 const current=queue[index];
 const alreadyAnswered=reevaluation?!!method.reevaluation[current]:!!(method?.initial?.[current]||savedAttempts.some(a=>a.id===session.attemptId&&a.questionId===current));
 const from=index+(alreadyAnswered?1:0);
 const next=[...queue.slice(0,from),...queue.slice(from).filter(id=>!protectedUntil.has(id))];
 if(next.length===queue.length)return unchanged;
 const reset=current===next[index]?{}:{stage:'options',selected:null,answerText:'',reasoning:'',confidence:null,written:null,seconds:0,caseHighlights:null,highlightActive:false};
 return {session:reevaluation?{...session,...reset,learning:{...method,gardenRetryQueue:next}}:{...session,...reset,queue:next},done:index>=next.length};
}
