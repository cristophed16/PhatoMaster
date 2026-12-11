import React,{useEffect,useRef,useState} from 'react';
import {ArrowLeft} from 'lucide-react';
import './hemostasis-frame.css';

const RESULT_TYPE='pathomaster:hemostasis-result';
const ranks=new Set(['aprendiz','interno','residente','especialista']);
const patients=new Set(['sano','warf','hep','hemoA','hemoB']);
function validResult(value){
 return value&&value.type===RESULT_TYPE&&typeof value.gameId==='string'&&/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(value.gameId)
  &&Number.isSafeInteger(value.score)&&value.score>=0&&value.score<=1000000&&typeof value.won==='boolean'
  &&Number.isSafeInteger(value.level)&&value.level>=1&&value.level<=2&&ranks.has(value.rank)&&patients.has(value.patient)
  &&Number.isSafeInteger(value.seconds)&&value.seconds>=0&&value.seconds<=3600
  &&Number.isSafeInteger(value.volemia)&&value.volemia>=0&&value.volemia<=100
  &&Number.isSafeInteger(value.maxThrombosis)&&value.maxThrombosis>=0&&value.maxThrombosis<=100
  &&Number.isSafeInteger(value.errors)&&value.errors>=0&&value.errors<=1000;
}

export default function HemostasisFrame({onBack,notify}){
 const frame=useRef(null),savedIds=useRef(new Set()),[status,setStatus]=useState('');
 useEffect(()=>{
  const receive=async event=>{
   if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow||!validResult(event.data)||savedIds.current.has(event.data.gameId))return;
   const result=event.data;
   try{
    const response=await fetch('/api/hemostasis-matches',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(result)});
    const body=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(body.error||'No se pudo guardar el resultado.');
    savedIds.current.add(result.gameId);setStatus('Puntaje guardado en tu cuenta.');
   }catch(error){setStatus('');notify?.('La partida terminó, pero no se pudo guardar el puntaje: '+error.message);}
  };
  window.addEventListener('message',receive);
  return()=>window.removeEventListener('message',receive);
 },[notify]);
 return <section className="pm-hemostasis-fullscreen" aria-label="Hemostasia">
  <iframe ref={frame} title="Videojuego Hemostasia" src="/games/hemostasia-personal.html" allow="autoplay"/>
  <button type="button" className="pm-hemostasis-back" onClick={onBack} aria-label="Volver a Videojuegos" title="Volver a Videojuegos"><ArrowLeft size={17} aria-hidden="true"/><span>Videojuegos</span></button>
  <span className="pm-hemostasis-status" role="status" aria-live="polite">{status}</span>
 </section>;
}
