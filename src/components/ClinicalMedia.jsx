import React from 'react';
import './clinical-media.css';

export default function ClinicalMedia({figure,phase,description,onError}){
 if(!figure)return null;
 const reveal=phase==='after';
 return <figure className="clinical-media" data-phase={phase}>
  {reveal&&<h3>Qué mirar en la imagen</h3>}
  <a className="clinical-media-frame" href={figure.src} target="_blank" rel="noreferrer" aria-label={'Ampliar: '+figure.type}>
   <img src={figure.src} alt={reveal?figure.description:figure.type+' de referencia'} loading={reveal?'lazy':'eager'} onError={onError}/>
   {reveal&&figure.point&&<span className="clinical-media-marker" style={{left:figure.point[0]+'%',top:figure.point[1]+'%'}} aria-hidden="true"/>}
  </a>
  <figcaption>
   <strong>{figure.type}</strong> <span className="muted">· Imagen de referencia, no del caso simulado.</span>
   {reveal?<><p>{figure.description}</p><small><a href={figure.url} target="_blank" rel="noreferrer">{figure.credit} · Fuente</a>{' · '}{figure.license[1]?<a href={figure.license[1]} target="_blank" rel="noreferrer">{figure.license[0]}</a>:figure.license[0]} · Adaptada para visualización{figure.point?' y con señal añadida':''}.</small></>:description&&<details><summary>Leer el hallazgo en texto</summary><p>{description}</p></details>}
  </figcaption>
 </figure>;
}
