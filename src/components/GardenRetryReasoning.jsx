import React,{useEffect,useRef,useState} from 'react';
import {Eye,PenLine} from 'lucide-react';

export default function GardenRetryReasoning({previousChoice,revealed,onReveal}){
 const [why,setWhy]=useState(''),[whyNot,setWhyNot]=useState('');
 const revealedHeading=useRef(null),openedHere=useRef(false);
 useEffect(()=>{if(revealed&&openedHere.current)revealedHeading.current?.focus();},[revealed]);
 if(revealed){
  return <section className="panel garden-justify garden-justify-revealed">
   <h2 ref={revealedHeading} tabIndex={-1}>Contrasta tu razonamiento</h2>
   {(why||whyNot)&&<dl><div><dt>Por qué sí</dt><dd>{why}</dd></div><div><dt>Por qué no</dt><dd>{whyNot}</dd></div></dl>}
  </section>;
 }
 return <form className="panel garden-justify" aria-label="Justifica tu respuesta" onSubmit={event=>{
  event.preventDefault();if(!why.trim()||!whyNot.trim())return;
  openedHere.current=true;onReveal();
 }}>
  <h2><PenLine size={17} aria-hidden="true"/> Justifica tu respuesta</h2>
  <label>¿Por qué es correcta?<textarea rows={2} maxLength={400} onInput={e=>setWhy(e.target.value)} placeholder="El dato o mecanismo clave…"/></label>
  <label>¿Por qué no era la anterior?<span className="garden-justify-previous">{previousChoice}</span><textarea rows={2} maxLength={400} onInput={e=>setWhyNot(e.target.value)} placeholder="Lo que la descarta…"/></label>
  <div className="garden-justify-cover">
   <div className="garden-justify-lines" aria-hidden="true"><span/><span/><span/></div>
   <button type="submit" disabled={!why.trim()||!whyNot.trim()} className="primary"><Eye size={17} aria-hidden="true"/> Revelar explicación</button>
  </div>
 </form>;
}
