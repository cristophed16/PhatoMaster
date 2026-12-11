// Public comments are off by default: they need active moderation. Turn on with QUESTION_COMMENTS=on (server) and {comments:true} (host page).
// Feature flags for the collaborative study layer (notes, comments, Mi biblioteca).
// Every new feature reads its flag here, so turning one off hides it without touching
// FSRS, the banks, duels or the existing synchronisation.
// Overrides, highest priority first:
//  1. localStorage 'pm-features' = {"comments":false}  (one device, for support)
//  2. window.__PM_FEATURES__                            (set by the host page)
//  3. the server answering 503 'collab-off'             (whole deployment, per session)
export const FEATURE_DEFAULTS=Object.freeze({notes:true,comments:false,library:true,noteImages:false});
const switchedOff=new Set();
function overrides(){
 try{const raw=globalThis.localStorage?.getItem('pm-features');const value=raw?JSON.parse(raw):null;return value&&typeof value==='object'?value:{};}catch{return {};}
}
export function featureEnabled(name){
 if(!Object.hasOwn(FEATURE_DEFAULTS,name)||switchedOff.has(name))return false;
 const local=overrides();
 if(typeof local[name]==='boolean')return local[name];
 const host=globalThis.__PM_FEATURES__;
 if(host&&typeof host[name]==='boolean')return host[name];
 return FEATURE_DEFAULTS[name];
}
// Called when the server reports the feature disabled; lasts until the page reloads.
export function switchOffFeature(name){switchedOff.add(name);}
export function resetFeatureSwitches(){switchedOff.clear();}
