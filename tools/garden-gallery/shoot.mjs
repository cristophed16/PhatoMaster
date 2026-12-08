// Uso: node tools/garden-gallery/shoot.mjs <carpeta-salida> [ids,separados] [ancho]
// Requiere el servidor de Vite en GALLERY_URL (por defecto el puerto 5199).
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import {mkdirSync} from 'node:fs';
const [out='shots',only='',width='1280']=process.argv.slice(2);
const base=process.env.GALLERY_URL||'http://127.0.0.1:5199/tools/garden-gallery/';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:+width,height:900},deviceScaleFactor:+(process.env.DPR||1)});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>m.type()==='error'&&errors.push(m.text()));
await page.goto(base+'?'+(only?'only='+only:'')+(process.env.Q?'&'+process.env.Q:''),{waitUntil:'networkidle'});
await page.waitForTimeout(+(process.env.WAIT||400));
mkdirSync(out,{recursive:true});
for(const r of await page.$$('[data-row]'))await r.screenshot({path:out+'/'+await r.getAttribute('data-row')+'.png'});
if(process.env.FULL)await page.screenshot({path:out+'/_all.png',fullPage:true});
if(errors.length)console.log('ERRORES:\n'+errors.join('\n'));
console.log('capturas →',out);
await browser.close();
