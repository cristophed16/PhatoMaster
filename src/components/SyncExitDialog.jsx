import React,{useEffect,useRef} from 'react';
import {CloudUpload} from 'lucide-react';
import './sync-exit.css';

export default function SyncExitDialog({pending,online,waiting,onWait,onLeave,onDismiss}){
 const dialog=useRef(null),primary=useRef(null);
 useEffect(()=>{
  const node=dialog.current,opener=document.activeElement;
  node.showModal();primary.current?.focus({preventScroll:true});
  return()=>{node.close();if(opener?.isConnected)opener.focus({preventScroll:true});};
 },[]);
 return <dialog ref={dialog} className="modal pm-sync-exit" aria-labelledby="pm-sync-exit-title" aria-describedby="pm-sync-exit-detail" onCancel={e=>{e.preventDefault();onDismiss();}}>
  <h2 id="pm-sync-exit-title"><CloudUpload size={22} aria-hidden="true"/> {pending?'Sincronización pendiente':'Progreso sincronizado'}</h2>
  <p id="pm-sync-exit-detail" role="status">{!pending?'Tus cambios ya están en tu cuenta.':!online?'Tus cambios están guardados aquí. Vuelve a conectarte para sincronizarlos.':waiting?'Tus cambios están guardados aquí. Esperando confirmación del servidor…':'Tus cambios están guardados aquí, pero aún no están en tu cuenta.'}</p>
  <div className="pm-sync-exit-actions">
   {pending&&<button type="button" className="pm-sync-leave" onClick={onLeave}>Salir de todos modos</button>}
   <button ref={primary} type="button" className="primary" onClick={pending?onWait:onLeave}>{pending?'Esperar':'Salir'}</button>
  </div>
 </dialog>;
}
