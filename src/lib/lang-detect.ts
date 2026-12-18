import { LOCALES } from "./locales";
import { BASE_PATH } from "./site";

/** Where the chosen language is remembered. The same key is written by src/client/site.js. */
export const LANG_STORAGE_KEY = "mx-lang";

/**
 * Inline script for English pages: sends a first-time visitor to the page in the language of
 * their device, or to the language they chose earlier. scripts/finish-build.mjs puts it at the very
 * top of the page, so it runs before anything of the English page is fetched or painted; the page
 * stays hidden while the browser moves on (and shows itself again if the move does not happen).
 * Pages that exist only in English (app policies, support) do not get this script at all:
 * scripts/finish-build.mjs removes it from them.
 */
export function languageRedirectScript(): string {
  const locales = JSON.stringify(LOCALES);
  const base = JSON.stringify(BASE_PATH);
  const key = JSON.stringify(LANG_STORAGE_KEY);
  return `(function(){try{
var L=${locales},b=${base},p=location.pathname.slice(b.length)||"/";
var pick=null,s=null;try{s=localStorage.getItem(${key})}catch(e){}
if(s&&L.indexOf(s)>-1){pick=s}else{
var ls=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||"en"];
for(var i=0;i<ls.length;i++){var c=String(ls[i]||"").toLowerCase().split("-")[0];
if(c==="iw")c="he";if(c==="in")c="id";if(c==="nb"||c==="no")continue;
if(L.indexOf(c)>-1){pick=c;break}}}
if(pick&&pick!=="en"){var h=document.documentElement;h.style.visibility="hidden";setTimeout(function(){h.style.visibility=""},3000);location.replace(b+"/"+pick+p+location.search+location.hash)}
}catch(e){}})();`;
}
