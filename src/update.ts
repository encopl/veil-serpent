/** Nowa wersja pobiera się w tle i czeka, aż gracz zamknie grę albo sam o nią poprosi. Do tego czasu otwarta gra ma komplet swoich plików. */
let waiting:ServiceWorker|null=null,asked=false;const listeners=new Set<()=>void>();
const found=(w:ServiceWorker|null)=>{if(!w||w===waiting)return;waiting=w;listeners.forEach(f=>f())};
export const updateReady=()=>waiting!==null;
export function onUpdate(f:()=>void){listeners.add(f);return ()=>{listeners.delete(f)}}
export function applyUpdate(){if(!waiting)return;asked=true;waiting.postMessage('refresh')}
export function watchUpdates(){
 if(!('serviceWorker' in navigator))return;const sw=navigator.serviceWorker;
 // Przeładowanie tylko na prośbę gracza, nigdy samo w trakcie gry.
 sw.addEventListener('controllerchange',()=>{if(asked)location.reload()});
 sw.register('./sw.js').then(reg=>{
  if(sw.controller)found(reg.waiting);
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&sw.controller)found(w)})});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&navigator.onLine)reg.update().catch(()=>{})});
 }).catch(console.error);
}
