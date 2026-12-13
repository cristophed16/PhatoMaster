import React from 'react';
import {Repeat2} from 'lucide-react';
import StudyFlag from './StudyFlag.jsx';
import StudyCopyQuestion from './StudyCopyQuestion.jsx';
import {enamFrequencyFor} from '../core/enam-frequency.js';

export default function StudySignals({question,flags,onChange,showSources=false,children,copyPrompt}){
 const evidence=enamFrequencyFor(question);
 const label=evidence?('Este objetivo apareció en '+evidence.count+' exámenes oficiales del ENAM verificados'):'';
 return <div className="pm-study-signals">
  {evidence&&(showSources?<details className="pm-enam-frequency">
   <summary title={label}><Repeat2 size={16} aria-hidden="true"/><span>{evidence.count} ENAM</span><span className="pm-signal-sr">. {label}</span></summary>
   <ul>{evidence.appearances.map(source=><li key={source.date}><a href={source.url} target="_blank" rel="noreferrer">ENAM {source.date.split('-').reverse().join('/')}{source.question?' · pregunta '+source.question:''}</a></li>)}</ul>
  </details>:<span className="pm-enam-frequency" title={label}><Repeat2 size={16} aria-hidden="true"/><span aria-hidden="true">{evidence.count} ENAM</span><span className="pm-signal-sr">{label}</span></span>)}
  {children}
  <div className="pm-study-signal-actions">
   <StudyFlag key={question?.id} question={question} flags={flags} onChange={onChange}/>
   <StudyCopyQuestion prompt={copyPrompt||question?.prompt} options={question?.options}/>
  </div>
 </div>;
}
