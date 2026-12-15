import {answeredQuestionIds} from './scheduler.js';
import {studyableQuestions} from './studyableQuestions.js';
import {recurringConfusions} from './recurringConfusions.js';
import {isCrimed} from './crimed.js';

// Interleaved practice: alternate chapters the student has already started, plus fresh
// cases for confusions they keep making. It only builds a queue; answers are graded and
// scheduled exactly like any other exam-mode question (FSRS is not touched here).
export const INTERLEAVE_MIN_GROUPS=2;
const chapterKey=q=>q.book+'::'+q.chapter;

function shuffle(list,random){for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}

export function interleavedGroups(data,{now=new Date(),random=Math.random}={}){
 const seen=answeredQuestionIds(data),nowMs=+new Date(now);
 const pool=studyableQuestions(data.questions||[]).filter(q=>!isCrimed(q));
 const started=new Set(pool.filter(q=>seen.has(q.id)).map(chapterKey));
 const last=new Map();
 for(const attempt of data.attempts||[]){
  const at=Date.parse(attempt?.at),previous=last.get(attempt?.questionId);
  if(Number.isFinite(at)&&(!previous||at>=previous.at))last.set(attempt.questionId,{at,attempt});
 }
 const groups=new Map(),used=new Set();
 for(const confusion of recurringConfusions({...data,questions:pool}))if(confusion.missCount>=2&&confusion.queue.length){
  groups.set('confusion:'+confusion.id,{id:'confusion:'+confusion.id,label:confusion.label,kind:'confusion',items:confusion.queue.map(id=>({id,rank:0}))});
  for(const id of confusion.queue)used.add(id);
 }
 for(const q of pool){
  const key=chapterKey(q);
  if(!started.has(key)||used.has(q.id))continue;
  const card=data.cards?.[q.id],due=card&&Date.parse(card.dueAt)<=nowMs;
  // Due and last missed, then due, then never seen. Answered cards not yet due stay with FSRS.
  const rank=due?(last.get(q.id)?.attempt.correct===false?0:1):seen.has(q.id)?null:2;
  if(rank===null)continue;
  const group=groups.get(key)||{id:key,label:q.chapterTitle||'Capítulo '+q.chapter,kind:'chapter',items:[]};
  group.items.push({id:q.id,rank});groups.set(key,group);
 }
 for(const group of groups.values())group.items=shuffle(group.items,random).sort((a,b)=>a.rank-b.rank);
 return [...groups.values()];
}

export function buildInterleavedQueue(data,{limit=10,now,random=Math.random}={}){
 const groups=shuffle(interleavedGroups(data,{now,random}),random).map(g=>({...g,items:[...g.items]}));
 if(groups.length<INTERLEAVE_MIN_GROUPS)return [];
 const out=[];
 while(out.length<limit&&groups.some(g=>g.items.length)){
  for(const g of groups){if(out.length>=limit)break;const next=g.items.shift();if(next&&!out.includes(next.id))out.push(next.id);}
 }
 return out;
}
