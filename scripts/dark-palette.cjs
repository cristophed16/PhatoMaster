// Build-time semantic palette. Keep original declarations for old browsers/light mode.
// Transform surfaces and text independently. SVG content and medical images are untouched.
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function rgb(color){
 if(color==='white')return [255,255,255,1];
 if(color==='black')return [0,0,0,1];
 let hex=color.slice(1);
 if(hex.length===3||hex.length===4)hex=[...hex].map(c=>c+c).join('');
 return [0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)).concat(hex.length===8?parseInt(hex.slice(6,8),16)/255:1);
}
function hsl([red,green,blue]){
 const [r,g,b]=[red/255,green/255,blue/255],max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
 if(!d)return [214,0,l];
 const hue=max===r?(g-b)/d+(g<b?6:0):max===g?(b-r)/d+2:(r-g)/d+4;
 return [hue*60,d/(1-Math.abs(2*l-1)),l];
}
const text=/^(?:color|text-decoration-color|caret-color|fill|stroke)$/;
const accents=/^(?:accent-color|outline(?:-color)?)$/;
const dual=/^var\(\s*--(?:pm-core|desk-accent|profile-action|profile-accent|ward-accent|green)(?:\s*,[^()]*)?\s*\)$/;
function role(prop){
 if(text.test(prop))return 'ink';
 if(accents.test(prop))return 'focus';
 if(/^border(?:-|$)/.test(prop))return 'line';
 if(/^background(?:$|-color$|-image$)/.test(prop))return 'surface';
 if(!prop.startsWith('--'))return null;
 if(/(?:-ink|-muted|-secondary)$/.test(prop))return 'ink';
 if(/(?:-line|-rule|-border)$/.test(prop)||prop==='--line')return 'line';
 if(/(?:-paper|-wash|-soft|-bg|-tint)$/.test(prop)||prop==='--lime')return 'surface';
 if(prop==='--pm-focus')return 'focus';
 return null;
}
function darkFor(value,type){
 const [r,g,b,a]=rgb(value),[h,s,l]=hsl([r,g,b]);
 const hue=Math.round(s<.08?214:h);
 const chroma=clamp(s,.22,.69);
 let saturation=chroma,lightness;
 if(type==='ink'){
  if(l>=.69||a<.46)return null;
  lightness=clamp(.90-l*.15,.76,.9);saturation=clamp(chroma,.22,.73);
 }else if(type==='focus'){
  if(l>=.71||a<.45)return null;
  lightness=.71;saturation=.74;
 }else if(type==='line'){
  if(l<.53||a<.38)return null;
  lightness=clamp(.37+(.90-l)*.42,.27,.46);saturation=clamp(chroma*.64,.20,.47);
 }else{
  // Preserve deep brand surfaces and small translucent decorative effects.
  if(l<.49||a<.40)return null;
  lightness=clamp(.17+(.945-l)*.35,.134,.32);
  saturation=clamp(chroma*.65,.24,.51);
 }
 return 'hsl('+hue+' '+Math.round(saturation*100)+'% '+Math.round(lightness*100)+'%'+(a<1?' / '+Math.round(a*100)+'%':'')+')';
}
module.exports={postcssPlugin:'pathomaster-dark-palette',Once(root,{AtRule}){
 const guarded=new Map();
 root.walkDecls(decl=>{
  const kind=role(decl.prop),value=decl.value;
  if(!kind||/\b(?:light-dark|url)\(/i.test(value))return;
  if(decl.parent?.selector?.includes('::backdrop'))return;
  if(kind==='ink'&&dual.test(value)){
   const contrast=/^var\(\s*--profile-accent(?:,|\))/.test(value)?'var(--profile-night,#a7cbfc)':'#a7cbfc';
   decl.cloneAfter({value:'light-dark('+value+','+contrast+')'});return;
  }
  const next=value.replace(/#[0-9a-f]{8}\b|#[0-9a-f]{6}\b|#[0-9a-f]{4}\b|#[0-9a-f]{3}\b|\b(?:white|black)\b/gi,match=>{
   const dark=darkFor(match.toLowerCase(),kind);
   return dark?'light-dark('+match+','+dark+')':match;
  });
  if(next===value)return;
  if(!decl.prop.startsWith('--')){decl.cloneAfter({value:next});return;}
  if(!guarded.has(decl.parent))guarded.set(decl.parent,[]);
  guarded.get(decl.parent).push(decl.clone({value:next}));
 });
 for(const [rule,decls] of guarded){
  const support=new AtRule({name:'supports',params:'(color: light-dark(white, black))'});
  support.append(rule.clone({nodes:decls}));
  rule.after(support);
 }
}};
