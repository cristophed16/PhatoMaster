import {clinicalClues,foldClueText} from './clinical-clue-spans.js';

export const kinds=['discard','skip'];
export const wildcardCap=3;
export const skipDistance=3;

// Each side keeps the same immutable deck. Only its own cursor order can change.
export function wildcardEvents(raw){
 const parsed=JSON.parse(raw||'null');
 return Array.isArray(parsed)?parsed:[];
}
export function playOrder(length,events){
 const order=Array.from({length},(_,i)=>i);
 for(const event of events)if(event.kind==='skip'){
  if(order[event.slot]!==event.token||event.slot+skipDistance>=length)throw Error('Orden del duelo inválido.');
  order.splice(event.slot+skipDistance,0,order.splice(event.slot,1)[0]);
 }
 return order;
}
export function activeWildcard(events,slot){
 const e=events.at(-1);
 if(!e)return null;
 if(e.kind==='skip')return slot<=e.slot+skipDistance?{kind:e.kind,remaining:e.slot+skipDistance-slot}:null;
 return e.slot===slot?{kind:e.kind}:null;
}
// Historical events from v209 still protect the miss they were recorded with.
export function rescueSlots(events){
 return new Set(events.filter(e=>e.kind==='rescue').map(e=>e.slot));
}
export function wildcardStock(answers,events,isRight){
 const spent=new Map(events.map(e=>[e.slot,e.kind]));
 let stock=0,streak=0;
 for(let slot=0;slot<=answers.length;slot++){
  const kind=spent.get(slot);
  if(kind&&kind!=='rescue')stock=Math.max(0,stock-1);
  if(slot===answers.length)break;
  if(!isRight(slot,answers[slot])){
   if(kind==='rescue')stock=0;
   else streak=0;
  }else if(++streak%3===0){
   stock=Math.min(wildcardCap,stock+1);
  }
 }
 return stock;
}

// Curated cues quote facts already visible in the question; never use a key or explanation.
const cues=[
 '800 personas inicialmente sanas','42 tienen asma ese día','900 personas-año de observación',
 '8 de 40 personas que comieron un postre','100 ya tienen la enfermedad al inicio',
 '24 de 120; en el no expuesto, 8 de 160','intervalo de confianza del 95 % de 0,9 a 2,2',
 'con y sin una enfermedad y se compara su exposición previa','se miden exposición y síntomas una sola vez',
 'la fracción de oxígeno siga cerca de 21 %','misma saturación y PaO₂','pH 7,25, PaCO₂ 60 mmHg y bicarbonato 26 mmol/L',
 'pH 7,50, PaCO₂ 30 mmHg y bicarbonato 23 mmol/L','pérdida sostenida de ácido gástrico por vómitos',
 'crepitantes bibasales y edema maleolar','hinchazón unilateral de la pierna desde ayer',
 'bocio difuso y retracción palpebral con proptosis','TSH alta y T4 libre baja',
 'hiperpigmentación en pliegues, hiponatremia e hiperpotasemia','hiperglucemia y autoanticuerpos anti-GAD',
 'proteinuria es de 5 g al día y la albúmina sérica de 2,1 g/dL','el sedimento muestra cilindros hemáticos',
 'desorientación, inversión del sueño y asterixis','VCM 70 fL y ferritina 6 ng/mL',
 'taquipnea y sibilancias con crepitantes bilaterales','el ruido agudo se oye sobre todo al inspirar',
 'terminan con una inspiración ruidosa y vómito','puntitos blancos en la mucosa yugal',
 'está alerta, acepta líquidos y no presenta signos de choque','glándulas tortuosas y secretoras',
 'ocho horas después, señala con un dedo la fosa ilíaca derecha','engrosamiento de la pared y líquido perivesicular',
 'colédoco dilatado con un cálculo distal','cada uno cedió por completo en dos horas',
 'dolor epigástrico continuo que irradia a la espalda','un punto de transición y un intestino distal colapsado',
 'hoy está fijo, muy doloroso y violáceo','no hay rigidez ni dolor proporcional a lo que refiere',
 'el deterioro obliga a hospitalizarlo','no hubo psicosis, hospitalización ni deterioro marcado',
 'esto interfiere con su trabajo. Nunca tuvo manía ni hipomanía',
];
export function clinicalCue(question){
 if(!question?.prompt)return null;
 const prompt=question.prompt.normalize('NFC');
 const text=prompt.toLocaleLowerCase('es');
 for(const fragment of cues){
  const offset=text.indexOf(fragment.toLocaleLowerCase('es'));
  if(offset>=0)return {text:prompt.slice(offset,offset+fragment.length),kind:'finding'};
 }
 const spans=clinicalClues(prompt,{options:question.options,editorial:question.cueFindings,limit:6});
 const findings=spans.filter(s=>s.editorial||s.rank>=8);
 const picked=(findings.length>=2?findings:spans.length>=2?spans:findings.filter(s=>s.rank>=10||s.editorial)).slice(0,3);
 if(picked.length){
  return {text:picked.map(({start,end})=>'«'+prompt.slice(start,end)+'»').join(' · '),kind:'finding'};
 }
 // Some conceptual cards do not have a clinical vignette. Offer a reading
 // strategy, not a medical claim, diagnosis, source commentary or answer key.
 const ask=foldClueText(prompt.slice(Math.max(0,prompt.lastIndexOf('¿'))));
 const guide=/\b(?:diagnostico|etiologia|sospecha)\b/.test(ask)?'Cruza el hallazgo más específico con el tiempo de evolución antes de elegir el diagnóstico.'
  :/\b(?:tratamiento|manejo|conducta|siguiente paso|iniciar|prioridad)\b/.test(ask)?'Separa la medida inicial de la definitiva. Elige según lo que pide la pregunta.'
  :question.topic==='epidemiologia'||/\b(?:riesgo|frecuencia|incidencia|prevalencia|estudio|diseno|calcula|calcular)\b/.test(ask)?'Identifica qué se midió, en quiénes y durante qué periodo antes de comparar las alternativas.'
  :'Subraya mentalmente lo que te piden comparar o identificar; descarta lo que responda otra pregunta.';
 return {text:guide,kind:'guide'};
}

export function discardedOptions(event){
 if(!event)return [];
 return Array.isArray(event.options)?event.options:Number.isInteger(event.option)?[event.option]:[];
}
