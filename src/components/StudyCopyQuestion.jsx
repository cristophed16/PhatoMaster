import React,{useEffect,useRef,useState} from 'react';
import {Check,Copy} from 'lucide-react';
import './study-copy-question.css';

async function copyText(text){
 if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return;}
 const field=document.createElement('textarea');
 field.value=text;field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';
 document.body.append(field);field.select();
 const copied=document.execCommand?.('copy')===true;
 field.remove();
 if(!copied)throw Error('No se pudo copiar al portapapeles.');
}

export default function StudyCopyQuestion({prompt,options=[]}){
 const [status,setStatus]=useState('idle'),timer=useRef(null);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 if(!prompt||!Array.isArray(options)||!options.length)return null;
 async function copyQuestion(event){
  event.stopPropagation();
  const text=[prompt.trim(),'',...options.map((option,index)=>String.fromCharCode(65+index)+'. '+option)].join('\n');
  try{await copyText(text);setStatus('copied');}
  catch{setStatus('failed');}
  clearTimeout(timer.current);
  timer.current=setTimeout(()=>setStatus('idle'),1800);
 }
 const label=status==='copied'?'Pregunta y alternativas copiadas':status==='failed'?'No se pudo copiar; inténtalo de nuevo':'Copiar pregunta para consultar con IA';
 return <button type="button" className="pm-study-copy" aria-label={label} title={label} onClick={copyQuestion}>
  {status==='copied'?<Check size={17} aria-hidden="true"/>:<Copy size={17} aria-hidden="true"/>}
  <span className="pm-study-copy-status" aria-live="polite">{status==='copied'?'Pregunta y alternativas copiadas':status==='failed'?'No se pudo copiar':''}</span>
 </button>;
}
