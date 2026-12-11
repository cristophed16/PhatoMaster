import React,{useMemo,useState} from 'react';
import {parseNote} from '../../core/noteFormat.js';

const Inline=({tokens})=>tokens.map((t,i)=>t.type==='strong'?<strong key={i}>{t.text}</strong>:t.type==='em'?<em key={i}>{t.text}</em>:t.type==='link'?<a key={i} href={t.href} target="_blank" rel="noopener noreferrer nofollow ugc">{t.text}</a>:<React.Fragment key={i}>{t.text}</React.Fragment>);

// Thumbnail first (lazy, only near the viewport); the full image only when asked for.
function NoteImage({id,alt}){
 const [full,setFull]=useState(false),[failed,setFailed]=useState(false);
 const src=size=>'/api/notes/image?'+new URLSearchParams({id,size});
 if(failed)return <p className="pm-note-image-missing">Imagen no disponible</p>;
 return <figure className="pm-note-image">
  <button type="button" className="plain" aria-label="Ampliar imagen" onClick={()=>setFull(true)}><img src={src('thumb')} alt={alt||'Imagen de la nota'} loading="lazy" decoding="async" width="320" onError={()=>setFailed(true)}/></button>
  {full&&<div className="pm-note-lightbox" role="dialog" aria-modal="true" aria-label="Imagen ampliada" onClick={()=>setFull(false)} onKeyDown={e=>e.key==='Escape'&&setFull(false)}>
   <img src={src('full')} alt={alt||'Imagen de la nota'} decoding="async"/>
   <button type="button" className="plain" autoFocus onClick={()=>setFull(false)}>Cerrar</button>
  </div>}
 </figure>;
}

export default function NoteViewer({body,images=true,className='pm-note-view'}){
 const blocks=useMemo(()=>parseNote(body,{images}),[body,images]);
 return <div className={className}>{blocks.map((b,i)=>b.type==='p'?<p key={i}><Inline tokens={b.inline}/></p>
  :b.type==='image'?<NoteImage key={i} id={b.id} alt={b.alt}/>
  :React.createElement(b.type,{key:i},b.items.map((item,j)=><li key={j}><Inline tokens={item}/></li>)))}</div>;
}
