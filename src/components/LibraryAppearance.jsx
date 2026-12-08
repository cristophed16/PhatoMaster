import React,{useEffect,useRef,useState} from 'react';
import {BookOpen,BookOpenText,Grid2X2,MoonStar,Settings2} from 'lucide-react';
import './library-shelves.css';


const editions={antigua:BookOpenText,atlas:Grid2X2,guardia:MoonStar};
const fonts=[['edition','De la edición'],['serif','Clásica'],['sans','Moderna'],['mono','Monoespaciada']];
export const libraryTypeface=value=>fonts.some(([id])=>id===value)?value:'edition';
export function LibraryEditionSettings({layout,type,saving,onSave}){
 const [draftLayout,setLayout]=useState(layout),[draftType,setType]=useState(type);
 const panel=useRef(null),trigger=useRef(null);
 useEffect(()=>{
  const outside=e=>{const el=panel.current;if(el?.open&&!el.contains(e.target))el.open=false;};
  document.addEventListener('pointerdown',outside);
  return()=>document.removeEventListener('pointerdown',outside);
 },[]);
 function close(){
  if(panel.current)panel.current.open=false;
  trigger.current?.focus();
 }
 return <details className="shelf-customize" ref={panel} onKeyDown={e=>{if(e.key==='Escape'&&panel.current?.open){e.stopPropagation();e.preventDefault();close();}}}>
  <summary ref={trigger} className="shelf-icon" aria-label="Vista y tipografía" title="Vista y tipografía"><Settings2 size={19} aria-hidden="true"/></summary>
  <form aria-label="Vista y tipografía" onSubmit={async e=>{e.preventDefault();if(await onSave(draftLayout,draftType))close();}}>
   <label>Vista de los libros<select name="libraryLayout" value={draftLayout} onChange={e=>setLayout(e.target.value)}><option value="shelf">Estantería</option><option value="catalog">Catálogo compacto</option></select></label>
   <label>Tipografía de títulos<select name="libraryType" value={draftType} onChange={e=>setType(libraryTypeface(e.target.value))}>{fonts.map(([id,name])=><option value={id} key={id}>{name}</option>)}</select></label>
   <button type="submit" disabled={saving}>{saving?'Guardando…':'Guardar vista'}</button>
  </form>
 </details>;
}

export function EnamCover({children}){
 return <div className="shelf-enam-cover">
  <div className="shelf-enam-cover-copy" aria-hidden="true"><BookOpen size={31}/><b>ENAM</b><span>Banco de preguntas</span></div>
  {children}
 </div>;
}

export function VolumeCoverText({edition,title,theme}){
 const Icon=editions[theme];
 return <><span className="shelf-cover-edition">{edition}</span>{Icon&&<span className="shelf-cover-emblem" aria-hidden="true"><Icon strokeWidth={1.55}/></span>}<span className="shelf-cover-title">{title}</span></>;
}

export function LibraryRewardPreview({reward}){
 const books=[['ENAM','Banco ENAM'],['Capítulo 1','Cardiología'],['Capítulo 2','Pediatría']];
 return <section className="shelf-library shelf-reward-preview" data-shelf-theme={reward.id} aria-label="Biblioteca de muestra">
  <div className="shelf-volumes" aria-label="Estante de muestra">
   {books.map(([edition,title])=><article className="shelf-volume" key={title}><div className="shelf-cover" data-tone="ink"><VolumeCoverText edition={edition} title={title} theme={reward.id}/></div></article>)}
  </div>
 </section>;
}
