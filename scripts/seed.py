import json,re
from pathlib import Path
root=Path('/workspace/scratch/9cc3516a3bb7/material')
qs=[]
for ch,filename,var in [(3,'Robbins_Cap3_63_Examen_CORREGIDO.html','const cards='),(4,'Robbins_Cap4_50_Con_Imagenes.html','const data=')]:
 raw=json.JSONDecoder().raw_decode((root/filename).read_text().split(var,1)[1])[0]
 assert len(raw)==(63 if ch==3 else 50)
 for i,q in enumerate(raw):
  opts=q.get('o',q.get('opts'));a=q['a'] if ch==4 else ord(q['answer'][0])-65
  assert 0<=a<len(opts)
  topic=('Inflamación aguda' if i<30 else 'Inflamación crónica y reparación') if ch==3 else ('Edema y congestión' if i<9 or i in [38,39] else ('Hemostasia' if i<18 or i in [40,41] else ('Trombosis y embolia' if i<36 or 42<=i<=46 else 'Shock')))
  img=q.get('img') if ch==4 else q.get('data')
  qs.append(dict(id=f'robbins-c{ch}-{i+1:02}',number=i+1,book='Robbins y Cotran · Repaso de anatomía patológica',chapter=str(ch),chapterTitle='Inflamación y reparación' if ch==3 else 'Trastornos hemodinámicos',topic=topic,concept=re.sub(r'^[A-Z]\.\s*','',opts[a]),prompt=q['q'],options=[re.sub(r'^[A-Z]\.\s*','',o) for o in opts],answer=a,originalExplanation=q.get('source',''),addedExplanation=q.get('e',q.get('explain','')),distractors=q.get('d',[]),images=[img] if img else [],provenance=dict(kind='adapted',label='Adaptación previa aportada',originalStatus='excerpt' if ch==4 else 'missing',sourceFile=filename),variantOf=None,rawSource={k:v for k,v in q.items() if k not in ['img','data']}))
Path('public/pilot.json').write_text(json.dumps(qs,ensure_ascii=False))
print(len(qs),'questions;',sum(len(q['images']) for q in qs),'images')
