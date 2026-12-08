// Trusted inline vector overlay; no remote or user content.
export default `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400">
 <defs>
  <clipPath id="ecg-window" clipPathUnits="userSpaceOnUse"><rect data-ecg-window="" x="700" y="300" width="0" height="74"/></clipPath>
  <path id="ra-wall" fill-rule="evenodd" d="M38 111C49 99 69 99 85 110 102 121 109 144 101 162L84 179C62 183 39 176 30 158 21 141 27 123 38 111ZM41 121C51 111 67 111 79 119 90 127 95 140 91 152L81 164C64 171 45 165 38 152 32 140 33 130 41 121Z"/>
  <path id="la-wall" fill-rule="evenodd" d="M131 111C144 97 167 96 187 101 204 106 215 122 213 145L205 167 162 177 129 154C119 141 120 125 131 111ZM138 119C151 107 171 108 187 113 200 119 204 133 201 145L193 157 163 163 140 149C131 139 131 127 138 119Z"/>
  <path id="rv-wall" fill-rule="evenodd" d="M33 168C45 178 66 183 84 177L103 164C107 203 125 234 155 275 125 269 83 255 59 234 39 216 31 191 33 168ZM44 185C58 190 73 190 87 183L95 177C99 203 114 233 129 252 103 243 81 233 66 219 53 207 47 196 44 185Z"/>
  <path id="lv-wall" fill-rule="evenodd" d="M110 161 129 155 161 171 204 155C220 169 222 197 211 224 202 248 188 270 171 289 139 274 115 249 104 215 97 196 96 179 110 161ZM127 177 160 184 190 173C201 186 199 204 192 224 187 239 179 253 169 265 148 251 133 233 124 211 119 197 119 184 127 177Z"/>
  <path id="septum" d="M97 163q8-10 15-4l10 14c-12 12-12 31-5 51 9 23 26 43 51 61l3 4c-35-12-58-35-71-64-10-23-14-46-3-62Z"/>
  <linearGradient id="activation" x1="0" y1="0" x2="1" y2="1">
   <stop stop-color="#fff0a8"/><stop offset=".48" stop-color="#f6ce66"/><stop offset="1" stop-color="#c3862d"/>
  </linearGradient>
  <linearGradient id="t-recovery-edge" x1="0" x2="0" y1="0" y2="1">
   <stop stop-color="#000"/><stop offset=".24" stop-color="#fff"/><stop offset=".68" stop-color="#fff"/><stop offset="1" stop-color="#000"/>
  </linearGradient>
  <mask id="t-apicobasal" maskUnits="userSpaceOnUse" x="20" y="145" width="212" height="155">
   <rect data-recovery-front="" x="20" y="272" width="212" height="32" fill="url(#t-recovery-edge)"/>
  </mask>
  <clipPath id="apical-zone"><path d="M75 236H224V294H75Z"/></clipPath>
  <clipPath id="basal-zone"><path d="M24 146H224V236H24Z"/></clipPath>
 </defs>
 <title>Pulso preciso: activación eléctrica y ECG esquemáticos</title>
 <desc>Un latido ralentizado. P: activación auricular. PR: conducción auriculoventricular. QRS: activación ventricular. T: repolarización ventricular.</desc>
 <g transform="translate(746 25) scale(.89)" fill="url(#activation)" stroke="#ffdf86" stroke-width="1.5" stroke-linejoin="round">
  <circle data-pulse-stage="sa" opacity="0" data-structure="nodo-sinusal" cx="53" cy="107" r="5.5"/>
  <use data-pulse-stage="right-atrium" opacity="0" href="#ra-wall"/>
  <use data-pulse-stage="left-atrium" opacity="0" href="#la-wall"/>
  <ellipse data-pulse-stage="av" opacity="0" data-structure="nodo-av" cx="104" cy="157" rx="6" ry="5"/>
  <path data-pulse-stage="his" opacity="0" data-structure="haz-de-his" d="M104 157q3 8 4 14l9 18" fill="none" stroke="#fff0a8" stroke-width="3" stroke-linecap="round"/>
  <use data-pulse-stage="septal" opacity="0" href="#septum" clip-path="url(#basal-zone)"/>
  <g data-pulse-stage="apex" opacity="0" clip-path="url(#apical-zone)">
   <use href="#septum"/><use href="#rv-wall"/><use href="#lv-wall"/>
  </g>
  <g data-pulse-stage="walls" opacity="0" clip-path="url(#basal-zone)">
   <use href="#septum"/><use href="#rv-wall"/><use href="#lv-wall"/>
  </g>
  <g data-pulse-stage="recovery" opacity="0" mask="url(#t-apicobasal)" stroke="#ffe6a4">
   <use href="#septum"/><use href="#rv-wall"/><use href="#lv-wall"/>
  </g>
 </g>
 <path data-ecg="animado" clip-path="url(#ecg-window)" d="M700 345H733C739 345 744 333 751 333C758 333 764 345 772 345H799L805 351 815 309 826 365 835 345H883C893 345 903 324 916 324C929 324 941 345 949 345H1000" fill="none" stroke="#ffe18b" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
