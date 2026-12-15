import React from 'react';
import {Gauge} from 'lucide-react';
import {CALIBRATION_MIN,CONFIDENCE_LEVELS,calibrationMap} from '../core/calibration.js';

const VERDICT={over:'Más seguro que certero',under:'Sabes más de lo que crees',calibrated:'Confianza ajustada',few:'Pocas respuestas'};
const pct=c=>c.n>=CALIBRATION_MIN?Math.round(100*c.correct/c.n):null;

export default function CalibrationMap({data,embedded=false}){
 const map=calibrationMap(data);
 return <section className={(embedded?'':'panel ')+'pm-calibration'+(embedded?' is-embedded':'')} aria-labelledby="pm-calibration-title">
  <h2 id="pm-calibration-title" className={embedded?'pm-sr-only':undefined}><Gauge size={20} aria-hidden="true"/>Mapa de calibración</h2>
  <p className="small muted">Cuánto aciertas según la seguridad que marcaste después de responder. Los porcentajes y señales requieren al menos {CALIBRATION_MIN} respuestas por nivel; son orientativos, no diagnósticos.</p>
  {map.total===0?<p className="pm-calibration-empty">Marca tu seguridad al responder en la Biblioteca y aquí verás si tu confianza coincide con tus aciertos.</p>:<>
   <div className="pm-cal-overall" role="list" aria-label="Acierto según tu seguridad, en todas las especialidades">
    {CONFIDENCE_LEVELS.map(([id,label])=>{const c=map.overall[id],p=pct(c);return <div role="listitem" key={id} className={'pm-cal-level is-'+id}>
     <span>{label}</span><strong>{p===null?'—':p+' %'}</strong><small>{c.n} {c.n===1?'respuesta':'respuestas'}</small></div>;})}
   </div>
   <ul className="pm-cal-rows">{map.rows.map(row=><li key={row.id} className={'pm-cal-row is-'+row.verdict}>
    <div className="pm-cal-name"><strong>{row.name}</strong><span className="pm-cal-verdict">{VERDICT[row.verdict]}</span></div>
    <div className="pm-cal-bars">{CONFIDENCE_LEVELS.map(([id,label])=>{const c=row.levels[id],p=pct(c);
     return <div key={id} className={'pm-cal-bar is-'+id} title={label+': '+(p===null?'sin respuestas':p+' % de acierto en '+c.n)}>
      <span className="pm-cal-bar-label">{label}</span>
      <span className="pm-cal-track" aria-hidden="true"><i style={{width:(p??0)+'%'}}/></span>
      <span className="pm-cal-bar-value">{p===null?'—':p+' %'}<small> ({c.n})</small></span>
     </div>;})}</div>
   </li>)}</ul>
   <p className="small muted">Solo cuenta la alternativa elegida y la seguridad que declaraste. No cambia tus repasos.</p>
  </>}
 </section>;
}
