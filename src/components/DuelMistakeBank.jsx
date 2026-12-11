import React,{useState} from 'react';
import {ArrowLeft,Check} from 'lucide-react';

export default function DuelMistakeBank({records,onReview}){
 const [limit,setLimit]=useState(10),[opened,setOpened]=useState(''),[choice,setChoice]=useState(null);
 const entries=Object.entries(records||{}).sort(([a,x],[b,y])=>Number(!!x.reviewed)-Number(!!y.reviewed)||y.at-x.at||a.localeCompare(b));
 const active=records?.[opened],correct=active&&choice===active.answer;
 if(active)return <section className="panel" aria-label="Repasar un desacierto del duelo">
  <button type="button" className="text-button" onClick={()=>{setOpened('');setChoice(null);}}><ArrowLeft size={16}/>Volver a desaciertos de duelos</button>
  <h2>Del duelo</h2><p className="case">{active.prompt}</p>
  <div className="options">{active.options.map((option,i)=><button type="button" key={i} disabled={correct}
   className={'option'+(correct&&i===active.answer?' correct':choice===i?' wrong':'')} onClick={()=>{
    setChoice(i);if(i===active.answer)onReview?.(opened,active);
   }}><b>{String.fromCharCode(65+i)}</b><span>{option}</span>{correct&&i===active.answer&&<Check size={18} aria-label="Correcta"/>}</button>)}</div>
  {choice!==null&&<div role="status">{correct?<><p>{active.explanation}</p>{active.source&&<a href={active.source} target="_blank" rel="noreferrer">Ver fuente</a>}</>:<p>Inténtalo otra vez.</p>}</div>}
 </section>;
 return <section className="panel">
  <h2>Desaciertos de duelos</h2>
  {entries.length?<ul className="eb-list">{entries.slice(0,limit).map(([id,row])=><li className="eb-row" key={id}>
   <div><strong>{row.bank==='enam'?'ENAM':row.bank==='crimed'?'CRIMED':'Duelo'}</strong><span className="eb-case">{row.prompt}</span></div>
   <div className="eb-row-actions">{row.reviewed&&<span className="badge green">Repasada</span>}<button type="button" onClick={()=>{setOpened(id);setChoice(null);}}>Repasar</button></div>
  </li>)}</ul>:<p>Tus respuestas incorrectas aparecerán aquí al cargar el resultado de un duelo.</p>}
  {entries.length>limit&&<button type="button" onClick={()=>setLimit(n=>n+10)}>Ver más</button>}
 </section>;
}
