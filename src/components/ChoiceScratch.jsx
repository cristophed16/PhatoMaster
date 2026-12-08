import React,{useEffect,useState} from 'react';
import {RotateCcw,X} from 'lucide-react';
import './choice-scratch.css';

// This is personal scratch work, never persisted or sent with an answer.
export function useChoiceScratch(questionKey){
 const [entry,setEntry]=useState(()=>({key:questionKey,indices:[]}));
 const indices=entry.key===questionKey?entry.indices:[];
 useEffect(()=>{
  setEntry(current=>current.key===questionKey?current:{key:questionKey,indices:[]});
 },[questionKey]);
 function toggle(index){
  setEntry(current=>{
   const previous=current.key===questionKey?current.indices:[];
   return {key:questionKey,indices:previous.includes(index)?previous.filter(i=>i!==index):[...previous,index]};
  });
 }
 return {isCrossed:index=>indices.includes(index),toggle};
}

export default function ChoiceScratch({letter,crossed=false,onToggle,disabled=false,children}){
 if(!onToggle)return children;
 const label=(crossed?'Restaurar':'Tachar')+' alternativa '+letter;
 const Icon=crossed?RotateCcw:X;
 return <div className="pm-choice-row" data-crossed={crossed||undefined}>
  {children}
  <button type="button" className="pm-scratch-toggle" onClick={onToggle} disabled={disabled} aria-label={label} title={label}>
   <Icon size={13} strokeWidth={1.8} aria-hidden="true"/>
  </button>
 </div>;
}
