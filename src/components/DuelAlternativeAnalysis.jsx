import React from 'react';
import './duel-recovery.css';

export default function DuelAlternativeAnalysis({options,notes,answer}){
 if(!Array.isArray(notes))return null;
 const rows=options.flatMap((option,i)=>{
  const note=notes[i];
  return i!==answer&&typeof note?.text==='string'&&note.text.trim()?[{i,option,note}]:[];
 });
 if(!rows.length)return null;
 return <section className="duel-option-analysis" aria-label="Alternativa por alternativa">
  <h4>Alternativa por alternativa</h4>
  <ul className="duel-recovery-notes">{rows.map(({i,option,note})=><li key={i}>
   <strong>{String.fromCharCode(65+i)}. {option}</strong>
   <p>{note.text} {note.source&&<a href={note.source} target="_blank" rel="noreferrer">Fuente</a>}</p>
  </li>)}</ul>
 </section>;
}
