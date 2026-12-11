import React,{Component,Suspense,useId,useRef,useState} from 'react';
import {questionExtras} from './question-extras.js';
import './question-tabs.css';

// Contains a failing community or notes panel so the explanation and study keep working.
class Contained extends Component{
 constructor(props){super(props);this.state={failed:false};}
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error){console.warn('Panel aislado con error:',error);}
 render(){
  if(this.state.failed)return <p className="qt-fallback" role="status">No se pudo abrir esta pestaña. Puedes seguir estudiando.<button type="button" className="text-button" onClick={()=>this.setState({failed:false})}>Reintentar</button></p>;
  return this.props.children;
 }
}

// Explicación | Comentarios | Mis notas. Only Explicación is rendered eagerly; the other
// panels are separate chunks that load the first time their tab is opened.
export default function QuestionTabs({question,context='study',surface=true,children,flags,onStudyFlag}){
 const base=useId(),tabs=useRef([]);
 const extras=questionExtras(question,context);
 const [active,setActive]=useState('explanation');
 const items=[{id:'explanation',label:'Explicación'},...extras];
 if(items.length===1)return surface?<div className="panel qt-single">{children}</div>:<>{children}</>;
 const current=items.some(t=>t.id===active)?active:'explanation';
 function onKey(event,index){
  const step={ArrowRight:1,ArrowLeft:-1,Home:-index,End:items.length-1-index}[event.key];
  if(step===undefined)return;
  event.preventDefault();
  const next=(index+step+items.length)%items.length;
  setActive(items[next].id);tabs.current[next]?.focus();
 }
 return <section className={surface?'panel qt':'qt qt-flat'} aria-label="Explicación y aportes de la pregunta">
  <div className="qt-list" role="tablist">
   {items.map((t,i)=><button key={t.id} ref={el=>{tabs.current[i]=el;}} type="button" role="tab" id={`${base}-${t.id}`} aria-controls={`${base}-${t.id}-panel`} aria-selected={current===t.id} tabIndex={current===t.id?0:-1} className="qt-tab" onClick={()=>setActive(t.id)} onKeyDown={e=>onKey(e,i)}>{t.label}</button>)}
  </div>
  {items.map(t=><div key={t.id} role="tabpanel" id={`${base}-${t.id}-panel`} aria-labelledby={`${base}-${t.id}`} hidden={current!==t.id} className="qt-panel">
   {t.id==='explanation'?children:current===t.id&&<Contained><Suspense fallback={<p className="qt-loading" role="status">Cargando…</p>}><t.Panel key={question.id} question={question} context={context} flags={flags} onStudyFlag={onStudyFlag}/></Suspense></Contained>}
  </div>)}
 </section>;
}
