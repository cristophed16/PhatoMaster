import {stampGardenGrowth} from './gardenCare.js';
import {studyAnswer} from './studyAnswer.js';
import {ENGINE,answeredQuestionIds,retrievability,schedule,studyScopeQuestions} from './scheduler.js';

const sentenceSegmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('es',{granularity:'sentence'}):null;
// A preview is an excerpt of the reviewed rationale, not new clinical content.
export function briefRapidReason(note){
 if(typeof note!=='string')return '';
 const clean=note.trim().replace(/\s+/g,' ');
 if(!clean)return '';
 const parts=sentenceSegmenter?[...sentenceSegmenter.segment(clean)].map(x=>x.segment):[clean];
 let first='';
 for(const part of parts){
  first+=part;
  if(!/\b(?:p\.\s*ej|ej|aprox|p|ref|fig|tab)\.\s*$/iu.test(first))break;
 }
 return first.trim();
}

export function newRapidSession(queue,scope,label,now=Date.now(),id=crypto.randomUUID()){
 return {mode:'rapid',queue,index:0,runId:id,scope,scopeLabel:label,startedAt:new Date(now).toISOString(),elapsedMs:0,runningSince:now,enteredMs:0,picks:{},spent:{},pendingResults:false};
}
export function rapidRetryQueue(run,questions){
 const ids=new Set(questions.map(q=>q.id)),wrong=[...new Set(run.answers.filter(a=>!a.correct).map(a=>a.questionId))];
 const queue=wrong.filter(id=>ids.has(id));
 return {queue,missing:wrong.length-queue.length};
}
export function newRapidRetry(run,questions,now=Date.now(),id=crypto.randomUUID(),random=Math.random){
 const {queue,missing}=rapidRetryQueue(run,questions);
 if(!queue.length)return null;
 for(let i=queue.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]];}
 return {...newRapidSession(queue,run.scope,run.scopeLabel,now,id),retry:{
  rootId:run.retry?.rootId||run.id,parentId:run.id,round:(run.retry?.round||0)+1,
  omitted:(run.retry?.omitted||0)+missing,
 }};
}
export const rapidElapsed=(s,now=Date.now())=>(s.elapsedMs||0)+(s.runningSince==null?0:Math.max(0,now-s.runningSince));
export const pauseRapid=(s,now=Date.now())=>s?.mode==='rapid'&&s.runningSince!=null?{...s,elapsedMs:rapidElapsed(s,now),runningSince:null}:s;
export const resumeRapid=(s,now=Date.now())=>s?.mode==='rapid'&&s.runningSince==null&&!s.pendingResults?{...s,runningSince:now}:s;
export function clockText(ms){
 const seconds=Math.max(0,Math.floor(ms/1000));
 const pad=n=>String(n).padStart(2,'0');
 return seconds>=3600?`${Math.floor(seconds/3600)}:${pad(Math.floor(seconds/60)%60)}:${pad(seconds%60)}`:`${pad(Math.floor(seconds/60))}:${pad(seconds%60)}`;
}
export function moveRapid(s,index,now=Date.now()){
 if(index<0||index>=s.queue.length||index===s.index||s.pendingResults)return s;
 const id=s.queue[s.index],elapsed=rapidElapsed(s,now);
 return {...s,index,enteredMs:elapsed,spent:{...s.spent,[id]:(s.spent[id]||0)+Math.max(0,elapsed-s.enteredMs)},caseHighlights:null};
}
export function pickRapid(s,selected,now=Date.now()){
 if(s.pendingResults||s.runningSince==null)return s;
 const id=s.queue[s.index],elapsed=rapidElapsed(s,now),picks={...s.picks,[id]:selected};
 const next=s.queue.findIndex((q,i)=>i>s.index&&picks[q]==null);
 const outstanding=next>=0?next:s.queue.findIndex(q=>picks[q]==null);
 if(outstanding<0){
  return {...pauseRapid(s,now),picks,pendingResults:true,endedAt:new Date(now).toISOString(),spent:{...s.spent,[id]:(s.spent[id]||0)+Math.max(0,elapsed-s.enteredMs)}};
 }
 return moveRapid({...s,picks},outstanding,now);
}
export const rapidScore=run=>run?.answers?.length?Math.round(100*run.answers.filter(x=>x.correct).length/run.answers.length):null;
export function rapidHistory(runs=[]){return [...runs].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||b.id.localeCompare(a.id));}
export function previousRapid(run,runs){
 if(run.retry)return undefined;
 return rapidHistory(runs).find(r=>!r.retry&&r.id!==run.id&&r.scope===run.scope&&r.answers.length===run.answers.length&&Date.parse(r.at)<Date.parse(run.at));
}
export function mergeRapidRuns(a=[],b=[]){
 const runs=new Map(b.map(r=>[r.id,r]));for(const r of a)if(!runs.has(r.id))runs.set(r.id,r);
 return rapidHistory([...runs.values()]);
}
export function validateRapidRuns(runs){
 if(!Array.isArray(runs))return false;
 const seen=new Set();
 return runs.every(r=>{
  if(!r||typeof r.id!=='string'||!r.id||seen.has(r.id)||typeof r.scope!=='string'||typeof r.scopeLabel!=='string'||!Number.isFinite(Date.parse(r.at))||!Number.isFinite(r.elapsedMs)||r.elapsedMs<0||!Array.isArray(r.answers)||!r.answers.length||r.answers.length>50)return false;
  if(r.progress!==undefined&&!snapshotValid(r.progress))return false;
  if(r.retry!==undefined&&(!r.retry||typeof r.retry.rootId!=='string'||!r.retry.rootId||typeof r.retry.parentId!=='string'||!r.retry.parentId||r.retry.parentId===r.id||r.retry.rootId===r.id||!Number.isSafeInteger(r.retry.round)||r.retry.round<1||!Number.isSafeInteger(r.retry.omitted)||r.retry.omitted<0))return false;
  const ids=new Set();seen.add(r.id);
  return r.answers.every(a=>{
   if(!a||typeof a.questionId!=='string'||ids.has(a.questionId)||![a.selected,a.key].every(x=>Number.isInteger(x)&&x>=0&&x<10)||a.correct!==(a.selected===a.key)||typeof a.selectedText!=='string'||typeof a.keyText!=='string')return false;
   ids.add(a.questionId);return true;
  });
 });
}
const snapshotValid=value=>value&&[value.before,value.after,value.total].every(n=>Number.isSafeInteger(n)&&n>=0)&&value.before<=value.after&&value.after<=value.total;
function progressSnapshot(data,run,seen){
 const scope=run.scope==='enam:simulation'?'enam:all':run.scope;
 const ids=new Set(studyScopeQuestions(data.questions,scope).map(q=>q.id));
 // Retain answered cards from old scopes or a renamed chapter.
 for(const answer of run.answers)ids.add(answer.questionId);
 const after=new Set(seen);for(const answer of run.answers)after.add(answer.questionId);
 const count=set=>[...ids].reduce((n,id)=>n+(set.has(id)?1:0),0);
 return {before:count(seen),after:count(after),total:ids.size};
}
export function rapidCompletionProgress(data,run){
 if(snapshotValid(run.progress))return run.progress;
 const cutoff=Date.parse(run.at);
 const previous={attempts:(data.attempts||[]).filter(a=>a.rapidRunId!==run.id&&Date.parse(a.at)<cutoff),
  rapidRuns:(data.rapidRuns||[]).filter(r=>r.id!==run.id&&Date.parse(r.at)<cutoff),
  cards:Object.fromEntries(Object.entries(data.cards||{}).filter(([,card])=>Date.parse(card?.lastReviewAt)<cutoff))};
 return progressSnapshot(data,run,answeredQuestionIds(previous));
}

export async function finishRapid(data,s){
 const old=(data.rapidRuns||[]).find(r=>r.id===s.runId);
 if(old)return {data,run:old,already:true};
 if(!s.pendingResults||!s.queue.length||new Set(s.queue).size!==s.queue.length||s.queue.some(id=>s.picks[id]==null))throw Error('Responde todas las preguntas para ver el resultado.');
 const questions=new Map(data.questions.map(q=>[q.id,q])),answers=[],attempts=[],cards={...data.cards};
 const seen=new Set(data.attempts.map(a=>a.questionId));
 const now=new Date(s.endedAt);
 for(const id of s.queue){
  const q=questions.get(id),selected=s.picks[id];
  if(!q||!Number.isInteger(selected)||selected<0||selected>=q.options.length)throw Error('Una pregunta de esta sesión ya no está disponible.');
  const key=studyAnswer(q),correct=selected===key,rating=correct?3:1;
  const before=cards[id],result=await schedule(before,id,rating,data.settings.retention,now);
  answers.push({questionId:id,selected,key,correct,selectedText:q.options[selected],keyText:q.options[key]});
  attempts.push({id:s.runId+':'+id,rapidRunId:s.runId,questionId:id,at:s.endedAt,mode:'exam',answerText:'',reasoning:'',confidence:null,selected,correct,answerKey:key,written:null,rating,
   seconds:(s.spent[id]||0)/1000,firstSeen:!seen.has(id),predictedRetrievabilityBefore:await retrievability(before,now,data.settings.retention),engine:ENGINE,retention:data.settings.retention,revlog:result.revlog});
  cards[id]=result.card;
 }
 const run={id:s.runId,scope:s.scope,scopeLabel:s.scopeLabel,at:s.endedAt,elapsedMs:s.elapsedMs,answers,...(s.retry?{retry:{...s.retry}}:{})};
 run.progress=progressSnapshot(data,run,answeredQuestionIds(data));
 return {data:{...data,cards,attempts:[...data.attempts,...stampGardenGrowth(data,attempts)],rapidRuns:mergeRapidRuns([run],data.rapidRuns)},run,already:false};
}
