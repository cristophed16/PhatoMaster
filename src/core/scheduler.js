import {studyableQuestions} from './studyableQuestions.js';
import {matchesEnamFilter} from './enam.js';
import {CRIMED_CASES,isCrimed,matchesCrimedFilter} from './crimed.js';
import {DefaultScheduler} from 'ts-fsrs';
export const ENGINE={library:'ts-fsrs',version:'6.0.1',model:'FSRS-6',weights:'default',fuzz:false};
const schedulers=new Map();
export async function scheduler(retention=.9){if(!Number.isFinite(retention)||retention<.8||retention>.97)throw new Error('Retención fuera del rango 80–97 %.');if(!schedulers.has(retention))schedulers.set(retention,DefaultScheduler({version:'FSRS-6',desiredRetention:retention,enableFuzz:false,enableShortTerm:true,learningSteps:['1m','10m'],relearningSteps:['10m']}));return schedulers.get(retention);}
export function hydrate(c){return{...c,dueAt:new Date(c.dueAt),lastReviewAt:c.lastReviewAt?new Date(c.lastReviewAt):null};}
export async function schedule(card,id,rating,retention=.9,now=new Date()){if(![1,2,3,4].includes(rating))throw new Error('Calificación FSRS inválida.');const s=await scheduler(retention);return s.review({card:card?hydrate(card):s.newCard({cardId:id,now}),grade:rating,now});}
export async function retrievability(card,now=new Date(),retention=.9){if(!card?.lastReviewAt)return null;const s=await scheduler(retention);return s.model.forgettingCurve(card,Math.max(0,(now-new Date(card.lastReviewAt))/86400000));}
export function permittedRating(correct,written,mode,rating){if(!correct||(mode!=='exam'&&written==='no'))return 1;if(mode!=='exam'&&written==='partial')return Math.min(rating,2);return rating;}
function shuffle(list,random){
 for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}
 return list;
}
const belongsTo=(q,chapter)=>isCrimed(q)?matchesCrimedFilter(q,chapter):chapter==='all'||matchesEnamFilter(q,chapter)||q.book+'::'+q.chapter===chapter||q.chapter===chapter;
export const studyScopeQuestions=(questions,chapter='all')=>questions.filter(q=>belongsTo(q,chapter));

// Count registered answers regardless of mode, correctness, or the next review date.
export function answeredQuestionIds(data){
 const seen=new Set((data.attempts||[]).map(a=>a.questionId));
 for(const run of data.rapidRuns||[])for(const a of run.answers||[])seen.add(a.questionId);
 for(const [id,card] of Object.entries(data.cards||{}))if(card?.lastReviewAt||card?.reps>0||card?.repetitions>0||card?.lapses>0)seen.add(id);
 return seen;
}
export function unansweredQuestions(data,chapter='all'){
 const seen=answeredQuestionIds(data);
 return studyableQuestions(data.questions).filter(q=>belongsTo(q,chapter)&&!seen.has(q.id));
}
export function answeredQuestions(data,chapter='all'){
 const seen=answeredQuestionIds(data);
 return studyableQuestions(data.questions).filter(q=>belongsTo(q,chapter)&&seen.has(q.id));
}
export function buildRepeatQueue(data,options={}){
 return buildQueue({...data,questions:answeredQuestions(data,options.chapter),cards:{}},options);
}
export function buildNewQueue(data,options={}){
 const questions=unansweredQuestions(data,options.chapter);
 return buildQueue({...data,questions,cards:{}},options);
}

export function buildQueue(data,{chapter='all',mode='written',limit=10,now=new Date(),random=Math.random,previousFirst=null}={}){
 const last=new Map(data.attempts.map(a=>[a.questionId,a]));
 const qs=data.questions.filter(q=>belongsTo(q,chapter)&&(mode!=='errors'||(last.has(q.id)&&(!last.get(q.id).correct||last.get(q.id).written==='no'))));
 if(chapter===CRIMED_CASES)return qs.sort((a,b)=>a.number-b.number).slice(0,Math.max(0,limit)).map(q=>q.id);
 const exam=mode==='exam'||mode==='rapid';
 const pools=[[],[],[],[]];
 for(const q of qs){
  const card=data.cards[q.id];
  const priority=exam?0:card&&new Date(card.dueAt)<=now?(!last.get(q.id)?.correct?0:1):card?3:2;
  pools[priority].push(q);
 }
 for(const pool of pools)shuffle(pool,random);
 const out=[];
 const firstPool=pools.find(p=>p.length);
 // A lone priority card may be second rather than forcing the same opener again.
 if(limit>0&&firstPool?.length===1&&firstPool[0].id===previousFirst){
  const alternate=pools.find(p=>p!==firstPool&&p.some(q=>q.id!==previousFirst));
  if(alternate)out.push(alternate.splice(alternate.findIndex(q=>q.id!==previousFirst),1)[0]);
 }
 for(const pool of pools){
  while(pool.length&&out.length<limit){
   let index=!out.length&&pool.length>1?pool.findIndex(q=>q.id!==previousFirst):exam?0:pool.findIndex(q=>q.topic!==out.at(-1)?.topic);
   if(index<0)index=0;
   out.push(pool.splice(index,1)[0]);
  }
 }
 return out.map(q=>q.id);
}
export function groups(data){const m=new Map();for(const q of data.questions){const key=q.book+'::'+q.chapter;if(!m.has(key))m.set(key,{key,book:q.book,chapter:q.chapter,title:q.chapterTitle,questions:[]});m.get(key).questions.push(q);}return [...m.values()];}
