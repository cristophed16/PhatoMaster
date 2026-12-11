import React,{useRef,useState} from 'react';
import {Flag} from 'lucide-react';
import {hasStudyFlag} from '../core/studyFlags.js';
import './study-flags.css';
export default function StudyFlag({question,flags,onChange}){
 const [pending,setPending]=useState(false),lock=useRef(false);
 if(!question?.id||!onChange)return null;
 const active=hasStudyFlag(flags,question.id);
 return <button type="button" className="plain pm-study-flag" aria-label={active?'Quitar marca de repaso':'Marcar para repasar'} aria-pressed={active} title={active?'Quitar marca de repaso':'Marcar para repasar'} disabled={pending}
  onClick={async()=>{if(lock.current)return;lock.current=true;setPending(true);try{await onChange(question.id,!active,question);}finally{lock.current=false;setPending(false);}}}>
  <Flag size={18} fill={active?'currentColor':'none'} aria-hidden="true"/>
 </button>;
}
