// Atelier del conocimiento: progreso académico derivado del banco de errores y de la
// autopercepción de respuestas correctas con dudas. La duda abre un refuerzo práctico dentro
// del Atelier; no convierte el acierto en error para el banco ni altera su calificación FSRS.
// No es un segundo banco ni guarda datos académicos: E, S y P se derivan de los intentos, y la
// conservación (con histéresis) se obtiene reproduciendo el historial (decisiones D1–D8 de EDITH,
// docs/atelier/RESPUESTA_EDITH*.md). Solo se guarda la personalización y, como trinquete,
// la fecha de primera finalización, para que la fase V sobreviva a la eliminación de material.
import {ERROR_REVIEW_GAPS,getErrorBank,reviewDay} from './errorBank.js';
import {isMissedAttempt} from './errorReasons.js';
import {ATELIER_SUBJECTS as SPECIALTY_TRACKS,standardAtelierSubjects,atelierSubject as specialtyOfQuestion} from './atelierSubjects.js';
import {mergeAtelierPracticeMisses} from './atelierPracticeMisses.js';
import {atelierSources} from './atelierSources.js';
import {accountTimeZone} from './accountTime.js';
import {atelierReviewAvailable} from './atelierQueue.js';
import {DEFAULT_MATERIAL} from './atelierCatalog.js';
import {activeScene,atelierOwned,equippedSculpture,normalizeAtelier,recordAtelierCompletions} from './atelierLedger.js';

// Umbrales de conservación de obras terminadas; no determinan las fases de tallado.
// Cada versión rige desde `from` (ms).
export const ATELIER_RULESETS=Object.freeze([
 Object.freeze({v:1,from:0,cleanAt:90,restoreBelow:50}),
]);
const rulesAt=ts=>ATELIER_RULESETS.reduce((cur,r)=>r.from<=ts?r:cur,ATELIER_RULESETS[0]);
export const ATELIER_ACTIONS=Object.freeze({1:'Desbastar',2:'Dar forma',3:'Esculpir',4:'Pulir',
 contemplar:'Contemplar',revisar:'Reforzar conocimientos',limpieza:'Limpiar',restauracion:'Restaurar'});

// One saved answer is one event, even if a sync or a legacy copy carries
// a second version of its confidence. Replay by answer time, not edit time.
function atelierHistory(data,questions,nowMs){
 const history=new Map();
 for(const a of data?.attempts||[]){
  const at=Date.parse(a?.at);
  if(typeof a?.id!=='string'||!a.id||!questions.has(a.questionId)||!Number.isFinite(at)||at>nowMs)continue;
  const previous=history.get(a.id);
  if(!previous||!isMissedAttempt(previous)&&isMissedAttempt(a)){history.set(a.id,a);continue;}
  if(previous.questionId!==a.questionId||isMissedAttempt(previous)||a.correct!==true)continue;
  if((a.retrospectiveConfidenceAt||'')>(previous.retrospectiveConfidenceAt||'')){
   history.set(a.id,{...previous,retrospectiveConfidence:a.retrospectiveConfidence,retrospectiveConfidenceAt:a.retrospectiveConfidenceAt});
  }
 }
 return [...history.values()].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||a.id.localeCompare(b.id));
}

function confidenceNeeds(history,nowMs){
 const rows=new Map();
 for(const a of history){
  if(a.correct!==true||a.written==='partial'||isMissedAttempt(a))continue;
  const attemptAt=Date.parse(a.at),confidenceAt=Date.parse(a.retrospectiveConfidenceAt);
  const at=Number.isFinite(confidenceAt)?Math.max(attemptAt,confidenceAt):attemptAt;
  if(at>nowMs)continue;
  const id=a.questionId,old=rows.get(id),level=a.retrospectiveConfidence;
  if(level==='hesitant')rows.set(id,{had:true,pending:true,openedAt:at,answeredAt:attemptAt,resolvedAt:null});
  else if((level==='sure'||level==='verySure')&&old?.pending&&attemptAt>old.answeredAt)rows.set(id,{...old,pending:false,resolvedAt:Math.max(at,old.openedAt)});
 }
 return rows;
}

// Histéresis de la sección 15: impecable hasta bajar al umbral de limpieza; solo vuelve a
// impecable con cero pendientes.
function conserve(s,rules){
 const P=s.E-s.S;
 if(s.conservation==='impecable'){
  if(s.S*100<rules.restoreBelow*s.E)s.conservation='restauracion';
  else if(s.S*100<=rules.cleanAt*s.E)s.conservation='limpieza';
 }else if(P===0){s.conservation='impecable';s.restorations++;}
 else if(s.conservation==='limpieza'&&s.S*100<rules.restoreBelow*s.E)s.conservation='restauracion';
 else if(s.conservation==='restauracion'&&s.S*100>=rules.restoreBelow*s.E)s.conservation='limpieza';
}

export function atelierProgress(data,{now=new Date(),timeZone,wallet}={}){
 const owned=atelierOwned(wallet);
 timeZone??=accountTimeZone(data);
 const nowMs=new Date(now).getTime();
 const ledger=normalizeAtelier(data?.settings?.atelier);
 const sources=atelierSources(data);
 const questionById=new Map((sources.data?.questions||[]).map(q=>[q.id,q]));
 const attempts=atelierHistory(data,questionById,nowMs);
 const bankAttempts=[...attempts,...sources.duelAttempts];
 const fragile=confidenceNeeds(attempts,nowMs);
 const bankRows=new Map();
 const states=new Map(SPECIALTY_TRACKS.map(t=>[t.id,{E:0,S:0,completedAt:null,fromReceipt:false,conservation:null,restorations:0,history:[]}]));
 const complete=(s,id,at,fromReceipt)=>{s.completedAt=at;s.fromReceipt=fromReceipt;s.conservation='impecable';};
 const receiptBefore=(s,id,ts)=>{
  const r=ledger.completed[id]?.at;
  if(!s.completedAt&&r!=null&&r<=ts)complete(s,id,r,true);
 };
 const bank=getErrorBank({...sources.data,attempts:bankAttempts},{now,timeZone,observe(row,{before,timestamp}){
  bankRows.set(row.id,row);
  const id=specialtyOfQuestion(row.question),s=states.get(id);
  if(!s)return;
  const done=row.dueDay===null;
  if(before===null)s.E++;
  if(before===true&&!done)s.S--;
  if(before!==true&&done)s.S++;
  receiptBefore(s,id,timestamp);
  if(!s.completedAt&&s.E>=1&&s.S===s.E)complete(s,id,timestamp,false);
  else if(s.completedAt)conserve(s,rulesAt(timestamp));
  const day=reviewDay(timestamp,timeZone),last=s.history.at(-1),point={day,S:s.S,E:s.E};
  if(last?.day===day)s.history[s.history.length-1]=point;else s.history.push(point);
 }});
 // Una respuesta correcta con «Dudé» abre un refuerzo práctico del concepto. No se incorpora
 // como error al banco ni cambia la tarjeta FSRS; una respuesta posterior segura lo consolida.
 for(const [qid,need] of fragile){
  const question=questionById.get(qid),s=states.get(specialtyOfQuestion(question));
  if(!s)continue;
  const row=bankRows.get(qid);
  if(!row){s.E++;if(!need.pending)s.S++;}
  else if(row.dueDay===null&&need.pending)s.S=Math.max(0,s.S-1);
 }
 for(const [id,s] of states){
  const receipt=ledger.completed[id]?.at;
  if(!s.completedAt&&receipt!=null&&receipt<=nowMs)complete(s,id,receipt,true);
  if(s.completedAt)conserve(s,rulesAt(nowMs));
  if([...fragile.keys()].some(qid=>specialtyOfQuestion(questionById.get(qid))===id)){
   const day=reviewDay(now,timeZone),point={day,S:s.S,E:s.E},last=s.history.at(-1);
   if(last?.day===day)s.history[s.history.length-1]=point;
   else if(!last||last.day<day)s.history.push(point);
  }
 }
 // Recibos sin eventos posteriores (p. ej. material eliminado después de terminar la obra).
 for(const [id,s] of states){
  const r=ledger.completed[id]?.at;
  if(!s.completedAt&&r!=null&&r<=nowMs){complete(s,id,r,true);conserve(s,rulesAt(nowMs));}
 }

 // Preguntas evaluadas y tasa de error en primeros intentos (no es el porcentaje de superados).
 const first=new Set(),evaluated=new Map(),firstMissed=new Map(),answerCounts=new Map();
 for(const a of attempts){
  const id=specialtyOfQuestion(questionById.get(a.questionId));
  if(!states.has(id))continue;
  answerCounts.set(id,(answerCounts.get(id)||0)+1);
  if(first.has(a.questionId))continue;
  first.add(a.questionId);
  evaluated.set(id,(evaluated.get(id)||0)+1);
  if(isMissedAttempt(a))firstMissed.set(id,(firstMissed.get(id)||0)+1);
 }
 const topics=new Map(),work=new Map();
 // Cada fase exige el intervalo correspondiente en todos los errores del ciclo.
 // Los aciertos inmediatos limpian la cola de hoy, pero no cuentan como retención.
 // Los refuerzos por duda siguen disponibles sin ser ciclos de error.
 const spacedTotal=ERROR_REVIEW_GAPS.length;
 for(const r of bank.records){
  const id=specialtyOfQuestion(r.question);
  if(!states.has(id))continue;
  if(!work.has(id))work.set(id,{spacedPassed:spacedTotal,available:0,nextReviewDay:null,errorCount:0,errorCycles:0});
  const plan=work.get(id);
  plan.errorCount++;
  if(r.dueDay===null)plan.errorCycles++;
  plan.spacedPassed=Math.min(plan.spacedPassed,r.dueDay===null?spacedTotal:r.streak);
  if(r.dueDay===null)continue;
  if(atelierReviewAvailable(r,bank.today)){
   plan.available++;
   const title=r.question?.chapterTitle||String(r.question?.chapter||'');
   if(!topics.has(id))topics.set(id,new Map());
   topics.get(id).set(title,(topics.get(id).get(title)||0)+1);
  }else if(!plan.nextReviewDay||r.dueDay<plan.nextReviewDay)plan.nextReviewDay=r.dueDay;
 }
 // Practice-only misses contribute to the review queue, never to the proven carving phase,
 // the next due date of an existing scheduled error, or the permanent completion receipt.
 const activeErrorIds=new Set(bank.records.filter(r=>r.dueDay!==null).map(r=>r.id));
 const previewIds=new Set(),previewCount=new Map(),previewNew=new Map();
 const previewMisses=[];
 const officialById=new Map(bank.records.map(r=>[r.id,r]));
 for(const [qid,at] of Object.entries(mergeAtelierPracticeMisses(data?.settings?.atelierPracticeMisses))){
  const official=officialById.get(qid);
  if(!questionById.has(qid)||activeErrorIds.has(qid)||at>nowMs||official&&at<=official.lastMissAt)continue;
  previewIds.add(qid);
  previewMisses.push({id:'atelier-preview:'+qid+':'+at,questionId:qid,at:new Date(at).toISOString(),correct:false});
 }
 if(previewMisses.length){
  const preview=getErrorBank({questions:sources.data.questions.filter(q=>previewIds.has(q.id)),attempts:previewMisses.concat(attempts.filter(a=>previewIds.has(a.questionId)))},{now,timeZone});
  const pending=preview.records.filter(r=>r.dueDay!==null);
  if(pending.length){
   const ids=new Set(pending.map(r=>r.id));
   bank.records=bank.records.filter(r=>!ids.has(r.id)).concat(pending);
   bank.due.push(...preview.due);
   bank.scheduled.push(...preview.scheduled);
   for(const r of pending){
    activeErrorIds.add(r.id);
    const id=specialtyOfQuestion(r.question),plan=work.get(id)||{spacedPassed:0,available:0,nextReviewDay:null,errorCount:0,errorCycles:0,previewOnly:true};
    work.set(id,plan);
    if(!fragile.get(r.id)?.pending)previewCount.set(id,(previewCount.get(id)||0)+1);
    if(!officialById.has(r.id)&&!fragile.has(r.id))previewNew.set(id,(previewNew.get(id)||0)+1);
    if(r.dueDay<=bank.today)plan.available++;
    else if(!plan.nextReviewDay||r.dueDay<plan.nextReviewDay)plan.nextReviewDay=r.dueDay;
   }
  }
 }
 for(const [qid,need] of fragile){
  if(!need.pending||activeErrorIds.has(qid))continue;
  const question=questionById.get(qid),id=specialtyOfQuestion(question);
  if(!states.has(id))continue;
  const title=question?.chapterTitle||String(question?.chapter||'');
  if(!topics.has(id))topics.set(id,new Map());
  const row=topics.get(id);row.set(title,(row.get(title)||0)+1);
 }

 const specialties=SPECIALTY_TRACKS.map(t=>{
  const s=states.get(t.id),extra=previewCount.get(t.id)||0,E=s.E+(previewNew.get(t.id)||0),P=s.E-s.S+extra,n=evaluated.get(t.id)||0;
  const status=P>0?'pendientes':s.E===0?(n===0?'sin-evaluar':'sin-errores'):'superados';
  const plan=work.get(t.id);
  const {spacedPassed,available,nextReviewDay}=plan||{spacedPassed:0,available:0,nextReviewDay:null};
  const phase=s.completedAt!=null?5:plan&&!plan.previewOnly?1+Math.min(spacedTotal-1,spacedPassed):s.E>s.S?1:null;
  const action=phase===null?(extra?ATELIER_ACTIONS.revisar:null):phase<5?ATELIER_ACTIONS[phase]
   :P>0?ATELIER_ACTIONS.revisar:s.conservation!=='impecable'?ATELIER_ACTIONS[s.conservation]:ATELIER_ACTIONS.contemplar;
  return {
   id:t.id,name:t.name,E,S:s.S,P,
   // Truncado a una décima: 99,96 % se muestra como 99,9 %, nunca como 100 %.
   percent:s.E?Math.floor(s.S*1000/s.E)/10:null,
   status,phase,action,available,nextReviewDay,
   spacedPassed:s.completedAt!=null?spacedTotal:spacedPassed,spacedTotal,
   errorCount:(plan?.errorCount||0)+(previewNew.get(t.id)||0),errorCycles:plan?.errorCycles||0,
   finalUnlocked:s.completedAt!=null,completedAt:s.completedAt,recorded:s.fromReceipt,
   conservation:s.conservation,restorations:s.restorations,
   evaluated:n,answerCount:answerCounts.get(t.id)||0,firstAttemptErrorRate:n?(firstMissed.get(t.id)||0)/n:null,
   topics:[...(topics.get(t.id)||[])].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,3).map(([title,pending])=>({title,pending})),
   reinforcementIds:[...fragile].filter(([qid,need])=>need.pending&&specialtyOfQuestion(questionById.get(qid))===t.id&&!activeErrorIds.has(qid)).map(([qid])=>qid),
   history:s.history,
   sculpture:equippedSculpture(ledger,t.id,owned),material:ledger.material[t.id]?.id||DEFAULT_MATERIAL,
  };
 });
 return {specialties:specialties.filter(s=>standardAtelierSubjects.has(s.id)||s.E>0||s.finalUnlocked),bank,scene:activeScene(ledger,owned)};
}

export {atelierQueue} from './atelierQueue.js';
export {normalizeAtelier,mergeAtelier,editAtelier,recordAtelierCompletions,equippedSculpture,atelierOwned} from './atelierLedger.js';

/**
 * Permanencia de la fase V en el momento de guardar (D5), sin esperar a que se visite el Atelier.
 * Se ejecuta solo cuando puede aparecer una finalización: llega un acierto de una pregunta con un
 * fallo previo, cambia la zona de cuenta o la especialidad de una pregunta, se añade una pregunta
 * que ya tenía intentos guardados, o se eliminan preguntas
 * (en ese caso se sella con la evidencia anterior al borrado).
 * Idempotente: los recibos existentes no cambian.
 */
export function sealAtelierCompletions(previous,next){
 if(!next?.attempts)return next;
 const prevAttempts=new Map((previous?.attempts||[]).map(a=>[a.id,a]));
 const prevIds=new Set(prevAttempts.keys());
 const missed=new Set();
 for(const a of next.attempts)if(isMissedAttempt(a))missed.add(a.questionId);
 if(next.settings?.duelMistakes)for(const a of atelierSources(next).duelAttempts)missed.add(a.questionId);
 const gained=next.attempts.some(a=>!prevIds.has(a.id)&&!isMissedAttempt(a)&&missed.has(a.questionId));
 const keep=new Set((next.questions||[]).map(q=>q.id));
 const removed=(previous?.questions||[]).some(q=>!keep.has(q.id));
 // Recálculos sin intentos nuevos: cambio de zona de cuenta o de la especialidad de una pregunta.
 const zoneChanged=!!previous&&accountTimeZone(previous)!==accountTimeZone(next);
 const prevSpecialty=new Map((previous?.questions||[]).map(q=>[q.id,specialtyOfQuestion(q)]));
 const reassigned=!!previous&&(next.questions||[]).some(q=>prevSpecialty.has(q.id)&&prevSpecialty.get(q.id)!==specialtyOfQuestion(q));
 // Pregunta añadida (o reimportada) que ya tenía intentos guardados: su historial empieza a contar.
 const answered=new Set(next.attempts.map(a=>a.questionId));
 const restored=(next.questions||[]).some(q=>!prevSpecialty.has(q.id)&&answered.has(q.id));
 if(!gained&&!removed&&!zoneChanged&&!reassigned&&!restored)return next;
 let out=next;
 if(removed&&previous?.attempts){
  const before=recordAtelierCompletions({...previous,settings:next.settings},atelierProgress({...previous,settings:next.settings}));
  if(before.settings!==next.settings)out={...out,settings:before.settings};
 }
 if(gained||zoneChanged||reassigned||restored)out=recordAtelierCompletions(out,atelierProgress(out));
 return out;
}
