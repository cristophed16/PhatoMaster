import React from 'react';
import {Activity,BookOpen,ChartNoAxesCombined,FileQuestion,Play,RotateCcw,Swords,Timer,Stethoscope,ClipboardList,ScanSearch} from 'lucide-react';
import {categoriesIn} from '../core/enam.js';

export default function StudyHome({data,crimedVisible,due,errorCount,session,resume,go,configure,recommendation,onRecommend,onRevenge,onSimulation}){
 const total=data.questions.length;
 const explored=new Set(data.attempts.map(a=>a.questionId)).size;
 const remaining=session?Math.max(0,session.queue.length-session.index):0;
 const paths=[
  categoriesIn(data).length?['Practicar ENAM','Preguntas por especialidad',BookOpen,'enam',()=>configure('exam','enam:all')]:['Biblioteca','Elige un capítulo o banco',BookOpen,'enam',()=>go('library')],
  crimedVisible?['Practicar CRIMED','Banco independiente',FileQuestion,'crimed',()=>go('crimed')]:['Solo marcar claves','Corrección inmediata',FileQuestion,'crimed',()=>configure('exam')],
  ['Repaso rápido','Corrección al terminar',Timer,'rapid',()=>configure('rapid')],
  ['Duelos con amigos','Elige cómo competir',Swords,'duel',()=>go('duels')],
 ];
 const challengePaths=[
  ['Pase de visita','Un caso en 3 a 5 decisiones',Stethoscope,'enam',()=>go('ward-round')],
  ['Revancha clínica','Otro caso, el mismo concepto',ScanSearch,'review',onRevenge],
  ...(categoriesIn(data).length?[['Simulacro ENAM','Preguntas nuevas de varias especialidades',ClipboardList,'rapid',onSimulation]]:[]),
 ];
 return <div className="pm-home-simple pm-study-home">
  <header className="pm-desk-heading">
   <div><p className="pm-desk-kicker"><Activity size={15} aria-hidden="true"/> ESTUDIO CLÍNICO</p><h1>Tu espacio de estudio</h1></div>
   <p>Practica, revisa tus errores y comprueba lo que aprendiste.</p>
  </header>
  <div className="pm-desk-workspace">
   <section className="pm-desk-session" aria-labelledby="desk-session-title">
    <div className="pm-desk-session-copy">
     <p className="pm-desk-kicker">TU PRÓXIMA SESIÓN</p>
     <h2 id="desk-session-title">{session?'Retoma donde quedaste':recommendation.title}</h2>
     <p>{session?(remaining===1?'Te queda 1 pregunta en esta sesión.':`Te quedan ${remaining} preguntas en esta sesión.`):recommendation.detail}</p>
     <div className="pm-desk-session-actions">
      <button className="primary pm-desk-start" type="button" onClick={()=>session?resume():onRecommend()}><Play size={17} aria-hidden="true"/>{session?'Continuar sesión':recommendation.action}</button>
      {!session&&recommendation.kind!=='fresh'&&<button className="pm-desk-choice" type="button" onClick={()=>configure()}>Elegir otra práctica</button>}
     </div>
    </div>
    <DeskSignal/>
   </section>
   <div className="pm-desk-rail">
    <section className="pm-desk-metric" aria-labelledby="desk-review-title">
     <div className="pm-desk-icon" data-tone="review"><RotateCcw size={19} aria-hidden="true"/></div>
     <div><h2 id="desk-review-title">Banco de errores</h2><p>{due?`${due} ${due===1?'repaso programado':'repasos programados'} para hoy`:'Revisa tus desaciertos guardados'}</p></div>
     <button type="button" className="pm-desk-link" onClick={()=>go('errors')}>{errorCount>0?`Revisar errores (${errorCount})`:'Abrir banco de errores'}</button>
    </section>
    <section className="pm-desk-metric" aria-labelledby="desk-progress-title">
     <div className="pm-desk-icon" data-tone="enam"><ChartNoAxesCombined size={19} aria-hidden="true"/></div>
     <div><h2 id="desk-progress-title">Tu progreso</h2><p><b>{explored}</b> de {total} preguntas exploradas</p></div>
     <button type="button" className="pm-desk-link" onClick={()=>go('stats')}>Ver mi progreso</button>
    </section>
   </div>
  </div>
  <section className="pm-desk-practice" aria-labelledby="study-paths">
   <h2 id="study-paths">Practicar</h2>
   <PracticePaths paths={paths}/>
  </section>
  <section className="pm-desk-practice" aria-labelledby="study-challenges">
   <h2 id="study-challenges">Pon a prueba lo aprendido</h2>
   <PracticePaths paths={challengePaths} challenge/>
  </section>
 </div>;
}

function PracticePaths({paths,challenge=false}){
 return <div className={'pm-desk-paths'+(challenge?' pm-desk-challenge-paths':'')}>{paths.map(([title,detail,Icon,tone,open])=><button key={title} type="button" onClick={open}>
  <span className="pm-desk-icon" data-tone={tone}><Icon size={21} aria-hidden="true"/></span><span><strong>{title}</strong><small>{detail}</small></span>
 </button>)}</div>;
}

function DeskSignal(){
 return <svg className="pm-desk-signal" width="390" height="260" viewBox="0 0 390 260" fill="none" aria-hidden="true">
  <g stroke="#9ED9FB" opacity=".22"><circle cx="270" cy="132" r="107"/><circle cx="270" cy="132" r="81"/><circle cx="270" cy="132" r="55"/><path d="M270 17v230M155 132h230M189 51l162 162M351 51 189 213"/></g>
  <path d="M14 132h130l16-15 17 31 18-20h28l21-40 21 87 22-70 15 27h81" stroke="#C1F6C6" strokeWidth="2.5" strokeLinejoin="round"/>
  <g fill="#C1F6C6"><circle cx="244" cy="88" r="4"/><circle cx="265" cy="175" r="3.5"/><circle cx="302" cy="132" r="3"/></g>
 </svg>;
}
