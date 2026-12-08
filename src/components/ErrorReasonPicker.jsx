import React,{useRef,useState} from 'react';
import {ERROR_REASONS,isMissedAttempt,reasonFor} from '../core/errorReasons.js';
import './error-reasons.css';

export default function ErrorReasonPicker({attempt,onChange}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(false),lock=useRef(false);
 if(!onChange||!isMissedAttempt(attempt))return null;
 const selected=reasonFor(attempt);
 async function choose(id){
  if(lock.current)return;lock.current=true;setBusy(true);setError(false);
  try{await onChange(attempt.id,selected===id?null:id);}
  catch(e){setError(e?.name==='QuotaExceededError'?'El navegador no tiene espacio para guardar el motivo.':'No se pudo guardar el motivo. Inténtalo otra vez.');}
  finally{lock.current=false;setBusy(false);}
 }
 return <fieldset className="pm-error-reason">
  <legend>Motivo del error <span>opcional</span></legend>
  <div>{ERROR_REASONS.map(([id,label])=><button key={id} type="button" aria-pressed={selected===id} disabled={busy} onClick={()=>choose(id)}>{label}</button>)}</div>
  {error&&<p role="alert">{error}</p>}
 </fieldset>;
}
