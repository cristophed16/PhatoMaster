import React from 'react';
import {BookOpen,FileQuestion,Play,Swords,Timer,Stethoscope,ClipboardList,ScanSearch,ChevronDown} from 'lucide-react';
import {categoriesIn} from '../core/enam.js';

export default function StudyHome({data,crimedVisible,session,resume,go,configure,recommendation,onRecommend,onRevenge,onSimulation}){
 const hasEnam=categoriesIn(data).length>0;
 const remaining=session?Math.max(0,session.queue.length-session.index):0;
 const routes=[
  ...(hasEnam?[['Practicar ENAM',BookOpen,()=>configure('exam','enam:all')]]:[]),
  ...(crimedVisible?[['Practicar CRIMED',FileQuestion,()=>go('crimed')]]:[]),
  ['Solo marcar claves',FileQuestion,()=>configure('exam')],
  ['Repaso rápido',Timer,()=>configure('rapid')],
  ['Pase de visita',Stethoscope,()=>go('ward-round')],
  ['Revancha clínica',ScanSearch,onRevenge],
  ...(hasEnam?[['Simulacro ENAM',ClipboardList,onSimulation]]:[]),
  ['Duelos con amigos',Swords,()=>go('duels')]
 ];
 const empty=data.questions.length===0&&!session;
 return <div className="pm-today">
  <section className="pm-today-focus" aria-labelledby="pm-today-title">
   <div className="pm-today-copy">
    <p className="pm-today-label">PRÓXIMA SESIÓN</p>
    <h1 id="pm-today-title">¿Qué estudio ahora?</h1>
    <h2>{empty?'Tu biblioteca aún está vacía':session?'Retoma donde quedaste':recommendation.title}</h2>
    {!empty&&(session||recommendation.kind!=='fresh')&&<p>{session?(remaining===1?'Te queda 1 pregunta.':`Te quedan ${remaining} preguntas.`):recommendation.detail}</p>}
    <button type="button" className="primary" onClick={empty?()=>go('import'):session?resume:onRecommend}><Play size={16} aria-hidden="true"/>{empty?'Importar material':session?'Continuar sesión':'Empezar'}</button>
   </div>
   <svg className="pm-today-mark" viewBox="0 0 272 272" aria-hidden="true" fill="none">
    <g stroke="currentColor" opacity=".4"><circle cx="136" cy="136" r="122"/><circle cx="136" cy="136" r="110" strokeDasharray="1 5"/><circle cx="136" cy="136" r="100"/><path d="M136 22v22m0 184v22M22 136h22m184 0h22"/></g>
    <g stroke="currentColor" strokeWidth="2"><path d="M136 204V94m0 78q-43-2-58-43 41 0 58 43zm0-28q43-3 58-45-43 2-58 45zm0-33q-32-5-39-34 28 5 39 34zm0-12q27-10 28-37-23 11-28 37z"/><path d="M110 204h52m-44 7h36"/></g>
   </svg>
  </section>
  <details className="pm-today-modes">
   <summary>Otros modos de estudio <ChevronDown size={18} aria-hidden="true"/></summary>
   <ul>{routes.map(([label,Icon,open])=><li key={label}><button type="button" onClick={open}><Icon size={17} aria-hidden="true"/>{label}</button></li>)}</ul>
  </details>
 </div>;
}
