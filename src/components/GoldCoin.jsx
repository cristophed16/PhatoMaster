import React,{useId} from 'react';
import './gold-coin.css';

export function GoldCoin({size=22}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const paint=n=>'url(#'+id+n+')';
 return <svg className="pm-gold-coin" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id={id+'edge'} x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#ffdf78"/><stop offset=".40" stopColor="#da921b"/><stop offset=".69" stopColor="#a45a0e"/><stop offset="1" stopColor="#683507"/></linearGradient>
   <radialGradient id={id+'face'} cx=".34" cy=".24" r=".86"><stop stopColor="#fff5b3"/><stop offset=".35" stopColor="#ffe179"/><stop offset=".72" stopColor="#eaaa2f"/><stop offset="1" stopColor="#b76a12"/></radialGradient>
   <linearGradient id={id+'ridge'} x1="0" y1="0" x2=".75" y2="1"><stop stopColor="#fff4ac"/><stop offset=".5" stopColor="#a85808"/><stop offset="1" stopColor="#ffdc77"/></linearGradient>
  </defs>
  <ellipse cx="16.8" cy="27.6" rx="10" ry="2.35" fill="#251600" opacity=".19"/>
  <path d="M11 4.3C17.5 1 24.2 4 27 9.6s1.6 13.4-4.3 17.2l-3 1.7-3.5-24.7Z" fill={paint('edge')} stroke="#82450b" strokeWidth=".65"/>
  <path d="m25.5 12.6 2.5-1m-2 4.1 2.6-1m-3.1 4 2.6-1m-3.6 4 2.7-1.2m-4.5 4.3 2.4-1.2" stroke="#6f3909" strokeWidth=".62" opacity=".68" fill="none"/>
  <g transform="rotate(-16 14.7 16)">
   <ellipse cx="14.7" cy="16" rx="10.8" ry="12.5" fill={paint('face')} stroke="#985011" strokeWidth=".75"/>
   <ellipse cx="14.7" cy="16" rx="8.7" ry="10.35" fill="none" stroke={paint('ridge')} strokeWidth="1.2"/>
   <path d="M9.1 10.2c1.1-2.1 3.8-3.4 6.4-3.4" stroke="#fff8c8" strokeWidth=".9" strokeLinecap="round" fill="none" opacity=".9"/>
   <path d="M14.6 21.4v-6.5m0 3.3c-4.3-.1-5.5-2.5-5.5-4.6 3.5.3 5.4 1.8 5.5 4.6Zm0 0c.2-3.5 2.3-5.9 5.4-6.4 0 3.1-2 5.7-5.4 6.4Z" transform="translate(.45 .6)" fill="none" stroke="#fff0aa" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/>
   <path d="M14.6 21.4v-6.5m0 3.3c-4.3-.1-5.5-2.5-5.5-4.6 3.5.3 5.4 1.8 5.5 4.6Zm0 0c.2-3.5 2.3-5.9 5.4-6.4 0 3.1-2 5.7-5.4 6.4Z" fill="none" stroke="#84460c" strokeWidth="1.12" strokeLinecap="round" strokeLinejoin="round"/>
  </g>
 </svg>;
}

export function DuelCoinReward({coins,bonus=0,scoreBonus=0}){
 if(!Number.isSafeInteger(coins)||coins<1)return null;
 return <p className="pm-coin-reward" data-score-bonus={scoreBonus>0||undefined}><span className="pm-coin-total"><GoldCoin size={24}/><span>+{coins} <span className="pm-coin-sr">{coins===1?'moneda de oro':'monedas de oro'}</span></span></span>{(bonus>0||scoreBonus>0)&&<span className="pm-coin-bonuses">{bonus>0&&<small>{bonus} de racha</small>}{scoreBonus>0&&<small>{scoreBonus} por puntaje</small>}</span>}</p>;
}
