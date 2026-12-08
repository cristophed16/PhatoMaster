import {isEnam} from './enam.js';

const cite=entry=>{
 try{
  if(typeof entry?.title!=='string'||!entry.title.trim()||typeof entry.url!=='string')return false;
  const u=new URL(entry.url);
  return u.protocol==='https:'&&!u.username&&!u.password&&u.pathname.length>1&&
   (u.hostname!=='pubmed.ncbi.nlm.nih.gov'||/^\/\d+\/?$/.test(u.pathname));
 }catch{return false;}
};
export const isOption=(q,i)=>Number.isInteger(i)&&i>=0&&i<(q?.options?.length||0);

// The printed key stays in the record. Override only an explicit, sourced adjudication
// with a single supported choice and evidence aligned to that choice. Not used by Duels.
export function studyAnswer(q){
 if(!q||!isEnam(q)||!/^enam-[a-f0-9]{32}$/.test(q.id))return q?.answer;
 const p=q.provenance,a=p?.keyAssessment,i=a?.supportedOption;
 const note=q.distractors?.[i];
 if(a?.kind!=='discrepancy'||a.bankAnswer!==q.answer||p.editorialReview?.status!=='reviewed'||
    !/^[a-f0-9]{64}$/i.test(p.editorialReview?.contentHash||'')||!isOption(q,i)||i===q.answer||
    typeof a.summary!=='string'||!a.summary.trim()||
    typeof q.originalExplanation!=='string'||!q.originalExplanation.trim()||
    typeof note!=='string'||!note.trim()||
    !Array.isArray(a.sources)||!a.sources.some(cite)||
    !Array.isArray(p.optionCitations?.[i])||!p.optionCitations[i].some(cite))return q.answer;
 return i;
}

export function recordedStudyAnswer(q,attempt){
 if(!attempt)return studyAnswer(q);
 return isOption(q,attempt.answerKey)?attempt.answerKey:q?.answer;
}
