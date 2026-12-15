import './duel-invites.css';
import React,{useEffect,useState} from 'react';
import {Trophy,X} from 'lucide-react';

export function incomingDuels(duels){
 return Array.isArray(duels)?duels.filter(d=>d?.role==='guest'&&d.state==='pending'&&typeof d.id==='string'&&typeof d.opponent==='string'&&Number.isInteger(d.duration)):[];
}
export function useDuelInvites(enabled){
 const [invites,setInvites]=useState([]);
 useEffect(()=>{
  if(!enabled){setInvites(i=>i.length?[]:i);return;}
  const ctl=new AbortController();let pending=false;
  async function poll(){
   if(ctl.signal.aborted||pending||document.visibilityState==='hidden')return;
   pending=true;
   try{
    const r=await fetch('/api/duels?scope=invites',{cache:'no-store',signal:ctl.signal});
    if(r.status===401){if(!ctl.signal.aborted)setInvites([]);return;}
    if(!r.ok)return;
    const next=incomingDuels((await r.json()).duels);
    if(!ctl.signal.aborted)setInvites(old=>old.length===next.length&&old.every((v,i)=>v.id===next[i].id&&v.opponent===next[i].opponent&&v.duration===next[i].duration&&v.lives===next[i].lives&&v.mode===next[i].mode&&v.timing===next[i].timing)?old:next);
   }catch{/* polling is independent of study and retries at the next check */}
   finally{pending=false;}
  }
  void poll();
  const timer=setInterval(poll,5000);
  window.addEventListener('focus',poll);
  document.addEventListener('visibilitychange',poll);
  return()=>{ctl.abort();clearInterval(timer);window.removeEventListener('focus',poll);document.removeEventListener('visibilitychange',poll);};
 },[enabled]);
 return invites;
}
export const groupDuelInvites=(rooms,route)=>Array.isArray(rooms)?rooms.filter(r=>r?.state==='lobby'&&r.role==='guest'&&r.status==='invited'&&typeof r.id==='string'&&typeof r.host==='string'&&Number.isInteger(r.duration)).map(r=>({id:route(r.id),opponent:r.host,lives:r.lives,duration:r.duration,group:true})):[];
const label=invite=>invite.duration/60+' min · '+(invite.lives===5?5:3)+' vidas';
const kind=invite=>invite.group?'un duelo grupal':invite.mode==='boss'?'un Caso jefe':invite.timing==='correspondence'?'un duelo por correspondencia':'un duelo';
export function DuelInviteList({invites,onOpen}){
 if(!invites.length)return null;
 return <section className="panel duel-invite-list" aria-labelledby="duel-invites-title">
  <h2 id="duel-invites-title"><Trophy size={19} aria-hidden="true"/> Retos recibidos</h2>
  <ul>{invites.map(invite=><li key={invite.id}><span><strong>{invite.opponent}</strong> te retó a {kind(invite)} de {label(invite)}.</span><button type="button" className="primary" aria-label={'Ver reto de '+invite.opponent} onClick={()=>onOpen(invite.id)}>Ver reto</button></li>)}</ul>
 </section>;
}
export function DuelInvitePopup({invite,onOpen,onDismiss,studying=false}){
 if(!invite)return null;
 return <aside className="duel-invite-popup" aria-label="Aviso de duelo">
  <div className="duel-invite-main">
   <Trophy size={21} aria-hidden="true"/>
   <div role="status"><strong>Nuevo reto</strong><p>{invite.opponent} te retó a {kind(invite)} de {label(invite)}.</p></div>
   <button type="button" className="plain duel-invite-close" aria-label="Ocultar el aviso" onClick={()=>onDismiss(invite.id)}><X size={18}/></button>
  </div>
  <button type="button" className="primary" onClick={()=>onOpen(invite.id)}>{studying?'Pausar y ver reto':'Ver reto'}</button>
 </aside>;
}
