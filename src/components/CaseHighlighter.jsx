import React,{useId,useMemo} from 'react';
import {Highlighter} from 'lucide-react';
import {getCaseReasoning} from '../core/caseReasoning.js';
import './case-highlighter.css';

export default function CaseHighlighter({prompt,question,active=false,locked=false,onActive,renderMeta}){
 const caseId=useId();
 const text=String(prompt??'').normalize('NFC');
 const cues=useMemo(()=>getCaseReasoning(question,{prompt:text}),[text,question]);
 const available=!locked&&cues.spans.length>=2;
 const show=available&&active;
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
 const control=available?<button type="button" className="case-highlight-switch" aria-label="Ver pistas del caso" aria-controls={caseId} aria-pressed={active} onClick={()=>onActive(!active)}><Highlighter size={16} aria-hidden="true"/></button>:null;
 return <>{renderMeta?.(control)}<div id={caseId} className="case-highlight-stem">
  {show&&<p className="case-highlight-hint" role="status">{cues.think||'Compara los hallazgos resaltados entre sí. ¿Qué dato pesa más al distinguir las alternativas?'}</p>}
  <p className="case">{show?parts:text}</p>
 </div></>;
}
