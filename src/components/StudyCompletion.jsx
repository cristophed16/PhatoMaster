import React from 'react';
import {Check,ClipboardList} from 'lucide-react';
import SessionGardenRewards from './SessionGardenRewards.jsx';
import StudyStars from './StudyStars.jsx';
import GardenBackdrop from './GardenBackdrop.jsx';
import './rapid-completion.css';

export default function StudyCompletion({report,scene,onAccept,onContinue,onCare,onGarden}){
 return <section className={scene?'panel rapid-done study-done has-scene':'panel rapid-done study-done'} aria-labelledby="study-done-title">
  {scene&&<div className="rapid-done-scene"><GardenBackdrop scene={scene}/></div>}
  {report?.stars!=null?<StudyStars stars={report.stars} coins={report.starCoins} total={report.starTotal}/>:<div className="rapid-done-seal"><Check size={26} aria-hidden="true"/></div>}
  <h1 id="study-done-title">{report?'Práctica completada':'No hay un resultado para mostrar'}</h1>
  {report&&<>
   <p className="rapid-done-score"><strong>{report.right} de {report.attempted} aciertos</strong><span className="study-done-meter" aria-hidden="true"><i style={{width:(report.attempted?report.right/report.attempted*100:0)+'%'}}/></span></p>
   <SessionGardenRewards report={report} onCare={onCare} onGarden={onGarden}/>
  </>}
  <div className="rapid-done-actions">
   {report&&<button type="button" className="primary" onClick={onContinue}><ClipboardList size={18} aria-hidden="true"/>Continuar</button>}
   <button type="button" onClick={onAccept}><Check size={18} aria-hidden="true"/>Aceptar</button>
  </div>
 </section>;
}
