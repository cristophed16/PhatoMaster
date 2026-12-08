import {CRIMED_SPECIALTIES} from '../../src/core/crimed.js';
export function crimedPayload(){
 const rows=[];
 const n=[85,51,57,51,24,27],codes=['mi','pe','ci','go','pb','tr'];
 for(const [index,[ch,label]] of CRIMED_SPECIALTIES.entries()){
  for(let i=1;i<=n[index];i++)rows.push(question(ch,codes[index],label,i));
 }
 for(let i=1;i<=6;i++)rows.push(question('pares','px','Casos encadenados',i));
 return {version:1,format:'pathomaster-crimed',questions:rows};
}
function question(ch,code,label,i){
 return {id:'crimed-2026-'+code+'-'+String(i).padStart(2,'0'),book:'CRIMED 2026',chapter:ch,chapterTitle:label,number:i,
  concept:'Concepto de prueba',topic:'Tema de prueba',prompt:'Caso separado '+label+' número '+i+'. ¿Cuál es la conducta?',
  options:['Primera alternativa','Segunda alternativa','Tercera alternativa','Cuarta alternativa'],answer:1,
  originalExplanation:'',addedExplanation:'',images:[],distractors:['Primera razón','Segunda razón','Tercera razón','Cuarta razón'],
  provenance:{bank:'CRIMED 2026',kind:'ai',label:'CRIMED 2026 · Caso original',
   studyRoute:ch!=='pares'&&i<=3,optionSources:[{url:'https://uroweb.org/guidelines/paediatric-urology/chapter/acute-scrotum',title:'EAU · Fuente de prueba'}]},
 };
}
