import React,{useEffect,useRef,useState} from 'react';
import {Music} from 'lucide-react';
// Música del jardín durante una sesión de Biblioteca. Apagada por defecto, con su propia
// preferencia; un único <audio> que solo se descarga al encenderla y se libera al salir.
const KEY='pm-study-music',VOLUME=.3;
const readOn=()=>{try{return localStorage.getItem(KEY)==='on';}catch{return false;}};
const SCENES=['clasico','zen','invernadero','claustro','crepusculo','pradera'];

export default function SessionMusic({scene}){
 const [on,setOn]=useState(readOn);
 const audio=useRef(null),fade=useRef(null);
 const src='/garden-music/'+(SCENES.includes(scene)?scene:'clasico')+'.m4a';
 useEffect(()=>{
  if(!on)return;
  const a=new Audio();a.preload='none';a.loop=true;a.volume=0;a.src=src;audio.current=a;
  let waiting=null;
  const ramp=()=>{clearInterval(fade.current);fade.current=setInterval(()=>{a.volume=Math.min(VOLUME,a.volume+.02);if(a.volume>=VOLUME)clearInterval(fade.current);},80);};
  const play=()=>a.play().then(ramp).catch(()=>{ // sin gesto previo el navegador bloquea: espera al primer toque
   if(waiting)return;waiting=()=>{document.removeEventListener('pointerdown',waiting);waiting=null;play();};
   document.addEventListener('pointerdown',waiting,{once:true});
  });
  const vis=()=>{if(document.hidden)a.pause();else play();};
  play();document.addEventListener('visibilitychange',vis);
  return()=>{clearInterval(fade.current);document.removeEventListener('visibilitychange',vis);if(waiting)document.removeEventListener('pointerdown',waiting);a.pause();a.removeAttribute('src');a.load();audio.current=null;};
 },[on,src]);
 const toggle=()=>{const next=!on;try{localStorage.setItem(KEY,next?'on':'off');}catch{}setOn(next);};
 return <button type="button" className="plain session-music" aria-pressed={on} aria-label={on?'Apagar música del jardín':'Escuchar música del jardín'} title={on?'Apagar música':'Música del jardín'} onClick={toggle}><Music size={15} aria-hidden="true"/></button>;
}
