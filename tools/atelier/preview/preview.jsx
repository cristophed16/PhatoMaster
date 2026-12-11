// Vista de prueba del Atelier con datos sintéticos aislados («atelier-demo-*»). No se incluye en el build.
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import Atelier from '../../../src/components/Atelier.jsx';
import {gardenWallet} from '../../../src/core/gardenNursery.js';

const DAY=86400000,START=Date.parse('2026-06-01T14:00:00Z'),at=d=>new Date(START+d*DAY).toISOString();
let n=0;const att=(q,d,correct,extra={})=>({id:'demo-'+(n++),questionId:q,at:at(d),correct,rating:correct?3:1,...extra});
const questions=[],attempts=[];
function spec(title,{cured=0,pending=0,later=0,laterCured=0,clean=0}){
 const key=title.slice(0,4);let i=0;
 const mk=()=>{const id='atelier-demo-'+key+'-'+(i++);questions.push({id,chapterTitle:title,prompt:id});return id;};
 for(let k=0;k<cured;k++){const q=mk();attempts.push(att(q,0,false),att(q,1,true),att(q,4,true),att(q,11,true),att(q,25,true));}
 for(let k=0;k<pending;k++){const q=mk();attempts.push(att(q,2,false));}
 for(let k=0;k<later;k++){const q=mk();attempts.push(att(q,40,false));if(k<laterCured)attempts.push(att(q,41,true),att(q,44,true),att(q,51,true),att(q,65,true));}
 for(let k=0;k<clean;k++){const q=mk();attempts.push(att(q,3,true));}
}
spec('Dermatología',{cured:12,clean:30});
spec('Neurología',{cured:20,later:4,clean:10});
spec('Cardiología',{cured:7,pending:5,clean:20});
spec('Pediatría',{pending:6,clean:15});
spec('Medicina interna',{cured:4,later:6,clean:40});
spec('Infectología',{cured:19,pending:1,clean:12});
spec('Neumología',{clean:8});
spec('Hematología',{clean:600});
const settings={retention:.9,sessionSize:10,reviewZone:{id:'America/Lima',at:1,source:'user'},
 atelier:{bought:{'sculpture:venus-de-milo':{at:START+80*DAY,price:180},'sculpture:marco-aurelio':{at:START+81*DAY,price:90},'sculpture:hercules':{at:START+82*DAY,price:100},'sculpture:laocoonte':{at:START+83*DAY,price:120},'sculpture:atenea':{at:START+84*DAY,price:90},'scene:nocturno':{at:START+85*DAY,price:60}},
 equipped:{dermatologia:{id:'venus-de-milo',at:1},neurologia:{id:'atenea',at:1},'medicina-interna':{id:'marco-aurelio',at:1},cardiologia:{id:'hercules',at:1},infectologia:{id:'laocoonte',at:1},pediatria:{id:'gato-egipcio',at:1}}}};
const params=new URLSearchParams(location.search);
if(params.get('scene'))settings.atelier.scene={id:params.get('scene'),at:2};
if(params.get('theme'))document.documentElement.dataset.pmTheme=params.get('theme');

function App(){
 const [data,setData]=useState({schemaVersion:1,revision:0,questions,attempts,cards:{},settings});
 return <Atelier data={data} wallet={gardenWallet(data)} commit={async next=>{setData(next);return next;}} notify={m=>console.log('aviso:',m)} onStudy={s=>console.log('sesión dirigida:',s)} onBack={()=>{}}/>;
}
createRoot(document.getElementById('root')).render(<App/>);
