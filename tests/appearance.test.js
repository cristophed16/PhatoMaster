import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import postcss from 'postcss';
import palette from '../scripts/dark-palette.cjs';
import {normalizeTheme,readTheme,resolveTheme,setDocumentTheme} from '../src/core/appearance.js';

test('theme follows the device unless the user explicitly overrides it',()=>{
 assert.equal(normalizeTheme('bad'),'system');
 assert.equal(resolveTheme('system',true),'dark');
 assert.equal(resolveTheme('system',false),'light');
 assert.equal(resolveTheme('dark',false),'dark');
 assert.equal(resolveTheme('light',true),'light');
 assert.equal(readTheme({get localStorage(){throw new Error('disabled');}}),'system');
 const {window}=new JSDOM('<meta name="theme-color" content="#16463c">',{url:'https://example.invalid'});
 window.localStorage.setItem('pathomaster-appearance','dark');
 assert.equal(readTheme(window),'dark');
 setDocumentTheme(window.document,readTheme(window),false);
 assert.equal(window.document.documentElement.dataset.pmTheme,'dark');
 assert.equal(window.document.querySelector('meta').content,'#101821');
 setDocumentTheme(window.document,'light',true);
 assert.equal(window.document.querySelector('meta').content,'#16463c');
 window.close();
});
test('dark palette has color-scheme alternatives and leaves image URLs alone',async()=>{
 const css=':root{--pm-ink:#152335} a{color:#225533;background:#fff;border:1px solid #b1c2d5} .media{background-image:url("/white.png")}';
 const out=(await postcss([palette]).process(css,{from:undefined})).css;
 assert.match(out,/light-dark\(#225533,hsl\(/);
 assert.match(out,/light-dark\(#fff,hsl\(/);
 assert.match(out,/@supports \(color: light-dark\(white, black\)\)/);
 assert.match(out,/background-image:url\("\/white\.png"\)/);
});

test('night study and status colors have paired, legible contrast and keep their hues',async()=>{
 const {readFile}=await import('node:fs/promises');
 const css=await readFile(new URL('../src/appearance.css',import.meta.url),'utf8');
 const values=Object.fromEntries([...css.matchAll(/--status-([a-z-]+):(#[\da-f]{6})/g)].map(([,key,hex])=>[key,hex]));
 const channels=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
 const light=hex=>channels(hex).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
 for(const key of ['marker','gold','hit','miss','blue','violet','teal']){
  const [lo,hi]=[light(values[key+'-text']),light(values[key+'-fill'])].sort((a,b)=>a-b);
  assert.ok((hi+.05)/(lo+.05)>=4.5,key);
 }
 const [r,g,b]=channels(values['marker-fill']);
 assert.ok(r>.9&&g>.8&&b<.65,'the highlighter is bright yellow, not brown');
 const highlighter=await readFile(new URL('../src/components/case-highlighter.css',import.meta.url),'utf8');
 assert.match(highlighter,/background:light-dark\(#ffec93,var\(--status-marker-fill\)\)/);
 const answers=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
 assert.match(answers,/\.option\.correct\{[^}]+--status-hit-text/);
 assert.match(answers,/\.option\.wrong\{[^}]+--status-miss-text/);
});
