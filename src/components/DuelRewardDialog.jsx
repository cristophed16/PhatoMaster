import React,{useEffect,useId,useRef} from 'react';
import {ArrowRight,RotateCcw} from 'lucide-react';
import {DuelCoinReward} from './GoldCoin.jsx';
import './duel-reward-dialog.css';

export default function DuelRewardDialog({intent,won,coins,bonus,scoreBonus,onBack,onContinue}){
 const ref=useRef(null),heading=useRef(null),title=useId();
 const rematch=intent==='rematch',hasReward=Number.isSafeInteger(coins)&&coins>0;
 useEffect(()=>{
  const dialog=ref.current,trigger=document.activeElement;
  if(typeof dialog.showModal==='function')dialog.showModal();
  else dialog.setAttribute('open','');
  heading.current?.focus();
  return()=>{
   if(dialog.open&&typeof dialog.close==='function')dialog.close();
   if(trigger?.isConnected)trigger.focus();
  };
 },[]);
 return <dialog className="duel-reward-dialog" ref={ref} aria-modal="true" aria-labelledby={title} onCancel={e=>{e.preventDefault();onBack();}}>
  <div className="duel-reward-sheet">
   <span className="duel-reward-kicker">DUELO COMPLETADO</span>
   <h2 ref={heading} id={title} tabIndex={-1}>{won?'¡Felicidades por tu victoria!':hasReward?'¡Felicidades!':'Duelo finalizado'}</h2>
   {hasReward?<DuelCoinReward coins={coins} bonus={bonus} scoreBonus={scoreBonus}/>:<p className="duel-reward-zero">Sin monedas en este duelo.</p>}
   <div className="duel-reward-actions">
    <button type="button" className="plain" onClick={onBack}>Ver resultado</button>
    <button type="button" className="primary" onClick={onContinue}>{rematch?<><RotateCcw size={16} aria-hidden="true"/> Enviar revancha</>:<>Salir <ArrowRight size={16} aria-hidden="true"/></>}</button>
   </div>
  </div>
 </dialog>;
}
