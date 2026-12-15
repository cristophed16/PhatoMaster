import React,{useMemo,useState} from 'react';
import {Eye,EyeOff,RotateCcw,Shuffle} from 'lucide-react';
import {buildQuickReviewCards} from '../core/quickReview.js';
import './quick-review.css';

const confidenceLevels=[['doubt','Dudé'],['sure','Seguro'],['very-sure','Muy seguro']];
function shuffled(items){const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function Sources({items}){return items?.length?<div className="pm-quick-sources"><small>Fuentes</small>{items.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title}</a>)}</div>:null;}

export default function QuickReview({data}){
 const cards=useMemo(()=>buildQuickReviewCards(data?.questions||[]),[data?.questions]);
 const chapters=useMemo(()=>[...new Set(cards.map(card=>card.chapter))].sort((a,b)=>a.localeCompare(b,'es')),[cards]);
 const [chapter,setChapter]=useState('all'),[answersHidden,setAnswersHidden]=useState(false),[tableShuffle,setTableShuffle]=useState(0),[deck,setDeck]=useState(null),[index,setIndex]=useState(0),[revealed,setRevealed]=useState(false),[ratings,setRatings]=useState([]),[finished,setFinished]=useState(false);
 const visible=useMemo(()=>cards.filter(card=>chapter==='all'||card.chapter===chapter),[cards,chapter]);
 const tableRows=useMemo(()=>tableShuffle?shuffled(visible):visible,[visible,tableShuffle]);
 const current=deck?.[index];
 const counts=useMemo(()=>Object.fromEntries(confidenceLevels.map(([key])=>[key,ratings.filter(item=>item===key).length])),[ratings]);
 function begin(){if(!visible.length)return;setDeck(shuffled(tableRows));setIndex(0);setRatings([]);setRevealed(false);setFinished(false);}
 function chooseConfidence(value){if(!current||!revealed)return;const next=[...ratings,value];setRatings(next);setRevealed(false);if(index+1>=deck.length)setFinished(true);else setIndex(index+1);}
 function returnToTable(){setDeck(null);setFinished(false);setRevealed(false);}
 return <div className="pm-quick-review">
  <header className="pm-quick-review-heading"><div><p>Recuperación de memoria</p><h1>Repaso rápido</h1></div></header>
  <p className="pm-quick-review-context">Asocia cada clave con su respuesta; luego intenta recordarla antes de revelarla.</p>
  {!deck&&!finished&&<>
   <section className="pm-quick-review-tools" aria-label="Opciones del repaso">
    <label>Especialidad o capítulo<select value={chapter} onChange={event=>setChapter(event.target.value)}><option value="all">Todo el ENAM</option>{chapters.map(item=><option key={item} value={item}>{item}</option>)}</select></label>
    <button type="button" className="pm-quick-tool" onClick={()=>setAnswersHidden(value=>!value)}>{answersHidden?<Eye size={17} aria-hidden="true"/>:<EyeOff size={17} aria-hidden="true"/>}{answersHidden?'Mostrar respuestas':'Ocultar respuestas'}</button>
    <button type="button" className="pm-quick-tool" onClick={()=>setTableShuffle(value=>value+1)} disabled={visible.length<2}><Shuffle size={17} aria-hidden="true"/>Barajar tabla</button>
   </section>
   {visible.length?<>
    <div className="pm-quick-table-wrap"><table className="pm-quick-table"><caption>{visible.length} asociaciones con recurrencia verificada en exámenes oficiales</caption><thead><tr><th scope="col">Palabra clave</th><th scope="col">Asociación</th><th scope="col">Recurrencia</th></tr></thead><tbody>{tableRows.map(card=><tr key={card.id}>
     <th scope="row"><strong>{card.keyword}</strong><small>{card.chapter}</small>{card.discrepancy&&<span className="pm-quick-discrepancy">Discrepancia documentada</span>}</th>
     <td data-label="Asociación">{answersHidden?<span className="pm-quick-hidden-answer">Respuesta oculta</span>:<><strong>{card.answer}</strong>{card.discrepancy&&<span className="pm-quick-bank-difference">Clave del banco: {card.bankAnswer}</span>}{!card.discrepancy&&!card.answerSources.length&&<span className="pm-quick-bank-difference">Clave del banco; fuente clínica externa no asociada</span>}</>}</td>
     <td data-label="Recurrencia"><span className="pm-quick-frequency">{card.frequency} exámenes</span></td>
    </tr>)}</tbody></table></div>
    <p className="pm-quick-review-note">La recurrencia indica que el objetivo apareció en varios ENAM; no demuestra por sí sola que una recomendación clínica siga vigente. Cuando existe una discrepancia editorial documentada, se muestran la clave del banco y la respuesta respaldada por separado.</p>
    <button type="button" className="pm-quick-primary primary" onClick={begin}>Practicar recuperación</button>
   </>:<section className="pm-quick-empty"><h2>No hay claves frecuentes verificadas aquí todavía</h2><p>El repaso rápido usa objetivos con recurrencia confirmada en exámenes oficiales del ENAM. No inventa asociaciones para completar la tabla.</p></section>}
  </>}
  {deck&&!finished&&current&&<section className="pm-quick-recall" aria-live="polite">
   <div className="pm-quick-progress"><span>{index+1} de {deck.length}</span><span>{current.frequency} exámenes ENAM</span></div>
   <div className="pm-quick-progress-track"><span style={{width:`${(index+1)/deck.length*100}%`}}/></div>
   <article className="pm-quick-recall-card">
    <small>{current.chapter} · Palabra clave</small><h2>{current.keyword}</h2>
    {!revealed?<button type="button" className="pm-quick-primary primary" onClick={()=>setRevealed(true)}>Revelar asociación</button>:<>
     <div className="pm-quick-recall-answer"><strong>{current.answer}</strong>
      {current.discrepancy&&<aside className="pm-quick-conflict"><strong>La evidencia discrepa de la clave del banco.</strong><p>Clave del banco: {current.bankAnswer}</p><p>Respuesta respaldada: {current.answer}</p><p>{current.discrepancy.summary}</p><Sources items={current.discrepancy.sources}/></aside>}
      {current.note&&current.note!==current.discrepancy?.summary&&<p>{current.note}</p>}
      {!current.discrepancy&&<>{current.answerSources.length?<Sources items={current.answerSources}/>:<p className="pm-quick-source-limit">Esta asociación sigue la clave del banco; no tiene una fuente clínica externa vinculada.</p>}</>}
      <Sources items={current.appearances.map(item=>({title:`ENAM ${item.date.split('-').reverse().join('/')}${item.question?` · pregunta ${item.question}`:''}`,url:item.url}))}/>
     </div>
     <p className="pm-quick-self-rating">¿Qué tan seguro estabas al recordar esta asociación?</p>
     <div className="pm-quick-confidence" role="group" aria-label="Autoevaluación de confianza">{confidenceLevels.map(([value,label])=><button type="button" key={value} data-confidence={value} onClick={()=>chooseConfidence(value)}>{label}</button>)}</div>
    </>}
   </article>
  </section>}
  {finished&&<section className="pm-quick-summary" aria-labelledby="pm-quick-summary-title"><small>Autoevaluación</small><h2 id="pm-quick-summary-title">Repaso completado</h2><p>Esta distribución refleja cómo te sentiste al recordar; no califica si la asociación fue correcta.</p><dl>{confidenceLevels.map(([key,label])=><div key={key}><dt>{label}</dt><dd>{counts[key]||0}</dd></div>)}</dl><button type="button" className="pm-quick-tool" onClick={begin}><RotateCcw size={17} aria-hidden="true"/>Repetir barajado</button><button type="button" className="pm-quick-text-action" onClick={returnToTable}>Volver a la tabla</button></section>}
 </div>;
}
