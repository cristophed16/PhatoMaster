import React,{useId,useMemo} from 'react';
import {Highlighter} from 'lucide-react';
import {getCaseReasoning} from '../core/caseReasoning.js';
import './case-highlighter.css';

export default function CaseHighlighter({prompt,question,active=false,locked=false,onActive}){
 const caseId=useId();
 const text=String(prompt??'').normalize('NFC');
 const cues=useMemo(()=>getCaseReasoning(question,{prompt:text}),[text,question]);
 const show=active&&!locked&&cues.spans.length>=2;
 let cursor=0;
 const parts=[];
 if(show){
  for(const {start,end} of cues.spans){
   if(start>cursor)parts.push(text.slice(cursor,start));
   parts.push(<mark key={start} className="case-highlight-ink">{text.slice(start,end)}</mark>);
   cursor=end;
  }
  if(cursor<text.length)parts.push(text.slice(cursor));
 }
 return <>
  {!locked&&<div className="case-highlight-tools">
   <button type="button" className="case-highlight-switch" aria-controls={caseId} aria-pressed={active} onClick={()=>onActive(!active)}><Highlighter size={16} aria-hidden="true"/>{active?'Ocultar pistas':'Ver pistas del caso'}</button>
  </div>}
  <div id={caseId}>
   {active&&!locked&&<p className="case-highlight-hint" role="status">{show?(cues.think||'Compara los hallazgos resaltados entre sí. ¿Qué dato pesa más al distinguir las alternativas?'):'No hay una combinación de pistas suficientemente clara para orientar este caso antes de responder.'}</p>}
   <p className="case">{show?parts:text}</p>
  </div>
 </>;
}
