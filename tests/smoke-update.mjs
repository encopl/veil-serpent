// Nowa wersja czeka na zgodę, a otwarta gra działa dalej bez sieci. Do tego jedna kopia wszystkich postaci, ustawienia i przypomnienie.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {cp,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
const dir=await mkdtemp(tmpdir()+'/veil-update-');await cp('dist',dir,{recursive:true});
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json'};
let gone=false;
const server=createServer(async(q,r)=>{if(gone){r.writeHead(404,{'content-type':'text/html'});r.end('<title>404</title>');return}const f=q.url.split('?')[0],path=f==='/'?'/index.html':f;try{const body=await readFile(dir+path);r.writeHead(200,{'content-type':types[path.split('.').pop()]??'application/octet-stream','cache-control':'no-cache'});r.end(body)}catch{r.writeHead(404);r.end()}}).listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const url='http://127.0.0.1:'+server.address().port+'/',engine=process.env.BROWSER==='webkit'?'webkit':'chromium',browser=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']}));
const release=async n=>{await writeFile(dir+'/index.html',(await readFile(dir+'/index.html','utf8')).replace(/<title>.*?<\/title>/,'<title>Wersja '+n+'</title>'));await writeFile(dir+'/sw.js',(await readFile(dir+'/sw.js','utf8')).replace(/CACHE="[^"]*"/,'CACHE="veil-test'+n+'"'))};
try{
 const context=await browser.newContext({viewport:{width:430,height:932},isMobile:true,hasTouch:true,acceptDownloads:true}),errors=[];let page=await context.newPage();const watch=p=>{p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(String(e)))};watch(page);
 await context.addInitScript(()=>{if(location.protocol.startsWith('http')&&!localStorage.getItem('veil-settings'))localStorage.setItem('veil-settings','{"walk":false}')});
 await page.goto(url);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);assert.equal(await page.title(),'Veil of the Serpent');assert.equal(await page.getByText('Nowa wersja gry jest gotowa').count(),0);
 const load=async f=>{await page.locator('input[type=file]').setInputFiles(f)},fixture=n=>new URL('./fixtures/'+n+'.json',import.meta.url).pathname,back=()=>page.getByRole('button',{name:'Menu główne'}).click();
 await load(fixture('save-1.0.0-graduate'));await page.getByText('Zapis lokalny').waitFor();await back();await load(fixture('save-1.4.0-graduate5'));await page.getByText('Zapis lokalny').waitFor();await back();
 // Przypomnienie: dwie postacie mają za sobą lata nauki i żadnej kopii.
 await page.getByText('Od ostatniej kopii').waitFor();const wait=page.waitForEvent('download');await page.getByRole('button',{name:'Zapisz kopię'}).click();const copy=await (await wait).path(),packed=JSON.parse(await readFile(copy,'utf8'));assert.equal(packed.format,'veil-saves');assert.equal(packed.players.length,2);await page.getByText('Od ostatniej kopii').waitFor({state:'detached'});
 await load(copy);await page.getByText('Nic nowego do dodania. Już tu były: 2.').waitFor();
 const cut=dir+'/kopia.json';packed.players[0].name='Ktoś Inny';packed.players.push({name:'uszkodzona'});await writeFile(cut,JSON.stringify(packed));await load(cut);await page.getByText('Dodano: 1 postać. Już tu były: 1. Nie udało się odczytać: 1.').waitFor();await page.getByText('Ktoś Inny').first().waitFor();
 // Ustawienia zostają po ponownym otwarciu.
 await page.getByRole('button',{name:'Ustawienia i kopie zapasowe'}).click();await page.getByRole('radio',{name:'Największy'}).click();assert.equal(await page.evaluate(()=>document.documentElement.dataset.text),'largest');await page.reload();assert.equal(await page.evaluate(()=>document.documentElement.dataset.text),'largest');
 // Nowa wersja pobrana w trakcie gry niczego nie zabiera, nawet bez sieci.
 await page.locator('.save > button').first().click();await page.getByText('Zapis lokalny').waitFor();await release(2);await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting);
 assert.equal(await page.title(),'Veil of the Serpent');await context.setOffline(true);await page.getByRole('button',{name:'Mapa'}).last().click();const seen=await page.evaluate(async()=>{const js=[...document.scripts].find(s=>s.src).src,art=[...new Set((await (await fetch(js)).text()).match(/[\w-]+\.webp/g))].slice(0,12);return Promise.all(art.map(async f=>(await fetch('./assets/'+f)).ok))});assert.ok(seen.length>5&&seen.every(Boolean));
 await page.reload();assert.equal(await page.title(),'Veil of the Serpent');await context.setOffline(false);
 await page.getByText('Nowa wersja gry jest gotowa').waitFor();await page.getByRole('button',{name:'Odśwież teraz'}).click();await page.waitForFunction(()=>document.title==='Wersja 2');await page.getByText('Ktoś Inny').first().waitFor();
 // Bez zgody nowa wersja włącza się po zamknięciu gry.
 await release(3);await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting);assert.equal(await page.title(),'Wersja 2');await page.goto('about:blank');await page.close();page=await context.newPage();watch(page);await new Promise(r=>setTimeout(r,500));await page.goto(url);await page.waitForFunction(()=>document.title==='Wersja 3');await page.getByText('Ktoś Inny').first().waitFor();
 // Strona znika z serwera (np. repozytorium staje się prywatne): zainstalowana gra i postacie zostają.
 gone=true;assert.equal(await page.evaluate(async()=>(await fetch('./nie-ma-mnie.txt')).status),404);
 for(const path of ['','','index.html','?z=ikony']){await page.goto('about:blank');await page.goto(url+path);await page.getByText('Ktoś Inny').first().waitFor();await page.evaluate(async()=>{await (await navigator.serviceWorker.getRegistration()).update().catch(()=>{})});assert.ok(await page.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>!!r?.active)))}
 await page.locator('.save > button').first().click();await page.getByText('Zapis lokalny').waitFor();
 // Wersja sprzed 2.0.0 nie umie powiedzieć o aktualizacji, więc nowa włącza się przy następnym otwarciu, bez zamykania gry.
 gone=false;const js=dir+'/assets/'+(await readdir(dir+'/assets')).find(f=>/^index-.*\.js$/.test(f)),code=await readFile(js,'utf8');await writeFile(js,code.replaceAll('controllerchange','nicniewie'));await release(4);const was=await browser.newContext(),stuck=await was.newPage();await stuck.goto(url);await stuck.waitForFunction(()=>navigator.serviceWorker.controller!==null);assert.equal(await stuck.title(),'Wersja 4');
 await writeFile(js,code);await release(5);await stuck.goto(url);assert.equal(await stuck.title(),'Wersja 4');for(let i=0;i<60&&!await stuck.evaluate(async()=>{const k=await caches.keys(),r=await navigator.serviceWorker.getRegistration();return k.length===1&&k[0]==='veil-test5'&&r.active?.state==='activated'});i++)await new Promise(r=>setTimeout(r,250));await stuck.goto(url);assert.equal(await stuck.title(),'Wersja 5');await was.close();
 assert.deepEqual(errors,[]);console.log('PASS '+engine+': waiting update, offline play during an update, refresh on request, update after closing, backup of all characters, merge without overwriting, backup reminder, settings, the site being gone, leaving a version without the update notice.');
}finally{await browser.close();server.close();await rm(dir,{recursive:true,force:true})}
