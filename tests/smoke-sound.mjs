// Dźwięk: domyślnie cisza i żadnego silnika audio, po włączeniu efekty i tło bez sieci, po wyłączeniu wszystko zamknięte.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const engine=process.env.BROWSER==='webkit'?'webkit':'chromium',url=process.env.BASE_URL||'http://127.0.0.1:4173/';
const browser=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']}));
try{
 const context=await browser.newContext({viewport:{width:430,height:932},isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[],asked=[];page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>asked.push(r.url()));
 await context.addInitScript(()=>{if(!localStorage.getItem('veil-settings'))localStorage.setItem('veil-settings','{"walk":false}')});
 await page.addInitScript(()=>{const w=window;w.heard={contexts:[],starts:[]};const Base=w.AudioContext;w.AudioContext=class extends Base{constructor(...a){super(...a);w.heard.contexts.push(this)}};const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){w.heard.starts.push({loop:this.loop,seconds:this.buffer.duration});return start.apply(this,a)}});
 const heard=()=>page.evaluate(()=>({contexts:window.heard.contexts.map(c=>c.state),starts:window.heard.starts})),menu=()=>page.getByRole('button',{name:'Menu główne'}).click(),setting=()=>page.getByRole('checkbox',{name:/^Dźwięk/});
 const settings=async()=>{await page.getByRole('button',{name:'Ustawienia i kopie zapasowe'}).click();await setting().waitFor()};
 await page.goto(url);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await page.locator('input[type=file]').setInputFiles(new URL('./fixtures/save-1.0.0-graduate.json',import.meta.url).pathname);await page.getByText('Zapis lokalny').waitFor();
 await menu();await settings();assert.equal(await setting().isChecked(),false);assert.deepEqual((await heard()).contexts,[]);
 await context.setOffline(true);asked.length=0;await setting().check();await page.waitForFunction(()=>window.heard.contexts[0]?.state==='running');assert.equal((await heard()).starts.length,1);
 await page.getByRole('button',{name:'Wstecz'}).first().click();await page.locator('.save > button').first().click();await page.waitForFunction(()=>window.heard.starts.some(s=>s.loop));
 // Przejście do pokoju wspólnego zmienia tło, a zapętlone fale mają po kilka sekund.
 const before=(await heard()).starts.filter(s=>s.loop).length;await page.getByRole('button',{name:'Mapa'}).last().click();await page.getByRole('button',{name:/Pokój wspólny/}).click();await page.waitForFunction(n=>window.heard.starts.filter(s=>s.loop).length>n,before);assert.ok((await heard()).starts.filter(s=>s.loop).every(s=>s.seconds>5));
 await menu();await settings();await setting().uncheck();await page.waitForFunction(()=>window.heard.contexts.every(c=>c.state==='closed'));
 const quiet=(await heard()).starts.length;await page.getByRole('button',{name:'Wstecz'}).first().click();await page.locator('.save > button').first().click();await page.getByRole('button',{name:'Mapa'}).last().click();await page.waitForTimeout(300);const end=await heard();assert.equal(end.starts.length,quiet);assert.equal(end.contexts.length,1);
 assert.deepEqual(asked.filter(u=>/\.(mp3|ogg|wav|m4a|aac)/.test(u)),[]);assert.deepEqual(errors,[]);
 console.log('PASS '+engine+': silent by default, effects and ambience offline, engine closed when turned off');
}finally{await browser.close()}
