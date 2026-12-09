// Relative teaching levels within the selected topic; not a psychometric score.
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
export function reasoningWeight(question){
 const text=norm(question.prompt),answerAt=text.lastIndexOf('¿'),stem=answerAt>0?text.slice(0,answerAt):text;
 const ask=answerAt>=0?text.slice(answerAt):text;
 let weight=0;
 if(/\b(?:definicion|significa|se denomina|que (?:hormona|celula|estructura)|en que forma|en que organo)\b/.test(ask))weight-=2;
 if(/\b(?:diagnostico|cuadro|sindrome|hallazgo|interpretacion|que (?:patron|trastorno|diseno|mecanismo|complicacion))\b/.test(ask))weight+=2;
 if(/\b(?:conducta|manejo|tratamiento|intervencion|paso siguiente|siguiente paso|indicacion|prioriz\w*|primera linea|inicial)\b/.test(ask))weight+=4;
 if(/\b(?:que (?:impide|explica|distingue|diferencia)|excepto|considerando|respectivamente|combinacion)\b/.test(ask))weight+=2;
 const numeric=stem.match(/\d+(?:[.,]\d+)?/g)?.length||0;
 if(/\b(?:tasa|calcula\w*|valor|riesgo relativo|incidencia acumulada|prevalencia|porcentaje|probabilidad|intervalo)\b/.test(ask)&&numeric>=2)weight+=Math.min(4,1+numeric/2);
 const domains=[/\b(?:laboratorio|hemograma|gasometria|ferritina|creatinina|bilirrubina|plaquetas|glucosa|tsh|paco2|proteinuria|ph)\b/,
 /\b(?:ecografia|tomografia|radiografia|resonancia|ultrasonido|electrocardiograma|ecg)\b/,
 /\b(?:antecedente|intervenido|tras|recibe|tratamiento previo|durante|posoperatorio)\b/,
 /\b(?:despues de|a pesar de|concomitante|sin embargo|persiste|sin mejoria|en comparacion)\b/];
 weight+=domains.filter(r=>r.test(stem)).length;
 // Text length is only a small tie-breaker. Tasks demanding a decision take precedence.
 return weight+Math.min(stem.length,500)/1500;
}

export const duelHistoryDays=30, duelHistoryLimit=16;
export function recordDuelExposure(recent,id,at){
 if(id!==undefined&&(!recent.has(id)||recent.get(id)<at))recent.set(id,at);
}
export function progressiveEntries(ids,lookup,{limit=40,previousFirst,recent=new Map(),shuffle}){
 const rotate=section=>shuffle(section).sort((a,b)=>(recent.get(a.i)??-Infinity)-(recent.get(b.i)??-Infinity));
 const ranked=shuffle(ids).map(i=>({i,weight:reasoningWeight(lookup(i))})).sort((a,b)=>a.weight-b.weight);
 const n=ranked.length;
 const cutOne=Math.max(1,Math.ceil(n/3)),cutTwo=Math.max(cutOne,Math.ceil(2*n/3));
 const sections=n<3?ranked.map(row=>[row]):[ranked.slice(0,cutOne),ranked.slice(cutOne,cutTwo),ranked.slice(cutTwo)];
 const size=Math.min(n,limit);
 const counts=sections.map((_,i)=>Math.floor(size/sections.length)+(i<size%sections.length?1:0));
 const groups=sections.map((section,i)=>rotate(section).slice(0,counts[i]));
 // A short section never suppresses available material in a neighboring stage.
 let remaining=size-groups.reduce((sum,g)=>sum+g.length,0);
 for(let j=0;j<sections.length&&remaining>0;j++){
  const spare=rotate(sections[j]).filter(e=>!groups[j].some(g=>g.i===e.i)).slice(0,remaining);
  groups[j].push(...spare);remaining-=spare.length;
 }
 const first=groups[0];
 if(first?.length&&first[0].i===previousFirst){
  if(first.length>1)[first[0],first[1]]=[first[1],first[0]];
  else{const replacement=rotate(sections[0]).find(e=>e.i!==previousFirst);if(replacement)first[0]=replacement;}
 }
 return groups.flatMap((group,i)=>group.map(e=>({i:e.i,level:i+1})));
}
