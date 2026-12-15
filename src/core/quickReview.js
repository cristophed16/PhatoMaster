import {enamFrequencyFor} from './enam-frequency.js';
import {studyAnswer} from './studyAnswer.js';

function safeCitation(source){
 if(typeof source?.title!=='string'||!source.title.trim()||typeof source?.url!=='string')return null;
 try{const url=new URL(source.url);return url.protocol==='https:'&&!url.username&&!url.password&&url.hostname?{title:source.title,url:url.href}:null;}catch{return null;}
}

/** Build recall cards only from objectives with verified recurrence in official ENAM exams. */
export function buildQuickReviewCards(questions=[]){
 const rows=new Map();
 for(const question of questions){
  const frequency=enamFrequencyFor(question),options=question?.options;
  if(!frequency||!Array.isArray(options)||!options.length||!Number.isInteger(question.answer)||question.answer<0||question.answer>=options.length)continue;
  const supported=studyAnswer(question),assessment=question.provenance?.keyAssessment;
  if(!Number.isInteger(supported)||supported<0||supported>=options.length)continue;
  const sources=Array.isArray(assessment?.sources)?assessment.sources.map(safeCitation).filter(Boolean):[];
  const answerSources=Array.isArray(question.provenance?.optionCitations?.[supported])?question.provenance.optionCitations[supported].map(safeCitation).filter(Boolean):[];
  const evidenceKey=options[supported],bankKey=options[question.answer];
  const card={
   id:question.id,
   objective:frequency.objective,
   keyword:String(question.concept||question.topic||frequency.objective).trim(),
   chapter:String(question.chapterTitle||'ENAM').trim(),
   answer:String(evidenceKey||'').trim(),
   bankAnswer:String(bankKey||'').trim(),
   discrepancy:supported!==question.answer&&assessment?.kind==='discrepancy'&&assessment.bankAnswer===question.answer?{
    summary:String(assessment.summary||'').trim(),sources,
   }:null,
   note:String(question.addedExplanation||question.originalExplanation||'').trim(),
   answerSources,
   frequency:frequency.count,
   appearances:frequency.appearances,
  };
  const signature=[card.objective,card.answer.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('es')].join('|');
  const prior=rows.get(signature),score=row=>(row.note?.length||0)+(row.discrepancy?500:0)+row.answerSources.length*40;
  if(!prior||score(card)>score(prior))rows.set(signature,card);
 }
 return [...rows.values()].sort((a,b)=>b.frequency-a.frequency||a.keyword.localeCompare(b.keyword,'es')||a.id.localeCompare(b.id));
}
