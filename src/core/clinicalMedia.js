const base='https://commons.wikimedia.org/wiki/File:';
const licenses={
 bysa3:['CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'],
 bysa25:['CC BY-SA 2.5','https://creativecommons.org/licenses/by-sa/2.5/'],
 by2:['CC BY 2.0','https://creativecommons.org/licenses/by/2.0/'],
 zero:['CC0','https://creativecommons.org/publicdomain/zero/1.0/'],
 pd:['Dominio público',null]
};
const dm='Elizabeth M. Dugan, Adam M. Huber, Frederick W. Miller y Lisa G. Rider';
const asset=(id,file,credit,license,type,description,point)=>({
 id,src:'/clinical-media/'+id+'.webp',url:base+encodeURIComponent(file),credit,license:licenses[license],type,description,point
});
const gottron=asset('01','Dermatomyositis.jpg',dm,'bysa3','Fotografía clínica',
 'Pápulas eritematosas sobre la cara dorsal de los nudillos. Fíjate en su distribución sobre las articulaciones y relaciónala con la debilidad proximal.',[44,48]);
const gottronOther=asset('09','Dermatomyositis3.jpg',dm,'bysa3','Fotografía clínica',
 'Otra presentación: pápula de Gottron sobre una articulación interfalángica proximal. Busca la localización antes que un tono exacto.');
const chest=asset('02','Tuberculosis-x-ray.jpg','CDC','pd','Radiografía de tórax',
 'Observa la cavitación en el ápice pulmonar derecho (a la izquierda en la imagen). Junto con el curso de semanas y la hemoptisis, orienta la sospecha del caso.');
const ecg=asset('03','IandRStemi.JPG','James Heilman, MD','bysa3','Electrocardiograma',
 'Compara el segmento ST en II, III y aVF. Para valorar el compromiso derecho en el caso, integra la derivación V4R descrita en el enunciado y los datos hemodinámicos.');
const us=asset('04','Invagination_Sonografie.jpg','Kalumet','bysa3','Ecografía abdominal',
 'Los anillos concéntricos en corte transversal forman el signo de la diana. En esta pregunta, la decisión de manejo depende además de los signos peritoneales.');
const air=asset('05','Pneumothorax_CXR.jpg','Clinical Cases (Wikimedia Commons)','bysa25','Radiografía de tórax',
 'Observa la zona periférica sin trama vascular. La imagen es para repasar el patrón: en el caso, la decisión urgente se toma por la clínica, sin esperar una placa.');
const urate=asset('06','Gout_-_monosodium_urate_crystals_in_joint_fluid_(1).jpg','Ed Uthman','by2','Microscopía de luz polarizada',
 'El cristal de urato tiene forma de aguja. Para valorar la birrefringencia negativa importa la orientación respecto al compensador, no un color aislado.');
const smear=asset('07','Micrograph_of_schistocytes.jpg','Mikael Häggström','zero','Frotis de sangre periférica',
 'Compara los fragmentos irregulares con los eritrocitos redondos. Los esquistocitos apoyan una hemólisis por fragmentación, pero por sí solos no identifican la causa.');
const skin=asset('08','Scabies-burrow.jpg','Michael Geary','pd','Fotografía clínica de piel',
 'Sigue el trayecto fino y sinuoso del surco. Interprétalo junto con la distribución de las lesiones, el prurito nocturno y el antecedente de convivientes con síntomas.');
const entries=new Map([
 ['crimed-2026-mi-11',{before:chest,after:[chest],from:'tos, hemoptisis y cavitación apical.',to:'tos y hemoptisis. Observa la radiografía de referencia.'}],
 ['crimed-2026-mi-50',{after:[gottron,gottronOther]}],
 ['crimed-2026-mi-53',{after:[urate]}],
 ['crimed-2026-pe-03',{after:[smear]}],
 ['crimed-2026-pe-51',{after:[skin]}],
 ['crimed-2026-ci-44',{after:[air]}],
 ['crimed-2026-ci-56',{before:us,after:[us],from:'tiene invaginación confirmada en la ecografía.',to:'tiene el hallazgo que ves en la ecografía de referencia.'}],
 ['crimed-2026-go-05',{after:[smear]}],
 ['crimed-2026-px-01',{after:[ecg]}],
 ['crimed-2026-px-02',{after:[ecg]}],
]);
const get=q=>q?.provenance?.bank==='CRIMED 2026'&&q.book==='CRIMED 2026'?entries.get(q.id):null;
export const hasClinicalMedia=q=>!!get(q);
export function clinicalMedia(q,phase,previous=0){
 const item=get(q);
 if(!item)return null;
 if(phase==='before')return previous%2===0&&q.prompt?.includes(item.from)&&item.before||null;
 if(phase==='after')return item.after[previous%item.after.length]||null;
 return null;
}
export function visualPrompt(q,prompt,figure) {
 const item=get(q);
 return figure&&item?.before===figure?prompt.replace(item.from,item.to):prompt;
}
