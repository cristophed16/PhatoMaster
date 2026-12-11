// Atelier del conocimiento: progreso académico por especialidad derivado del banco de errores.
// No es un segundo banco ni guarda datos académicos: E, S y P salen de getErrorBank, y la
// conservación (con histéresis) se obtiene reproduciendo el historial (decisiones D1–D8 de EDITH,
// docs/atelier/RESPUESTA_EDITH*.md). Solo se guarda la personalización y, como trinquete,
// la fecha de primera finalización, para que la fase V sobreviva a la eliminación de material.
import {getErrorBank,reviewDay} from './errorBank.js';
import {isMissedAttempt} from './errorReasons.js';
import {SPECIALTY_TRACKS,specialtyOfQuestion} from './specialtyMastery.js';
import {accountTimeZone} from './accountTime.js';
import {DEFAULT_MATERIAL,DEFAULT_SCENE,FREE_SCULPTURES,materialById,sceneById,sculptureById} from './atelierCatalog.js';

// Umbrales en porcentaje entero. Cada versión rige desde `from` (ms); un ajuste futuro se añade
// como versión nueva para no reinterpretar el pasado.
export const ATELIER_RULESETS=Object.freeze([
 Object.freeze({v:1,from:0,phases:Object.freeze([25,50,90]),cleanAt:90,restoreBelow:50}),
]);
const rulesAt=ts=>ATELIER_RULESETS.reduce((cur,r)=>r.from<=ts?r:cur,ATELIER_RULESETS[0]);
export const ATELIER_ACTIONS=Object.freeze({1:'Desbastar',2:'Dar forma',3:'Esculpir',4:'Pulir',
 contemplar:'Contemplar',revisar:'Revisar errores',limpieza:'Limpiar',restauracion:'Restaurar'});

const specialtyIds=new Set(SPECIALTY_TRACKS.map(t=>t.id));
const validTime=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;

/** Fase previa a la obra final, con comparaciones enteras: nunca se redondea a 100 %. */
export function atelierPhase(S,E,rules=ATELIER_RULESETS.at(-1)){
 if(!(E>=1))return null;
 if(S>=E)return 5;
 const [a,b,c]=rules.phases;
 return S*100>=c*E?4:S*100>=b*E?3:S*100>=a*E?2:1;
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

export function atelierProgress(data,{now=new Date(),timeZone}={}){
 timeZone??=accountTimeZone(data);
 const nowMs=new Date(now).getTime();
 const ledger=normalizeAtelier(data?.settings?.atelier);
 const states=new Map(SPECIALTY_TRACKS.map(t=>[t.id,{E:0,S:0,completedAt:null,fromReceipt:false,conservation:null,restorations:0,history:[]}]));
 const complete=(s,id,at,fromReceipt)=>{s.completedAt=at;s.fromReceipt=fromReceipt;s.conservation='impecable';};
 const receiptBefore=(s,id,ts)=>{
  const r=ledger.completed[id]?.at;
  if(!s.completedAt&&r!=null&&r<=ts)complete(s,id,r,true);
 };
 const bank=getErrorBank(data,{now,timeZone,observe(row,{before,timestamp}){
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
 // Recibos sin eventos posteriores (p. ej. material eliminado después de terminar la obra).
 for(const [id,s] of states){
  const r=ledger.completed[id]?.at;
  if(!s.completedAt&&r!=null&&r<=nowMs){complete(s,id,r,true);conserve(s,rulesAt(nowMs));}
 }

 // Preguntas evaluadas y tasa de error en primeros intentos (no es el porcentaje de superados).
 const questions=new Map((data?.questions||[]).map(q=>[q.id,q]));
 const first=new Map();
 for(const a of data?.attempts||[]){
  const ts=Date.parse(a?.at);
  if(!questions.has(a?.questionId)||!Number.isFinite(ts)||ts>nowMs)continue;
  const prev=first.get(a.questionId);
  if(!prev||ts<prev.ts||ts===prev.ts&&String(a.id)<String(prev.id))first.set(a.questionId,{ts,id:a.id,missed:isMissedAttempt(a)});
 }
 const evaluated=new Map(),firstMissed=new Map();
 for(const [qid,f] of first){
  const id=specialtyOfQuestion(questions.get(qid));
  if(!states.has(id))continue;
  evaluated.set(id,(evaluated.get(id)||0)+1);
  if(f.missed)firstMissed.set(id,(firstMissed.get(id)||0)+1);
 }
 const topics=new Map();
 for(const r of bank.records){
  if(r.dueDay===null)continue;
  const id=specialtyOfQuestion(r.question);
  if(!states.has(id))continue;
  const title=r.question?.chapterTitle||String(r.question?.chapter||'');
  if(!topics.has(id))topics.set(id,new Map());
  topics.get(id).set(title,(topics.get(id).get(title)||0)+1);
 }

 const specialties=SPECIALTY_TRACKS.map(t=>{
  const s=states.get(t.id),P=s.E-s.S,n=evaluated.get(t.id)||0;
  const status=s.E===0?(n===0?'sin-evaluar':'sin-errores'):P>0?'pendientes':'superados';
  const phase=s.completedAt!=null?5:atelierPhase(s.S,s.E,rulesAt(nowMs));
  const action=phase===null?null:phase<5?ATELIER_ACTIONS[phase]
   :s.conservation!=='impecable'?ATELIER_ACTIONS[s.conservation]:P>0?ATELIER_ACTIONS.revisar:ATELIER_ACTIONS.contemplar;
  return {
   id:t.id,name:t.name,E:s.E,S:s.S,P,
   // Truncado a una décima: 99,96 % se muestra como 99,9 %, nunca como 100 %.
   percent:s.E?Math.floor(s.S*1000/s.E)/10:null,
   status,phase,action,
   finalUnlocked:s.completedAt!=null,completedAt:s.completedAt,recorded:s.fromReceipt,
   conservation:s.conservation,restorations:s.restorations,
   evaluated:n,firstAttemptErrorRate:n?(firstMissed.get(t.id)||0)/n:null,
   topics:[...(topics.get(t.id)||[])].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,3).map(([title,pending])=>({title,pending})),
   history:s.history,
   sculpture:equippedSculpture(ledger,t.id),material:ledger.material[t.id]?.id||DEFAULT_MATERIAL,
  };
 });
 return {specialties,bank,scene:ledger.scene?.id||DEFAULT_SCENE};
}

/** Sesión dirigida: pendientes de la especialidad, primero los vencidos (D8). */
export function atelierQueue(bank,specialty,{limit=10}={}){
 const mine=r=>r.dueDay!==null&&specialtyOfQuestion(r.question)===specialty;
 const due=bank.due.filter(mine),dueIds=new Set(due.map(r=>r.id));
 const rest=bank.records.filter(r=>mine(r)&&!dueIds.has(r.id)).sort((a,b)=>a.dueDay.localeCompare(b.dueDay)||a.id.localeCompare(b.id));
 return [...due,...rest].slice(0,Math.max(0,limit)).map(r=>r.id);
}

// ---------- Personalización y recibos de finalización (settings.atelier) ----------
const stamp=(x,ok)=>x&&ok(x.id)&&validTime(x.at)?{id:x.id,at:x.at}:null;
export function normalizeAtelier(x){
 const equipped={},material={},completed={};
 for(const [k,v] of Object.entries(x?.equipped||{}))if(specialtyIds.has(k)){const e=stamp(v,id=>sculptureById.has(id));if(e)equipped[k]=e;}
 for(const [k,v] of Object.entries(x?.material||{}))if(specialtyIds.has(k)){const e=stamp(v,id=>materialById.has(id));if(e)material[k]=e;}
 for(const [k,v] of Object.entries(x?.completed||{}))if(specialtyIds.has(k)&&validTime(v?.at))completed[k]={at:v.at};
 const scene=stamp(x?.scene,id=>sceneById.has(id));
 return {equipped,material,completed,...(scene&&{scene})};
}
const later=(l,r)=>!r?l:!l?r:l.at>r.at||l.at===r.at&&l.id>=r.id?l:r;
export function mergeAtelier(a,b){
 if(!a&&!b)return undefined;
 const l=normalizeAtelier(a),r=normalizeAtelier(b),out={equipped:{},material:{},completed:{}};
 for(const k of ['equipped','material'])for(const id of [...new Set([...Object.keys(l[k]),...Object.keys(r[k])])].sort())out[k][id]=later(l[k][id],r[k][id]);
 // La primera finalización es un hecho histórico: gana la más antigua.
 for(const id of [...new Set([...Object.keys(l.completed),...Object.keys(r.completed)])].sort()){
  const x=l.completed[id],y=r.completed[id];
  out.completed[id]=!y||x&&x.at<=y.at?x:y;
 }
 const scene=later(l.scene,r.scene);
 return scene?{...out,scene}:out;
}

export const ownedSculptures=()=>new Set(FREE_SCULPTURES);
export function equippedSculpture(ledger,specialty){
 const chosen=ledger.equipped[specialty]?.id;
 if(chosen&&ownedSculptures().has(chosen))return chosen;
 const i=SPECIALTY_TRACKS.findIndex(t=>t.id===specialty);
 return FREE_SCULPTURES[Math.max(0,i)%FREE_SCULPTURES.length];
}

export function editAtelier(data,action,now=Date.now()){
 if(!validTime(now))throw Error('Fecha no válida.');
 const ledger=normalizeAtelier(data?.settings?.atelier);
 const at=prev=>Math.max(now,(prev?.at??-1)+1);
 if(action.kind==='equip'||action.kind==='material'){
  if(!specialtyIds.has(action.specialty))throw Error('Especialidad desconocida.');
  const slot=action.kind==='equip'?'equipped':'material';
  if(action.kind==='equip'&&!ownedSculptures().has(action.id))throw Error('Esta obra todavía no está en tu colección.');
  if(action.kind==='material'&&!materialById.get(action.id)?.free)throw Error('Este material todavía no está disponible.');
  const prev=ledger[slot][action.specialty];
  if(prev?.id===action.id)return data;
  ledger[slot][action.specialty]={id:action.id,at:at(prev)};
 }else if(action.kind==='scene'){
  if(!sceneById.get(action.id)?.free)throw Error('Este escenario todavía no está disponible.');
  if(ledger.scene?.id===action.id)return data;
  ledger.scene={id:action.id,at:at(ledger.scene)};
 }else throw Error('Acción desconocida.');
 return {...data,settings:{...data.settings,atelier:mergeAtelier(ledger,null)}};
}

/** Guarda la fecha de las finalizaciones derivadas que aún no tienen recibo. Idempotente. */
export function recordAtelierCompletions(data,progress){
 const ledger=normalizeAtelier(data?.settings?.atelier);
 let changed=false;
 for(const s of progress.specialties){
  if(s.completedAt!=null&&!ledger.completed[s.id]){ledger.completed[s.id]={at:s.completedAt};changed=true;}
 }
 return changed?{...data,settings:{...data.settings,atelier:mergeAtelier(ledger,null)}}:data;
}
