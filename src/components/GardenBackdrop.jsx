// Fondos ilustrados del jardín. Decoración: el detalle vive en los bordes y el centro queda en calma
// para que la planta y la maceta manden. Cada instancia usa ids propios para sus degradados.
import React,{useId} from 'react';

const SCENES={
 clasico:(u,i)=><><defs><linearGradient id={i("cl")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F9F5EB"/><stop offset="1" stopColor="#EDE6D4"/></linearGradient></defs>
<rect width="390" height="210" fill={u("cl")}/>
<path d="M0 172 Q195 154 390 172 V210 H0Z" fill="#E6DECB"/>
<path d="M0 182 Q195 166 390 182" stroke="#DCD2BB" strokeWidth="1" fill="none"/>
 </>,
 zen:(u,i)=><><defs><radialGradient id={i("scrim")} cx="195" cy="150" r="150" gradientUnits="userSpaceOnUse" gradientTransform="translate(195 150) scale(1 0.72) translate(-195 -150)"><stop offset="0" stopColor="#FBF8EF" stopOpacity="0.78"/><stop offset="0.55" stopColor="#FBF8EF" stopOpacity="0.35"/><stop offset="1" stopColor="#FBF8EF" stopOpacity="0"/></radialGradient></defs>
<rect width="390" height="210" fill="#EEE6D6"/>
<rect y="0" width="390" height="112" fill="#F2EBDD"/>
<rect y="108" width="390" height="8" fill="#B59D7C"/>
<rect y="116" width="390" height="94" fill="#EAE1CD"/>
<g stroke="#D6C9AD" strokeWidth="1.2" fill="none">
<path d="M0 132 Q100 128 200 132 T390 132"/><path d="M0 146 Q100 142 200 146 T390 146"/><path d="M0 160 Q100 156 200 160 T390 160"/><path d="M0 174 Q100 170 200 174 T390 174"/><path d="M0 188 Q100 184 200 188 T390 188"/><path d="M0 202 Q100 198 200 202 T390 202"/>
<ellipse cx="336" cy="181" rx="44" ry="17"/><ellipse cx="336" cy="181" rx="58" ry="24"/>
</g>
<ellipse cx="330" cy="178" rx="26" ry="12" fill="#A69C8B"/><path d="M308 174 Q326 162 348 170 Q332 168 308 174Z" fill="#8FA37E"/>
<ellipse cx="356" cy="187" rx="14" ry="7" fill="#8F8676"/>
<g fill="#7C9A63"><rect x="14" y="0" width="7" height="150" rx="3"/><rect x="30" y="0" width="8" height="142" rx="3"/><rect x="48" y="0" width="6" height="156" rx="3"/></g>
<g stroke="#5F7D4B" strokeWidth="1.6"><path d="M14 40h7M14 90h7M30 28h8M30 80h8M30 126h8M48 56h6M48 108h6"/></g>
<g fill="#6E8B5B"><path d="M38 34 q22 -8 40 2 q-20 4 -40 -2z"/><path d="M54 70 q20 -4 34 8 q-18 0 -34 -8z"/><path d="M20 58 q-10 -8 -20 -6 q10 8 20 6z"/><path d="M54 104 q18 0 28 10 q-16 -2 -28 -10z"/></g>
<g><rect x="318" y="122" width="22" height="6" rx="2" fill="#8C8475"/><rect x="325" y="100" width="8" height="22" fill="#A39A89"/><rect x="317" y="84" width="24" height="18" rx="2" fill="#B4AB9A"/><rect x="323" y="88" width="12" height="10" fill="#F3D7A0"/><path d="M312 84 L346 84 L338 74 L320 74Z" fill="#8C8475"/></g>
<path d="M390 18 Q350 26 318 48" stroke="#6B4F3A" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
<g fill="#B5654A"><circle cx="360" cy="22" r="4"/><circle cx="344" cy="32" r="3.5"/><circle cx="330" cy="40" r="3"/><circle cx="372" cy="30" r="3"/><circle cx="352" cy="40" r="2.6" fill="#C9805F"/></g>
<rect width="390" height="210" fill={u("scrim")}/>
 </>,
 invernadero:(u,i)=><><defs><linearGradient id={i("iv")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EEF5F0"/><stop offset="1" stopColor="#D9E8DD"/></linearGradient><radialGradient id={i("scrim")} cx="195" cy="150" r="150" gradientUnits="userSpaceOnUse" gradientTransform="translate(195 150) scale(1 0.72) translate(-195 -150)"><stop offset="0" stopColor="#FBF8EF" stopOpacity="0.78"/><stop offset="0.55" stopColor="#FBF8EF" stopOpacity="0.35"/><stop offset="1" stopColor="#FBF8EF" stopOpacity="0"/></radialGradient></defs>
<rect width="390" height="210" fill={u("iv")}/>
<path d="M126 0 H196 L120 210 H52Z" fill="#FFFFFF" opacity="0.4"/><path d="M236 0 H262 L196 210 H172Z" fill="#FFFFFF" opacity="0.3"/>
<g stroke="#3F5F55" fill="none" opacity="0.32" strokeWidth="2"><path d="M82 26V180M144 10V180M246 10V180M308 26V180M20 100H370M20 150H370"/></g>
<path d="M20 180 V70 Q195 -24 370 70 V180" stroke="#3F5F55" strokeWidth="4" fill="none" opacity="0.55"/>
<rect y="178" width="390" height="32" fill="#CFDCCF"/>
<g stroke="#B8C9B9" strokeWidth="1"><path d="M0 192H390M60 178L40 210M140 178L132 210M250 178L258 210M330 178L350 210"/></g>
<path d="M60 0V22" stroke="#3F5F55" strokeWidth="1.4" opacity="0.6"/>
<path d="M48 22 Q60 30 72 22 L68 30 H52Z" fill="#9A7B5F"/>
<g fill="#6E9A78"><path d="M54 30 C42 50 30 74 20 98 C38 80 50 56 54 30Z"/><path d="M60 30 C58 56 54 80 46 106 C60 86 64 58 60 30Z" fill="#5E8C6A"/><path d="M66 30 C78 50 86 70 92 92 C78 76 70 54 66 30Z"/></g>
<g><path d="M372 210 C336 176 342 132 384 118 C394 150 392 186 372 210Z" fill="#5F8E6C"/><path d="M350 210 C330 186 326 160 344 140 C360 160 362 188 350 210Z" fill="#7FA88B"/><path d="M0 210 C10 180 30 166 52 164 C46 186 28 202 0 210Z" fill="#6E9A78"/></g>
<rect width="390" height="210" fill={u("scrim")}/>
 </>,
 claustro:(u,i)=><><defs><radialGradient id={i("scrim")} cx="195" cy="150" r="150" gradientUnits="userSpaceOnUse" gradientTransform="translate(195 150) scale(1 0.72) translate(-195 -150)"><stop offset="0" stopColor="#FBF8EF" stopOpacity="0.78"/><stop offset="0.55" stopColor="#FBF8EF" stopOpacity="0.35"/><stop offset="1" stopColor="#FBF8EF" stopOpacity="0"/></radialGradient></defs>
<rect width="390" height="210" fill="#E9EEDD"/>
<g fill="#B7C9A0"><ellipse cx="70" cy="146" rx="46" ry="16"/><ellipse cx="195" cy="148" rx="50" ry="14"/><ellipse cx="320" cy="146" rx="46" ry="16"/></g>
<g fill="#A1B888"><ellipse cx="44" cy="148" rx="20" ry="12"/><ellipse cx="340" cy="148" rx="22" ry="12"/></g>
<path fillRule="evenodd" d="M0 0H390V150H0Z M20 150V84A50 50 0 0 1 120 84V150Z M145 150V84A50 50 0 0 1 245 84V150Z M270 150V84A50 50 0 0 1 370 84V150Z" fill="#E6D8BE"/>
<g stroke="#CDBB9C" strokeWidth="3" fill="none"><path d="M16 84A54 54 0 0 1 124 84M141 84A54 54 0 0 1 249 84M266 84A54 54 0 0 1 374 84"/></g>
<g fill="#D7C6A6"><rect x="120" y="84" width="25" height="66"/><rect x="245" y="84" width="25" height="66"/><rect x="0" y="84" width="20" height="66"/><rect x="370" y="84" width="20" height="66"/></g>
<g fill="#CDBB9C"><rect x="116" y="80" width="33" height="6" rx="1"/><rect x="241" y="80" width="33" height="6" rx="1"/></g>
<rect y="150" width="390" height="60" fill="#D8A17E"/>
<g stroke="#C07E5B" strokeWidth="1" opacity="0.7"><path d="M0 164H390M0 182H390M0 204H390M195 150V210M150 150L110 210M240 150L280 210M105 150L20 210M285 150L370 210M60 150L-60 210M330 150L450 210"/></g>
<path d="M0 6 Q24 30 18 70 Q14 100 22 132" stroke="#5E7A4F" strokeWidth="2" fill="none"/>
<g fill="#6F8A5E"><ellipse cx="10" cy="14" rx="7" ry="4.5"/><ellipse cx="22" cy="30" rx="6" ry="4"/><ellipse cx="12" cy="46" rx="7" ry="4.5"/><ellipse cx="24" cy="62" rx="6" ry="4"/><ellipse cx="14" cy="80" rx="6.5" ry="4.2"/><ellipse cx="24" cy="98" rx="5.5" ry="3.8"/><ellipse cx="16" cy="116" rx="6" ry="4"/><ellipse cx="36" cy="10" rx="6" ry="4"/><ellipse cx="54" cy="6" rx="5.5" ry="3.6"/></g>
<rect width="390" height="210" fill={u("scrim")}/>
 </>,
 crepusculo:(u,i)=><><defs><linearGradient id={i("cr")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E3558"/><stop offset="0.45" stopColor="#4D4A7E"/><stop offset="0.8" stopColor="#A887B0"/><stop offset="1" stopColor="#D9B7C3"/></linearGradient><radialGradient id={i("warm")} cx="195" cy="152" r="140" gradientUnits="userSpaceOnUse" gradientTransform="translate(195 152) scale(1 0.7) translate(-195 -152)"><stop offset="0" stopColor="#FFF1DA" stopOpacity="0.85"/><stop offset="0.5" stopColor="#F3D9C6" stopOpacity="0.35"/><stop offset="1" stopColor="#F3D9C6" stopOpacity="0"/></radialGradient></defs>
<rect width="390" height="210" fill={u("cr")}/>
<g fill="#FFFFFF" opacity="0.75"><circle cx="40" cy="24" r="1"/><circle cx="96" cy="14" r="0.9"/><circle cx="150" cy="34" r="1.1"/><circle cx="230" cy="18" r="0.9"/><circle cx="270" cy="44" r="1"/><circle cx="64" cy="58" r="0.8"/><circle cx="360" cy="86" r="0.9"/></g>
<circle cx="322" cy="44" r="34" fill="#F4E9C8" opacity="0.14"/><circle cx="322" cy="44" r="16" fill="#F4E9C8"/><circle cx="316" cy="40" r="3" fill="#E6D8B0"/>
<path d="M0 148 Q80 118 160 140 T320 130 T390 138 V210 H0Z" fill="#3A3C66"/>
<path d="M0 178 Q100 160 200 174 T390 168 V210 H0Z" fill="#2C2D52"/>
<g fill="#24254A"><path d="M0 210 L6 176 L10 210Z"/><path d="M12 210 L20 170 L24 210Z"/><path d="M366 210 L372 172 L378 210Z"/><path d="M380 210 L386 180 L390 210Z"/></g>
<rect width="390" height="210" fill={u("warm")}/>
<g fill="#F2D27A"><circle cx="40" cy="150" r="7" opacity="0.22"/><circle cx="40" cy="150" r="2"/><circle cx="78" cy="120" r="6" opacity="0.22"/><circle cx="78" cy="120" r="1.8"/><circle cx="330" cy="136" r="7" opacity="0.22"/><circle cx="330" cy="136" r="2"/><circle cx="356" cy="164" r="6" opacity="0.22"/><circle cx="356" cy="164" r="1.7"/><circle cx="300" cy="104" r="5" opacity="0.2"/><circle cx="300" cy="104" r="1.5"/></g>
 </>,
 pradera:(u,i)=><><defs><linearGradient id={i("pr")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E4F0F3"/><stop offset="1" stopColor="#F6F2E2"/></linearGradient><radialGradient id={i("scrim")} cx="195" cy="150" r="150" gradientUnits="userSpaceOnUse" gradientTransform="translate(195 150) scale(1 0.72) translate(-195 -150)"><stop offset="0" stopColor="#FBF8EF" stopOpacity="0.78"/><stop offset="0.55" stopColor="#FBF8EF" stopOpacity="0.35"/><stop offset="1" stopColor="#FBF8EF" stopOpacity="0"/></radialGradient></defs>
<rect width="390" height="210" fill={u("pr")}/>
<circle cx="70" cy="44" r="40" fill="#F6E6AE" opacity="0.3"/><circle cx="70" cy="44" r="20" fill="#F6E6AE"/>
<g fill="#FFFFFF" opacity="0.85"><ellipse cx="270" cy="34" rx="30" ry="8"/><ellipse cx="292" cy="28" rx="18" ry="8"/><ellipse cx="160" cy="22" rx="22" ry="6"/></g>
<path d="M0 132 Q90 104 190 124 T390 114 V210H0Z" fill="#C6D9AC"/>
<path d="M0 160 Q120 136 240 154 T390 146 V210H0Z" fill="#A8C58E"/>
<path d="M0 188 Q100 174 200 186 T390 180 V210H0Z" fill="#8FB57C"/>
<g stroke="#6F9A60" strokeWidth="1.2"><path d="M18 210V192M30 210V188M44 210V194M350 210V190M364 210V186M376 210V193"/></g>
<g><circle cx="18" cy="191" r="3" fill="#E9B8B0"/><circle cx="30" cy="187" r="3" fill="#FFFFFF"/><circle cx="44" cy="193" r="2.6" fill="#F2D47A"/><circle cx="350" cy="189" r="3" fill="#F2D47A"/><circle cx="364" cy="185" r="3" fill="#E9B8B0"/><circle cx="376" cy="192" r="2.6" fill="#FFFFFF"/><circle cx="64" cy="170" r="2" fill="#E9B8B0"/><circle cx="326" cy="166" r="2" fill="#FFFFFF"/></g>
<rect width="390" height="210" fill={u("scrim")}/>
 </>,
};

export default function GardenBackdrop({scene='clasico',className=''}){
 const base='pgb'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const draw=SCENES[scene]||SCENES.clasico;
 return <svg className={('pg-backdrop '+className).trim()} viewBox="0 0 390 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" data-scene={scene}>
  {draw(id=>'url(#'+base+'-'+id+')',id=>base+'-'+id)}
 </svg>;
}
