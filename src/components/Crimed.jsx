import React,{useState} from 'react';
import ClinicalMedia from './ClinicalMedia.jsx';
import {clinicalMedia} from '../core/clinicalMedia.js';
import {ArrowRight,BookOpen,FileQuestion,Image,Layers3,ListChecks,RotateCcw} from 'lucide-react';
import {CRIMED_ALL,CRIMED_CASES,CRIMED_PRIORITY,CRIMED_VISUAL,crimedSpecialties,matchesCrimedFilter,isCrimed} from '../core/crimed.js';
import {unansweredQuestions} from '../core/scheduler.js';

export default function Crimed({data,configure,go,errorCount,retry,failed}){
 const count=data.questions.filter(isCrimed).length;
 const specialties=crimedSpecialties(data);
 const visualCases=data.questions.filter(q=>matchesCrimedFilter(q,CRIMED_VISUAL)),visualCount=visualCases.length;
 const [gallery,setGallery]=useState(false),[selectedFigure,setSelectedFigure]=useState('');
 const newCount=unansweredQuestions(data,CRIMED_ALL).length;
 return <>
  <div className="page-heading"><span className="eyebrow">BANCO INDEPENDIENTE</span><h1>CRIMED</h1>
   <p>Casos originales de práctica, organizados por especialidad y separados de los tomos del ENAM.</p>
  </div>
  {!count?<section className="panel" role="status"><h2>{failed?'No pudimos cargar CRIMED':'Preparando tu banco CRIMED'}</h2>
   <p>{failed?'Tus preguntas y respuestas del ENAM siguen intactas.':'Las preguntas se cargan al sincronizar tu cuenta.'}</p>
   {failed&&<button className="primary" onClick={retry}>Volver a intentar</button>}
  </section>:<>
   <section className="panel" aria-labelledby="crimed-overview"><div className="row"><div><span className="eyebrow">CRIMED 2026</span>
    <h2 id="crimed-overview">{count} preguntas originales</h2>
    <p>{newCount} preguntas individuales nuevas. Las claves, los distractores y sus fuentes se muestran después de responder.</p>
   </div><button className="primary" onClick={()=>configure('exam',CRIMED_ALL)}><BookOpen size={17}/>Practicar CRIMED</button></div></section>
   <section className="modes" aria-label="Modos CRIMED">
    <div className="mode-grid">
     <button onClick={()=>configure('exam',CRIMED_PRIORITY)}><ListChecks/><div><h3>Ruta prioritaria</h3><p>20 preguntas para empezar por decisiones de alto valor clínico.</p></div><span className="badge">20 preguntas</span></button>
     <button onClick={()=>configure('exam',CRIMED_CASES)}><Layers3/><div><h3>Casos encadenados</h3><p>Primero el diagnóstico, luego la conducta, en ese orden.</p></div><span className="badge">3 casos · 6 preguntas</span></button>
     {visualCount>0&&<button onClick={()=>configure('exam',CRIMED_VISUAL)}><Image/><div><h3>Casos con imágenes</h3><p>Interpreta un hallazgo o revísalo con la explicación.</p></div><span className="badge">{visualCount} preguntas</span></button>}
     <button onClick={()=>go('crimed-errors')}><RotateCcw/><div><h3>Errores de CRIMED</h3><p>Repasa tus desaciertos de este banco, sin preguntas de ENAM.</p></div><span className="badge">{errorCount||'Historial'}</span></button>
    </div>
   </section>
   {visualCount>0&&<section className="panel">
    <button type="button" className="plain" aria-expanded={gallery} onClick={()=>setGallery(!gallery)}><Image size={18}/>Ver láminas explicadas</button>
    {gallery&&<div className="clinical-media-gallery"><p className="muted">Consulta los hallazgos sin iniciar una sesión ni cambiar tu progreso.</p>
     <label>Elige un tema<select value={selectedFigure} onChange={e=>setSelectedFigure(e.target.value)}><option value="">Seleccionar tema</option>{visualCases.map(q=><option value={q.id} key={q.id}>{q.topic}</option>)}</select></label>
     <ClinicalMedia phase="after" figure={clinicalMedia(visualCases.find(q=>q.id===selectedFigure),'after')}/>
    </div>}
   </section>}
   <section aria-labelledby="crimed-specialties"><div className="section-heading"><h2 id="crimed-specialties">Practica por especialidad</h2></div>
    <div className="two-cols">{specialties.map(s=><section key={s.key} className="panel">
     <span className="eyebrow">CRIMED · ESPECIALIDAD</span><h3>{s.title}</h3>
     <div className="row"><span className="muted">{s.count} preguntas · {unansweredQuestions(data,s.key).length} nuevas</span>
      <button onClick={()=>configure('exam',s.key)} type="button" aria-label={'Estudiar '+s.title}><FileQuestion size={17}/>Estudiar<ArrowRight size={15}/></button></div>
    </section>)}</div>
   </section>
  </>}
 </>;
}
