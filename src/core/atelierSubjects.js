import {SPECIALTY_TRACKS,specialtyOfQuestion} from './specialtyMastery.js';

export const standardAtelierSubjects=new Set(SPECIALTY_TRACKS.map(t=>t.id));
export const ATELIER_SUBJECTS=Object.freeze([...SPECIALTY_TRACKS,
 {id:'cirugia',name:'Cirugía'},
 {id:'ciencias-basicas',name:'Ciencias Básicas'},
 {id:'salud-publica',name:'Salud Pública'},
 {id:'otros-temas',name:'Otros temas'},
]);
export function atelierSubject(q){
 if(!q)return null;
 const title=String(q.chapterTitle||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 if(/cirug|traumat|anestes|ortoped/.test(title))return 'cirugia';
 if(/ciencias basicas|fisiolog|anatom|bioquim|farmacol|histolog/.test(title))return 'ciencias-basicas';
 if(/salud publica|epidemiolog|bioestad|gestion/.test(title))return 'salud-publica';
 return specialtyOfQuestion(q)||'otros-temas';
}
