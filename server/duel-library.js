import {withoutComplementaryEnamImage} from './duel-enam-text-only.js';
import {clinicallyReviewed} from './duel-clinical-review.js';
import {enamRequest,OWNER_EMAIL} from './enam.js';
import {crimedRequest} from './crimed.js';

import extraEnam from './duel-enam-aspefam-2025.js';
import practice from './enam-practice-catalog.js';
import enam2026 from './duel-enam-aspefam-2026.js';
import {ENAM_CATEGORIES} from './enam-categories.js';

// The catalog exposes only labels and counts; the selected questions stay scoped to a duel.
const areas=[
 ['medicina','Medicina interna'],
 ['pediatria','Pediatría'],
 ['gineco','Ginecología y Obstetricia'],
 ['cirugia','Cirugía general'],
 ['psiquiatria','Psiquiatría'],
 ['fisiologia','Fisiología'],
 ['epidemiologia','Epidemiología'],
];
const enamAreas=[
 ['medicina','Medicina interna y especialidades','med'],
 ['pediatria','Pediatría y Neonatología','ped'],
 ['gineco','Ginecología y Obstetricia','gob'],
 ['cirugia','Cirugía y especialidades quirúrgicas','cir'],
 ['psiquiatria','Psiquiatría','psi'],
 ['basicas-enam','Ciencias Básicas','bas'],
 ['salud-publica','Salud Pública, Epidemiología y Gestión','sal'],
 ['bioetica','Bioética y Medicina Legal','eti'],
 ['epidemiologia','Epidemiología',null],
];
const chapterAreas=new Map(enamAreas.flatMap(([id,,category])=>
 (ENAM_CATEGORIES.find(([key])=>key===category)?.[2]||[]).map(chapter=>[chapter,id])));
const crimedAreas={mi:'medicina',ped:'pediatria',go:'gineco',cir:'cirugia',ps:'psiquiatria'};
const sources=new Set([
 'pubmed.ncbi.nlm.nih.gov','pmc.ncbi.nlm.nih.gov','www.ncbi.nlm.nih.gov','doi.org',
 'www.gov.pe','www.gob.pe','cdn.www.gob.pe','bvs.minsa.gob.pe','www.who.int','iris.who.int','www.cdc.gov',
 'archive.cdc.gov','stacks.cdc.gov','www.nice.org.uk','openstax.org','www.niddk.nih.gov',
 'www.acog.org','www.rcog.org.uk','www.escardio.org','www.ahajournals.org','www.heart.org',
 'www.psychiatry.org','www.nimh.nih.gov','www.aap.org','publications.aap.org',
 'www.ameriburn.org','www.fda.gov','www.accessdata.fda.gov','www.nhlbi.nih.gov','kdigo.org','goldcopd.org','ginasthma.org',
 'dailymed.nlm.nih.gov','ods.od.nih.gov','surgeryreference.aofoundation.org','www.boa.ac.uk',
 'orthoinfo.aaos.org','www.rch.org.au','www.itl.nist.gov','www.un.org','databank.worldbank.org',
 'guidelines.ukkidney.org','academic.oup.com','www.nccih.nih.gov','professional.diabetes.org','www.cancer.gov',
 'www.aan.com','www.idsociety.org','uroweb.org','www.paho.org','www.unesco.org',
]);
function sourceFor(q,option=q.answer,fallback=true){
 const {optionCitations,optionSources}=q.provenance||{};
 for(let s of [...(optionCitations?.[option]||[]),...(fallback?(optionSources||[]):[])]){
  if(typeof s==='object')s=s?.url;
  try{
   const u=new URL(s);
   const reviewedSupplement=['www.gob.pe','www.cancer.gov'].includes(u.hostname)&&officialCitation(q)!==null;
   const reviewedEthics=q.id==='enam-6fce39558fdffe658c7ee659010d7a89'&&u.href==='https://www.wma.net/policies-post/wma-international-code-of-medical-ethics/';
   if(u.protocol==='https:'&&(sources.has(u.hostname)||reviewedSupplement||reviewedEthics)&&u.pathname.length>1)return u.href;
  }catch{}
 }
 return null;
}
const traumaOrSensitive=/\b(?:arma[s]?|bala[s]?|disparo[s]?|proyectil(?:es)?|atentado[s]?|masacre[s]?|asalto[s]?|explosiv\w*|veneno[s]?|intoxicaci\w*|envenen\w*|toxina[s]?|ponzo\w*|mordedura[s]?|ofidis\w*|suicid\w*|autolesi\w*|bioterror\w*|cuarta generaci[oó]n de pat[oó]genos|bioseguridad|ingenier[ií]a gen[eé]tica|manipulaci[oó]n gen[eé]tica|cultivo de microorganismos|producci[oó]n de toxinas|[aá]ntrax|carbunco|botulis\w*|viruela|[eé]bola|marburgo|peste|tularemia|brucel\w*|hemorr[aá]gica viral|diseminaci[oó]n deliberada|agresi[oó]n sexual|violencia sexual)\b/iu;
const expectsFigure=/\b(?:seg[uú]n (?:la|el) (?:imagen|figura|gr[aá]fic[oa]|trazado|tabla)|(?:en|de) (?:la|el) (?:imagen|figura|gr[aá]fic[oa]|trazado|tabla) (?:se muestra|siguiente|adjunt\w*)|(?:imagen|figura|gr[aá]fic[oa]|trazado|tabla) adjunt\w*|v[eé]ase (?:la|el)|ver (?:imagen|figura|tabla|gr[aá]fic[oa]|trazado)|observe (?:la|el) (?:imagen|figura|tabla|gr[aá]fic[oa]|trazado))\b/iu;
const optionDependent=/\b(?:todas (?:las|son) (?:anteriores|correctas)|ninguna de las anteriores|[A-D] y [A-D](?: son correctas|$)|las opciones (?:[A-D] y [A-D]|anteriores))\b/u;
const isText=(value,max)=>typeof value==='string'&&value.trim().length>0&&value.length<=max;
const tag=(q,bank)=>{
 if(bank==='enam')return chapterAreas.get(Number(q.chapter));
 if(q.chapter!=='tr')return crimedAreas[q.chapter];
 if(/^Fisiolog[ií]a /iu.test(q.topic))return 'fisiologia';
 if(/^(?:Bioestad[ií]stica:|Caso-control|Incidencia acumulada|Muestreo:|Pruebas diagn[oó]sticas:|Tasa de ataque)/iu.test(q.topic))return 'epidemiologia';
};
const officialEdits=new Map([
 ['2024-03-17',['https://www.aspefam.org.pe/enam/enam2024e/examen_enam_17.03.2024.pdf',22]],
 ['2024-07-14',['https://www.aspefam.org.pe/enam/enam2024e2/examen_enam_14.07.2024.pdf',22]],
 ['2025-03-30',['https://www.aspefam.org.pe/enam/enam2025e/examen_enam_30.03.2025.pdf',22]],
 ['2024-11-17',['https://www.aspefam.org.pe/enam/enam2024ord/examen_enam_17112024.pdf',21]],
 ['2025-12-07',['https://www.aspefam.org.pe/enam/enam2025e2/examen_enam_07.12.2025.pdf',26]],
 ['2025-10-12',['https://www.aspefam.org.pe/enam/enam2025ord/examen_enam_12.10.2025.pdf',20]],
 ['2026-04-26',['https://www.aspefam.org.pe/enam/enam2026e/examen_enam_26.04.2026.pdf',23]],
 ['2026-07-05',['https://www.aspefam.org.pe/enam/enam2026e2/examen_enam_05.07.2026.pdf',23]],
]);
const preinternosUrl='https://www.aspefam.org.pe/enam/enam2025ord/examen_enam_12.10.2025_preinternos.pdf';
const officialCitation=q=>{
 const p=q.provenance,isPreinternos=p?.examDate==='2025-10-12'&&p?.examUrl===preinternosUrl;
 const edition=isPreinternos?[preinternosUrl,20]:officialEdits.get(p?.examDate);
 if(!edition||p.examUrl!==edition[0]||!Number.isInteger(p.examNumber)||p.examNumber<1||p.examNumber>180||!Number.isInteger(p.page)||p.page<1||p.page>edition[1])return null;
 const date=p.examDate.split('-').reverse().join('/');
 return {examReference:'Adaptada del ENAM '+date+(isPreinternos?' · Preinternos':'')+' · Pregunta '+p.examNumber,examUrl:edition[0]+'#page='+p.page};
};
const chapterId=n=>'enam-cap-'+n;
function examReference(q){
 const {volume,page,examYear}=q.provenance||{};
 if(![1,2].includes(volume)||!Number.isInteger(page)||page<1||page>10000)return null;
 const year=Number(examYear);
 return 'ENAM'+(Number.isInteger(year)&&year>=2000&&year<=2100?' '+year:'')+' · Tomo '+volume+', p. '+page;
}
function recoveryMaterial(q,bank){
 const safe=(text,max)=>isText(text,max)&&!expectsFigure.test(text)&&!traumaOrSensitive.test(text)?text.trim():null;
 const book=bank==='enam'?safe(q.originalExplanation,16000):null;
 const notes=q.options.map((_,i)=>{
  const text=safe(q.distractors?.[i],2400);
  return text?{text,source:sourceFor(q,i,i===q.answer)}:null;
 });
 const reviewed=q.provenance?.caseReasoning;
 const pearl=safe(reviewed?.why,700);
 let pearlSource=null;
 try{const u=new URL(reviewed?.source?.url);if(u.protocol==='https:'&&sources.has(u.hostname))pearlSource=u.href;}catch{}
 return {book,notes,pearl:pearl&&pearlSource?{text:pearl,source:pearlSource}:null};
}
export function duelReviewNotes(q,order){
 const notes=q.recovery?.notes;
 if(!Array.isArray(notes))return null;
 const aligned=order.map(i=>i===q.answer?null:notes[i]??null);
 return aligned.some(Boolean)?aligned:null;
}
export function projectDuelLibrary(payload,bank){
 const catalog=bank==='enam'?enamAreas:areas;
 const byId=new Map(),byTopic=new Map(catalog.map(([id])=>[id,[]])),chapters=new Map();
 if(payload?.format!=='pathomaster-'+bank||!Array.isArray(payload.questions))throw Error('Banco no disponible.');
 for(const item of payload.questions){
  const q=bank==='enam'?withoutComplementaryEnamImage(item):item;
  if(!q||!(bank==='enam'?/^enam-[a-f0-9]{32}$/:/^crimed-2026-(?:mi|pe|ci|go|pb|tr)-\d{2}$/).test(q.id)||byId.has(q.id))continue;
  const topic=tag(q,bank);
  if(!byTopic.has(topic)||q.provenance?.keyAssessment||q.provenance?.caseGroup||q.variantOf||(q.images?.length||0)>0)continue;
  const practiceItem=bank==='enam'&&q.provenance?.sharedPracticeRevision===1&&q.provenance?.enamPractice===true&&q.provenance?.officialExam===false;
  if(bank==='enam'&&(!(practiceItem||q.provenance?.editorialReview?.contentHash)||q.provenance?.restoredFigure))continue;
  const options=q.options;
  if(!isText(q.prompt,2500)||!Array.isArray(options)||(options.length!==4&&!(bank==='enam'&&options.length===5))||options.some(o=>!isText(o,650)||optionDependent.test(o))||
     new Set(options.map(o=>o.trim().toLocaleLowerCase('es'))).size!==options.length||!Number.isInteger(q.answer)||q.answer<0||q.answer>=options.length)continue;
  const explanation=q.distractors?.[q.answer];
  if(!isText(explanation,1100)||expectsFigure.test(q.prompt)||expectsFigure.test(explanation)||(traumaOrSensitive.test([q.topic,q.prompt,...options,explanation].join(' '))&&!(bank==='enam'&&clinicallyReviewed(q.id))))continue;
  const source=sourceFor(q);
  if(!source)continue;
  const reference=practiceItem?'Práctica ENAM · No oficial':bank==='enam'?examReference(q):null;
  const official=bank==='enam'?officialCitation(q):null;
  const supplied=q.provenance?.caseReasoning?.findings;
  const cueFindings=(Array.isArray(supplied)?supplied:[]).filter(x=>isText(x,120)).slice(0,6);
  byId.set(q.id,Object.freeze({id:q.id,prompt:q.prompt,options:Object.freeze([...options]),answer:q.answer,explanation,source,topic,specialty:bank==='enam'&&isText(q.chapterTitle,100)?q.chapterTitle:catalog.find(([id])=>id===topic)?.[1],cueFindings,recovery:recoveryMaterial(q,bank),...(official??(reference?{examReference:reference}:{}))}));
  byTopic.get(topic).push(q.id);
  if(bank==='enam'){
   const n=Number(q.chapter),id=chapterId(n);
   if(n===29)byTopic.get('epidemiologia').push(q.id); // Existing challenges keep their topic ID.
   if(!chapters.has(n)){
    chapters.set(n,isText(q.chapterTitle,100)?q.chapterTitle:'Capítulo '+n);
    byTopic.set(id,[]);
   }
   byTopic.get(id).push(q.id);
  }
 }
 if(!byId.size)throw Error('Banco no disponible.');
 for(const ids of byTopic.values())ids.sort();
 const all=[...byId.keys()].sort();
 const topics=[{id:'mixto',label:'Mixto · todas las áreas',count:all.length},
  ...catalog.flatMap(([id,label])=>byTopic.get(id).length?[{id,label,count:byTopic.get(id).length}]:[]),
  ...[...chapters].sort(([a],[b])=>a-b).map(([n,label])=>({id:chapterId(n),label,count:byTopic.get(chapterId(n)).length,group:'chapter'}))];
 return {topics,byId,contextById:new Map(payload.questions.filter(q=>q?.id&&typeof q.prompt==='string').map(q=>[q.id,{id:q.id,prompt:q.prompt,options:q.options,answer:q.answer}])),idsFor:topicId=>[...(topicId==='mixto'?all:byTopic.get(topicId)||[])]};
}

const scopes=Object.freeze({enam:enamRequest,crimed:crimedRequest});
const cache=new Map();
export async function loadDuelLibrary(env,bank){
 if(!Object.hasOwn(scopes,bank))throw Error('Banco no disponible.');
 // Reuse only resolved projections. An in-flight stream belongs to its Worker request.
 const key=Object.keys(env).filter(k=>new RegExp('^'+bank.toUpperCase()+'_BANK_KEY_REV[0-9]+$').test(k))
  .sort((a,b)=>Number(b.split('REV')[1])-Number(a.split('REV')[1]))[0];
 if(!key||!env[key])throw Error('Banco no disponible.');
 const binding=env[key];
 const existing=cache.get(bank);
 if(existing?.binding===binding)return existing.projection;
 // The base catalog is read inside the Worker; per-round result views control answer visibility.
 const res=await scopes[bank](new Request('https://pathomaster.internal/duels'),env,{uid:'duel-library-worker',email:OWNER_EMAIL});
 if(!res.ok)throw Error('Banco no disponible.');
 const payload=await res.json();
 const projection=projectDuelLibrary(bank==='enam'?{...payload,questions:[...payload.questions,...extraEnam,...enam2026,...practice]}:payload,bank);
 cache.set(bank,{binding,projection});
 return projection;
}
