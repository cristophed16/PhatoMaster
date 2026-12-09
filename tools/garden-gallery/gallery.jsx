// Banco de pruebas visual: no forma parte de la aplicación publicada.
// Renderiza cada especie en todas sus fases para inspeccionarla con Playwright.
import React from 'react';
import {createRoot} from 'react-dom/client';
import GardenPlant from '../../src/components/GardenPlant.jsx';
import {blow} from '../../src/components/botanical/BotanicalPlant.jsx';
// Permite disparar una ráfaga desde Playwright.
window.__blow=(s=1.1)=>document.querySelectorAll('.bp').forEach(el=>blow(el,s));
window.__blowOne=blow;
import {GARDEN_SPECIES} from '../../src/core/gardenNursery.js';
import {gardenStageLabel} from '../../src/core/progressGarden.js';
import '../../src/components/progress-garden.css';

const q=new URLSearchParams(location.search);
const only=q.get('only')?.split(',');
const size=q.get('size')||'9rem';
const animate=q.get('animate')==='1';
const dark=q.get('theme')==='dark';
const list=GARDEN_SPECIES.filter(s=>!only||only.includes(s.id));
const allStages=[[0,false],[1,false],[2,false],[3,false],[4,false],[4,true]];
const pickStages=q.get('st')?.split(',');
const stages=pickStages?allStages.filter(([s,w])=>pickStages.includes(w?'w':String(s))):allStages;
document.documentElement.dataset.pmTheme=dark?'dark':'light';
document.body.style.cssText='margin:0;font:13px system-ui;background:'+(dark?'#1b2822':'#f2efe2')+';color:'+(dark?'#eee':'#203d32');
function Grid(){
 const st=+(q.get('grid'));
 return <div className="pg" data-row="grid" style={{padding:'12px',display:'grid',gridTemplateColumns:'repeat('+(q.get('cols')||6)+','+size+')',gap:'10px 12px',width:'max-content'}}>
  {list.map(s=><figure key={s.id} style={{margin:0,display:'grid',justifyItems:'center'}}><div className="pg-vignette" style={{width:size}}><GardenPlant id={s.id} stage={st} animate={animate}/></div><figcaption style={{fontSize:'11px'}}>{s.name}</figcaption></figure>)}
 </div>;
}
function App(){
 if(q.get('grid'))return <Grid/>;
 return <div className={'pg'+(q.get('zoom')?' zoom':'')} style={{padding:'12px',gap:'6px'}}>
  {list.map(s=><section key={s.id} data-row={s.id} style={{display:'grid',gridTemplateColumns:'8rem repeat('+stages.length+','+size+')',alignItems:'end',gap:'6px',borderBottom:'1px solid #c9c4a8',paddingBottom:'4px'}}>
   <strong style={{alignSelf:'center'}}>{s.name}<br/><small style={{fontWeight:400}}>{s.tier||'incluida'} · {s.id}</small></strong>
   {stages.map(([st,w])=><figure key={st+''+w} style={{margin:0,display:'grid',justifyItems:'center'}}>
    <div className="pg-vignette" style={{width:size}}><GardenPlant id={s.id} stage={st} animate={animate}/></div>
    <figcaption style={{fontSize:'10px',opacity:.7}}>{w?'sedienta':gardenStageLabel(st,s.id)}</figcaption>
   </figure>)}
  </section>)}
 </div>;
}
const css=document.createElement('style');css.textContent='.zoom .pg-plant{width:100%!important;max-width:none!important}';document.head.append(css);
createRoot(document.getElementById('root')).render(<App/>);
