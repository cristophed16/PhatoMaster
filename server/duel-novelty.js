import {questions} from './duel-bank.js';
import {bossCases} from './duel-cases.js';
import {playOrder,wildcardEvents} from './duel-wildcards.js';
import {readDuelStudyIds} from './sync.js';

const words=value=>String(value??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').match(/[a-z0-9]+/g)||[];
const normalized=value=>words(value).join(' ');
const ignored=new Set('para como cual cuales esta este estos estas antes tiene tener hace desde entre una uno unos con por del que sus las los son era fue mas menos dias meses anos paciente pacientes hombre mujer nino nina presenta caso dato datos'.split(' '));
const tokens=value=>new Set(words(value).filter(w=>w.length>=3&&!ignored.has(w)));
const trigrams=value=>{const w=words(value);return new Set(w.slice(2).map((x,i)=>w[i]+' '+w[i+1]+' '+x));};
function overlap(a,b){let common=0;for(const x of a)common+=b.has(x);return a.size&&b.size?common/(a.size+b.size-common):0;}
function intent(prompt){
 const ask=String(prompt).split('¿').at(-1);
 const clause=normalized(ask);
 for(const [purpose,re] of [
  ['excepcion',/\b(excepto|no corresponde|no es|menos probable|menos esperad\w*)\b/],
  ['mecanismo',/\b(fisiopatolog\w*|mecanism\w*|explica|explican|enzima|patogeni\w*)\b/],
  ['prueba',/\b(prueba|examen|estudio|medicion|confirmar|hallazgo|resultado|criterio)\b/],
  ['manejo',/\b(tratamiento|terapeut\w*|conducta|manejo|intervencion|administra\w*|farmaco|dosis|paso|indicar\w*)\b/],
  ['diagnostico',/\b(diagnostic\w*|sindrome|enfermedad|trastorno)\b/],
  ['riesgo',/\b(riesgo|incidencia|prevalencia|tasa|porcentaje|probabilidad)\b/],
 ])if(re.test(clause))return purpose;
 return '';
}
const signature=q=>{const prompt=q.prompt,ask=prompt.split('¿').at(-1);return {
 exact:normalized(prompt),terms:tokens(prompt),stem:trigrams(prompt),ask:tokens(ask),
 purpose:intent(prompt),key:normalized(q.options?.[q.answer]),options:new Set((q.options||[]).map(normalized).filter(Boolean)),
};};
function alike(a,b){
 if(a.exact===b.exact)return true;
 if(a.purpose&&b.purpose&&a.purpose!==b.purpose)return false;
 const stems=overlap(a.stem,b.stem),terms=overlap(a.terms,b.terms),sameKey=Boolean(a.key)&&a.key===b.key;
 return stems>=.72||terms>=.82&&overlap(a.ask,b.ask)>=.4||
  sameKey&&(terms>=.48||overlap(a.options,b.options)>=.6&&overlap(a.ask,b.ask)>=.45);
}
// Look up by informative terms instead of comparing each item against all history.
function noveltySet(){
 const exact=new Set(),index=new Map(),keys=new Map();
 function add(s){
  if(exact.has(s.exact))return;
  exact.add(s.exact);
  for(const term of s.terms){if(!index.has(term))index.set(term,[]);index.get(term).push(s);}
  if(s.key){if(!keys.has(s.key))keys.set(s.key,[]);keys.get(s.key).push(s);}
 }
 function seen(s){
  if(exact.has(s.exact))return true;
  const hits=new Map();
  for(const term of s.terms)for(const match of index.get(term)||[])hits.set(match,(hits.get(match)||0)+1);
  for(const [match,count] of hits)if(count>=Math.min(4,s.terms.size,match.terms.size)&&alike(s,match))return true;
  return (keys.get(s.key)||[]).some(match=>alike(s,match));
 }
 return {add,seen};
}
export function noveltyFilter(ids,lookup,{studied=new Set(),exposed=[]}={}){
 const history=noveltySet();
 for(const q of exposed)if(typeof q?.prompt==='string'&&q.prompt)history.add(signature(q));
 const accepted=[];
 for(const i of ids){
  const q=lookup(i);
  if(!q||studied.has(q.id??i)||typeof q.prompt!=='string'||!q.prompt)continue;
  const s=signature(q);
  if(!history.seen(s)){accepted.push(i);history.add(s);}
 }
 return accepted;
}
const pageSize=128;
const sqlIn=people=>people.map(()=>'?').join(',');
async function* pages(sql,table,fields,condition,args){
 let last=null;
 for(;;){
  const seek=last?' AND (created,id)<(?,?)':'';
  const {results}=await sql('SELECT id,created,'+fields+' FROM '+table+' WHERE starts IS NOT NULL AND cancelled=0 AND '+condition+seek+' ORDER BY created DESC,id DESC LIMIT ?',...args,...(last?[last.created,last.id]:[]),pageSize).all();
  yield* results;
  if(results.length<pageSize)return;
  last=results.at(-1);
 }
}
export const noFreshDuel='No hay suficientes preguntas inéditas para todos en este tema. Prueba otro tema o «Mixto».';
export const noDuelHistory='No se pudo comprobar el historial sincronizado. Inténtalo de nuevo.';
export async function duelNovelty(env,people,now,loadLibrary,bank,library){
 const sql=(query,...args)=>env.DB.prepare(query).bind(...args);
 const {results:tables}=await sql("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('duels','group_duels','sync_progress_heads','sync_heads')").all();
 const available=new Set(tables.map(r=>r.name));
 const participants=new Set(people),pg=sqlIn(people),past=new Map();
 const add=(kind,id)=>{
  if(id===undefined)return;
  if(!past.has(kind))past.set(kind,new Set());
  past.get(kind).add(id);
 };
 const studied=await readDuelStudyIds(env,people,available);
 // Read the lifetime history rather than rotating the same items back in after 30 days.
 // Only started matches count. Reserve active decks, and exclude previously answered,
 // skipped, practiced and immediately displayed questions from completed matches.
 if(available.has('duels')){
  for await(const r of pages(sql,'duels','host,guest,ends,round,host_answers,guest_answers,host_hint,guest_hint',
   '(host IN ('+pg+') OR guest IN ('+pg+'))',[...people,...people])){
   const d=JSON.parse(r.round);
   const kind=d.v===3?'boss':d.bank||'original';
   if(!Array.isArray(d.entries))continue;
   const remember=i=>add(kind,d.v===3?d.caseId:d.entries[i]?.i);
   // Reserve future items while a match is still open so another simultaneous challenge
   // does not deliberately select the same deck.
   const competitive=side=>JSON.parse(r[side+'_answers']).length;
   const finishedSide=side=>competitive(side)>=d.entries.length;
   if(r.ends>now&&!['host','guest'].every(finishedSide)&&kind!=='boss'){
    d.entries.forEach((_,i)=>remember(i));continue;
   }
   for(const side of ['host','guest']){
    if(!participants.has(r[side]))continue;
    const events=d.wildcardRules===2?wildcardEvents(r[side+'_hint']):[];
    const seen=competitive(side)+(d.studyPractice?.[side]?.length||0);
    if(d.timing==='correspondence'&&d[side+'TurnStart']==null)continue;
    const order=playOrder(d.entries.length,events);
    const studyTokens=[...Object.keys(d.studyDrill?.[side]||{}),...Object.keys(d.studyPracticeByToken?.[side]||{})].map(Number);
    for(const i of [...order.slice(0,seen+1),...events.map(e=>e.token),...studyTokens])remember(i);
   }
  }
 }
 if(available.has('group_duels')){
  const slots=Array.from({length:8},(_,i)=>i);
  const conditions=slots.map(i=>"(json_extract(players,'$["+i+"].uid') IN ("+pg+") AND json_extract(players,'$["+i+"].status')='ready')");
  for await(const r of pages(sql,'group_duels','bank,ends,players,deck',
   'json_valid(players) AND ('+conditions.join(' OR ')+')',slots.flatMap(()=>people))){
   const viewing=JSON.parse(r.players).filter(p=>p.status==='ready'&&participants.has(p.uid));
   const deck=JSON.parse(r.deck);
   const seen=r.ends>now?deck.length:Math.max(0,...viewing.map(p=>p.answers.length+1));
   for(const entry of deck.slice(0,seen))add(r.bank,entry.id);
  }
 }

 const exposed=[],seenCases=past.get('boss')||new Set();
 for(const c of bossCases)if(seenCases.has(c.id))exposed.push(...c.steps);
 for(const kind of ['original','enam','crimed']){
  const used=past.get(kind)||new Set();
  const needStudy=[...studied].some(id=>typeof id==='string'&&id.startsWith(kind==='original'?'duel-original-':kind+'-'));
  if(!used.size&&!needStudy)continue;
  const lib=kind==='original'?null:kind===bank&&library?library:await loadLibrary(env,kind);
  const index=kind==='original'?questions:lib?.contextById||lib?.byId;
  if(index===null||index===undefined)throw Error(noDuelHistory);
  const get=i=>kind==='original'?index[i]:index.get(i);
  for(const id of used){const q=get(id);if(q)exposed.push(q);}
  if(needStudy){
   const bankQuestions=kind==='original'?questions:index.values();
   for(const q of bankQuestions)if(studied.has(q.id))exposed.push(q);
  }
 }
 return {studied,exposed,seenCases};
}
