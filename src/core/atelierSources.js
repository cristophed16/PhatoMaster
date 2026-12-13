import {mergeDuelMistakes} from './duelMistakes.js';
import {atelierSubject} from './atelierSubjects.js';
import {unansweredQuestions} from './scheduler.js';

// Keep a duel miss in the Atelier projection only. Never insert a competitive answer
// into the academic attempt log or replay it through FSRS.
const fingerprint=q=>JSON.stringify([q.prompt.trim(),[...q.options].map(s=>s.trim()).sort()]);
export function atelierSources(data){
 const entries=Object.entries(mergeDuelMistakes(data?.settings?.duelMistakes));
 if(!entries.length)return {data,duelAttempts:[],external:new Set()};
 const questions=new Map((data.questions||[]).map(q=>[q.id,q]));
 const exact=new Map(),external=new Set(),byId=new Map();
 for(const q of questions.values())if(typeof q.prompt==='string'&&q.options?.every(x=>typeof x==='string')){
  const key=fingerprint(q);
  exact.set(key,exact.has(key)?null:q.id);
 }
 for(const [id,row] of entries){
  if(data.settings?.crimedBankDisabled&&row.bank==='crimed')continue;
  const canonical=questions.has(id)?id:exact.get(fingerprint(row))||id;
  if(!questions.has(canonical)){
   questions.set(canonical,{id:canonical,prompt:row.prompt,options:row.options,answer:row.answer,images:[],originalExplanation:row.explanation,chapter:'duelo',chapterTitle:row.specialty||'Duelo',book:'Duelo',provenance:{label:'Duelo'}});
   external.add(canonical);
  }
  const old=byId.get(canonical);
  if(!old||row.at>old.at)byId.set(canonical,row);
 }
 return {data:external.size?{...data,questions:[...questions.values()]}:data,external,
  duelAttempts:[...byId].map(([questionId,row])=>({id:'taller-'+row.duel,questionId,at:new Date(row.at).toISOString(),correct:false,mode:'duel'}))};
}

export function atelierPractice(data,bank,specialty,limit){
 if(!(limit>0))return [];
 const errors=bank.records.filter(r=>atelierSubject(r.question)===specialty).sort((a,b)=>Number(b.dueDay!==null)-Number(a.dueDay!==null)||b.lastMissAt-a.lastMissAt);
 const posed=new Set(bank.records.map(r=>r.id));
 const fresh=unansweredQuestions(data).filter(q=>atelierSubject(q)===specialty&&!posed.has(q.id));
 // Alternate the pools; when either is empty, use the other without repeats.
 const ids=[];
 for(let i=0;ids.length<limit&&(fresh[i]||errors[i]);i++){
  if(fresh[i])ids.push(fresh[i].id);
  if(errors[i]&&ids.length<limit)ids.push(errors[i].id);
 }
 return ids;
}
