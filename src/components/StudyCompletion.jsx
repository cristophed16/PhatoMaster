import React from 'react';
import {BookOpen,Check,ClipboardList,RotateCcw} from 'lucide-react';
import SessionGardenRewards from './SessionGardenRewards.jsx';
import StudyStars from './StudyStars.jsx';
import GardenBackdrop from './GardenBackdrop.jsx';
import './rapid-completion.css';

export default function StudyCompletion({report,libraryLearning,errorReview,onRepeatErrors,scene,onAccept,onContinue,continueTopic,onGarden}){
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
   {errorReview&&<section className="error-review-summary" aria-label="Resultados del banco de errores">
    <h2>Banco de errores</h2>
    <dl>
     <div><dt>Aciertos</dt><dd>{errorReview.correct}</dd></div>
     <div><dt>Errores</dt><dd>{errorReview.wrong}</dd></div>
     <div><dt>Errores de alta confianza</dt><dd>{errorReview.highConfidenceErrors}</dd></div>
     {errorReview.repeatResults&&<>
      <div><dt>Recuperados al repetir</dt><dd>{errorReview.repeatResults.recovered}/{errorReview.repeatResults.total}</dd></div>
      <div><dt>Pendientes</dt><dd>{errorReview.repeatResults.pending}</dd></div>
     </>}
    </dl>
    {errorReview.wrongIds?.length>0&&!errorReview.repeatResults&&<button type="button" className="error-review-repeat" onClick={onRepeatErrors}><RotateCcw size={17} aria-hidden="true"/>Repetir errores</button>}
   </section>}
   <SessionGardenRewards report={report} onGarden={onGarden}/>
  </>}
  <div className="rapid-done-actions">
   {report&&onContinue&&<button type="button" className="primary" aria-label={continueTopic?'Continuar en '+continueTopic:undefined} onClick={onContinue}>{continueTopic?<BookOpen size={18} aria-hidden="true"/>:<ClipboardList size={18} aria-hidden="true"/>}Continuar</button>}
   <button type="button" onClick={onAccept}><Check size={18} aria-hidden="true"/>Aceptar</button>
  </div>
 </section>;
}
