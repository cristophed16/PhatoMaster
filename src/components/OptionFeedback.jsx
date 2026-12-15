import {usesEnamCommentKey,cleanCommentKeyNote} from '../core/enamCommentKeys.js';
import {studyAnswer} from '../core/studyAnswer.js';
import {isCrimed} from '../core/crimed.js';
import {clinicalContext} from '../core/clinicalContext.js';
import React,{useId} from 'react';
import {Check} from 'lucide-react';
import './option-feedback.css';

const allowedSourceHosts=new Set(['bvs.minsa.gob.pe','iris.who.int','www.ncbi.nlm.nih.gov','pubmed.ncbi.nlm.nih.gov','www.iasp-pain.org','www.nimh.nih.gov','www.nhlbi.nih.gov','dictionary.apa.org','www.who.int','www.nice.org.uk','www.extrip-workgroup.org','www.cdc.gov','pmc.ncbi.nlm.nih.gov','www.nia.nih.gov','www.fda.gov','www.accessdata.fda.gov','lincs.ed.gov','www.asahq.org','www.rch.org.au','www.itl.nist.gov','archive.cdc.gov','doi.org','ameriburn.org','www.ameriburn.org','www.gob.pe','cdn.www.gob.pe','openstax.org','goldcopd.org','www.childrens.health.qld.gov.au','www.ema.europa.eu','www.wma.net','cmp.org.pe','clinicalinfo.hiv.gov','stacks.cdc.gov']);
const crimedSources=new Set(['academic.oup.com', 'americanheadachesociety.org', 'cdn.www.gob.pe', 'clinicalinfo.hiv.gov', 'cmp.org.pe', 'cpr.heart.org', 'dermnetnz.org', 'doi.org', 'gi.org', 'ginasthma.org', 'goldcopd.org', 'iris.who.int', 'kdigo.org', 'medicalguidelines.msf.org', 'ods.od.nih.gov', 'openstax.org', 'pbdigital.paho.org', 'platform.who.int', 'pmc.ncbi.nlm.nih.gov', 'prod.asrm.org', 'psychiatryonline.org', 'publications.aap.org', 'pubmed.ncbi.nlm.nih.gov', 'stacks.cdc.gov', 'uroweb.org', 'www.aao.org', 'www.aaojournal.org', 'www.aaos.org', 'www.acmt.net', 'www.ahajournals.org', 'www.ahrq.gov', 'www.ameriburn.org', 'www.auanet.org', 'www.bapm.org', 'www.cdc.gov', 'www.cns.org', 'www.connecticutchildrens.org', 'www.endocrine.org', 'www.ern-ernica.eu', 'www.escardio.org', 'www.essalud.gob.pe', 'www.fda.gov', 'www.gob.pe', 'www.gov.br', 'www.heart.org', 'www.idsociety.org', 'www.inmp.gob.pe', 'www.isuog.org', 'www.ncbi.nlm.nih.gov', 'www.nhs.uk', 'www.nice.org.uk', 'www.omge.org', 'www.openanesthesia.org', 'www.orthoinfo.org', 'www.paho.org', 'www.psychiatry.org', 'www.rch.org.au', 'www.thyroid.org', 'www.ukkidney.org', 'www.unesco.org', 'www.who.int']);
const crimedHostedResources=new Set(['https://hubble-live-assets.s3.eu-west-1.amazonaws.com/bapm/file_asset/file/2864/Identification_and_Management_of_Neonatal_Hypoglycaemia_Sept_24.pdf']);
function checkedSource(entry,crimed=false){
  if(typeof entry?.title!=='string'||typeof entry?.url!=='string')return null;
  try{const url=new URL(entry.url);return url.protocol==='https:'&&(allowedSourceHosts.has(url.hostname)||(crimed&&(crimedSources.has(url.hostname)||crimedHostedResources.has(url.href))))&&(url.hostname!=='pubmed.ncbi.nlm.nih.gov'||/^\/\d+\/?$/.test(url.pathname))?{title:entry.title,url:url.href}:null;}catch{return null;}
}
const assessmentKinds={discrepancy:'La evidencia discrepa de la clave',outdated:'Clave histórica: el manejo ha cambiado',historical:'Clave histórica: contrástala con la evidencia actual',ambiguous:'Pregunta con una clave discutible'};
function keyAssessmentFor(question){
 const a=question.provenance?.keyAssessment;
 if(!Object.hasOwn(assessmentKinds,a?.kind)||typeof a.summary!=='string'||!a.summary.trim()||a.bankAnswer!==question.answer)return null;
 const citations=Array.isArray(a.sources)?a.sources.map(s=>checkedSource(s)).filter(Boolean):[];
 if(!citations.length)return null;
 const supported=Number.isInteger(a.supportedOption)&&a.supportedOption!==question.answer&&a.supportedOption>=0&&a.supportedOption<question.options.length?a.supportedOption:null;
 return {...a,supported,citations};
}
function KeyAssessment({question,assessment,gradedKey,displayOrder}){
 const letter=i=>String.fromCharCode(65+displayOrder.indexOf(i));
 return <aside className="key-assessment" aria-label="Clave ENAM y evidencia clínica">
  <h3>{assessmentKinds[assessment.kind]}</h3>
  <p><strong>{studyAnswer(question)!==question.answer?'Clave impresa del ENAM:':'Clave ENAM:'}</strong> {letter(question.answer)}. {question.options[question.answer]}</p>
  {assessment.supported!==null&&<p><strong>Alternativa respaldada:</strong> {letter(assessment.supported)}. {question.options[assessment.supported]}</p>}
  <p><strong>Qué dice la evidencia:</strong> {assessment.summary}</p>
  <div className="answer-citations"><small>Fuentes:</small>{assessment.citations.map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.title}</a>)}</div>
  <small>{gradedKey===assessment.supported?'Se califica con la alternativa respaldada. La clave impresa queda como referencia.':studyAnswer(question)!==question.answer?'Este intento se guardó con la clave impresa. Desde ahora se califica con la alternativa respaldada.':'El puntaje conserva la clave original del ENAM.'}</small>
 </aside>;
}
export default function OptionFeedback({question,notes,selected,isEnam,gradedKey=studyAnswer(question),displayOrder=null,prioritizeSelectedAndKey=false}){
 const titleId=useId();
 if(!isEnam&&!notes.some(Boolean))return null;
 const corrected=isEnam&&usesEnamCommentKey(question),key=corrected?studyAnswer(question):gradedKey;
 const order=Array.isArray(displayOrder)&&displayOrder.length===question.options.length?displayOrder:question.options.map((_,i)=>i);
 const explanationOrder=prioritizeSelectedAndKey&&Number.isInteger(selected)?[selected,...(selected===key?[]:[key]),...order.filter(i=>i!==selected&&i!==key)]:order;
 const evidence=question.provenance?.optionEvidence,assessment=isEnam&&!corrected?keyAssessmentFor(question):null;
 const crimed=isCrimed(question);
 const sources=Array.isArray(question.provenance?.optionSources)?question.provenance.optionSources.map(s=>checkedSource(s,crimed)).filter(Boolean):[];
 return <section className="panel option-feedback" aria-labelledby={titleId}>
  <h2 id={titleId} className="pm-sr-only">Alternativa por alternativa</h2>
  {assessment&&<KeyAssessment question={question} assessment={assessment} gradedKey={gradedKey} displayOrder={order}/>}
  <ol className="option-feedback-list">
   {explanationOrder.map(i=>{
    const displayIndex=order.indexOf(i);
    const option=question.options[i],keyed=i===key,chosen=i===selected,showKeyLabel=keyed&&(!isEnam||corrected||gradedKey!==question.answer||assessment),reason=cleanCommentKeyNote(notes[i],question), context=!reason&&clinicalContext(option);
    const optionCitations=question.provenance?.optionCitations?.[i];
    const citations=Array.isArray(optionCitations)?optionCitations.map(s=>checkedSource(s,crimed)).filter(Boolean):[];
    return <li className={`${keyed?'answer-note keyed':chosen?'answer-note missed':'answer-note'}${prioritizeSelectedAndKey&&keyed?' answer-note-priority-key':''}`} key={i}>
     <div className="answer-note-title"><span className="answer-letter">{String.fromCharCode(65+displayIndex)}</span><strong>{option}</strong>{chosen&&<span className="pm-sr-only">Tu elección</span>}</div>
     {showKeyLabel&&<div className="answer-note-labels"><span className="badge green"><Check size={13} aria-hidden="true"/> {corrected?'Respuesta revisada':isEnam?(gradedKey===question.answer?'Clave ENAM':'Respuesta respaldada'):'Clave del banco'}</span></div>}
     {reason?<><p>{reason}</p>
      {citations.length>0?<div className="answer-citations"><small>Fuente:</small>{citations.map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.title}</a>)}</div>:<small>{evidence?.[i]==='book'?'Basada en el comentario del libro':evidence?.[i]==='didactic'?'Explicación didáctica':'Nota de estudio'}</small>}
     </>:context?<><p>{context.text}</p><small>Contexto clínico · <a href={context.url} target="_blank" rel="noreferrer">{context.title}</a></small></>:null}
    </li>;
   })}
  </ol>
  {sources.length>0&&<details className="option-feedback-sources"><summary>{crimed?'Fuente de este caso':'Fuentes de la explicación didáctica'}</summary><ul>{sources.map(s=><li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul></details>}
 </section>;
}
