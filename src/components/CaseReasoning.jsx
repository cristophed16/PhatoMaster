import React,{useId,useMemo} from 'react';
import {Highlighter} from 'lucide-react';
import {getCaseReasoning} from '../core/caseReasoning.js';
import './case-highlighter.css';

export default function CaseReasoning({question,selected,notes,answerKey}){
 const title=useId();
 const reasoning=useMemo(()=>getCaseReasoning(question,{notes,selected,answerKey}),[question,notes,selected,answerKey]);
 const {spans,why,source,comparison}=reasoning;
 if(!why&&!comparison)return null;
 const text=String(question.prompt??'').normalize('NFC');
 return <section className="panel case-reasoning" aria-labelledby={title}>
  <h2 id={title}><Highlighter size={18} aria-hidden="true"/>Cómo se conectan las pistas</h2>
  {why&&<>
   <ul className="case-reasoning-findings" aria-label="Hallazgos del caso">{spans.map(({start,end})=><li key={start}><mark className="case-highlight-ink">{text.slice(start,end)}</mark></li>)}</ul>
   <p>{why}</p>
   <a className="small" href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
  </>}
  {comparison&&<details className="case-reasoning-compare">
   <summary>Contrastar tu alternativa: {comparison.alternative}</summary>
   <p>{comparison.note}</p>
   <div className="case-reasoning-links">{comparison.refs.map(s=><a key={s.url} className="small" href={s.url} target="_blank" rel="noreferrer">{s.title}</a>)}</div>
  </details>}
 </section>;
}
