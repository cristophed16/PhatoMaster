import {answeredQuestionIds} from './scheduler.js';

const fold=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const delayedKeys=new Set(['ambiguous','historical','outdated','discrepancy']);
const sourceURL=value=>Array.isArray(value)?value.some(sourceURL):typeof value?.url==='string'&&/^https:\/\//i.test(value.url);
const reviewed=q=>{
 const provenance=q?.provenance,assessment=provenance?.keyAssessment;
 return [provenance?.optionCitations,provenance?.optionSources].some(sourceURL)&&
  (!assessment||(!delayedKeys.has(assessment.kind)&&(assessment.supportedOption==null||assessment.supportedOption===q.answer)));
};
const normalizeStem=q=>fold(q.prompt).replace(/\b\d+\b/g,'#');
// Exact aliases keep a mention inside another answer ("descartar ...", "X o Y") from
// being read as the learner's clinical choice. The testing metrics pair accepts an
// explicitly phrased reason ("porque tiene mayor sensibilidad") as well.
const concepts=[
 ['pruebas-diagnosticas','Sensibilidad vs. especificidad',/^(?:[a-z] porque (?:tiene|presenta) (?:una )?mayor )?sensibilidad$/,/^(?:[a-z] porque (?:tiene|presenta) (?:una )?mayor )?especificidad$/],
 ['distres-neonatal','Membrana hialina vs. taquipnea transitoria neonatal',/^(?:enfermedad (?:de|por) membrana hialina|sindrome de dificultad respiratoria (?:del recien nacido|por deficit de surfactante)|membrana hialina)$/,/^taquipnea transitoria(?: (?:neonatal|del recien nacido))?$/],
 ['hematomas','Hematoma epidural vs. subdural',/^(?:hematoma )?(?:epidural|extradural)(?: agudo)?$/,/^(?:hematoma )?subdural(?: (?:agudo|cronico))?$/],
 ['sangrado-gestacion','Placenta previa vs. desprendimiento de placenta',/^placenta previa(?: (?:total|oclusiva total|marginal|parcial))?$/,/^(?:desprendimiento prematuro de placenta(?: normoinserta)?|abruptio placentae|abruptio de placenta|dppni)$/],
 ['nefritico-nefrotico','Síndrome nefrítico vs. nefrótico',/^sindrome nefritico(?: agudo)?$/,/^sindrome nefrotico(?: idiopatico)?$/],
 ['endometritis-corioamnionitis','Corioamnionitis vs. endometritis puerperal',/^(?:corioamnionitis(?: clinica)?|infeccion intraamniotica)$/,/^endometritis(?: (?:puerperal|posparto|postparto|post cesarea))?$/],
 ['adenitis-apendicitis','Adenitis mesentérica vs. apendicitis aguda',/^(?:adenitis|linfadenitis) mesenterica$/,/^apendicitis(?: aguda)?$/],
 ['hepatobiliar','Colecistitis aguda vs. colangitis aguda',/^colecistitis(?: aguda(?: (?:calculosa|litiasica))?)?$/,/^colangitis(?: (?:aguda|ascendente|aguda ascendente))?$/],
 ['pancreatitis-colecistitis','Pancreatitis aguda vs. colecistitis aguda',/^pancreatitis(?: aguda(?: (?:biliar|litiasica))?)?$/,/^colecistitis(?: aguda(?: (?:calculosa|litiasica))?)?$/],
 ['sindromes-anemicos','Anemia ferropénica vs. megaloblástica',/^(?:anemia )?ferropenica$/,/^(?:anemia )?megaloblastica$/],
 ['cuero-cabelludo','Tiña del cuero cabelludo vs. alopecia areata',/^(?:tina (?:capitis|del cuero cabelludo)|tinea capitis)$/,/^alopecia areata$/],
 ['exantemas','Sarampión vs. varicela',/^sarampion$/,/^varicela$/],
 ['bioetica','Autonomía vs. beneficencia',/^(?:respeto a la |principio de (?:la )?)?autonomia$/,/^(?:principio de (?:la )?)?beneficencia$/],
];

const side=(option,left,right)=>left.test(option)?0:right.test(option)?1:-1;

// Two different question stems, each with a selected alternative on the opposite
// side from the key. A repeat on one case or a failure involving a third choice is
// not evidence of this particular confusion. No model inference, no new facts.
export function recurringConfusions(data){
 const seen=answeredQuestionIds(data),questions=data.questions||[];
 const answeredStems=new Set(questions.filter(q=>seen.has(q.id)).map(normalizeStem));
 const byQuestion=new Map();
 const record=(id,selected,snapshot)=>{
  if(!Number.isInteger(selected))return;
  const rows=byQuestion.get(id)||[];
  rows.push({selected,snapshot});byQuestion.set(id,rows);
 };
 const runs=new Map((data.rapidRuns||[]).map(run=>[run.id,run]));
 for(const attempt of data.attempts||[]){
  if(attempt.correct!==false||runs.has(attempt.rapidRunId))continue;
  record(attempt.questionId,attempt.selected);
 }
 // If a saved run exists, use its original key and option wording rather than
 // trusting indices after a bank edit. Also covers old history-only backups.
 for(const run of runs.values())for(const answer of run.answers||[]){
  if(answer.correct===false)record(answer.questionId,answer.selected,answer);
 }
 const items=questions.filter(q=>Array.isArray(q.options)&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length&&reviewed(q))
  .map(q=>({q,stem:normalizeStem(q),options:q.options.map(fold)})).filter(item=>item.stem);
 return concepts.map(([id,label,left,right])=>{
  const wrong=new Set(),queue=[],selectedStems=new Set(),selectedIds=new Set();
  for(const {q,stem,options} of items){
   const key=side(options[q.answer],left,right);
   if(key<0||!options.some(option=>side(option,left,right)===1-key))continue;
   if(byQuestion.get(q.id)?.some(({selected,snapshot})=>{
    if(snapshot&&(snapshot.key!==q.answer||side(fold(snapshot.keyText),left,right)!==key||
      side(fold(snapshot.selectedText),left,right)!==1-key))return false;
    return side(options[selected],left,right)===1-key;
   }))wrong.add(stem);
   if(queue.length>=3||seen.has(q.id)||answeredStems.has(stem)||selectedStems.has(stem)||selectedIds.has(q.id))continue;
   queue.push(q.id);selectedStems.add(stem);selectedIds.add(q.id);
  }
  return {id,label,missCount:wrong.size,queue};
 }).filter(x=>x.missCount>=2).sort((a,b)=>b.missCount-a.missCount||b.queue.length-a.queue.length||a.label.localeCompare(b.label,'es')).slice(0,6);
}
