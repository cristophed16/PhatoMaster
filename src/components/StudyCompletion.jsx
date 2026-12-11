import React from 'react';
import {Check,ClipboardList} from 'lucide-react';
import SessionGardenRewards from './SessionGardenRewards.jsx';
import StudyStars from './StudyStars.jsx';
import GardenBackdrop from './GardenBackdrop.jsx';
import './rapid-completion.css';

export default function StudyCompletion({report,libraryLearning,scene,onAccept,onContinue,onCare,onGarden}){
 return <section className={scene?'panel rapid-done has-scene':'panel rapid-done'} aria-labelledby="study-done-title">
  {scene&&<div className="rapid-done-scene"><GardenBackdrop scene={scene}/></div>}
  {report?.stars!=null?<StudyStars stars={report.stars} coins={report.starCoins} total={report.starTotal}/>:<div className="rapid-done-seal"><Check size={26} aria-hidden="true"/></div>}
  <h1 id="study-done-title">{report?'Práctica completada':'No hay un resultado para mostrar'}</h1>
  {report&&<>
   <p className="rapid-done-score"><strong>{libraryLearning?`Precisión inicial: ${libraryLearning.initialAccuracy}% · ${libraryLearning.initialCorrect}/${libraryLearning.initialCount}`:`${report.right} de ${report.attempted} aciertos`}</strong></p>
   {libraryLearning&&<section className="library-learning-summary" aria-label="Resumen de aprendizaje">
    <div><strong>Errores recuperados</strong><span>{libraryLearning.recovered}/{libraryLearning.errorCount}</span></div>
    <div><strong>Errores pendientes</strong><span>{libraryLearning.pending}</span></div>
    <div><strong>Errores con alta confianza</strong><span>{libraryLearning.errorsWithHighConfidence}</span></div>
    <div className="library-learning-summary-confidence"><strong>Confianza inicial</strong><span>Dudé {libraryLearning.initialConfidence.hesitant} · Seguro {libraryLearning.initialConfidence.sure} · Muy seguro {libraryLearning.initialConfidence.verySure}</span></div>
   </section>}
   <SessionGardenRewards report={report} onCare={onCare} onGarden={onGarden}/>
  </>}
  <div className="rapid-done-actions">
   {report&&<button type="button" className="primary" onClick={onContinue}><ClipboardList size={18} aria-hidden="true"/>Continuar</button>}
   <button type="button" onClick={onAccept}><Check size={18} aria-hidden="true"/>Aceptar</button>
  </div>
 </section>;
}
