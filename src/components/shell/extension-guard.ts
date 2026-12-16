/**
 * Dev-only: undoes the DOM changes some browser extensions make before React hydrates,
 * so they don't show up as hydration mismatches in the dev overlay.
 *
 * - Urban VPN Proxy (and its family) stamps `bis_skin_checked` / `bis_size` / `bis_id`
 *   on divs and links. React reports every extra attribute on a hydrated element.
 * - It also appends a sync `<script src="chrome-extension://...">` to <head>. React skips
 *   unknown scripts in <head> only when they carry `async`, otherwise it pairs the
 *   extension's script with one of ours, so we add the attribute (it can't change how a
 *   script that is already in the document runs).
 *
 * Must be the first script in <head>. It watches until shortly after `load`, which is
 * after hydration, then stops; production renders don't include it.
 */
export const EXTENSION_GUARD_SCRIPT = `(function(){
var ATTRS=["bis_skin_checked","bis_size","bis_id"];
var SELECTOR="["+ATTRS.join("],[")+"]";
var EXT=/^(chrome|moz|safari-web)-extension:/;
var budget=20000;
function strip(el){for(var i=0;i<ATTRS.length;i++)if(el.hasAttribute(ATTRS[i])){el.removeAttribute(ATTRS[i]);budget--;}}
function fixScript(s){if(s.src&&EXT.test(s.src)&&!s.hasAttribute("async"))s.setAttribute("async","");}
function sweep(root){
if(root.nodeType!==1)return;
if(root.tagName==="SCRIPT")fixScript(root);else strip(root);
var list=root.querySelectorAll("script[src],"+SELECTOR);
for(var i=0;i<list.length;i++){if(list[i].tagName==="SCRIPT")fixScript(list[i]);else strip(list[i]);}
}
sweep(document.documentElement);
var mo=new MutationObserver(function(records){
for(var i=0;i<records.length;i++){var r=records[i];
if(r.type==="attributes"){if(r.target.tagName!=="SCRIPT")strip(r.target);}
else for(var j=0;j<r.addedNodes.length;j++)sweep(r.addedNodes[j]);}
if(budget<=0)mo.disconnect();
});
mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:ATTRS});
function stop(){setTimeout(function(){mo.disconnect();},10000);}
if(document.readyState==="complete")stop();else window.addEventListener("load",stop,{once:true});
})();`;
