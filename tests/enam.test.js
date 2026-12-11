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
 assert.equal(rows.length,1601);
 assert.doesNotMatch(text,/reader@example|drive\.google\.com|sourceDocument|"attempts"|"settings"/);
 const old={...rows[0],id:'import-local',number:25};
 const source={questions:[old],attempts:[{questionId:old.id}],cards:{[old.id]:{dueAt:'2027-01-01'}}};
 const result=installEnamPractice(source,rows);
 assert.equal(result.questions.length,1601);
 assert.deepEqual(result.questions[0],old);
 assert.equal(result.attempts,source.attempts);
 assert.equal(result.cards,source.cards);
 assert.equal(installEnamPractice(result,rows).questions.length,1601);
 assert.ok(result.questions.every(q=>q.provenance.officialExam===false));
});
