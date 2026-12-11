import {medicineQuestions} from './duel-topics-medicine.js';
import {pedobQuestions} from './duel-topics-pedob.js';
import {surgpsyQuestions} from './duel-topics-surgpsy.js';
// Banco original para duelos. No se importan preguntas ni claves de otros bancos.
export const deckVersion=1;
const epi='https://archive.cdc.gov/www_cdc_gov/csels/dsepd/ss1978/lesson3/section2.html';
const design='https://www.cdc.gov/field-epi-manual/php/chapters/design-conduct-analyze-field-studies.html';
const analysis='https://www.cdc.gov/field-epi-manual/php/chapters/analyze-interpret-data.html';
const gases='https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange';
const transport='https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases';
const acid='https://openstax.org/books/anatomy-and-physiology-2e/pages/26-4-acid-base-balance';
const q=(source,prompt,key,wrong,explanation)=>({source,prompt,options:[key,...wrong],answer:0,explanation});
const baseQuestions=[
q(epi,'En un barrio se siguen 800 personas inicialmente sanas. En un año se registran 24 casos nuevos y no hay pérdidas. ¿Cuál es la incidencia acumulada?', '3 %',['0,3 %','8 %','24 %'],'El riesgo del periodo es 24 casos nuevos entre 800 personas inicialmente en riesgo.'),
q(epi,'En un censo de 600 adultos, 42 tienen asma ese día. ¿Cuál es la prevalencia puntual?','7 %',['0,7 %','14 %','42 %'],'Se divide el total de casos existentes ese día entre la población censada: 42/600.'),
q(epi,'Se registran 18 casos nuevos durante 900 personas-año de observación. ¿Cuál es la tasa de incidencia por 1.000 personas-año?','20',['2','18','50'],'18/900 × 1.000 = 20 casos por 1.000 personas-año.'),
q(epi,'En una reunión, 8 de 40 personas que comieron un postre presentaron vómitos. ¿Cuál es la proporción de ataque entre quienes lo comieron?','20 %',['8 %','12,5 %','40 %'],'En el grupo expuesto enfermaron 8 de 40.'),
q(epi,'En una población cerrada de 1.000 personas, 100 ya tienen la enfermedad al inicio y 45 la desarrollan durante el año. ¿Cuál es la incidencia acumulada?', '5 %',['4,5 %','10 %','14,5 %'],'Solo las 900 personas sin la enfermedad estaban en riesgo de convertirse en casos nuevos: 45/900.'),
q(epi,'¿Qué medida incluye casos nuevos y antiguos que están presentes el día de la medición?','Prevalencia puntual',['Tasa de incidencia','Riesgo relativo','Incidencia acumulada'],'La prevalencia cuenta casos existentes, sin importar cuándo empezaron.'),
q(analysis,'En un grupo expuesto enferman 24 de 120; en el no expuesto, 8 de 160. ¿Cuál es el riesgo relativo?','4',['3','5','8'],'El riesgo en expuestos es 20 %; en no expuestos, 5 %. El cociente es 4.'),
q(analysis,'Si el riesgo de un evento cae del 12 % al 8 %, ¿cuál es la reducción absoluta?','4 puntos porcentuales',['12 puntos porcentuales','8 puntos porcentuales','33 puntos porcentuales'],'La reducción absoluta resulta de restar los dos riesgos.'),
q(analysis,'Se estima un riesgo relativo de 1,4, con un intervalo de confianza del 95 % de 0,9 a 2,2. ¿Qué impide afirmar que existe una asociación estadísticamente significativa al 5 %?','El intervalo incluye el valor nulo de 1',['Todo riesgo relativo superior a 1 es significativo','El intervalo incluye el valor nulo de 0','El riesgo relativo supera el límite superior'],'Para un cociente de riesgos, 1 expresa igualdad de riesgos. El intervalo no excluye esa posibilidad.'),
q(design,'Se elige a personas con y sin una enfermedad y se compara su exposición previa a un fármaco. ¿Qué diseño se usó?','Casos y controles',['Cohorte prospectiva','Ensayo aleatorizado','Serie de casos'],'La selección parte del desenlace, no de la exposición.'),
q(design,'A partir de planillas de hace diez años, se identifica a trabajadores expuestos y no expuestos y se revisa la aparición posterior del desenlace. ¿Qué diseño es?','Cohorte retrospectiva',['Casos y controles','Ensayo cruzado','Estudio transversal'],'Los grupos se definen por exposición; el seguimiento se reconstruye con registros.'),
q(design,'En una encuesta se miden exposición y síntomas una sola vez y el mismo día. ¿Qué suele ser difícil establecer?', 'Qué ocurrió primero',['La prevalencia observada','Cuántos respondieron','La proporción que reportó la exposición'],'Al medir simultáneamente, suele quedar incierta la secuencia entre exposición y desenlace.'),
q(design,'En un estudio de casos y controles no hay datos del total de personas expuestas de la población de origen. ¿Cuál es la medida de asociación habitual?','Razón de momios (odds ratio)',['Incidencia acumulada','Diferencia de riesgos observada','Tasa de ataque'],'El muestreo por desenlace no permite calcular directamente el riesgo en cada grupo de exposición.'),
q(gases,'El oxígeno pasa del alvéolo a la sangre capilar. ¿Qué lo impulsa directamente?','Un gradiente de presión parcial de oxígeno',['La contracción de los eritrocitos','La presión parcial de nitrógeno','Una bomba de oxígeno en el epitelio'],'El oxígeno difunde desde donde su presión parcial es mayor hacia donde es menor.'),
q(gases,'Si una membrana alveolocapilar se engrosa y lo demás se mantiene, ¿qué ocurre con la difusión a través de ella?','Disminuye',['Aumenta','Se mantiene igual','Se invierte siempre'],'Una mayor distancia de difusión reduce la transferencia de gas para un mismo gradiente.'),
q(gases,'Si disminuye la superficie disponible para el intercambio y lo demás permanece igual, ¿qué sucede con la transferencia de gas?','Disminuye',['Aumenta','Cambia de dirección','Depende solo de la frecuencia cardiaca'],'Una superficie menor deja menos área por la que se puede difundir el gas.'),
q(gases,'Al subir a gran altitud respirando aire ambiente, ¿qué cae aunque la fracción de oxígeno siga cerca de 21 %?','La presión parcial del oxígeno inspirado',['La proporción de nitrógeno','La proporción de oxígeno en el aire','La presión parcial del oxígeno inspirado aumenta'],'La presión parcial es la fracción multiplicada por la presión disponible. En altura la presión barométrica es menor.'),
q(gases,'Un alvéolo está bien perfundido pero no recibe aire. ¿A qué valor se aproxima su relación ventilación/perfusión?','0',['1','2','Infinito'],'Con ventilación nula y perfusión presente, el numerador del cociente es cero.'),
q(gases,'Un alvéolo recibe aire pero no sangre. ¿A qué caso límite corresponde?','Espacio muerto alveolar',['Cortocircuito pulmonar','Intercambio con relación V/Q igual a 1','Hipoventilación por menor volumen corriente'],'Hay ventilación sin perfusión: el aire de esa unidad no participa eficazmente en el intercambio.'),
q(transport,'¿En qué forma viaja la mayor parte del oxígeno en la sangre arterial?','Unido a la hemoglobina',['Como bicarbonato','Disuelto en el plasma','Unido a la albúmina'],'Solo una fracción pequeña del oxígeno está disuelta; la mayor parte está ligada a hemoglobina.'),
q(transport,'Dos muestras tienen la misma saturación y PaO₂. Una tiene mucha menos hemoglobina. ¿Qué muestra transporta menos oxígeno por decilitro?','La que tiene menos hemoglobina',['La que tiene más hemoglobina','Ambas transportan lo mismo','No se puede comparar si la PaO₂ es igual'],'La saturación es el porcentaje de sitios ocupados, no la cantidad de sitios disponibles.'),
q(transport,'En tejido activo y caliente se produce más CO₂ y baja el pH. ¿Qué cambio favorece la entrega de oxígeno?', 'Menor afinidad de la hemoglobina por el oxígeno',['Mayor afinidad de la hemoglobina por el oxígeno','Conversión de oxígeno en bicarbonato','Bloqueo completo de la liberación de oxígeno'],'El calor, el CO₂ y la acidez favorecen la descarga de oxígeno en los tejidos.'),
q(transport,'¿En qué forma se transporta la mayor parte del CO₂ sanguíneo?','Como bicarbonato',['Como oxígeno unido a hemoglobina','Como ácido láctico','Como CO₂ disuelto sin reacción'],'La mayor parte del CO₂ se convierte en bicarbonato tras entrar en el eritrocito.'),
q(acid,'Una hipoventilación aguda aumenta la PaCO₂. Antes de que actúe el riñón, ¿cuál es el trastorno primario?','Acidosis respiratoria',['Alcalosis respiratoria','Acidosis metabólica','Alcalosis metabólica'],'La retención de CO₂ aumenta la concentración de ácido carbónico y tiende a disminuir el pH.'),
q(acid,'Un paciente hiperventila y su PaCO₂ baja de forma aguda. ¿Cuál es el trastorno primario?','Alcalosis respiratoria',['Acidosis metabólica','Acidosis respiratoria','Alcalosis metabólica'],'Al bajar el CO₂, disminuye el componente ácido de origen respiratorio y sube el pH.'),
q(acid,'Una persona pierde bicarbonato por una diarrea intensa. ¿Cuál es la alteración primaria?','Acidosis metabólica',['Alcalosis metabólica','Acidosis respiratoria','Alcalosis respiratoria'],'La pérdida intestinal de bicarbonato disminuye la reserva de base.'),
q(acid,'¿Qué cambio ventilatorio ayuda a compensar una acidosis metabólica?','Aumentar la ventilación para reducir la PaCO₂',['Reducir la ventilación para aumentar la PaCO₂','Mantener la PaCO₂ elevada de forma sostenida','Suspender por un tiempo la ventilación'],'Eliminar más CO₂ contrarresta en parte la caída del pH, sin corregir la causa metabólica.'),
q(acid,'En una acidosis respiratoria crónica y con riñones funcionales, ¿qué cambio se espera como compensación?','Aumento del bicarbonato plasmático',['Pérdida sostenida de bicarbonato','Descenso de la excreción renal de ácido','Caída primaria de la PaCO₂ por acción renal'],'El riñón excreta más ácido y conserva o genera bicarbonato.'),
q(acid,'En una alcalosis metabólica no complicada, ¿en qué dirección cambia la PaCO₂ por compensación?','Tiende a aumentar',['Siempre baja por debajo de 20 mmHg','No puede cambiar','Cae al mismo tiempo que aumenta la ventilación'],'La compensación reduce la ventilación y retiene CO₂ en cierta medida.'),
q(acid,'Una gasometría muestra pH 7,25, PaCO₂ 60 mmHg y bicarbonato 26 mmol/L. ¿Qué trastorno explica mejor la acidemia?','Acidosis respiratoria',['Alcalosis respiratoria','Alcalosis metabólica','Acidosis metabólica aislada'],'El pH es bajo y el cambio que lo explica es la PaCO₂ elevada.'),
q(acid,'Una gasometría muestra pH 7,50, PaCO₂ 30 mmHg y bicarbonato 23 mmol/L. ¿Cuál es la alteración principal?','Alcalosis respiratoria',['Acidosis respiratoria','Acidosis metabólica','Alcalosis metabólica'],'El pH está elevado y la PaCO₂ está baja; ambos cambios son compatibles con un trastorno respiratorio primario.'),
q(acid,'Si una pérdida sostenida de ácido gástrico por vómitos causa el trastorno primario, ¿qué se espera?', 'Alcalosis metabólica',['Acidosis metabólica','Acidosis respiratoria','Alcalosis respiratoria'],'Al perder ácido gástrico, aumenta el bicarbonato plasmático de forma relativa.'),
];

function stableDuelId(question){
 const value=[question.prompt,...(question.options||[])].join('\u001f');
 let a=2166136261,b=0x9e3779b9;
 for(let i=0;i<value.length;i++){const c=value.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c,2246822519);}
 return 'duel-original-'+(a>>>0).toString(36)+(b>>>0).toString(36);
}
// Keep the original 32 indices stable for invitations and results already stored.
export const questions=[...baseQuestions.map((q,i)=>({...q,topic:i<13?'epidemiologia':'fisiologia'})),
 ...medicineQuestions,...pedobQuestions,...surgpsyQuestions].map(q=>({...q,id:q.id||stableDuelId(q)}));
export function questionIndices(topic){
 return questions.flatMap((q,i)=>topic==='mixto'||(topic==='basicas'&&i<baseQuestions.length)||topic===q.topic?[i]:[]);
}
export const duelCatalog=[
 ['mixto','Mixto · todas las áreas'],['medicina','Medicina interna'],['pediatria','Pediatría'],['gineco','Ginecología y Obstetricia'],
 ['cirugia','Cirugía general'],['psiquiatria','Psiquiatría'],['fisiologia','Fisiología'],['epidemiologia','Epidemiología'],
].map(([id,label])=>({id,label,count:questionIndices(id).length})).filter(t=>t.count>0);

const topicLabels=new Map(duelCatalog.map(({id,label})=>[id,label]));
const originalSpecialties=new Map(questions.map(q=>[q.id,topicLabels.get(q.topic)]));
export const originalDuelSpecialty=qid=>originalSpecialties.get(qid);
