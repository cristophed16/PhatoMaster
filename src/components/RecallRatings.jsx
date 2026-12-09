import React,{useEffect,useRef} from 'react';

const ratings=[[1,'Otra vez'],[2,'Difícil'],[3,'Bien'],[4,'Fácil']];

export default function RecallRatings({canRate,onRate,intervals,formatDate}){
 const controls=useRef(null);
 useEffect(()=>{
  function shortcuts(e){
   if(e.defaultPrevented||e.isComposing||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!(/^[1-4]$/).test(e.key))return;
   if(e.target?.isContentEditable||e.target?.closest?.('input,textarea,select,[role="textbox"],[role="dialog"],summary'))return;
   if(document.querySelector('[aria-modal="true"]')||document.querySelector('.sidebar.open'))return;
   const button=controls.current?.querySelector(`button[data-rating="${e.key}"]:not(:disabled)`);
   if(button){e.preventDefault();button.click();}
  }
  window.addEventListener('keydown',shortcuts);
  return()=>window.removeEventListener('keydown',shortcuts);
 },[]);
 return <div className="pm-recall-ratings" ref={controls} role="group" aria-label="Valorar recuerdo">
  {ratings.map(([id,label])=>{
   const enabled=canRate(id),date=intervals[id]&&formatDate(intervals[id]);
   return <button key={id} type="button" data-rating={id} className="pm-recall-rating" disabled={!enabled} aria-keyshortcuts={enabled?String(id):undefined} onClick={()=>onRate(id)}>
    <strong>{label}</strong><kbd aria-hidden="true">{id}</kbd>{date&&enabled&&<small>{date}</small>}
   </button>;
  })}
 </div>;
}
