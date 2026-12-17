import { LOCALES } from "./locales";
import { BASE_PATH } from "./site";

export const LANG_STORAGE_KEY = "mx-lang";

/**
 * Inline script for English pages: sends a first-time visitor to the page in the language of
 * their device, or to the language they chose earlier. It runs before the page paints.
 * Policy pages are excluded because they exist only in English and Russian.
 */
export function languageRedirectScript(): string {
  const locales = JSON.stringify(LOCALES);
  const base = JSON.stringify(BASE_PATH);
  const key = JSON.stringify(LANG_STORAGE_KEY);
  return `(function(){try{
var L=${locales},b=${base},p=location.pathname.slice(b.length)||"/";
if(p.indexOf("/privacy")>-1)return;
var pick=null,s=null;try{s=localStorage.getItem(${key})}catch(e){}
if(s&&L.indexOf(s)>-1){pick=s}else{
var ls=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||"en"];
for(var i=0;i<ls.length;i++){var c=String(ls[i]||"").toLowerCase().split("-")[0];
if(c==="iw")c="he";if(c==="in")c="id";if(c==="nb"||c==="no")continue;
if(L.indexOf(c)>-1){pick=c;break}}}
if(pick&&pick!=="en")location.replace(b+"/"+pick+p+location.search+location.hash);
}catch(e){}})();`;
}
