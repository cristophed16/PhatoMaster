const dka={label:'Consenso ADA/EASD y sociedades participantes, 2024 · §3–4',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11272983/'};
const aha={label:'American Heart Association, 2025 · Algoritmo de taquiarritmia del adulto con pulso',url:'https://professional.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Tachycardia-250514.pdf#page=1'};
const wao={label:'World Allergy Organization, 2020 · Criterios diagnósticos y tratamiento agudo',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7607509/'};
const step=(stage,context,prompt,answer,key,options,source)=>({stage,context,prompt,answer,key,options:options.map(([label,why])=>({label,why})),source});

export const wardCases=[
 {id:'ward-diabetes', title:'Respiración profunda', specialty:'Medicina interna', teaser:'Vómitos y taquipnea en una paciente con diabetes.', steps:[
  step('Ingreso','Mujer de 22 años y 60 kg con diabetes tipo 1. Omitió su insulina. Llega con vómitos, respiración profunda y somnolencia. Glucosa 390 mg/dL, β-hidroxibutirato 7,2 mmol/L, pH venoso 7,08, bicarbonato 8 mmol/L y osmolalidad efectiva 293 mOsm/kg.','¿Qué cuadro explica mejor el conjunto?',2,'Interpreta glucosa, cetonas y acidosis juntas.',[
   ['Estado hiperglucémico hiperosmolar aislado','La cetonemia y la acidosis marcadas no encajan con un cuadro hiperosmolar aislado.'],
   ['Crisis mixta cetoacidótica e hiperosmolar','La osmolalidad efectiva no alcanza el criterio de hiperosmolaridad y la glucosa está por debajo de 600 mg/dL.'],
   ['Cetoacidosis diabética','Diabetes e hiperglucemia, cetonemia marcada y acidosis metabólica reúnen los tres componentes.'],
   ['Hiperglucemia sin cetoacidosis','No explica el β-hidroxibutirato de 7,2 mmol/L ni el bicarbonato de 8 mmol/L.']
  ],dka),
  step('Primer control','Ya recibe cristaloides y monitorización. Hay diuresis conservada y el potasio sérico inicial es de 3,1 mmol/L.','¿Qué haces antes de comenzar la infusión de insulina?',1,'Con potasio de 3,1 mmol/L, primero corrige la hipopotasemia.',[
   ['Iniciar insulina IV ahora; reponer potasio después','La insulina reduce aún más el potasio sérico; no debe iniciarse a este nivel.'],
   ['Reponer potasio y esperar a que supere 3,5 mmol/L','El consenso recomienda diferir la insulina hasta superar ese umbral para reducir el riesgo de complicaciones de la hipopotasemia.'],
   ['Reponer potasio e iniciar insulina IV ahora','La reposición simultánea no cambia la indicación de esperar a que el potasio supere 3,5 mmol/L.'],
   ['Reponer potasio y empezar insulina apenas alcance 3,2 mmol/L','Ese valor todavía está por debajo del umbral del consenso.']
  ],dka),
  step('Inicio de la infusión','El potasio sube a 3,8 mmol/L. La glucosa es de 365 mg/dL y persiste la cetoacidosis grave. El acceso venoso funciona. Se usará un protocolo IV de tasa fija.','¿A qué velocidad inicial indicaría la insulina regular IV ese protocolo?',3,'Para 60 kg, 0,1 U/kg/h equivale a 6 U/h.',[
   ['Insulina regular IV a 3 U/h','Equivale a 0,05 U/kg/h, la velocidad reducida cuando la glucosa ya es menor de 250 mg/dL.'],
   ['Insulina regular IV a 4,5 U/h','Equivale a 0,075 U/kg/h, inferior a la tasa inicial del protocolo fijo.'],
   ['Insulina regular IV a 9 U/h','Equivale a 0,15 U/kg/h, superior a la tasa inicial recomendada.'],
   ['Insulina regular IV a 6 U/h','Corresponde al inicio de 0,1 U/kg/h con 60 kg.']
  ],dka),
  step('Ajuste del tratamiento','Tras varias horas, la glucosa llega a 235 mg/dL. β-hidroxibutirato 2,4 mmol/L, pH 7,24 y potasio 4,1 mmol/L.','Con la dextrosa ya añadida a los líquidos, ¿qué haces con la infusión de insulina?',0,'La glucosa mejoró antes que la cetosis; la insulina sigue siendo necesaria.',[
   ['Reducir la infusión a 3 U/h','Con glucosa inferior a 250 mg/dL, el protocolo reduce a 0,05 U/kg/h y mantiene insulina hasta resolver la cetoacidosis.'],
   ['Mantener la infusión a 6 U/h','Es la tasa inicial, no la tasa de ajuste indicada tras bajar de 250 mg/dL.'],
   ['Aumentar la infusión a 9 U/h','El descenso de glucosa indica reducir la tasa, no aumentarla.'],
   ['Suspender la infusión','El β-hidroxibutirato y el pH demuestran que la cetoacidosis todavía no se ha resuelto.']
  ],dka),
  step('Resolución','En el siguiente control, glucosa 180 mg/dL, β-hidroxibutirato 0,4 mmol/L, pH venoso 7,32 y bicarbonato 19 mmol/L. Está alerta y tolera vía oral.','¿Cómo interpretas los datos del último control?',2,'Confirma resolución con cetonemia y equilibrio ácido-base, no con glucosa aislada.',[
   ['Persiste la cetoacidosis porque las cetonas no están en cero','No se exige un valor de cero: el umbral del consenso es inferior a 0,6 mmol/L.'],
   ['Persiste la cetoacidosis porque el bicarbonato no llega a 24 mmol/L','Se acepta bicarbonato de al menos 18 mmol/L o pH de al menos 7,30, junto con la meta de cetonas.'],
   ['La cetoacidosis está resuelta por los valores de cetonas y pH','Las cetonas están por debajo de 0,6 mmol/L y el pH ya es de al menos 7,30.'],
   ['La glucosa de 180 mg/dL basta por sí sola para confirmar resolución','La glucosa puede normalizar antes de que desaparezcan la cetonemia y la acidosis.']
  ],dka)
 ]},
 {id:'ward-palpitations', title:'Palpitaciones de inicio brusco', specialty:'Cardiología', teaser:'El mismo ritmo, otra decisión cuando cambia la perfusión.',steps:[
  step('Evaluación','Varón de 30 años con palpitaciones de inicio súbito. Está alerta y bien perfundido, PA 118/76 mmHg, sin dolor torácico ni disnea. ECG: ritmo regular a 185 lpm, QRS de 86 ms. Tiene acceso venoso periférico y monitorización.','¿Qué intervención inicial no farmacológica corresponde?',1,'Ritmo regular y estrecho, sin signos de inestabilidad.',[
   ['Cardioversión sincronizada inmediata','La descarga se prioriza si aparece inestabilidad atribuible a la taquicardia; aquí puede iniciarse con maniobras vagales.'],
   ['Maniobras vagales','Son el primer paso no farmacológico del algoritmo para un ritmo regular de QRS estrecho en un paciente estable.'],
   ['Descarga no sincronizada inmediata','No corresponde a esta taquicardia regular con pulso en un paciente estable.'],
   ['Observación sin intervención sobre el ritmo','El cuadro es sintomático y hay una intervención inicial indicada para el ritmo regular.']
  ],aha),
  step('Tratamiento inicial','Las maniobras vagales no interrumpen el ritmo. Continúa estable, con la misma frecuencia y el mismo ECG. No tiene asma ni trasplante cardíaco.','¿Cuál es la primera administración de adenosina en este escenario?',3,'Recuerda dosis inicial, vía y velocidad: 6 mg IV rápidos.',[
   ['Adenosina 12 mg en bolo IV rápido seguido de lavado salino','Los 12 mg corresponden a la segunda dosis si se necesita, no a la primera.'],
   ['Adenosina 3 mg en bolo IV rápido seguido de lavado salino','No es la primera dosis del algoritmo estándar para este adulto.'],
   ['Adenosina 6 mg en infusión IV durante 10 minutos','La dosis inicial es correcta, pero el algoritmo indica bolo rápido, no infusión lenta.'],
   ['Adenosina 6 mg en bolo IV rápido seguido de lavado salino','Es la primera dosis del algoritmo para taquicardia regular de QRS estrecho.']
  ],aha),
  step('Nueva evaluación','Persiste la taquicardia pese a la primera dosis. Ahora tiene PA 72/40 mmHg, confusión y signos de choque que coinciden con el deterioro por la taquicardia. Aún tiene pulso.','¿Qué debes priorizar ahora?',0,'La inestabilidad cambia la prioridad: no repitas el plan del paciente estable.',[
   ['Cardioversión sincronizada inmediata; sedación si es factible','La hipotensión y el deterioro mental por la taquicardia indican cardioversión sincronizada urgente.'],
   ['Repetir primero las maniobras vagales y observar','El cuadro ya no es estable; no debe retrasarse la cardioversión.'],
   ['Administrar adenosina 12 mg y esperar su efecto antes de preparar la descarga','Los 12 mg pueden ser una segunda dosis; ahora no corresponde demorar la cardioversión por probarla.'],
   ['Aplicar una descarga no sincronizada como primera opción','La taquicardia regular con pulso e inestabilidad corresponde a cardioversión sincronizada.']
  ],aha)
 ]},
 {id:'ward-infusion',title:'Disnea durante una infusión',specialty:'Urgencias',teaser:'Una reacción de inicio rápido exige escoger dosis, vía y momento.',steps:[
  step('Reconocimiento','Una mujer de 68 kg presenta urticaria generalizada, sibilancias y mareo a los pocos minutos de iniciar la primera dosis de un antibiótico IV. La PA cae a 78/45 mmHg. Se suspende la infusión y se activa el equipo de emergencias.','¿Qué diagnóstico explica mejor el cuadro?',3,'El compromiso simultáneo de piel, respiración y circulación es la pista decisiva.',[
   ['Urticaria aislada','No explica las sibilancias y la hipotensión asociadas.'],
   ['Crisis asmática aislada','El broncoespasmo por sí solo no explica la urticaria generalizada y el cuadro circulatorio tras la exposición.'],
   ['Síncope vasovagal aislado','El episodio vasovagal aislado no explica bien la combinación de urticaria y sibilancias.'],
   ['Anafilaxia','Inicio agudo con urticaria y compromiso respiratorio y circulatorio tras la exposición.']
  ],wao),
  step('Primera dosis','Tiene pulso. En este escenario hay jeringa y ampolla de adrenalina disponibles; se usa la dosis por peso con el tope de la WAO. En paralelo, el equipo continúa las medidas de soporte.','¿Qué orden corresponde para la primera dosis de adrenalina?',1,'El cálculo por peso supera el máximo de 0,5 mg; la vía inicial es IM.',[
   ['Adrenalina 0,5 mg por vía subcutánea','La dosis coincide con el tope, pero no la vía: se prefiere intramuscular en el muslo anterolateral.'],
   ['Adrenalina 0,5 mg por vía intramuscular en el muslo anterolateral','A 0,01 mg/kg serían 0,68 mg, por lo que se usa el tope de 0,5 mg IM.'],
   ['Adrenalina 0,68 mg por vía intramuscular en el muslo anterolateral','Es el cálculo antes de aplicar el tope de 0,5 mg por dosis que pide el caso.'],
   ['Adrenalina 0,5 mg en bolo intravenoso','Un bolo IV no es la primera línea en una paciente con pulso; conlleva riesgo de efectos cardiovasculares graves.']
  ],wao),
  step('Persistencia de síntomas','Han pasado 6 minutos de la dosis IM. Recibe oxígeno, cristaloides y monitorización, pero persisten sibilancias e hipotensión. Aún tiene pulso.','¿Qué haces con la adrenalina en este momento?',2,'Seis minutos está dentro de la ventana de redosificación si el compromiso persiste.',[
   ['Repetir la misma dosis IM recién al minuto 20','Supera el intervalo de 5–15 minutos recomendado para síntomas que no ceden.'],
   ['Repetir ahora la misma dosis por vía subcutánea','La persistencia de síntomas permite repetir la dosis, pero no justifica cambiar a vía subcutánea.'],
   ['Repetir ahora la misma dosis por vía IM y mantener el soporte','El compromiso persistente a los 6 minutos justifica otra dosis IM dentro de la ventana recomendada.'],
   ['No repetir la dosis mientras tenga pulso','Tener pulso no contraindica repetir la adrenalina IM en anafilaxia persistente.']
  ],wao)
 ]}
];
