import React,{useState} from 'react';
import {GoldCoin} from './GoldCoin.jsx';
import {NAMEPLATES,NAMEPLATE_PRICE} from '../../server/nameplate-catalog.js';
import './nameplate.css';

export function Nameplate({id}){
 const badge=NAMEPLATES.find(x=>x.id===id);
 return badge?<img className="pm-nameplate" data-nameplate={badge.id} src={'/nameplates/'+badge.id+'.webp'} alt={'Insignia decorativa: '+badge.name} title={badge.name+' · Insignia decorativa'} width="16" height="16" draggable={false}/>:null;
}
export function NameplateShop({wallet,onChange}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function act(kind,id){
  if(busy)return;setBusy(true);setError('');
  try{await onChange(kind,id);}catch(e){setError(e.message||'No se pudo guardar la insignia.');}finally{setBusy(false);}
 }
 return <section className="pm-profile-card pm-nameplate-shop" aria-labelledby="nameplate-shop-title">
  <h2 id="nameplate-shop-title">Insignias</h2>
  <p>Decorativas y visibles para tus amigos. No acreditan afiliación ni dan ventajas en duelos.</p>
  <ul>{NAMEPLATES.map(b=>{
   const owned=wallet.nameplates.has(b.id),equipped=wallet.nameplateBadge===b.id;
   return <li key={b.id}><Nameplate id={b.id}/><strong>{b.name}</strong>{owned?
    <button type="button" disabled={busy} onClick={()=>act('equip',equipped?null:b.id)}>{equipped?'Quitar':'Usar'}</button>:
    <button type="button" disabled={busy||wallet.balance<NAMEPLATE_PRICE} aria-label={'Comprar '+b.name+' por '+NAMEPLATE_PRICE+' monedas'} onClick={()=>act('buy',b.id)}><GoldCoin size={16}/>{NAMEPLATE_PRICE}</button>}</li>;
  })}</ul>
  {error&&<p role="alert">{error}</p>}
 </section>;
}

export function ProfileName({name,badge}){
 return badge?<span className="pm-nameplate-line"><span>{name}</span><Nameplate id={badge}/></span>:name;
}
