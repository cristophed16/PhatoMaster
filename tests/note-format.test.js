import test from 'node:test';
import assert from 'node:assert/strict';
import {parseNote,inlineTokens,safeLink,plainExcerpt} from '../src/core/noteFormat.js';
import {filterLibrary,questionMeta} from '../src/core/libraryFilters.js';

test('note format only produces safe tokens',()=>{
 assert.equal(safeLink('javascript:alert(1)'),null);
 assert.equal(safeLink('http://example.com'),null);
 assert.equal(safeLink('https://user:pw@example.com'),null);
 assert.equal(safeLink('https://pubmed.ncbi.nlm.nih.gov/123/'),'https://pubmed.ncbi.nlm.nih.gov/123/');
 const tokens=inlineTokens('Ver [x](javascript:alert(1)) y <img src=x onerror=alert(1)> **negrita** *cursiva* https://www.who.int/');
 assert.ok(tokens.every(t=>['text','strong','em','link'].includes(t.type)));
 assert.deepEqual(tokens.filter(t=>t.type==='link').map(t=>t.href),['https://www.who.int/']);
 assert.ok(tokens.some(t=>t.type==='text'&&t.text.includes('<img src=x onerror=alert(1)>')),'markup stays inert text');
 const blocks=parseNote('Intro\n- uno\n- dos\n1. paso\n![](img:'+'0'.repeat(8)+'-0000-0000-0000-'+'0'.repeat(12)+')\nfin');
 assert.deepEqual(blocks.map(b=>b.type),['p','ul','ol','image','p']);
 assert.deepEqual(parseNote('![](img:'+'0'.repeat(8)+'-0000-0000-0000-'+'0'.repeat(12)+')',{images:false}).map(b=>b.type),['p']);
 assert.equal(plainExcerpt('**Perla** [OMS](https://www.who.int/)'),'Perla OMS');
});

test('Mi biblioteca filters run over local questions',()=>{
 const qs=[{id:'a',prompt:'Fiebre reumática y carditis',chapterTitle:'Cardiología',topic:'Valvulopatías',book:'ENAM 2025',provenance:{bank:'ENAM 2025'}},
  {id:'b',prompt:'Neumonía atípica',chapterTitle:'Neumología',topic:'Sin clasificar',book:'Mis apuntes',provenance:{}}];
 const byId=new Map(qs.map(q=>[q.id,q]));
 const items=[{qid:'a',created:1000},{qid:'b',created:5*86400000},{qid:'missing',created:1}];
 assert.equal(questionMeta(qs[0]).source,'ENAM');
 assert.equal(questionMeta(qs[1]).topic,'Neumología');
 assert.deepEqual(filterLibrary(items,byId,{text:'reumatica'}).map(i=>i.qid),['a']);
 assert.deepEqual(filterLibrary(items,byId,{specialty:'Neumología'}).map(i=>i.qid),['b']);
 assert.deepEqual(filterLibrary(items,byId,{source:'Mis apuntes'}).map(i=>i.qid),['b']);
 assert.deepEqual(filterLibrary(items,byId,{range:'7'},10*86400000).map(i=>i.qid),['b']);
 assert.equal(filterLibrary(items,byId,{}).length,3,'questions missing on this device are still listed');
});
