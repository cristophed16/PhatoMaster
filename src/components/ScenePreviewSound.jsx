import React,{useEffect,useState} from 'react';
import {Music} from 'lucide-react';
import {endGardenPreview,previewGardenScene} from './garden-audio.js';
import './scene-preview-sound.css';

// Icono de la vista previa de fondos: escucha la música y el ambiente del fondo que se mira.
// «nuevo» acompaña al icono las primeras veces que se abre la tienda o hasta tocarlo.
const PREF='pm-garden-preview-sound',SEEN='pm-garden-preview-sound-seen';
const store={
 get:(k,d)=>{try{return localStorage.getItem(k)??d;}catch{return d;}},
 set:(k,v)=>{try{localStorage.setItem(k,v);}catch{}},
};
export default function ScenePreviewSound({scene}){
 const [on,setOn]=useState(()=>store.get(PREF,'on')!=='off');
 const [fresh,setFresh]=useState(()=>{const seen=Number(store.get(SEEN,'0'))||0;return seen>=0&&seen<3;});
 useEffect(()=>{const seen=Number(store.get(SEEN,'0'))||0;if(seen>=0)store.set(SEEN,String(seen+1));},[]);
 useEffect(()=>{if(on)previewGardenScene(scene);else endGardenPreview();},[on,scene]);
 useEffect(()=>endGardenPreview,[]);
 return <button type="button" className="pg-preview-music" aria-pressed={on} aria-label="Música del fondo" title={on?'Silenciar la música de este fondo':'Escuchar la música de este fondo'} onClick={()=>{
  store.set(PREF,on?'off':'on');store.set(SEEN,'-1');setFresh(false);setOn(!on);
 }}><Music size={17} aria-hidden="true"/>{fresh&&<span className="pg-new">nuevo</span>}</button>;
}
