import {answeredQuestionIds} from './scheduler.js';
import {getErrorBank} from './errorBank.js';
import {categoryOf,ENAM_BANK} from './enam.js';
import {isCrimed} from './crimed.js';
import {clinicalTransferGroups} from '../content/clinical-transfer.js';

export const ENAM_SIMULATION='enam:simulation';
export const isEnamMini=value=>value?.scopeLabel?.startsWith('Miniensayo ENAM · ')===true;
const fold=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const verifiedEnam=q=>q?.provenance?.enamPractice!==true&&q?.provenance?.officialExam!==false&&(q?.provenance?.bank===ENAM_BANK||
 (q?.book===ENAM_BANK&&q.provenance?.label==='Biblioteca compartida'&&/^enam-[a-f0-9]{32}$/.test(q.id)));
const eligibleKey=q=>{
 const a=q?.provenance?.keyAssessment;
 return q&&Array.isArray(q.options)&&q.options.length>=2&&Number.isInteger(q.answer)&&
  q.answer>=0&&q.answer<q.options.length&&(!a||(!['ambiguous','historical','outdated','discrepancy'].includes(a.kind)
   &&(a.supportedOption==null||a.supportedOption===q.answer)));
};
const maxLimit=limit=>Number.isInteger(limit)?Math.max(0,Math.min(50,limit)):0;
function shuffled(items,random){
 const out=[...items];
 for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
function eligibleSimulation(data){
 const seen=answeredQuestionIds(data),questions=(data.questions||[]).filter(verifiedEnam);
 const used=new Set(questions.filter(q=>seen.has(q.id)).map(q=>fold(q.prompt))),ids=new Set();
 return questions.filter(q=>{
  const prompt=fold(q.prompt);
  if(seen.has(q.id)||ids.has(q.id)||used.has(prompt)||!prompt||!eligibleKey(q))return false;
  used.add(prompt);ids.add(q.id);return true;
 });
}
export const enamSimulationCount=data=>eligibleSimulation(data).length;

// Interleave broad areas, then specialties within each area. This is intentionally
// a mixed practice set, not a claim that this distribution matches an official exam.
export function buildEnamSimulation(data,{limit=20,previousFirst=null,random=Math.random}={}){
 const buckets=new Map(),questions=eligibleSimulation(data);
 for(const q of questions){
  const area=categoryOf(q)||'other',chapter=String(q.chapter||'other');
  const chapters=buckets.get(area)||new Map(),pool=chapters.get(chapter)||[];
  pool.push(q);chapters.set(chapter,pool);buckets.set(area,chapters);
 }
 const areas=shuffled(buckets.values(),random).map(chapters=>shuffled(chapters.values(),random).map(list=>shuffled(list,random)));
 const full=[];
 while(areas.length){
  const area=areas.shift(),pool=area.shift();
  full.push(pool.shift().id);
  if(pool.length)area.push(pool);
  if(area.length)areas.push(area);
 }
 if(full.length>1&&full[0]===previousFirst)[full[0],full[1]]=[full[1],full[0]];
 return full.slice(0,maxLimit(limit));
}

export function summarizeEnamSimulation(run,questions){
 if(run?.scope!==ENAM_SIMULATION||run.retry)return {sections:[],weakest:null,missing:0};
 const byId=new Map(questions.map(q=>[q.id,q])),groups=new Map();
 let missing=0;
 for(const a of run.answers||[]){
  const q=byId.get(a.questionId);
  if(!verifiedEnam(q)){missing++;continue;}
  const chapter=q.book+'::'+q.chapter;
  const row=groups.get(chapter)||{chapter,title:q.chapterTitle||'Sin clasificar',total:0,correct:0,misses:0,missedIds:[]};
  row.total++;
  if(a.correct)row.correct++;
  else {row.misses++;row.missedIds.push(a.questionId);}
  groups.set(chapter,row);
 }
 const sections=[...groups.values()].sort((a,b)=>b.misses-a.misses||a.correct/a.total-b.correct/b.total||a.title.localeCompare(b.title,'es'));
 return {sections,weakest:sections[0]?.misses?sections[0]:null,missing};
}

const curated=new Map(clinicalTransferGroups.flatMap(([concept,ids])=>ids.map(id=>[id,{concept,ids}])));
const bankOf=q=>verifiedEnam(q)?'enam':isCrimed(q)?'crimed':q.book;
const generic=/^(?:sin clasificar|sin tema|sin concepto|general|varios|otro[s]?|capitulo importado|medicina|cirugia|pediatria|psiquiatria|obstetricia|ginecologia|enam|crimed)$/;
const base=s=>String(s??'').split('¿')[0];
function pattern(q){return fold(base(q.prompt)).replace(/\b\d+(?: \d+)?\b/g,'#');}
function trigrams(stem){
 const words=stem.split(' '),out=new Set();
 for(let i=0;i+2<words.length;i++)out.add(words.slice(i,i+3).join(' '));
 return out;
}
function genuinelyDifferent(a,b){
 const x=pattern(a),y=pattern(b);
 // Changing only age, values, the wording of the lead-in, or punctuation is not a new case.
 if(x.length<50||y.length<50||x===y||x.includes(y)||y.includes(x))return false;
 const p=trigrams(x),q=trigrams(y);
 let same=0;for(const trigram of p)if(q.has(trigram))same++;
 return same/Math.min(p.size,q.size)<0.6;
}
function explicitLink(a,b){
 const concept=fold(a.concept),topic=fold(a.topic);
 return a.book===b.book&&a.chapter===b.chapter&&concept.length>=5&&topic.length>=5&&
  !generic.test(concept)&&concept!==fold(a.chapterTitle)&&concept===fold(b.concept)&&topic===fold(b.topic)&&
  (a.variantOf===b.id||b.variantOf===a.id||(a.variantOf&&a.variantOf===b.variantOf));
}

// Uses actual stored misses (including explicitly unrecalled written answers) and only fresh,
// genuinely different cases. Neither a shared specialty nor an exact key alone can create a link.
export function clinicalRevenge(data,{limit=5,bank,now=new Date(),timeZone}={}){
 const max=maxLimit(limit);
 if(!max)return [];
 const qs=data.questions||[],questions=new Map(qs.map(q=>[q.id,q])),variantsByParent=new Map();
 for(const q of qs)if(typeof q.variantOf==='string'&&q.variantOf){
  const variants=variantsByParent.get(q.variantOf)||[];
  variants.push(q);variantsByParent.set(q.variantOf,variants);
 }
 const seen=answeredQuestionIds(data),attempts=getErrorBank(data,{now,timeZone});
 const orderedById=new Map();
 for(const r of [...attempts.todayErrors,...attempts.due,...attempts.records])if(!orderedById.has(r.id))orderedById.set(r.id,r);
 const used=new Set(),usedGroups=new Set(),result=[];
 const seenStems=new Set(qs.filter(q=>seen.has(q.id)).map(q=>fold(base(q.prompt))));
 for(const r of orderedById.values()){
  const source=r.question,scope=bankOf(source),group=curated.get(source.id);
  if((bank&&scope!==bank)||!eligibleKey(source)||(group&&usedGroups.has(group)))continue;
  const linked=()=>[
   ...(variantsByParent.get(source.id)||[]),questions.get(source.variantOf),...(variantsByParent.get(source.variantOf)||[]),
  ].filter(candidate=>candidate&&explicitLink(source,candidate));
  const pool=group?group.ids.map(id=>questions.get(id)):linked();
  const next=pool.find(q=>q&&bankOf(q)===scope&&!seen.has(q.id)&&!used.has(q.id)&&q.id!==r.id&&
   eligibleKey(q)&&genuinelyDifferent(source,q)&&
   !seenStems.has(fold(base(q.prompt))));
  if(!next)continue;
  used.add(next.id);
  if(group)usedGroups.add(group);
  result.push({questionId:next.id,sourceId:r.id,concept:group?.concept||next.concept,bank:scope});
  if(result.length===max)break;
 }
 return result;
}
