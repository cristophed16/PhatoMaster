import React from 'react';
import {GoldCoin} from './GoldCoin.jsx';
import {STUDY_STARS_MIN_QUESTIONS} from '../core/studyStars.js';
import './study-stars.css';

const STAR='M12 2.6c.4 0 .8.2 1 .6l2.5 5.1 5.6.8c.9.1 1.3 1.3.6 1.9l-4.1 4 1 5.6c.2.9-.8 1.6-1.6 1.2L12 19.1l-5 2.7c-.8.4-1.8-.3-1.6-1.2l1-5.6-4.1-4c-.7-.6-.3-1.8.6-1.9l5.6-.8 2.5-5.1c.2-.4.6-.6 1-.6Z';
export default function StudyStars({stars,coins,total}){
 return <div className="study-stars">
  <div className="study-stars-row" role="img" aria-label={stars+' de 3 estrellas'}>
   {[0,1,2].map(i=><svg key={i} className="study-star" data-on={i<stars||undefined} style={{'--i':i}} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <defs><linearGradient id={'study-star-g'+i} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2a8"/><stop offset=".55" stopColor="#ffd54a"/><stop offset="1" stopColor="#f0a826"/></linearGradient></defs>
    <path d={STAR} style={i<stars?{fill:'url(#study-star-g'+i+')'}:undefined}/>
    {i<stars&&<path className="study-star-shine" d="M8.3 9.2c1.2-.3 2-.9 2.6-2.1"/>}
   </svg>)}
  </div>
  {coins>0?<p className="study-stars-coins"><GoldCoin size={20}/><b>+{coins}</b> {coins===1?'moneda':'monedas'} por {stars===1?'la estrella':'las estrellas'}</p>
   :total<STUDY_STARS_MIN_QUESTIONS?<p className="study-stars-note">Las estrellas dan monedas en sesiones de {STUDY_STARS_MIN_QUESTIONS} preguntas o más.</p>:null}
 </div>;
}
