import {studyAnswer} from './studyAnswer.js';
import {clinicalClues,foldClueText} from './clinicalClues.js';

const patterns=[
 {groups:[[/\b(?:exoftalmos|proptosis)\b/],[/\b(?:diplopia|dolor con los movimientos oculares|movilidad ocular limitada)\b/]], 
 key:/orbitari[ao]|tomografia orbital/,think:'¿Qué nivel anatómico puede explicar juntos el desplazamiento del globo y el cambio en su movilidad?',why:'El edema del párpado por sí solo puede ser superficial. El desplazamiento del globo junto con diplopía o limitación de la mirada orienta a compromiso detrás del tabique orbitario.',id:34636796,title:'Estudio de celulitis preseptal y orbitaria en niños'},
 {groups:[[/\b(?:halos(?: de colores)?|vision borrosa|disminucion de la vision|perdida brusca de la vision)\b/],[/\b(?:camara anterior estrecha|camara anterior poco profunda|angulo [^.;,]{0,28} cerrado|midriasis media no reactiva|tension ocular:\s*\d+\s*mm\s*hg)\b/],[/\b(?:dolor (?:ocular )?intenso|dolor intenso en el ojo|nauseas? y vomitos?|edema cornea[l1]?)\b/]], 
 key:/acetazolamida|cierre angular|angulo cerrado|manitol|manito!|diureticos osmoticos/,think:'Antes de tratar el ojo rojo, reúne el cambio visual y el hallazgo de la cámara anterior. ¿Es un problema de superficie o de presión dentro del ojo?',why:'La pérdida visual con dolor y una cámara anterior poco profunda apunta a un aumento brusco de presión por cierre del ángulo, no a una irritación conjuntival simple. El valor de la presión y el examen del ángulo orientan la conducta.',id:34933744,title:'Guía AAO sobre cierre angular'},
 {groups:[[/\btrism[uo]s\b/],[/\b(?:desviacion (?:medial |contralateral )?(?:de la uvula|del paladar blando)|desviacion de la uvula hacia (?:el )?lado (?:izquierdo|derecho)|aumento de volumen de la amigdala palatina (?:derecha|izquierda)|coleccion de \d+\s*m[l i]?\s+en orofaringe)\b/]],
 key:/periamigdaliano|absceso amigdaliano|puncion y drenaje/,think:'Fíjate en la asimetría de la orofaringe y en la apertura de la boca. ¿Una inflamación superficial explica ambas?',why:'El trismo con desplazamiento focal del paladar o tumefacción amigdalina unilateral favorece una colección periamigdalina frente a una faringitis sin colección. Si hay dudas, la exploración y la imagen ayudan a distinguir absceso de celulitis.',id:39857112,title:'Estudio prospectivo de diagnóstico del absceso periamigdalino'},
 {groups:[[/\babombamiento (?:del?a? ?(?:la )?membrana timpanica|timpanico)|\btimpano abombado\b/],[/\b(?:otalgia(?: de inicio agudo)?|dolor de oido|secreci[oó]n purulenta|otorrea purulenta)\b/]],
 key:/otitis media aguda|amoxicilina/,think:'No te quedes con el dolor: ¿qué estructura anormal se ve en la otoscopia y dónde localiza el problema?',why:'El abombamiento del tímpano con otalgia aguda apoya un proceso de oído medio; para otitis externa pesa más el dolor al movilizar el pabellón o el trago y el edema del conducto.',id:23439909,title:'Guía AAP sobre otitis media aguda'},
 {groups:[[/\b(?:dolor (?:toracico|opresivo|retroesternal)(?: opresivo)?|opresion (?:toracica|retroesternal))\b/],[/\b(?:elevacion (?:del|de) (?:segmento )?s[ -]?t|(?:segmento )?s[ -]?t elevado|supradesnivel (?:del|de) (?:segmento )?s[ -]?t)\b/]],
 key:/infarto|reperfusi|angioplast|cateterismo|sindrome coronario|fibrinol|oclusion coronar/,think:'Relaciona el tipo de dolor con el electrocardiograma. ¿La duración del dolor explica tanto como el cambio eléctrico?',why:'Si el dolor es compatible con isquemia y la elevación del segmento ST cumple criterios en derivaciones contiguas, hay que priorizar una oclusión coronaria. Un solo síntoma o una elevación aislada sin contexto no bastan.',id:34709879,title:'Guía AHA/ACC sobre evaluación de dolor torácico'},
 {groups:[[/\b(?:disnea (?:subita|de inicio brusco)|(?:aparicion|inicio) (?:subit[oa]|brusc[oa]) de disnea|hemoptisis)\b/],[/\b(?:dolor (?:toracico )?pleuritico|inmovilizacion(?: prolongada)?|trombosis venosa profunda|edema unilateral (?:de pierna|del miembro inferior))\b/]],
 key:/embolismo pulmonar|embolia pulmonar|tromboembolismo pulmonar|angiotomografia|angiotac/,think:'Une el inicio respiratorio con el dolor pleurítico o la pista de trombosis. ¿Hay una explicación vascular para ambos?',why:'El inicio brusco de disnea o la hemoptisis, especialmente con dolor pleurítico o riesgo de trombosis, obliga a valorar una causa tromboembólica. La combinación orienta, pero no confirma sin estimar la probabilidad clínica.',id:31504429,title:'Guía ESC para embolia pulmonar'},
 {groups:[[/\b(?:rigidez (?:de nuca|nucal)|signos meningeos|kernig positivo|brudzinski positivo)\b/],[/\b(?:cefalea(?: intensa)?|alteracion (?:del sensorio|de (?:la )?conciencia)|confusion|fiebre)\b/]],
 key:/meningiti|meningoencefali|puncion lumbar|liquido cefalorraquideo/,think:'¿Qué localiza el proceso al sistema nervioso, aparte de la fiebre? Lee el hallazgo del examen y el síntoma que lo acompaña.',why:'La rigidez nucal junto con cefalea, cambio de conciencia o fiebre favorece irritación meníngea frente a un síndrome febril sin localización. El patrón orienta, pero no distingue por sí solo causa bacteriana de viral.',id:15509818,title:'Cohorte de meningitis bacteriana en adultos'},
 {groups:[[/\b(?:amenorrea(?: de \d+\s*semanas?)?|(?:beta[ -]?)?hcg (?:positiva|positiv[oa])|prueba de embarazo positiv[ao])\b/],[/\b(?:dolor (?:pelvico|en fosa iliaca) (?:derech[oa]|izquierd[oa])|masa anexial|saco (?:gestacional )?extrauterino|utero vacio)\b/],[/\b(?:sangrado vaginal|metrorragia|liquido libre(?: en (?:fondo de saco|douglas))?|hipotension)\b/]],
 key:/ectopic/,think:'Une el dato de embarazo al hallazgo focal. ¿Qué diferencia un problema con la ubicación de la gestación de uno solo con su viabilidad?',why:'El dolor focal y una masa anexial o un útero vacío en una gestación temprana, con sangrado o líquido libre, requieren descartar implantación extrauterina. Una ecografía aislada con útero vacío no la confirma.',id:29470343,title:'Guía ACOG de embarazo ectópico tubárico'},
 {groups:[[/\b(?:cristales romboides|cristales romboidales)\b/],[/\b(?:birrefringencia positiva(?: debil)?|birrefringencia debilmente positiva|condrocalcinosis)\b/]],
 key:/pirofosfato|pseudogota|condrocalcinosis/,think:'La articulación inflamada no separa las causas por cristales. Fíjate en la forma y el comportamiento del cristal juntos.',why:'La forma romboide y la birrefringencia positiva débil, con o sin condrocalcinosis, favorecen pirofosfato cálcico frente al urato de la gota, que suele formar agujas con birrefringencia negativa.',id:37495237,title:'Criterios ACR/EULAR para depósito de pirofosfato cálcico'},
 {groups:[[/\b(?:rigidez matutina(?: prolongada)?|anticuerpos? anti[ -]?(?:ccp|peptido citrulinado)|antipeptido citrulinado ciclico)\b/],[/\b(?:tumefaccion (?:de manos y munecas|fusiforme)|metacarpofalangicas|interfalangicas proximales)\b/],[/\b(?:hace \d+ meses|de manos y munecas|periarticular|erosiones)\b/]],
 key:/reumatoide|citrulinado|metotrexato/,think:'¿Qué pesa más: que duelan muchas articulaciones o que haya tumefacción en las pequeñas articulaciones con un patrón inflamatorio?',why:'La sinovitis de pequeñas articulaciones con rigidez matutina sostenida, un curso persistente, o anticuerpos específicos favorece artritis inflamatoria frente a un dolor mecánico. Un anticuerpo aislado no establece el diagnóstico.',id:20872595,title:'Criterios ACR/EULAR para artritis reumatoide'},
 {groups:[[/\b(?:ortopnea|disnea paroxistica nocturna)\b/],[/\b(?:estertores (?:bilaterales|bibasales|basales|crepitantes)|ingurgitacion yugular|edema bilateral(?: de (?:piernas|miembros inferiores))?|tercer ruido)\b/]],
 key:/insuficiencia cardiaca|edema (?:agudo )?(?:de )?pulmon|diuretic|furosemida/,think:'Combina el modo en que cambia la respiración con la postura y el dato objetivo del examen. ¿Ambos apuntan a sobrecarga de volumen?',why:'La ortopnea junto con signos objetivos de congestión favorece aumento de presiones de llenado sobre una causa respiratoria sin congestión, aunque se debe confirmar con el resto de la evaluación.',id:35363499,title:'Guía AHA/ACC/HFSA sobre insuficiencia cardíaca'},
 {groups:[[/\b(?:trauma(?:tismo)? (?:ocular|orbitario)|impacto de (?:una )?piedra en el ojo|fractura de orbita)\b/],[/\b(?:enoftalmos(?: derecho| izquierdo)?)\b/],[/\bdiplopia\b/]],
 key:/\bpiso\b|\binferior\b/,think:'¿Cómo puede un traumatismo hundir el globo y al mismo tiempo alterar su movimiento? Relaciona ambos datos con las paredes de la órbita.',why:'El enoftalmos sugiere aumento del volumen de la órbita y la diplopía puede deberse a desplazamiento o atrapamiento. Esto orienta al piso o a la pared medial; la tomografía es la que los diferencia.',id:30041991,title:'Estudio de diplopía y enoftalmos en fracturas de la órbita'},
 {groups:[[/\b(?:trauma(?:tismo)? ocular|golpe en el ojo|recibio golpe en el ojo)\b/],[/\b(?:nivel (?:liquido|de sangre)|sangre en (?:la )?camara anterior)\b/]],
 key:/hipema/,think:'El dolor y la fotofobia no localizan la lesión. ¿Dónde está el nivel visible y de qué está formado?',why:'Un nivel de sangre en la cámara anterior tras un traumatismo no se explica por una abrasión superficial. A la vez, no excluye otras lesiones que pueden coexistir.',id:40975385,title:'Cohorte poblacional de hipema traumático pediátrico'},

 {groups:[[/\b(?:tos productiva con esputo amarillo|esputo purulento|expectoracion purulenta)\b/],[/\b(?:infiltrados pulmonares(?: parcheados)?(?: bilaterales| basales)?|consolidacion lobar)\b/]],
 key:/neutrofilos|neumonia bacteriana/,think:'Conecta la rapidez de aparición y el material purulento con el hallazgo del pulmón. ¿Es una reacción inflamatoria temprana o un proceso granulomatoso?',why:'El esputo purulento junto con infiltrados y un curso agudo favorece un exudado rico en neutrófilos frente a una respuesta granulomatosa crónica. Los datos clínicos por sí solos no identifican el microorganismo.',id:24824328,title:'Estudio del perfil celular pulmonar en neumonía'},
 {groups:[[/\b(?:dolor (?:abdominal )?(?:periumbilical|epigastrico)|(?:dolor(?: abdominal)? que migra|dolor migratorio))\b/],[/\b(?:fosa iliaca derecha|cuadrante inferior derecho|mc ?burney(?: positivo)?|rovsing positivo)\b/]],
 key:/apendicitis|apendicectomia/,think:'¿El dolor empezó y terminó en el mismo sitio? Sigue su recorrido y compáralo con la localización que encontró el examinador.',why:'El dolor que comienza central y se concentra en la fosa ilíaca derecha orienta a inflamación apendicular; pesa más que el vómito o la fiebre por separado. No confirma el diagnóstico sin el resto de la evaluación.',id:32295644,title:'Guía WSES sobre apendicitis aguda'},
 {groups:[[/\b(?:dolor (?:en )?hipocondrio derecho|dolor en cuadrante superior derecho|murphy positivo)\b/],[/\b(?:fiebre|leucocitosis|engrosamiento (?:de (?:la )?)?pared vesicular|liquido perivesicular)\b/]],
 key:/colecistitis|colecistectomia/,think:'Localiza el dolor y piensa qué dato además apoya inflamación. ¿Qué separa este cuadro de un cólico sin inflamación?',why:'El dolor localizado o Murphy, con evidencia inflamatoria o hallazgos vesiculares, orienta a colecistitis y no solo a un cólico biliar. En caso de duda, los hallazgos de imagen completan la evaluación.',id:29032636,title:'Criterios diagnósticos de Tokio para colecistitis aguda'},
 {groups:[[/\b(?:dolor testicular (?:subito|brusco)|dolor (?:escrotal|testicular)(?: intenso)?|dolor intenso en (?:el )?testiculo)\b/],[/\b(?:reflejo cremasterico ausente|ausencia de(?:l)? reflejo cremasterico|testiculo (?:ascendido|horizontal|elevado)|prehn negativo)\b/]],
 key:/torsion|exploracion quirurgica|orquidopexia/,think:'Junta cómo empezó el dolor con la posición o el reflejo que encontraron en la exploración. ¿Hay datos que cambien la urgencia?',why:'En un escroto agudo, la posición anómala o la ausencia del reflejo cremastérico aumenta la sospecha de torsión respecto a causas inflamatorias. Ningún dato aislado la excluye.',id:23103800,title:'Estudio de predictores de torsión testicular pediátrica'},
 {groups:[[/\b(?:sangrado vaginal(?: oscuro| doloroso)?|hemorragia vaginal(?: oscura)?|metrorragia)\b/],[/\b(?:hipertonia uterina|utero(?: de consistencia)? (?:leñoso|lenoso|hipertonico)|dolor uterino(?: persistente)?|utero doloroso)\b/]],
 key:/desprendimiento prematuro|abruptio|cesarea/,think:'Aparte del sangrado, ¿qué te dice el tono y la sensibilidad del útero sobre dónde está ocurriendo el problema?',why:'El sangrado con dolor uterino o hipertonía favorece un desprendimiento placentario frente al sangrado típicamente indoloro de la placenta previa. Los datos orientan, pero no excluyen otras causas.',id:19897298,title:'Estudio de hallazgos clínicos en desprendimiento placentario'},
 {groups:[[/\b(?:proteinuria (?:masiva|en rango nefrotico)|proteinuria [3-4]\+|proteinuria(?: de)?[: ]+\d+(?:[.,]\d+)?\s*(?:g\/24\s*h|g\s*al dia))\b/],[/\b(?:hipoalbuminemia|albumina(?: serica)?(?: de)?[: ]+\d+(?:[.,]\d+)?\s*g\s*\/\s*dl|edema (?:generalizado|periorbitario)|anasarca)\b/]],
 key:/nefrotic/,think:'Interpreta lo que se pierde en orina junto con el edema o la albúmina. ¿El dato urinario explica el resto del cuadro?',why:'La proteinuria en rango nefrótico con hipoalbuminemia o edema conforma un patrón nefrótico. La hematuria aislada no demuestra una pérdida de proteínas suficiente para explicarlo.',id:36269406,title:'Guía IPNA sobre síndrome nefrótico pediátrico'},
 {groups:[[/\b(?:urticaria(?: generalizada)?|angioedema|edema de labios)\b/],[/\b(?:hipotension|estridor|sibilancias|broncoespasmo|disnea)\b/]],
 key:/anafilaxi|adrenalina|epinefrina/,think:'¿Los hallazgos se limitan a piel, o también afectan a la respiración o la circulación? Esa combinación modifica la prioridad.',why:'La afectación cutánea junto con compromiso respiratorio o circulatorio favorece una reacción sistémica sobre urticaria aislada. No es necesario esperar hipotensión si ya hay compromiso respiratorio.',id:35418863,title:'Guía clínica para el manejo urgente de la anafilaxia'},

];

const queryStart=s=>{const idx=s.lastIndexOf('¿');return idx<0?s.length:idx;};
const negated=(s,i)=>/(?:\b(?:sin|niega|no presenta|ausencia de)\s+)(?:[a-z]+\s+){0,2}$/.test(s.slice(Math.max(0,i-36),i));
const highSignal=/\b(?:trism[uo]s|exoftalmos|abombamiento|segmento st|blumberg|murphy|rovsing|kernig|hemocultivo|infiltrados|cetonuria|proteinuria|troponina|esquistocitos|cristales|rigidez de nuca|neumoperitoneo|hiperreflexia|arreflexia|hemiparesia|afasia|diplopia|hemoptisis|bradicinesia|hematemesis|hematoquecia|melena|acolia|coluria|amenorrea|estridor|ortopnea|disartria|ataxia)\b/;
const generic=/^(?:fiebre|cefalea|fatiga|hiporexia|adinamia|malestar general|astenia|irritabilidad|nauseas(?: y vomitos)?|vomitos?|palidez|perdida de peso|somnolencia|insomnio)(?:[.!])?$/;

const safeCitation=(s)=>s&&typeof s.title==='string'&&typeof s.url==='string'&&/^https:\/\/(?:pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/?|bvs\.minsa\.gob\.pe\/local\/MINSA\/\d+\.pdf(?:#page=\d+)?|iris\.who\.int\/bitstream\/handle\/10665\/[A-Za-z0-9_./-]+(?:#page=\d+)?|www\.ncbi\.nlm\.nih\.gov\/medgen\/\d+\/?|www\.rch\.org\.au\/clinicalguide\/guideline_index\/[A-Za-z_]+\/?|www\.cdc\.gov\/[A-Za-z0-9_./-]+|(?:www\.)?ameriburn\.org\/[A-Za-z0-9_./-]+|www\.gob\.pe\/institucion\/minsa\/[A-Za-z0-9_./-]+|cdn\.www\.gob\.pe\/uploads\/document\/file\/[A-Za-z0-9_./-]+(?:#page=\d+)?|www\.who\.int\/publications\/i\/item\/[A-Za-z0-9_.-]+|www\.childrens\.health\.qld\.gov\.au\/for-health-professionals\/queensland-paediatric-emergency-care-qpec\/queensland-paediatric-clinical-guidelines\/foreign-body-ear\/?|openstax\.org\/books\/[A-Za-z0-9_./-]+)$/u.test(s.url);

function reviewedComparison(q,notes,selected,answerKey){
 const citations=q.provenance?.optionCitations;
 if(!Array.isArray(citations)||!Array.isArray(notes)||!Number.isInteger(selected)||selected===answerKey)return null;
 const note=notes[selected],alt=q.options?.[selected];
 const refs=citations[selected]?.filter(safeCitation);
 return note&&alt&&refs?.length?{alternative:alt,note,refs}:null;
}

const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function curatedReasoning(q,stem,key){
 const item=q.provenance?.caseReasoning;
 if(!item||!Array.isArray(item.findings)||item.findings.length<2||item.findings.length>6||typeof item.think!=='string'||typeof item.why!=='string'||!safeCitation(item.source))return null;
 const literalKey=key.length>=4&&new RegExp('(?<![a-z0-9])'+escape(key)+'(?![a-z0-9])');
 if(!item.think.trim()||item.think.length>370||item.why.trim().length<20||item.why.length>600||(literalKey&&literalKey.test(foldClueText(item.think))))return null;
 const spans=item.findings.map(phrase=>{
  if(typeof phrase!=='string')return null;
  const text=foldClueText(phrase.trim());
  if(text.length<4||text.length>120||generic.test(text)||(literalKey&&literalKey.test(text)))return null;
  const m=stem.match(new RegExp('(?<![a-z0-9])'+text.split(/\s+/).map(escape).join('\\s+')+'(?![a-z0-9])'));
  if(!m||negated(stem,m.index))return null;
  return {start:m.index,end:m.index+m[0].length};
 }).filter(Boolean).sort((a,b)=>a.start-b.start).filter((x,i,list)=>!i||x.start>=list[i-1].end);
 return spans.length>=2?{spans,think:item.think.trim(),why:item.why.trim(),source:item.source}:null;
}

export function getCaseReasoning(q,{prompt=q?.prompt,notes=[],selected,answerKey=studyAnswer(q)}={}){
 if(!q)return {spans:[]};
 const display=String(prompt??'').normalize('NFC'),folded=foldClueText(display),stem=folded.slice(0,queryStart(folded));
 const key=foldClueText(q.options?.[answerKey]);
 const comparison=reviewedComparison(q,notes,selected,answerKey);
 const curated=curatedReasoning(q,stem,key);
 if(curated)return {...curated,comparison};
 for(const rule of patterns){
  if(!key||!rule.key.test(key))continue;
  const spans=rule.groups.map(group=>group.flatMap(re=>{
   const m=stem.match(re);
   if(!m||negated(stem,m.index))return [];
   const fragment=m[0].trim();
   // Never use an exact answer as a pre-answer clue.
   if((key.length>=4&&fragment.includes(key))||fragment.length<4)return [];
   return [{start:m.index,end:m.index+fragment.length}];
  })[0]);
  if(spans.every(Boolean)&&new Set(spans.map(s=>s.start)).size===spans.length)
   return {spans:spans.sort((a,b)=>a.start-b.start),think:rule.think,why:rule.why,source:{url:'https://pubmed.ncbi.nlm.nih.gov/'+rule.id+'/',title:rule.title},comparison};
 }
 const available=clinicalClues(display,{options:q.options,editorial:q.clinicalClues,limit:10})
  .map(s=>({...s,fragment:stem.slice(s.start,s.end)}))
  .filter(s=>s.fragment&&!generic.test(s.fragment));
 const decisive=available.filter(s=>s.editorial||highSignal.test(s.fragment));
 const other=available.find(s=>!decisive.includes(s)&&s.rank>=8&& !s.fragment.startsWith('paciente'));
 // For unmatched cases the app can still point at a combination in the source, but
 // neither assigns a clinical interpretation nor shows low-information singletons.
 const fallback=[...decisive.slice(0,3)];
 if(fallback.length&&fallback.length<3&&other)fallback.push(other);
 return {spans:fallback.length>=2?fallback.sort((a,b)=>a.start-b.start):[],comparison};
}
