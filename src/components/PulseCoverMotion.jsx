import React,{useEffect,useId,useMemo,useRef} from 'react';
import art from './pulso-latido.js';
import {pulseFrame} from '../core/pulseTimeline.js';

// SVG IDs must be unique when the editor and a preview share a document.
function withSvgIds(svg, prefix){
 return svg.replace(/(id="|href="#|url\(#)([\w-]+)/g, '$1'+prefix+'-$2');
}

export default function PulseCoverMotion(){
 const id=useId();
 const ref=useRef(null);
 const markup=useMemo(()=>({__html:withSvgIds(art,'pulse'+id.replace(/[^\w-]/g,''))}),[id]);
 useEffect(()=>{
  const container=ref.current;
  const trace=container.querySelector('[data-ecg-window]');
  const recovery=container.querySelector('[data-recovery-front]');
  const stages=new Map([...container.querySelectorAll('[data-pulse-stage]')].map(el=>[el.dataset.pulseStage,el]));
  const motion=window.matchMedia?.('(prefers-reduced-motion: no-preference) and (forced-colors: none)');
  if(!motion)return;
  let request=0, start, active, visible=!('IntersectionObserver' in window);
  function render(elapsed){
   const {width,stage,intensity,recoveryY}=pulseFrame(elapsed);
   trace.setAttribute('width',width.toFixed(3));
   if(active!==stage)stages.get(active)?.setAttribute('opacity','0');
   if(stage==='recovery')recovery.setAttribute('y',recoveryY.toFixed(3));
   stages.get(stage)?.setAttribute('opacity',intensity.toFixed(3));
   active=stage;
   container.dataset.phase=stage??'baseline';
  }
  function tick(now){
   start??=now;
   render(now-start);
   request=requestAnimationFrame(tick);
  }
  function reconcile(){
   if(visible && motion.matches && !document.hidden){
    if(!request)request=requestAnimationFrame(tick);
   }else{
    cancelAnimationFrame(request);
    request=0;
    start=undefined;
    render(0);
   }
  }
  const observer='IntersectionObserver' in window ? new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   reconcile();
  }):null;
  observer?.observe(container);
  motion.addEventListener('change',reconcile);
  document.addEventListener('visibilitychange',reconcile);
  reconcile();
  return ()=>{
   observer?.disconnect();
   cancelAnimationFrame(request);
   motion.removeEventListener('change',reconcile);
   document.removeEventListener('visibilitychange',reconcile);
  };
 },[]);
 return <div ref={ref} className="pm-cover-pulse-motion" aria-hidden="true" dangerouslySetInnerHTML={markup}/>;
}
