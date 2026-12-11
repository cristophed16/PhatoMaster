import {accountTimeZone,setAccountTimeZone} from '../core/accountTime.js';
import React,{useState} from 'react';
import {Download,Upload,Sun,Moon,Monitor,FlaskConical,ChevronDown} from 'lucide-react';
import Evidence,{scienceTitle} from './Evidence.jsx';
import {ENGINE} from '../core/scheduler.js';
import {validateBackup} from '../core/importer.js';
import {download,saveDraft} from '../core/storage.js';

const zones=current=>{let all=[];try{all=Intl.supportedValuesOf('timeZone');}catch{}return all.includes(current)?all:[current,...all];};
export default function Preferences({data,commit,notify,clearSession,syncStatus,onSync,appearance,onAppearance}){
 const [retention,setRetention]=useState(data.settings.retention),[size,setSize]=useState(data.settings.sessionSize);
 const [wiltCount,setWiltCount]=useState(data.settings.gardenSignals?.priorityCount??2),[retentionGap,setRetentionGap]=useState(data.settings.gardenSignals?.retentionGap??.15);
 const [backup,setBackup]=useState(null),[busy,setBusy]=useState(false);
 async function apply(){
  try{await commit({...data,settings:{...data.settings,retention:Number(retention),sessionSize:Number(size),gardenSignals:{priorityCount:Number(wiltCount),retentionGap:Number(retentionGap)}}});notify('Ajustes guardados. La retención se aplicará al próximo repaso de cada pregunta.');}
  catch(e){notify(e.message);}
 }
 function exportBackup(){download('pathomaster-respaldo-'+new Date().toISOString().slice(0,10)+'.json',{format:'pathomaster-backup',version:1,engine:ENGINE,exportedAt:new Date().toISOString(),data});}
 async function restore(){
  setBusy(true);
  try{exportBackup();await commit({...backup,revision:data.revision});clearSession();await saveDraft(null);setRetention(backup.settings.retention);setSize(backup.settings.sessionSize);setWiltCount(backup.settings.gardenSignals?.priorityCount??2);setRetentionGap(backup.settings.gardenSignals?.retentionGap??.15);setBackup(null);notify('Respaldo restaurado. Se descargó una copia de los datos anteriores.');}
  catch(e){notify(e.message);}
  finally{setBusy(false);}
 }
 return <>
  <div className="page-heading"><span className="eyebrow">A TU RITMO</span><h1>Ajustes y respaldo</h1><p>Decide cuánto repasar y conserva tu aprendizaje.</p></div>
  <section className="panel pm-appearance"><h2>Apariencia</h2><p>Elige el tema de la app en este dispositivo.</p><fieldset className="pm-appearance-options"><legend className="pm-appearance-legend">Tema de PathoMaster</legend>{[['system','Del dispositivo',Monitor],['light','Claro',Sun],['dark','Nocturno',Moon]].map(([id,label,Icon])=><label key={id}><input type="radio" name="pm-theme" checked={appearance===id} onChange={()=>onAppearance(id)}/><span><Icon size={17} aria-hidden="true"/><span>{label}</span></span></label>)}</fieldset></section>
  <section className="panel install-help"><h2>Instalar en el celular</h2><p><strong>Android:</strong> abre PathoMaster en Chrome, toca ⋮ y selecciona Agregar a la pantalla principal y luego Instalar.</p><p><strong>iPhone:</strong> en Safari toca Compartir y Agregar a Inicio. Activa Abrir como app web si aparece y toca Agregar.</p></section>
  <div className="two-cols">
   <section className="panel"><h2>Repetición espaciada</h2><label>Retención objetivo · {Math.round(retention*100)}%<input type="range" min="80" max="97" step="1" value={Math.round(retention*100)} onChange={e=>setRetention(Number(e.target.value)/100)}/></label><p className="muted">Una meta más alta suele exigir más repasos. No garantiza el porcentaje que recordarás.</p><label>Preguntas por sesión<select value={size} onChange={e=>setSize(Number(e.target.value))}>{[5,10,20,50].map(n=><option key={n}>{n}</option>)}</select></label>
    <label>Zona horaria de la cuenta<select value={accountTimeZone(data)} onChange={async e=>{try{await commit(setAccountTimeZone(data,e.target.value));notify('Zona horaria guardada. Tus días de repaso se calcularán con ella en todos tus dispositivos.');}catch(err){notify(err.message);}}}>{zones(accountTimeZone(data)).map(z=><option key={z} value={z}>{z.replaceAll('_',' ')}</option>)}</select></label><p className="muted">Define cuándo empieza cada día en el banco de errores. No cambia FSRS.</p>
    <h3>Señal de la planta marchita</h3><label>Conocimientos prioritarios sin resolver<select value={wiltCount} onChange={e=>setWiltCount(Number(e.target.value))}>{[1,2,3].map(n=><option key={n} value={n}>{n} o más</option>)}</select></label><label>Caída de retención bajo el objetivo<select value={retentionGap} onChange={e=>setRetentionGap(Number(e.target.value))}>{[[.1,'10 puntos porcentuales'],[.15,'15 puntos porcentuales'],[.2,'20 puntos porcentuales']].map(([n,label])=><option key={n} value={n}>{label}</option>)}</select></label><p className="small muted">Criterio visual ajustable, no umbral científicamente validado. FSRS conserva sus cálculos y la confianza sigue siendo una señal complementaria.</p>
    <button className="primary" onClick={apply}>Guardar preferencias</button><p className="small muted">FSRS-6 · ts-fsrs 6.0.1. Cambiar la meta no reprograma retroactivamente tus tarjetas.</p>
   </section>
   <section className="panel"><h2>Tus datos, bajo tu control</h2><p>PathoMaster sincroniza automáticamente al abrir la app, guardar cambios o recuperar la conexión. El progreso puede sincronizarse aunque la biblioteca tarde más o supere el límite. Abre una vez cada dispositivo antiguo para subir sus datos.</p><p className="small muted" role="status">{syncStatus}</p><button type="button" onClick={onSync} disabled={syncStatus==='Sincronizando…'}>Sincronizar ahora</button> <button onClick={exportBackup}><Download size={18}/>Exportar respaldo completo</button> <label className="backup-upload"><Upload size={18}/>Revisar un respaldo<input type="file" accept=".json" onChange={async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>100*1024*1024)throw new Error('El respaldo supera 100 MB.');setBackup(validateBackup(JSON.parse(await f.text())));}catch(e){notify(e.message);}}}/></label><p className="small muted">Incluye preguntas, imágenes, respuestas y estados FSRS. Guárdalo en un lugar privado.</p>{backup&&<div className="notice"><h3>Respaldo validado</h3><p>{backup.questions.length} preguntas · {backup.attempts.length} intentos. Se incorporará el respaldo y la sincronización combinará su historial con tu cuenta. Se descargará una copia local antes de continuar.</p><button disabled={busy} onClick={restore}>Confirmar restauración</button><button className="plain" onClick={()=>setBackup(null)}>Cancelar</button></div>}</section>
  </div>
  <section className="panel"><h2>Persistencia y privacidad</h2><p>Sin publicidad ni analítica de terceros. Las respuestas se conservan en este navegador y en una copia privada de tu cuenta en el servidor. En Amigos puedes compartir un resumen agregado.</p><p>Limpiar el almacenamiento puede eliminar cambios todavía no sincronizados. Abrir un perfil requiere conexión para verificar la identidad. Usa la misma cuenta en tus dispositivos y conserva respaldos adicionales.</p><button onClick={async()=>{try{notify(await navigator.storage?.persist?.()?'El navegador concedió almacenamiento persistente.':'No se concedió persistencia adicional. Puedes seguir estudiando y exportar respaldos.');}catch(e){notify(e.message);}}}>Solicitar persistencia al navegador</button><p className="small muted">No introduzcas datos identificables de pacientes. Las actualizaciones conservan la base; cambios incompatibles requieren una migración explícita.</p></section>
  <section className="panel"><h2>Documentación técnica</h2><p>Arquitectura, formatos, decisiones, pruebas y limitaciones.</p><a href="/technical.md" target="_blank" rel="noreferrer">Abrir documentación del proyecto</a></section>
  <section className="panel pm-settings-science"><details><summary><FlaskConical size={18} aria-hidden="true"/><span>{scienceTitle}</span><ChevronDown className="pm-settings-science-caret" size={17} aria-hidden="true"/></summary><div className="pm-settings-science-body"><Evidence embedded/></div></details></section>
  <p className="pm-about-version small muted">v0.1 · Un paso a la vez, con fundamento.</p>
 </>;
}
