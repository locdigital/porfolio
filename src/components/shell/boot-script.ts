/**
 * Runs in <head> before first paint: marks JS, embedded and compact modes, the active
 * desktop app, and restores the host window's closed/minimized/maximized state so the
 * first frame already matches what the visitor left.
 */
export const BOOT_SCRIPT = `(function(){
var root=document.documentElement;
root.classList.add("js");
var path=location.pathname;
var photos=path==="/photos"||path.indexOf("/photos/")===0;
var app=photos?"photos":"workspace";
root.dataset.desktopApp=app;
if(photos)root.setAttribute("data-standalone-photos","true");
var embedded=window.self!==window.top||new URLSearchParams(location.search).get("embed")==="1";
if(embedded)root.classList.add("is-embedded-window");
if("IntersectionObserver" in window&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches)root.setAttribute("data-scroll-reveal","");
if(!photos&&window.matchMedia("(max-width: 768px)").matches)root.classList.add("mobile-lite");
if(!embedded){try{var saved=JSON.parse(sessionStorage.getItem(app+"-window-state")||"null");
if(saved&&typeof saved==="object"){var closed=saved.closed===true;var minimized=!closed&&saved.minimized===true;
root.classList.toggle("window-closed",closed);root.classList.toggle("window-minimized",minimized);
root.classList.toggle("window-maximized",!closed&&!minimized&&saved.maximized===true);}}catch(e){}}
})();`;
