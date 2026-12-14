import {SPECIALTY_TARGET,SPECIALTY_TRACKS} from '../../server/social-profile-shape.js';
import {CRIMED_SPECIALTIES,isCrimed} from './crimed.js';

export {SPECIALTY_TARGET,SPECIALTY_TRACKS};

// Cada capítulo pertenece como mucho a una especialidad. El orden importa:
// «Neurología pediátrica» cuenta para Pediatría antes que para Neurología.
const PATTERNS=[
 ['pediatria',/pediatr|neonat/],
 ['ginecologia',/ginec|obstet/],
 ['psiquiatria',/psiquiat|salud mental/],
 ['infectologia',/infect|infecc|tropical|microbiol|parasit/],
 ['cardiologia',/cardi/],
 ['neumologia',/neumo|respirat|pulmon/],
 ['hematologia',/hematol|oncohemat/],
 ['neurologia',/neurol/],
 ['nefrologia',/nefro|renal|urolog/],
 ['gastroenterologia',/gastro|hepat|digest/],
 ['endocrinologia',/endocr|diabet|metabol/],
 ['dermatologia',/dermat/],
 // Al final: un capítulo que nombre otra especialidad cuenta para esa.
 ['medicina-interna',/medicina interna/],
];
const fold=s=>String(s||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('es');
const crimedTitles=new Map(CRIMED_SPECIALTIES);

export function specialtyOfTitle(title){
 const t=fold(title);
 if(!t)return null;
 for(const [id,re] of PATTERNS)if(re.test(t))return id;
 return null;
}
export function specialtyOfQuestion(q){
 if(!q)return null;
 return specialtyOfTitle(isCrimed(q)?crimedTitles.get(q.chapter):q.chapterTitle);
}

// Preguntas distintas acertadas al menos una vez, por especialidad.
export function specialtyCounts(data){
 const field=new Map();
 for(const q of data?.questions||[]){if(q?.id&&!field.has(q.id))field.set(q.id,specialtyOfQuestion(q));}
 const solved=new Map();
 for(const a of data?.attempts||[]){
  if(a?.correct!==true||!a.questionId||a.atelierAnticipation===true)continue;
  const id=field.get(a.questionId);
  if(!id)continue;
  if(!solved.has(id))solved.set(id,new Set());
  solved.get(id).add(a.questionId);
 }
 return Object.fromEntries([...solved].map(([id,set])=>[id,set.size]).sort(([a],[b])=>a.localeCompare(b)));
}

export function earnedSpecialtyPlants(counts){
 return new Set(SPECIALTY_TRACKS.filter(t=>(counts?.[t.id]||0)>=SPECIALTY_TARGET).map(t=>t.plant));
}
export const specialtyTrackOfPlant=id=>SPECIALTY_TRACKS.find(t=>t.plant===id)||null;

// When the threshold was first reached, not the most recent attempt or the claim date.
export function specialtyMilestoneDates(data,counts){
 const tracks=new Set(SPECIALTY_TRACKS.filter(t=>(counts?.[t.id]||0)>=SPECIALTY_TARGET).map(t=>t.id));
 if(!tracks.size)return {};
 const field=new Map();
 for(const q of data?.questions||[]){if(q?.id&&!field.has(q.id))field.set(q.id,specialtyOfQuestion(q));}
 const hits=new Map();
 for(const a of data?.attempts||[]){
  const specialty=field.get(a?.questionId);
  if(a?.correct!==true||!tracks.has(specialty))continue;
  const at=Date.parse(a.at);
  if(!Number.isFinite(at)||at<0)continue;
  if(!hits.has(specialty))hits.set(specialty,new Map());
  const first=hits.get(specialty),prior=first.get(a.questionId);
  if(prior==null||at<prior)first.set(a.questionId,at);
 }
 return Object.fromEntries([...hits].filter(([,items])=>items.size>=SPECIALTY_TARGET)
  .map(([id,items])=>[id,[...items.values()].sort((a,b)=>a-b)[SPECIALTY_TARGET-1]]));
}
