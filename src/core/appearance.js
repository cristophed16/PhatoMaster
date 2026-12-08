export const THEME_KEY='pathomaster-appearance';
export const THEME_MEDIA='(prefers-color-scheme: dark)';
export const normalizeTheme=value=>value==='dark'||value==='light'?value:'system';
export const resolveTheme=(value,darkDevice)=>normalizeTheme(value)==='system'?(darkDevice?'dark':'light'):normalizeTheme(value);
export function readTheme(win){
 try{return normalizeTheme(win.localStorage.getItem(THEME_KEY));}catch{return 'system';}
}
export function setDocumentTheme(doc,preference,deviceDark){
 const next=normalizeTheme(preference),appearance=resolveTheme(next,deviceDark);
 doc.documentElement.dataset.pmTheme=next;
 doc.querySelector('meta[name="theme-color"]')?.setAttribute('content',appearance==='dark'?'#101821':'#16463c');
}
