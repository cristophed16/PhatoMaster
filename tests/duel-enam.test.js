import {test} from 'node:test';
import assert from 'node:assert/strict';
import {projectDuelLibrary} from '../server/duel-library.js';

const item=(n,chapter,chapterTitle,patch={})=>({
 id:'enam-'+n.toString(16).padStart(32,'0'),chapter:String(chapter),chapterTitle,book:'ENAM 2025',
 prompt:'Enunciado sintético '+n,options:['Opción uno','Opción dos','Opción tres','Opción cuatro'],answer:0,
 originalExplanation:'Comentario auténtico del banco de prueba.',distractors:['Fundamento revisado.','Motivo del distractor.'],provenance:{examYear:2023,volume:1,page:82,editorialReview:{contentHash:'test'},optionCitations:[['https://pubmed.ncbi.nlm.nih.gov/1/'],['https://pubmed.ncbi.nlm.nih.gov/2/']],caseReasoning:{why:'Perla específica del tema de prueba.',source:{url:'https://pubmed.ncbi.nlm.nih.gov/3/'}}},...patch
});

test('official ENAM chapters widen the pool without mixing other banks or disputed and figure-dependent items',()=>{
 const accepted=[
  item(1,17,'Cardiología'),item(2,6,'Traumatología'),item(3,18,'Dermatología'),
  item(4,29,'Epidemiología'),item(5,31,'Gestión en Salud'),item(6,33,'Medicina Legal'),
 ];
 const bad=[
  item(10,6,'Traumatología',{prompt:'Según la imagen, elija una opción.'}),
  item(11,17,'Cardiología',{provenance:{...accepted[0].provenance,keyAssessment:{status:'disputed'}}}),
  item(12,29,'Epidemiología',{provenance:{...accepted[0].provenance,restoredFigure:true}}),
  item(13,1,'Ginecología',{id:'crimed-2026-go-01'}),
  item(14,31,'Gestión en Salud',{provenance:{...accepted[0].provenance,optionCitations:[]}}),
 ];
 const pool=projectDuelLibrary({format:'pathomaster-enam',questions:[...accepted,...bad]},'enam');
 assert.equal(pool.topics[0].count,6);
 assert.deepEqual(pool.idsFor('mixto'),accepted.map(q=>q.id));
 assert.deepEqual(pool.idsFor('cirugia'),[accepted[1].id]);
 assert.deepEqual(pool.idsFor('enam-cap-18'),[accepted[2].id]);
 assert.deepEqual(pool.idsFor('epidemiologia'),[accepted[3].id]);
 assert.deepEqual(pool.idsFor('salud-publica'),accepted.slice(3,5).map(q=>q.id));
 assert.deepEqual(pool.topics.find(t=>t.id==='enam-cap-31'),{id:'enam-cap-31',label:'Gestión en Salud',count:1,group:'chapter'});
 assert.equal(pool.byId.get(accepted[0].id).specialty,'Cardiología');
 assert.equal(pool.byId.get(accepted[3].id).specialty,'Epidemiología');
 assert.equal(pool.byId.get(accepted[0].id).examReference,'ENAM 2023 · Tomo 1, p. 82');
 const detail=pool.byId.get(accepted[0].id).recovery;
 assert.match(detail.book,/Comentario auténtico/);
 assert.deepEqual(detail.notes[1],{text:'Motivo del distractor.',source:'https://pubmed.ncbi.nlm.nih.gov/2/'});
 assert.deepEqual(detail.pearl,{text:'Perla específica del tema de prueba.',source:'https://pubmed.ncbi.nlm.nih.gov/3/'});
 assert.doesNotMatch(JSON.stringify(pool.topics),/Enunciado sintético|enam-[a-f0-9]{32}/);
});

test('the 2025 ASPEFAM supplements project as distinct ENAM questions with four explanations and exact exam links',async()=>{
 const {default:supplemental}=await import('../server/duel-enam-aspefam-2025.js');
 const base=item(15,24,'Neumología');
 const all=projectDuelLibrary({format:'pathomaster-enam',questions:[base,...supplemental]},'enam');
 assert.equal(supplemental.length,11);
 assert.equal(all.byId.size,12);
 assert.equal(new Set(supplemental.map(q=>q.chapter)).size,10);
 for(const q of supplemental){
  const prepared=all.byId.get(q.id);
  assert.ok(prepared.examUrl.startsWith('https://www.aspefam.org.pe/enam/enam2025ord/examen_enam_12.10.2025.pdf#page='));
  assert.match(prepared.examReference,/^Adaptada del ENAM 12\/10\/2025 · Pregunta \d+$/);
  assert.ok(!prepared.recovery.book);
  assert.equal(prepared.recovery.notes.filter(note=>note?.source&&note?.text).length,4);
  assert.ok(all.idsFor('enam-cap-'+q.chapter).includes(q.id));
 }
 assert.match(all.byId.get(base.id).examReference,/Tomo 1/);
});

test('2026 ENAM adaptations have stable unique IDs, an exact source page and four supported alternatives',async()=>{
 const {default:rows}=await import('../server/duel-enam-aspefam-2026.js');
 const {default:previous}=await import('../server/duel-enam-aspefam-2025.js');
 const projected=projectDuelLibrary({format:'pathomaster-enam',questions:[...previous,...rows]},'enam');
 assert.equal(projected.byId.size,previous.length+rows.length);
 assert.equal(rows.length,20);
 assert.equal(new Set(rows.map(q=>q.provenance.examDate)).size,2);
 for(const q of rows){
  const p=projected.byId.get(q.id);
  assert.equal(q.provenance.keyAssessment,undefined);
  assert.equal(p.examUrl,q.provenance.examUrl+'#page='+q.provenance.page);
  assert.equal(p.recovery.notes.filter(n=>n?.source&&n?.text).length,4);
  assert.ok(projected.idsFor('enam-cap-'+q.chapter).includes(q.id));
 }
});

test('Práctica ENAM: claves revisadas y cinco opciones compatibles',async()=>{
 const {default:questions}=await import('../server/enam-practice-catalog.js');
 const {byId,topics}=projectDuelLibrary({format:'pathomaster-enam',questions},'enam');
 assert.equal(byId.size,1796);
 assert.equal(questions.filter(q=>q.provenance.sharedPracticeCohort==='drive'&&byId.has(q.id)).length,236);
 assert.ok(topics.length>10);
 assert.ok([...byId.values()].some(item=>item.options.length===5));
 for(const item of byId.values()){
  assert.match(item.examReference,/^(?:Práctica ENAM · No oficial|Adaptada del ENAM (?:07\/12\/2025|12\/10\/2025 · Preinternos|30\/03\/2025|17\/11\/2024|14\/07\/2024|17\/03\/2024) · Pregunta \d+)$/);
  assert.equal(item.recovery.notes.length,item.options.length);
 }
});

test('ENAM habilita solo casos clínicos revisados sin saltar la evaluación de clave',async()=>{
 const {default:rows}=await import('../server/enam-practice-catalog.js');
 const {clinicallyReviewed}=await import('../server/duel-clinical-review.js');
 const q=rows.find(q=>q.id.startsWith('enam-3429c574'));
 assert.ok(q&&clinicallyReviewed(q.id));
 const excluded={...q,id:'enam-cccccccccccccccccccccccccccccccc'};
 const disputed={...q,provenance:{...q.provenance,keyAssessment:{kind:'ambiguous'}}};
 const stable=item(7788,3,'Pediatría');
 const p=projectDuelLibrary({format:'pathomaster-enam',questions:[stable,q,excluded]},'enam');
 assert.ok(p.byId.has(q.id));
 assert.ok(!p.byId.has(excluded.id));
 const after=projectDuelLibrary({format:'pathomaster-enam',questions:[stable,disputed]},'enam');
 assert.ok(!after.byId.has(q.id));
});

test('Solo el ENAM revisado puede omitir una figura complementaria sin tocar Biblioteca',()=>{
 const withReference=item(8001,17,'Cardiología',{
  id:'enam-537f92ad423add92fc9fa39be2698d6b',
  prompt:'Enunciado de prueba autocontenido. Véase la imagen. ¿Cuál es la respuesta?',
  images:['data:image/png;base64,WA=='],
 });
 const essential={...withReference,id:'enam-fb5fe179efa0d62d36dbd891f159301e'};
 const payload={format:'pathomaster-enam',questions:[withReference,essential]};
 const result=projectDuelLibrary(payload,'enam');
 assert.equal(result.byId.size,1);
 assert.equal(result.byId.get(withReference.id).prompt,'Enunciado de prueba autocontenido. ¿Cuál es la respuesta?');
 assert.match(withReference.prompt,/la imagen/);
 assert.equal(withReference.images.length,1);
});
