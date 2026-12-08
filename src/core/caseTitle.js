import {getCaseReasoning} from './caseReasoning.js';
import {foldClueText} from './clinicalClues.js';

const myopathy= [
 /\bdebilidad proximal(?: simetrica)?(?: progresiva)?\b/g,
 /\bcreatina (?:cinasa|quinasa) (?:elevada|alta)\b/g,
 /\b(?:papulas de gottron|heliotropo|signo de(?:l)? chal)\b/g,
];
// Observable findings and useful qualifiers, not diagnoses inferred from an answer.
const specifics=[
 /\b(?:hemoptisis|cavitacion apical|melena|ictericia|dolor pelvico|hemoperitoneo|membranas rotas|osmolaridad plasmatica (?:baja|alta)|reversibilidad en espirometria|ortopnea|sibilancias intermitentes|ausencia de contraindicaciones|dolor intenso y nauseas|estridor en reposo|respiracion profunda|tiraje subcostal)\b/g,
 /\b(?:vaso visible no sangrante|hipotension ortostatica|relleno capilar prolongado|vaso visible|mucosas secas|rotura prolongada de membranas|inestabilidad termica|prueba de antiglobulina directa positiva|ictericia precoz|ingesta diaria de (?:un litro|\d+ ml) de leche de vaca)\b/g,
 /\b(?:sodio (?:serico |urinario )?(?:de )?|lactato (?:es de |de )?|potasio (?:inicial es |de )?|ferritina (?:de )?|volumen corpuscular medio (?:de )?|hemoglobina (?:de )?|glucosa (?:de )?|bicarbonato (?:de )?|ph venoso |beta-hidroxibutirato |plaquetas:\s*|presion(?: arterial(?: media)?)?(?: es)?(?: de|:)?\s*)\d+(?:[.,/]\d+)?(?:\s*(?:mmol\/l|mmhg|g\/dl|mg\/dl|µg\/l|fl|\/mm³))?/g,
 /\b(?:dolor migratorio (?:a |hacia )?(?:la )?fosa iliaca derecha|defensa localizada|fractura pelvica inestable|(?:testiculo (?:esta )?)?(?:horizontal y ascendido|elevacion testicular)|testiculo (?:esta )?(?:elevado|ascendido)|cianosis central|signo de murphy|reflejo cremasterico ausente|rigidez nucal)\b/g,
 /\b(?:gestante|primigesta) de \d+ semanas\b|\b(?:cefalea persistente|dos mediciones de \d+\/\d+ mmhg|escotomas|dolor persistente en hipocondrio derecho|saco gestacional tubarico de [\d.,]+ cm|sangrado continua|(?:ya se administro|recibio) oxitocina|proteinuria es negativa)\b/g,
 /\b(?:afasia|hemiparesia)(?: de \d+ minutos de evolucion)?\b|\b(?:sin estertores|yugulares ingurgitadas|elevacion del st(?: en ii, iii, avf y v4r)?|dolor opresivo retroesternal(?: de \d+ minutos)?)\b/g,
 /\b(?:ataxia|estupor|temblor grueso|creatinina duplico su basal|anhedonia persistente|plan suicida|alucinaciones auditivas|disminucion de la necesidad de dormir|consumo de queso no pasteurizado|consumir queso no pasteurizado|cavidades apicales|sudoracion nocturna)\b/g,
 /\b(?:\d+ de los \d+ que (?:no )?lo consumieron|\d+ de los \d+ que consumieron [a-z]+|\d+ de cada \d+ (?:pacientes confirmados|sanos)|viajes de dos horas|menos consultas efectivas|hipertension no controlada|tasas? de ataque|falsos negativos)\b/g,
 /(?<![a-z0-9])(?:beta|β)[- ]?hcg (?:es )?de [\d.,]+\s*mUI\/mL\b/gi,
 /\b(?:nitritos positivos|cilindros eritrocitarios|cilindros hematicos|esquistocitos|anticuerpos antinucleares|anti-pr3|rigidez matutina(?: prolongada)?|sinovitis simetrica|cetonuria|debilidad proximal|ictericia con coluria|distension abdominal progresiva)\b/g,
];
const structural=/^(?:dolor (?:en )?\w+|embarazo|gestante|paciente|varon|mujer|dia|semana|tiempo)$/;
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const longSpace=/\s+/g;
const generic=/^(?:fiebre|fatiga|malestar(?: general)?|cefalea|vomitos?|nauseas|dolor|astenia|palidez|somnolencia|irritabilidad)$/;
const negative=/(?:\b(?:sin|ni|niega|no presenta|no hay|se descarta|ausencia de)\s+)(?:(?!(?:ingresa|consulta|acude|refiere|tiene|presenta|muestra|confirma|desarrolla|inicia|es)\b)[\w-]+\s+){0,5}$/;

export function caseTitle(question,prompt=question?.prompt){
 if(!question)return '';
 const text=String(prompt??'').normalize('NFC');
 const limit=text.lastIndexOf('¿');
 const stem=foldClueText(limit>=0?text.slice(0,limit):text);
 const blocked=(question.options??[]).map(o=>foldClueText(o).trim()).filter(o=>o.length>=2)
  .map(o=>new RegExp('(?<![a-z0-9])'+o.split(longSpace).map(escape).join('\\s+')+'(?![a-z0-9])','g'))
  .flatMap(p=>[...stem.matchAll(p)].map(m=>({start:m.index,end:m.index+m[0].length})));
 const valid=({start,end})=>end<=stem.length&&end-start>=4&&end-start<=68&&
  !generic.test(stem.slice(start,end).trim())&&!blocked.some(b=>start<b.end&&b.start<end)&&
  !negative.test(stem.slice(0,start).split(/[.;!?]/).at(-1));
 const matches=pattern=>[...stem.matchAll(pattern)].map(m=>({start:m.index,end:m.index+m[0].trimEnd().length})).filter(valid);
 const found=myopathy.map(matches);
 const exact=specifics.flatMap(matches);
 const muscleSkin=found[0].length&&found[2].length;
 const verified=getCaseReasoning(question,{prompt:text});
 const ranked=(muscleSkin?found.flat():verified.think?[...verified.spans,...exact]:[...exact,...verified.spans])
  .filter(valid).filter(s=>!structural.test(stem.slice(s.start,s.end))&&!/^(?:despues de|tras|al) (?:ingerir|comer|tomar|deglutir|correr|caminar)$/.test(stem.slice(s.start,s.end)));
 const spans=[];
 for(const s of ranked){
  const amount=stem.slice(s.start,s.end).match(/\d+\/\d+\s*mmhg/)?.[0];
  if(!spans.some(o=>o.start<s.end&&s.start<o.end||amount&&stem.slice(o.start,o.end).includes(amount)))spans.push(s);
  if(spans.length>=3)break;
 }
 spans.sort((a,b)=>a.start-b.start);
 const unique=[...new Set(spans.map(({start,end})=>text.slice(start,end).trim().replace(longSpace,' ').replace(/^[a-záéíóúüñ]/u,(c,_,str)=>/^pH\b/.test(str)?c:c.toLocaleUpperCase('es'))))].slice(0,3);
 return unique.length>=2?unique.join(' + '):'';
}
