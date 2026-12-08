// These local patterns describe observable case facts; they do not infer a diagnosis.
const symptom=String.raw`fiebre|febricula|hiporexia|anorexia|somnolencia|irritabilidad|insomnio|hipersomnia|fatiga|astenia|adinamia|cefalea|fotofobia|rigidez de nuca|dolor(?:es)? (?:de cabeza|toracico|retroesternal|epigastrico|abdominal|pelvico|lumbar|en (?:fosa iliaca|hipocondrio|flanco) (?:derech[oa]|izquierd[oa]))|disnea|ortopnea|disfonia|estridor|sibilancias|tos(?: seca| productiva)?|expectoracion|cianosis|hemoptisis|odinofagia|disfagia|vomitos|nauseas|diarrea|estrenimiento|melena|hematemesis|hematoquecia|ictericia|coluria|acolia|prurito|exantema|petequias|purpura|equimosis|edema(?:s)?(?: bilateral| periorbitario| pulmonar)?|disuria|polaquiuria|hematuria|oliguria|anuria|poliuria|polidipsia|hipotension|hipertension|taquicardia|bradicardia|taquipnea|hipoxemia|hipoglicemia|hipoglucemia|palidez|diaforesis|confusion|convulsion(?:es)?|parestesias|hemiparesia|hemiplejia|diplopia|disartria|ataxia|temblor(?: de reposo| de intencion)?|bradicinesia|alucinaciones|delirios|ideas? suicidas?|tristeza|anhedonia|baja autoestima|falta de concentracion|perdida (?:de peso|del conocimiento|de la conciencia)|sangrado(?: vaginal| rectal)?|amenorrea|metrorragia|contracciones uterinas`;
const findings=String.raw`rebote positivo|defensa abdominal|soplo(?: diastolico| sistolico)?|(?:estertores(?: crepitantes)?|crepitantes)(?: bilaterales| bibasales| basales)?|infiltrados pulmonares(?: parcheados)?(?: bilaterales| basales)?|ausencia de murmullo vesicular|consolidacion pulmonar|neumoperitoneo|neumotorax|segmento st elevado|elevacion del (?:segmento )?st|onda q|ondas t negativas|hiperreflexia|arreflexia|anisocoria|afasia|surco subcostal|tiraje|retracciones|blumberg positivo|murphy positivo|rovsing positivo|apgar|glucemia elevada|proteinuria|leucocituria|hemocultivo positivo|nitritos positivos|cultivo positivo|cetonuria|cristales de urato|esquistocitos|eosinofilia|leucocitosis|neutropenia|trombocitopenia|hiponatremia|hiperkalemia|hipercalemia`;
const rules=[
 [10,String.raw`\b(?:PA|PAS|PAD|TA|FC|FR|Sat\s*O[₂2]|Sa\s*O[₂2]|Sp\s*O[₂2]|Hb|HbA1c|Hto|PCR|pH|pCO[₂2]|pO[₂2]|TGO|TGP|TSH|T4(?: libre)?|T3(?: libre)?|Na|K|INR|Glasgow|IMC|[Tt]emperatura|[Cc]reatinina(?: serica)?|[Ll]eucocitos|[Pp]laquetas|[Tt]roponina|[Gg]lucosa|[Gg]licemia|[Gg]lucemia|[Bb]ilirrubina(?: total| directa)?|[Ll]actato|[Pp]roteinuria)\s*(?:de\s+|[:=<>≥≤+−-]\s*)?\d+(?:[.,]\d+)?(?:\s*[/–-]\s*\d+(?:[.,]\d+)?)?(?:\s*(?:%|mm\s*hg|mg\s*\/\s*dl|g\s*\/\s*dl|mmol\s*\/\s*l|°\s*c|lpm|rpm|x\s*min|ui\s*\/\s*l))?`],
 [9, String.raw`\b(?:desde hace|hace|durante|de inicio)\s+(?:(?:aproximadamente|mas de|menos de|casi|unas?|unos?)\s+)?(?:\d+(?:[.,]\d+)?|un[ao]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|varios?|varias?)\s+(?:anos?|mes(?:es)?|semanas?|dias?|horas?|minutos?)\b|\b(?:inicio|aparicion)\s+(?:brusco|subito|gradual|progresivo|repentino)\b`],
 [9, String.raw`\b(?:gestante|primigesta|segundigesta|multigesta)\s+de\s+\d+(?:[.,]\d+)?\s+semanas?|\b(?:reci[eé]n nacido|neonato|lactante)\s+de\s+\d+\s+(?:dias?|horas?|meses?)\b`],
 [9, String.raw`\b(?:niega|sin|no presenta|ausencia de)\s+(?:${symptom})(?:\s*(?:,|ni|y)\s*(?:${symptom}))?\b`],
 [9, String.raw`\b(?:${findings})\b`],
 [8, String.raw`\b(?:contacto (?:con|estrecho con) (?:aves|roedores|ganado|aguas estancadas|paciente con tuberculosis)|picadura de (?:mosquito|insecto)|viaje reciente a [a-z]+|despues de (?:comer|hacer ejercicio|tomar|ingerir)|tras (?:un traumatismo|una cirugia|el parto|la caida)|al (?:acostarse|levantarse|caminar|correr|orinar|deglutir|ejercicio)|empeora (?:de noche|por la noche|con el ejercicio|al inspirar)|mejora (?:con el reposo|al sentarse|al inclinarse))\b`],
 [7, String.raw`\b(?:${symptom})\b`],
].map(([rank,pattern])=>[rank,new RegExp(pattern,'gi')]);

export function foldClueText(value){
 return String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
}
const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const overlaps=(a,b)=>a.start<b.end&&b.start<a.end;
function findTerms(text,value){
 const plain=foldClueText(value).trim();
 if(plain.length<3||plain.length>110||!/[a-z0-9]/i.test(plain))return [];
 const pattern=plain.split(/\s+/).map(escapeRegex).join('\\s+');
 return [...text.matchAll(new RegExp('(?<![a-z0-9])'+pattern+'(?![a-z0-9])','g'))].map(m=>({start:m.index,end:m.index+m[0].length}));
}
export function clinicalClues(prompt,{options=[],editorial=[],limit=5}={}){
 // Compose first, so removing accents never shifts offsets into a decomposed character.
 const display=String(prompt??'').normalize('NFC');
 const text=foldClueText(display);
 // Stop at the final question's request, but preserve a clinical quotation earlier in the stem.
 const query=text.lastIndexOf('¿');
 const plainQuery=[...text.matchAll(/(?:^|[.!]\s+)\s*(?:cual(?:es)?\s+(?:es|son|de)|que\s+(?:diagnostico|tratamiento|conducta|hallazgo)|como\s+se\s+denomina)\b/g)].at(-1);
 const stop=query>=0?query:plainQuery?.index??text.length;
 const stem=text.slice(0,stop);
 if(limit<=0)return [];
 const blocked=options.flatMap(x=>findTerms(stem,x));
 const candidates=[];
 for(const clue of editorial||[])for(const item of findTerms(stem,clue))candidates.push({...item,rank:20,editorial:true});
 for(const [rank,regex] of rules){
  for(const m of stem.matchAll(regex)){
   const phrase=m[0].trimEnd();
   candidates.push({start:m.index,end:m.index+phrase.length,rank});
  }
 }
 const positive=candidates.filter(c=>c.rank===7&&!blocked.some(b=>overlaps(c,b))&&!candidates.some(n=>n.rank>=8&&overlaps(c,n))).sort((a,b)=>a.start-b.start);
 for(let i=0;i<positive.length;i++){
  let end=positive[i].end,j=i+1;
  while(j<positive.length&&j-i<4&&/^\s*(?:,\s*(?:(?:y|e)\s+)?|(?:y|e)\s+)$/u.test(stem.slice(end,positive[j].start))){
   end=positive[j].end;j++;
  }
  if(j-i>1){candidates.push({start:positive[i].start,end,rank:8});i=j-1;}
 }
 // A blocked phrase must not turn "sin disnea" into a highlighted positive "disnea".
 const protectedScope=candidates.filter(c=>c.rank===9&&/^(?:niega|sin|no presenta|ausencia de)\s+/.test(stem.slice(c.start,c.end)));
 // A grouped negative/duration takes precedence over a symptom embedded inside it.
 const picked=[];const used=new Set();
 for(const c of candidates.sort((a,b)=>b.rank-a.rank||(b.end-b.start)-(a.end-a.start)||a.start-b.start)){
  const phrase=stem.slice(c.start,c.end);
  if(blocked.some(t=>overlaps(c,t))||(c.rank===7&&protectedScope.some(t=>overlaps(c,t)))||picked.some(t=>overlaps(c,t))||used.has(phrase))continue;
  picked.push(c);used.add(phrase);
  if(picked.length>=limit)break;
 }
 return picked.sort((a,b)=>a.start-b.start);
}
