// Nocny spacer: zaproszenie z ryzykiem, przerwa, powrót po zamknięciu gry, kryjówka, znalezisko, wpadka i kara. Bez sieci.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const engine=process.env.BROWSER==='webkit'?'webkit':'chromium',browser=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']}));
const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await context.newPage(),errors=[];page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(String(e)));
const shot=async name=>{await page.screenshot({path:'/tmp/veil-night-'+name+'-'+engine+'.png'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Szerokość: '+name);assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.walk button')].map(b=>[b.textContent,b.getBoundingClientRect()]).filter(([,r])=>r.width&&(r.width<43.5||r.height<43.5)).map(([t,r])=>t+' '+r.width+'x'+r.height)),[],'Małe przyciski: '+name)};
const sheet=page.locator('.walk-sheet'),act=page.locator('.walk-act'),period=()=>page.locator('.walk-date b').textContent();
/** Idzie do punktu bez czekania na zegar. Patrole stoją, bo ich drogi sprawdza osobny test. */
const ready=()=>page.waitForFunction(()=>!!document.querySelector('.walk canvas')?.walk);
const walkTo=async(x,y)=>{await ready();await page.evaluate(([x,y])=>{const w=document.querySelector('.walk canvas').walk;for(const g of w.s.night?.watch??[])g.wait=1e9;w.tap(x*48,y*48-30);for(let i=0;i<4000&&w.moving&&!w.s.stop;i++)w.update(1/60)},[x,y])};
const load=async(id,name)=>{const save=JSON.parse(await readFile(new URL('./fixtures/save-1.6.0-tournament.json',import.meta.url),'utf8'));Object.assign(save.player,{id,name,location:'dorm',time:save.player.time+3});save.player.school.report=null;await page.locator('input[type=file]').setInputFiles({name:id+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))});await page.locator('.walk canvas').waitFor()};
const sneak=async()=>{await walkTo(29.8,29.4);await sheet.locator('details.night > summary').click();await sheet.getByText('Korytarza pilnuje Filch z latarnią. Grozi: −5 punktów domu.').waitFor();await sheet.getByRole('button',{name:/Wymknij się na korytarz/}).click();await sheet.getByRole('button',{name:/Ruszaj na palcach/}).waitFor()};
await page.goto(process.env.BASE_URL||'http://127.0.0.1:4173/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();
await load('noc1','Nocna Próba');assert.equal(await period(),'Wieczór');await sneak();await shot('przerwa');
// Zamknięcie gry w środku nocy niczego nie psuje: spacer zaczyna się znów przy drzwiach.
await page.reload();await page.locator('.resume').click();await sheet.getByRole('button',{name:/Ruszaj na palcach/}).click();assert.equal(await sheet.count(),0);
await walkTo(34.4,23.5);await page.waitForTimeout(150);await page.getByText('Nikt Cię tu nie widzi.').waitFor();await shot('kryjowka');
await page.getByRole('button',{name:'Przerwa'}).click();await sheet.getByRole('button',{name:/Idź dalej/}).click();
await walkTo(28.5,23.5);await page.getByText('Wróć do pokoju wspólnego.',{exact:true}).waitFor();await shot('znalezisko');await walkTo(26,32.2);await sheet.getByRole('heading',{name:'Wąż z gobelinu'}).first().waitFor();await sheet.getByText(/Nocne znaleziska: 1 z 10/).waitFor();await shot('wynik');assert.equal(await period(),'Poranek');
// Druga postać staje Filchowi na drodze.
await page.reload();await page.getByRole('heading',{name:/Veil of the Serpent/i}).first().waitFor();await load('noc2','Druga Próba');await sneak();await sheet.getByRole('button',{name:/Ruszaj na palcach/}).click();
await ready();await page.evaluate(()=>{const w=document.querySelector('.walk canvas').walk;w.go({x:19.5*48,y:24*48,dir:'up'})});await sheet.getByText(/Światło latarni zatrzymuje się/).waitFor();await sheet.getByText('Kara: −5 punktów domu.').waitFor();await shot('wpadka');
assert.deepEqual(errors,[]);console.log('PASS '+engine+': night walk, visible risk, pause, reload, hiding, find, way back, caught with the announced penalty, offline, no JS errors or overflow.');await browser.close();
