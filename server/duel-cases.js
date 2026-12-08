// New clinical stories, kept out of the classic and private libraries.
const ada='https://pmc.ncbi.nlm.nih.gov/articles/PMC11272983/';
const nice='https://www.nice.org.uk/guidance/ng9/chapter/recommendations';
const step=(source,prompt,key,wrong,explanation,mini,miniAnswer)=>({source,prompt,options:[key,...wrong],answer:0,explanation,mini,miniAnswer});
export const caseStages=['Diagnóstico','Siguiente paso','Conducta'];
export const bossCases=[
 {id:'guardia-adulta-1',topic:'medicina',label:'Medicina interna',steps:[
  step(ada,'Una mujer de 22 años con diabetes tipo 1 no se aplicó la insulina desde ayer. Presenta vómitos, dolor abdominal y respiraciones profundas y rápidas. Glucosa capilar: 342 mg/dL. ¿Qué diagnóstico debes priorizar?', 'Cetoacidosis diabética',['Estado hiperglucémico hiperosmolar','Hipoglucemia grave','Gastroenteritis sin descompensación metabólica'],'La omisión de insulina, la hiperglucemia y la respiración profunda sugieren cetoacidosis. Al inicio hay que demostrar cetosis y acidosis; los vómitos solos no explican el cuadro.','Un adulto con diabetes llega con vómitos y respiración profunda, pero la glucosa es de 178 mg/dL. ¿Ese valor descarta cetoacidosis? Explica por qué.','No. En una persona con diabetes conocida, una glucosa menor de 200 mg/dL no la excluye. Evalúa cetonemia y acidosis.'),
  step(ada,'En la misma paciente, el pH venoso es 7,18 y el bicarbonato es 10 mmol/L. ¿Qué medición permite confirmar y cuantificar mejor la cetosis?', 'β-hidroxibutirato en sangre',['Hemoglobina glucosilada','Lactato plasmático','Osmolalidad efectiva aislada'],'La acidosis ya está documentada. El β-hidroxibutirato es la cetona predominante; un valor de al menos 3 mmol/L apoya el diagnóstico en este contexto.','Un paciente tiene glucosa de 310 mg/dL y β-hidroxibutirato de 4 mmol/L. ¿Qué componente diagnóstico todavía debes documentar?','Acidosis metabólica: busca pH inferior a 7,30 o bicarbonato inferior a 18 mmol/L.'),
  step(ada,'El β-hidroxibutirato es 5,1 mmol/L. Ya se inició la reposición con cristaloides. El potasio sérico es 3,1 mmol/L y la diuresis está conservada. ¿Qué se hace antes de iniciar la insulina?', 'Reponer potasio y esperar a que supere 3,5 mmol/L',['Iniciar insulina sin reponer potasio','Administrar bicarbonato para corregir el potasio','Suspender los cristaloides hasta que baje la glucosa'],'La insulina desplaza potasio al interior de la célula. Con potasio menor de 3,5 mmol/L, se repone primero y se difiere la insulina hasta que supere ese umbral.','En otro paciente con cetoacidosis y potasio de 3,2 mmol/L, ¿qué riesgo añade iniciar insulina de inmediato?','Puede agravar la hipopotasemia y precipitar arritmias o debilidad muscular respiratoria.')
 ]},
 {id:'guardia-pediatrica-1',topic:'pediatria',label:'Pediatría',steps:[
  step(nice,'Un lactante de 7 meses, previamente sano, lleva tres días con rinorrea. Ahora tiene tos, taquipnea, tiraje leve, sibilancias y crepitantes bilaterales. Es su primer episodio. ¿Cuál es el diagnóstico más probable?', 'Bronquiolitis',['Asma establecida','Crup','Aspiración de cuerpo extraño'],'El pródromo catarral seguido por tos, dificultad respiratoria y ruidos difusos orienta a bronquiolitis. El estridor sugiere crup; el inicio brusco y los hallazgos asimétricos hacen pensar en un cuerpo extraño.','Un niño comienza a toser de forma brusca mientras come y luego presenta sibilancia unilateral. ¿Qué dato lo aleja de una bronquiolitis típica?','El inicio durante la ingesta y la sibilancia unilateral. Un cuerpo extraño merece evaluación.'),
  step(nice,'El lactante está alerta. Los hallazgos siguen siendo simétricos, sin fiebre alta ni focalidad. ¿Qué evaluación de cabecera aporta más para decidir el soporte respiratorio inicial?', 'Oximetría de pulso',['Radiografía de tórax de rutina','Hemocultivo de rutina','Prueba de respuesta a salbutamol'],'La oximetría ayuda a evaluar hipoxemia y orientar el soporte. En una presentación típica no se indica radiografía ni análisis sanguíneos de rutina.','En un lactante con un cuadro típico, la radiografía muestra cambios inespecíficos. ¿Por qué esa imagen por sí sola no justifica antibióticos?','Los cambios de bronquiolitis pueden parecer neumonía en la radiografía. La decisión depende de los hallazgos clínicos, no de esa imagen aislada.'),
  step(nice,'En la misma evaluación hospitalaria, la saturación en aire ambiente se mantiene en 88 % con señal fiable. No hay cardiopatía ni neumopatía de base. ¿Qué intervención se indica ahora?', 'Oxígeno suplementario',['Salbutamol como única intervención','Corticoide sistémico para subir la saturación','Observación sin oxígeno hasta que aparezca apnea'],'En un lactante de 6 semanas o más y sin enfermedad de base, una saturación persistente por debajo de 90 % indica oxígeno. Los broncodilatadores y corticoides no se indican de rutina en bronquiolitis.','Con saturación persistente de 88 %, ¿qué intervención trata directamente la hipoxemia y por qué no debe esperarse a que aparezca apnea?','El oxígeno suplementario. En ese lactante la hipoxemia persistente ya es indicación de tratar, incluso sin apnea.')
 ]},
];
export const bossTopics=[{id:'mixto',label:'Caso sorpresa',count:bossCases.length},...bossCases.map(c=>({id:c.topic,label:c.label,count:1}))];

const cdc='https://www.cdc.gov/field-epi-manual/php/chapters/analyze-interpret-data.html';
const descriptive='https://www.cdc.gov/field-epi-manual/php/chapters/describing-epi-data.html';
const recoveryCases=[
 {match:q=>q.topic==='epidemiologia'&&/incidencia acumulada/i.test(q.prompt)&&!q.options[q.answer].includes('Prevalencia'),
  mini:'De 420 personas, 20 ya tenían la enfermedad al inicio. En el año hubo 16 casos nuevos y no hubo pérdidas. ¿Cuál fue el riesgo anual?',
  miniAnswer:'4 %. El denominador son las 400 personas que podían convertirse en casos nuevos, no las 420 iniciales.',miniSource:descriptive},
 {match:q=>q.topic==='epidemiologia'&&/proporci[oó]n de ataque/i.test(q.prompt),
  mini:'En otro grupo, 6 de los 30 asistentes que comieron el plato A enfermaron. ¿Cuál fue la proporción de ataque entre los expuestos?',
  miniAnswer:'20 %. Para esa pregunta, divide los 6 casos entre los 30 que comieron el plato.',miniSource:cdc},
 {match:q=>q.topic==='epidemiologia'&&/cu[aá]l es el riesgo relativo|calcule el riesgo relativo/i.test(q.prompt),
  mini:'Enferman 12 de 60 personas expuestas y 5 de 100 no expuestas. ¿Cuál es el riesgo relativo?',
  miniAnswer:'4. El riesgo en expuestos es 20 % y en no expuestos es 5 %: divide ambos riesgos.',miniSource:cdc},
 {match:q=>/^cetoacidosis diabética[.]?$/i.test(q.options[q.answer]),...bossCases[0].steps[0],miniSource:ada},
 {match:q=>/^bronquiolitis[.]?$/i.test(q.options[q.answer]),...bossCases[1].steps[0],miniSource:nice},
];
export function relatedRecovery(q){
 const card=q.mini&&q.miniAnswer?q:recoveryCases.find(row=>row.match(q));
 return card?{mini:card.mini,miniAnswer:card.miniAnswer,miniSource:card.miniSource||card.source}:null;
}
