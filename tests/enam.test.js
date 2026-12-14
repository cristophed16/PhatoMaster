import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildQueue} from '../src/core/scheduler.js';
import {categoriesIn} from '../src/core/enam.js';
import {appendImported,parseInput,previewImport} from '../src/core/importer.js';
const one={id:'enam-11111111111111111111111111111111',book:'ENAM 2025',chapter:'3',chapterTitle:'Pediatría',prompt:'Ejemplo de pregunta pediátrica',options:['A','B','C','D'],answer:2,provenance:{label:'Tomo 1 · p.129',bank:'ENAM 2025',page:129}};
const other={...one,id:'enam-22222222222222222222222222222222',chapter:'5',chapterTitle:'Cirugía General',prompt:'Ejemplo de pregunta quirúrgica'};
test('ENAM importa preguntas privadas sin alterar IDs, historial ni numeración anterior',()=>{
 const old={...one,id:'robbins-06',book:'Robbins',provenance:{label:'Robbins'},number:6,prompt:'Pregunta de Robbins para repasar'};
 const data={questions:[old],attempts:[{questionId:old.id,correct:true}],cards:{[old.id]:{dueAt:'2025-01-01'}}};
 const rows=parseInput(JSON.stringify({questions:[one,other]}),'json');
 assert.equal(rows[0].id,one.id);assert.equal(rows[0].provenance.page,129);assert.ok(!('rawSource' in rows[0]));
 const proposed=previewImport(rows,data.questions);
 assert.ok(proposed.every(p=>p.errors.length===0&&!p.duplicate));
 const next={...data,questions:[...data.questions,...appendImported(data.questions,proposed)]};
 assert.deepEqual(next.questions[0],old);assert.equal(next.attempts,data.attempts);assert.equal(next.cards,data.cards);
 assert.deepEqual(next.questions.map(q=>q.number),[6,1,1]);
 assert.deepEqual(buildQueue(next,{chapter:'enam:ped',mode:'exam'}),[one.id]);
 assert.deepEqual(buildQueue(next,{chapter:'enam:all',mode:'exam',random:()=>.99}),[one.id,other.id]);
 assert.deepEqual(buildQueue(next,{chapter:'ENAM 2025::5',mode:'exam'}),[other.id]);
 assert.deepEqual(categoriesIn(next).map(c=>[c.key,c.count]),[['enam:ped',1],['enam:cir',1]]);
 assert.ok(previewImport(rows,next.questions).every(p=>p.duplicate));
});

test('El endpoint del banco rechaza a visitantes y requiere material válido para cuentas autenticadas',async()=>{
 const worker=(await import('../server/index.js')).default;
 const url='https://pathomaster.example/api/enam-bank';
 const none=await worker.fetch(new Request(url),{});
 assert.equal(none.status,401);
 const headers={'oai-authenticated-user-id':'other','oai-authenticated-user-email':'other@example.net'};
 const other=await worker.fetch(new Request(url,{headers}),{PATHOMASTER_OWNER_ENAM_KEY:'not-an-actual-key'});
 assert.equal(other.status,503);
 assert.equal(other.headers.get('cache-control'),'private, no-store');
 assert.deepEqual(await other.json(),{});
});

test('Se corta un caso ENAM independiente incluso si el número impreso se leyó como D',async()=>{
 const {isolateEnamComment}=await import('../src/core/enamComment.js');
 assert.equal(isolateEnamComment('Este comentario termina aquí. D ENAM 2021: Mujer de 50 años. ¿Cuál es el diagnóstico? Clave: D'), 'Este comentario termina aquí.');
 assert.equal(isolateEnamComment('El ENAM 2021 evaluó este punto. Se mantiene el comentario.'),'El ENAM 2021 evaluó este punto. Se mantiene el comentario.');
 assert.equal(isolateEnamComment('Primera indicación.\n\n11 ENAM EXTRA II 2024: Otro enunciado'), 'Primera indicación.');
});

test('El ajuste editorial actualiza comentarios sin perder intentos ni cambiar claves',async()=>{
 const {reviseOwnerEnam,ENAM_BANK_REVISION}=await import('../src/core/installEnam.js');
 const [q]=parseInput(JSON.stringify([one]),'json');
 const old={...q,number:8,originalExplanation:'Anterior.',provenance:{...q.provenance,textRevision:1}};
 const robbins={...old,book:'Robbins',id:'keep',provenance:{label:'Robbins'}};
 const before={enamBankRevision:1,questions:[old,robbins],attempts:[{questionId:q.id}],cards:{[q.id]:{dueAt:'2026-11-22'}}};
 const changed={...q,answer:3,prompt:'Enunciado pediátrico corregido',originalExplanation:'Texto corregido.',provenance:{...q.provenance,textRevision:2}};
 const after=reviseOwnerEnam(before,[changed]);
 assert.equal(after.enamBankRevision,ENAM_BANK_REVISION);
 assert.equal(after.questions[0].id,old.id);assert.equal(after.questions[0].number,8);assert.equal(after.questions[0].answer,old.answer);
 assert.equal(after.questions[0].originalExplanation,'Texto corregido.');
 assert.equal(after.questions[1],robbins);assert.equal(after.attempts,before.attempts);assert.equal(after.cards,before.cards);
});

test('Cada sesión nueva mezcla las preguntas y evita repetir el inicio si hay otra elegible',()=>{
 const qs=Array.from({length:7},(_,i)=>({...one,id:'q'+i}));
 const data={questions:qs,attempts:[],cards:{}};
 const cfg={chapter:'enam:ped',mode:'exam',limit:7};
 const a=buildQueue(data,{...cfg,random:()=>.99});
 const b=buildQueue(data,{...cfg,random:()=>.25,previousFirst:a[0]});
 const c=buildQueue(data,{...cfg,random:()=>.99,previousFirst:a[0]});
 assert.notEqual(a[0],c[0]);
 assert.notDeepEqual(a,b);assert.equal(new Set(b).size,7);
 // Priority rules still apply to recall/mistake sessions.
 const cards={'q2':{dueAt:'2025-01-01'}};
 const reviewed=buildQueue({...data,cards},{chapter:'enam:ped',mode:'written',previousFirst:'q2'});
 assert.notEqual(reviewed[0],'q2');assert.equal(reviewed[1],'q2');
});

test('Una figura del tomo restaurada se agrega sin reemplazar imágenes existentes',async()=>{
 const {applyEnamText}=await import('../src/core/installEnam.js');
 const [q]=parseInput(JSON.stringify([one]),'json');
 const img='data:image/png;base64,iVBORw0KGgo=';
 const existing='data:image/jpeg;base64,/9j/2Q==';
 const repaired={...q,images:[img],provenance:{...q.provenance,restoredFigure:{volume:2,page:211}}};
 assert.deepEqual(applyEnamText(q,repaired).images,[img]);
 assert.deepEqual(applyEnamText({...q,images:[existing]},repaired).images,[existing]);
 assert.deepEqual(applyEnamText(q,{...repaired,answer:0}).images,[]);
 assert.deepEqual(applyEnamText(q,{...repaired,provenance:q.provenance}).images,[]);
});

test('El lote de práctica compartida exige sesión y conserva el historial de quien ya lo importó',async()=>{
 const worker=(await import('../server/index.js')).default;
 const {installEnamPractice}=await import('../src/core/installEnam.js');
 const url='https://pathomaster.example/api/enam-practice';
 assert.equal((await worker.fetch(new Request(url),{})).status,401);
 const headers={'oai-authenticated-user-id':'reader','oai-authenticated-user-email':'reader@example.net'};
 const response=await worker.fetch(new Request(url,{headers}),{});
 assert.equal(response.status,200);
 assert.equal(response.headers.get('cache-control'),'private, no-store');
 const text=await response.text(),rows=parseInput(text,'json');
 const catalog=JSON.parse(text);
 assert.equal(catalog.version,40);
 const sharedRows=catalog.questions.filter(q=>q.provenance.sharedPracticeCohort==='official-booklets'&&q.provenance.examDate==='2025-12-07');
 assert.deepEqual(sharedRows.map(q=>q.provenance.examNumber),[4,14,19,21,25,29,30,31,37,41,42,47,48,53,55,56,57,58,59,60,49,61,62,63,66,69,73,74,75,78,79,85,90,93,95,101,105,106,110,111,112,115,116,120,126,132,140,145,146,151,156,158,162,165,169,179,180,15,23,144,172,178,3,139,163,173,13,99,119,143,155,177,26,51,98,130,175,10,20,148,164,171,176,5,50,52,147,157,166,54,80,91,122,127,136,150]);
 const {projectDuelLibrary}=await import('../server/duel-library.js');
 const duel=projectDuelLibrary({format:'pathomaster-enam',questions:sharedRows},'enam');
 for(const q of sharedRows){
  const option=duel.byId.get(q.id);
  if([140,145,146,151,156,158,162,165,169,179,180,15,23,144,172,178,3,139,163,173,13,99,119,143,155,177,26,51,98,130,175,10,20,148,164,171,176,5,50,52,147,157,166,54,80,91,122,127,136,150].includes(q.provenance.examNumber)){
   assert.equal(q.addedExplanation,q.distractors[q.answer]);
   assert.ok(q.distractors.every((note,i)=>i===q.answer||note.length<q.addedExplanation.length));
  }
  if([66,145,164,5,80,91].includes(q.provenance.examNumber)){
   // Keep clinically relevant safety notes in study without changing the Duel filter.
   assert.equal(option,undefined);
   assert.equal(q.distractors.length,4);
   assert.ok(q.provenance.optionCitations.every(citations=>citations.length>0));
   continue;
  }
  assert.ok(option,q.id);
  assert.match(option.examReference,/Adaptada del ENAM 07\/12\/2025/);
  assert.match(option.examUrl,/#page=\d+$/);
  assert.equal(option.answer,q.answer);
  assert.equal(option.recovery.notes.filter(Boolean).length,4);
  assert.ok(option.recovery.notes.every(n=>n.text&&n.source));
 }
 const pre=catalog.questions.filter(q=>q.provenance.sharedPracticeCohort==='official-booklets'&&q.provenance.examDate==='2025-10-12');
 assert.deepEqual(pre.map(q=>q.provenance.examNumber),[6,9,11,12,14,16,18,24,25,26,27,30,31,32,41,43,53,54,55,56,59,60,62,67,70,71,73,74,78,81,82,85,94,99,101,102,106,108,110,115,116,118,119,123,125,126,137,140,143,145,146,147,149,152,158,160,162,165,166,167,169,170,174,176,177,179,180]);
 const preArena=projectDuelLibrary({format:'pathomaster-enam',questions:pre},'enam');
 const exactPreUrl='https://www.aspefam.org.pe/enam/enam2025ord/examen_enam_12.10.2025_preinternos.pdf';
 for(const q of pre){
  assert.equal(q.provenance.examUrl,exactPreUrl);
  assert.equal(q.distractors.length,4);
  assert.equal(q.addedExplanation,q.distractors[q.answer]);
  assert.ok(q.distractors.every((note,i)=>i===q.answer||note.length<q.addedExplanation.length));
  assert.ok(q.provenance.optionCitations.every(x=>x.length>0));
  const match=preArena.byId.get(q.id);
  if([12,55,147,152].includes(q.provenance.examNumber)){assert.equal(match,undefined);continue;}
  assert.equal(match?.examReference,`Adaptada del ENAM 12/10/2025 · Preinternos · Pregunta ${q.provenance.examNumber}`);
  assert.equal(match?.examUrl,exactPreUrl+'#page='+q.provenance.page);
  assert.ok(match?.recovery.notes.every(note=>note?.text&&note.source));
 }
 const wrongDate={...pre[0],provenance:{...pre[0].provenance,examDate:'2025-12-07'}};
 assert.equal(projectDuelLibrary({format:'pathomaster-enam',questions:[wrongDate]},'enam').byId.get(wrongDate.id)?.examUrl,undefined);
 const march=catalog.questions.filter(q=>q.provenance.sharedPracticeCohort==='official-booklets'&&q.provenance.examDate==='2025-03-30');
 assert.deepEqual(march.map(q=>q.provenance.examNumber),[22,28,30,44,52,74,96,104,106,118,128,140,152,178]);
 const marchArena=projectDuelLibrary({format:'pathomaster-enam',questions:march},'enam');
 const exactMarchUrl='https://www.aspefam.org.pe/enam/enam2025e/examen_enam_30.03.2025.pdf';
 for(const q of march){
  assert.equal(q.provenance.examUrl,exactMarchUrl);
  assert.equal(q.distractors.length,4);
  assert.equal(q.addedExplanation,q.distractors[q.answer]);
  assert.ok(q.distractors.every((note,i)=>i===q.answer||note.length<q.addedExplanation.length));
  assert.ok(q.provenance.optionCitations.every(x=>x.length>0));
  const match=marchArena.byId.get(q.id);
  assert.equal(match?.examReference,'Adaptada del ENAM 30/03/2025 · Pregunta '+q.provenance.examNumber);
  assert.equal(match?.examUrl,exactMarchUrl+'#page='+q.provenance.page);
  assert.ok(match?.recovery.notes.every(note=>note?.text&&note.source));
 }
 const nov=catalog.questions.filter(q=>q.provenance.sharedPracticeCohort==='official-booklets'&&q.provenance.examDate==='2024-11-17');
 assert.deepEqual(nov.map(q=>q.provenance.examNumber),[1,2,19,46,64,80,85,96,100,109,117,123,126,133,145,157,173,177]);
 const novArena=projectDuelLibrary({format:'pathomaster-enam',questions:nov},'enam');
 const exactNovemberUrl='https://www.aspefam.org.pe/enam/enam2024ord/examen_enam_17112024.pdf';
 for(const q of nov){
  assert.equal(q.provenance.examUrl,exactNovemberUrl);
  assert.equal(q.distractors.length,4);
  assert.equal(q.addedExplanation,q.distractors[q.answer]);
  assert.ok(q.distractors.every((note,i)=>i===q.answer||note.length<q.addedExplanation.length));
  assert.ok(q.provenance.optionCitations.every(x=>x.length>0));
  const match=novArena.byId.get(q.id);
  assert.equal(match?.examReference,'Adaptada del ENAM 17/11/2024 · Pregunta '+q.provenance.examNumber);
  assert.equal(match?.examUrl,exactNovemberUrl+'#page='+q.provenance.page);
  assert.ok(match?.recovery.notes.every(note=>note?.text&&note.source));
 }
 const july=catalog.questions.filter(q=>q.provenance.sharedPracticeCohort==='official-booklets'&&q.provenance.examDate==='2024-07-14');
 assert.deepEqual(july.map(q=>q.provenance.examNumber),[1,4,21,55,56,66,67,74,83,89,99,138,155,167,169]);
 const julyArena=projectDuelLibrary({format:'pathomaster-enam',questions:july},'enam');
 for(const q of july){
  assert.equal(q.provenance.examUrl,'https://www.aspefam.org.pe/enam/enam2024e2/examen_enam_14.07.2024.pdf');
  assert.equal(q.distractors.length,4);
  assert.equal(q.addedExplanation,q.distractors[q.answer]);
  assert.ok(q.distractors.every((note,i)=>i===q.answer||note.length<q.addedExplanation.length));
  const match=julyArena.byId.get(q.id);
  assert.equal(match?.examUrl,q.provenance.examUrl+'#page='+q.provenance.page);
  assert.ok(match?.recovery.notes.every(note=>note?.text&&note.source));
 }
 const mar24=catalog.questions.filter(q=>q.provenance.sharedPracticeCohort==='official-booklets'&&q.provenance.examDate==='2024-03-17');
 assert.deepEqual(mar24.map(q=>[q.provenance.examNumber,q.provenance.page]),[[9,1],[15,2],[19,3],[31,4],[39,5],[48,6],[57,7],[91,11],[94,12],[101,13],[102,13],[111,14],[124,16],[136,17],[141,18],[152,19],[158,20],[160,20]]);
 const march24Arena=projectDuelLibrary({format:'pathomaster-enam',questions:mar24},'enam');
 for(const q of mar24){
  assert.equal(q.provenance.examUrl,'https://www.aspefam.org.pe/enam/enam2024e/examen_enam_17.03.2024.pdf');
  assert.equal(q.addedExplanation,q.distractors[q.answer]);
  assert.equal(q.distractors.length,4);
  assert.ok(q.distractors.every((note,i)=>i===q.answer||note.length<q.addedExplanation.length));
  const match=march24Arena.byId.get(q.id);
  assert.equal(match?.examReference,'Adaptada del ENAM 17/03/2024 · Pregunta '+q.provenance.examNumber);
  assert.equal(match?.examUrl,q.provenance.examUrl+'#page='+q.provenance.page);
  assert.ok(match?.recovery.notes.every(note=>note?.text&&note.source));
 }
 const readerTwo=await worker.fetch(new Request(url,{headers:{'oai-authenticated-user-id':'reader-two'}}),{});
 assert.equal(await readerTwo.text(),text);
 assert.equal(rows.length,1829);
 assert.doesNotMatch(text,/reader@example|drive\.google\.com|sourceDocument|"attempts"|"settings"/);
 const old={...rows[0],id:'import-local',number:25};
 const source={questions:[old],attempts:[{questionId:old.id}],cards:{[old.id]:{dueAt:'2027-01-01'}}};
 const result=installEnamPractice(source,rows);
 assert.equal(result.questions.length,1829);
 assert.deepEqual(result.questions[0],old);
 assert.equal(result.attempts,source.attempts);
 assert.equal(result.cards,source.cards);
 assert.equal(installEnamPractice(result,rows).questions.length,1829);
 assert.ok(result.questions.every(q=>q.provenance.officialExam===false));
});
