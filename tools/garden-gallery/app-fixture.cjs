// Abre la aplicación real con un perfil sintético aislado y captura el jardín
// y el vivero. No usa cuentas ni datos reales: /api/me se simula y el resto de
// la API responde vacío. Uso: node tools/garden-gallery/app-fixture.cjs <salida> [ancho] [alto]
const {chromium}=require('playwright');
const fs=require('fs');
const [out='app-shots',W='1280',Hh='900']=process.argv.slice(2);
const base=process.env.APP_URL||'http://127.0.0.1:5199/';
const H=3600e3,D=24*H,now=Date.now();
const species=['tomato','strawberry','lavender','sunflower','blueberry','tulip','iris','aloe','jade','olive','dahlia','bougainvillea','camellia','jacaranda','hydrangea','magnolia','copper-maple','ginkgo','baobab','ceibo','willow','moon-bonsai','phoenix'];
const prices={sunflower:50,blueberry:56,tulip:62,iris:68,aloe:74,jade:80,olive:90,dahlia:100,bougainvillea:110,camellia:120,jacaranda:135,hydrangea:150,magnolia:165,'copper-maple':180,ginkgo:200,baobab:220,ceibo:245,willow:270,'moon-bonsai':300,phoenix:350};
const iso=t=>new Date(t).toISOString();
function build(){
 const questions=[],attempts=[],potted={},bought={};
 const book='Banco de prueba';
 // Capítulo con muchas preguntas para tener monedas: respondido hace 9 días.
 for(let i=0;i<3200;i++){questions.push({id:'coin-'+i,book,chapter:'99',chapterTitle:'Repaso general',options:['A','B'],answer:0});attempts.push({id:'ca-'+i,questionId:'coin-'+i,at:iso(now-9*D+i*1000),correct:true});}
 // Plantas de logro: 30 aciertos distintos de Infectología la ganan; 12 de
 // Neumología muestran el progreso en el vivero.
 for(const [title,ch,n] of [['Infectología','90',30],['Neumología','91',12]])for(let i=0;i<n;i++){const id='sp'+ch+'-'+i;questions.push({id,book,chapter:ch,chapterTitle:title,options:['A','B'],answer:0});attempts.push({id:'spa'+ch+'-'+i,questionId:id,at:iso(now-3*D+i*1000),correct:true});}
 let buyAt=now-8*D;
 for(const [id,price] of Object.entries(prices))bought[id]={at:buyAt++,price};
 // Parcelas: especie y fase objetivo.
 const plots=[['Cardiología','phoenix',4],['Neumología','moon-bonsai',4],['Pediatría','willow',4],['Ginecología','ceibo',4],['Nefrología','baobab',3],['Gastroenterología','ginkgo',4],['Neurología','copper-maple',2],['Dermatología','magnolia',4,'wilt'],['Endocrinología','hydrangea',4],['Hematología','jacaranda',3],['Infectología','fleming-mushroom',4,'wilt'],['Reumatología','bougainvillea',1],['Psiquiatría','dahlia',4],['Oftalmología','olive',2],['Oncología','jade',4],['Urología','aloe',3],['Traumatología','iris',4],['Geriatría','tulip',0],['Cirugía','sunflower',3],['Salud pública','blueberry',4],['Bioética','lavender',4],['Farmacología','strawberry',2],['Medicina interna','tomato',4]];
 plots.forEach(([title,sp,stage,flag],c)=>{
  const ch=String(c+1),key='library::'+book+'::'+ch,qs=[];
  for(let i=0;i<6;i++){const q={id:'p'+ch+'-'+i,book,chapter:ch,chapterTitle:title,options:['A','B'],answer:0};questions.push(q);qs.push(q);}
  potted[key]={id:sp,at:now-7*D+c};
  const T0=flag==='wilt'?now-7*D:stage===4?now-30*H:now-2*H;
  const n=stage===0?0:stage===1?1:stage===2?3:6;
  qs.slice(0,n).forEach((q,i)=>attempts.push({id:'a'+ch+'-'+i,questionId:q.id,at:iso(T0-(n-i)*1000),correct:true}));
  if(stage===4){
   const due=T0+D,at=flag==='wilt'?T0+D+H:now-5*H;
   qs.slice(0,5).forEach((q,i)=>attempts.push({id:'w'+ch+'-'+i,questionId:q.id,at:iso(at+i*1000),correct:i<4,gardenWater:{key,id:'r'+ch,dueAt:due,rule:2,index:i}}));
  }
 });
 return {schemaVersion:1,revision:1,questions,cards:{},attempts,settings:{retention:.9,sessionSize:10,garden:{bought,potted}},baseline:null,createdAt:iso(now-10*D)};
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 const ctx=await browser.newContext({viewport:{width:+W,height:+Hh},deviceScaleFactor:+(process.env.DPR||1),reducedMotion:process.env.REDUCED?'reduce':'no-preference'});
 await ctx.route('**/api/**',route=>{
  const u=route.request().url();
  if(u.includes('/api/me'))return route.fulfill({json:{uid:'fixture',owner:true}});
  return route.fulfill({status:404,json:{}});
 });
 const page=await ctx.newPage();
 const assert=require('node:assert/strict');
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'tools/garden-gallery/index.html?only=tomato');
 await page.evaluate(state=>new Promise((ok,ko)=>{
  const req=indexedDB.open('pathomaster-v1',1);
  req.onupgradeneeded=()=>{req.result.createObjectStore('state');req.result.createObjectStore('draft');};
  req.onsuccess=()=>{const tx=req.result.transaction('state','readwrite');tx.objectStore('state').put(state,'main');tx.oncomplete=()=>{req.result.close();ok();};tx.onerror=()=>ko(tx.error);};
  req.onerror=()=>ko(req.error);
 }),build());
 await page.goto(base,{waitUntil:'networkidle'});
 await page.waitForTimeout(1200);
 const nav=page.getByRole('button',{name:/progreso/i}).or(page.getByRole('link',{name:/progreso/i})).first();
 const t0=Date.now();
 await nav.click();
 await page.waitForSelector('.pg-field',{timeout:15000});
 const renderMs=Date.now()-t0;
 await page.waitForTimeout(1600);
 await page.screenshot({path:out+'/garden.png',fullPage:true});
 // Planta de logro en una parcela sedienta: se dibuja igual, con la gota.
 const thirsty=page.locator('.pg-plot',{has:page.locator('svg[data-species=fleming-mushroom]')}).first();
 assert.equal(await thirsty.locator('.pg-thirst-urgent').count(),1);
 await thirsty.screenshot({path:out+'/sedienta.png'});
 assert.equal(await page.locator('.pg-nursery svg[data-species]').count(),0);
 const perf=await page.evaluate(()=>({plants:document.querySelectorAll('.pg-plant').length,nodes:document.querySelectorAll('.pg-plant *').length,overflow:document.documentElement.scrollWidth>innerWidth}));
 await page.locator('.pg-nursery summary').click();
 await page.locator('.pg-nursery svg[data-species]').first().waitFor();
 assert.equal(await page.locator('.pg-nursery svg[data-species]').count(),36);
 assert.equal(await page.locator('.pg-nursery li[data-tier=logro]:not([data-locked])').count(),1);
 await page.locator('.pg-nursery').screenshot({path:out+'/nursery.png'});
 await page.locator('.pg-nursery summary').click();
 await page.locator('.pg-nursery svg[data-species]').first().waitFor({state:'detached'});
 await page.locator('.pg-plot').first().click();
 await page.waitForTimeout(1400);
 await page.locator('.pg-detail').screenshot({path:out+'/detail.png'});
 const perf2=await page.evaluate(()=>({plants:document.querySelectorAll('.pg-plant').length,nodes:document.querySelectorAll('.pg-plant *').length,overflow:document.documentElement.scrollWidth>innerWidth}));
 const fps=await page.evaluate(()=>new Promise(ok=>{let n=0;const s=performance.now();const f=()=>{n++;performance.now()-s<3000?requestAnimationFrame(f):ok(Math.round(n/3));};requestAnimationFrame(f);}));
 const running=await page.evaluate(()=>{const by={};for(const an of document.getAnimations()){const el=an.effect?.target,svg=el?.closest?.('svg.bp'),k=(svg?.dataset.species||el?.className?.baseVal||el?.className||'?')+':'+(an.animationName||'');by[k]=(by[k]||0)+1;}return by;});
 if(process.env.DEBUG)console.log(JSON.stringify(running));
 console.log(JSON.stringify({renderMs,fps,perf,perf2,errors}));
 if(process.env.REWARD){
  await page.goto(base+'tools/garden-gallery/index.html?only=tomato');
  const [sample]=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../../public/pilot.json'),'utf8'));
  await page.evaluate(questionFixture=>new Promise((ok,reject)=>{
   const request=indexedDB.open('pathomaster-v1',1);
   request.onerror=()=>reject(request.error);
   request.onsuccess=()=>{
    const db=request.result,tx=db.transaction(['state','draft'],'readwrite'), state=tx.objectStore('state');
    const req=state.get('main');
    req.onsuccess=()=>{
     const data=req.result,question=data.questions.find(q=>q.chapterTitle==='Geriatría');
     Object.assign(question,{...questionFixture,id:question.id,book:question.book,chapter:question.chapter,chapterTitle:question.chapterTitle});
     state.put(data,'main');
     tx.objectStore('draft').put({queue:[question.id],index:0,mode:'exam',stage:'options',attemptId:'botanical-test-attempt',seconds:0},'current');
    };
    tx.oncomplete=()=>{db.close();ok();};tx.onerror=()=>reject(tx.error);
   };
  }),sample);
  await page.goto(base+'#estudio');
  await page.locator('.options button.option').nth(sample.answer).click({timeout:8000});
  await page.getByRole('button',{name:'Terminar sesión'}).click();
  await page.getByRole('heading',{name:'Recompensas del repaso'}).waitFor();
  const rewards=page.locator('.session-garden');
  await rewards.locator('[data-species=tulip][data-stage="1"]').waitFor();
  await page.waitForTimeout(1100);
  await rewards.screenshot({path:out+'/recompensa.png'});
  assert.equal(await rewards.locator('[data-grow]').count(),1);
 }
 assert.deepEqual(errors,[]);
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
