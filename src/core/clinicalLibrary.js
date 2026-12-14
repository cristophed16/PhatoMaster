import {readImportFile,readImage} from './fileReader.js';

export const CLINICAL_BOOK_DEFAULTS={author:'',publisher:'',year:'',title:'',index:''};
export const CLINICAL_SECTIONS=[
 ['presentation','Presentaci�n del paciente'],['affiliation','Filiaci�n'],['chiefComplaint','Motivo de consulta'],['timeline','Cronolog�a de la enfermedad'],['history','Antecedentes y anamnesis'],['exam','Examen f�sico'],['labs','Laboratorio'],['imaging','Im�genes y estudios'],['questions','Preguntas originales'],['differential','Diagn�sticos diferenciales'],['diagnosis','Diagn�stico definitivo'],['treatment','Tratamiento'],['evolution','Evoluci�n'],['discussion','Discusi�n cl�nica'],['references','Referencias bibliogr�ficas']
];
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const labels=new Map(CLINICAL_SECTIONS.flatMap(([key,label])=>[[normalize(label),key],[normalize(key),key]]));
const id=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(16).slice(2)}`;

function parseHeadings(text){
 const sections={},review=[];let current=null;
 for(const line of String(text).replace(/\r/g,'').split('\n')){
  const heading=line.trim().replace(/^#{1,6}\s*/,'').replace(/[::]\s*$/,'');
  const key=labels.get(normalize(heading));
  if(key){current=key;sections[key]??='';continue;}
  if(/^#{1,6}\s+/.test(line.trim())||/^.{2,70}:$/.test(line.trim())){review.push(line);current='__unclassified';continue;}
  if(current==='__unclassified')review[review.length-1]+='\n'+line;
  else if(current)sections[current]+=(sections[current]? '\n':'')+line;
 }
 return{sections:Object.fromEntries(Object.entries(sections).map(([k,v])=>[k,v.trim()])),review};
}
export function parseClinicalText(text){return parseHeadings(text);}

export async function inspectClinicalFile(file,metadata={}){
 const r=await readImportFile(file);
 if(r.format==='json'){
  const parsed=JSON.parse(r.text),rows=Array.isArray(parsed)?parsed:parsed.cases||[parsed.case||parsed];
  if(!Array.isArray(rows)||!rows.length)throw Error('El JSON no contiene un caso ni una lista de casos.');
  return rows.map(row=>normalizeCase(row,metadata,'json'));
 }
 if(!['text','md','markdown','txt','pdf','docx'].includes(r.format))throw Error('Formato no compatible. Usa PDF con texto, DOCX, TXT, Markdown o JSON; EPUB todav�a no est� implementado.');
 const {sections,review}=parseHeadings(r.text);
 const title=metadata.caseTitle||file.name.replace(/\.[^.]+$/,'');
 return [normalizeCase({title,sections,unclassified:review,rawSource:r.text,sourceFilename:file.name,sourcePages:r.pages},metadata,r.format)];
}

export function normalizeCase(input={},metadata={},format='manual'){
 const sourceSections=input.sections||input.originalSections||{};
 const sections={};for(const [key] of CLINICAL_SECTIONS){const value=sourceSections[key]??input[key];if(typeof value==='string')sections[key]=value;else if(Array.isArray(value))sections[key]=value.join('\n');}
 const caseTitle=String(input.title||input.caseTitle||metadata.caseTitle||'').trim();
 return{id:input.id||id(),book:String(metadata.book||input.book||'').trim(),author:String(metadata.author||input.author||''),publisher:String(metadata.publisher||input.publisher||''),year:String(metadata.year||input.year||''),index:String(metadata.index||input.index||''),chapter:String(metadata.chapter||input.chapter||''),chapterTitle:String(metadata.chapterTitle||input.chapterTitle||''),title:caseTitle,patientAffiliation:String(input.patientAffiliation||sections.affiliation||''),sections,images:Array.isArray(input.images)?input.images:[],unclassified:Array.isArray(input.unclassified)?input.unclassified:[],rawSource:typeof input.rawSource==='string'?input.rawSource:'',sourceRecord:input.sourceRecord||input,sourceFilename:input.sourceFilename||'',sourceFormat:format,provenance:input.provenance||{label:'Contenido aportado por el propietario',source:metadata.book||input.book||'',original:true},reviewRequired:!caseTitle||!Object.keys(sections).length||Boolean(input.unclassified?.length),progress:{status:'not-started',stage:0,answers:[],confidence:[]},createdAt:new Date().toISOString()};
}

export function findClinicalDuplicates(rows,existing){
 const seen=new Set(existing.map(c=>[normalize(c.book),normalize(c.chapter),normalize(c.title)].join('|')));
 return rows.map(c=>{const key=[normalize(c.book),normalize(c.chapter),normalize(c.title)].join('|');const duplicate=seen.has(key);if(!duplicate)seen.add(key);return{case:c,duplicate,needsReview:c.reviewRequired};});
}

export {readImage};

