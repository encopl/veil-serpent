// Turniej szóstego roku na ekranie telefonu: styl rywala, zapowiedź planu, koncentracja, przerwana walka i analiza. Bez sieci.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const engine=process.env.BROWSER==='webkit'?'webkit':'chromium',browser=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']}));
const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await context.newPage(),errors=[];page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(String(e)));
const shot=async name=>{await page.screenshot({path:'/tmp/veil-duel-'+name+'-'+engine+'.png'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.game-content')].every(e=>e.scrollWidth<=e.clientWidth)),true)};
// Widok z listą ruchów zostaje w ustawieniach. Arenę sprawdza smoke-arena.
await page.addInitScript(()=>{if(!localStorage.getItem('veil-settings'))localStorage.setItem('veil-settings','{"arena":false,"walk":false}')});
await page.goto(process.env.BASE_URL||'http://127.0.0.1:4173/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();
await page.locator('input[type=file]').setInputFiles(new URL('./fixtures/save-1.6.0-tournament.json',import.meta.url).pathname);
const enter=page.getByRole('button',{name:/Stań do walki: Hagrid/});await enter.scrollIntoViewIfNeeded();await page.getByText('Rok VI: strategia',{exact:false}).waitFor();await shot('tournament');await enter.click();
await page.getByRole('heading',{name:'Hagrid'}).waitFor();await page.locator('.rival summary').click();await page.getByText('Długo się zasłania',{exact:false}).waitFor();await shot('rival');
const move=n=>page.locator('.move:not([disabled])',{has:page.locator('b',{hasText:n})}).first();
await page.locator('.move em span').first().scrollIntoViewIfNeeded();await shot('focus');
// Trzy osłony w sześciu ruchach to nawyk, który Hagrid zauważa.
for(const n of ['Protego','Diffindo','Protego','Depulso','Protego','Protego']){if(await page.locator('.plan').count())break;await move(n).click()}
await page.locator('.plan').waitFor();await page.locator('.plan').scrollIntoViewIfNeeded();const plan=await page.locator('.plan').textContent();await shot('plan');
// Zamknięcie gry w środku walki nie gubi planu.
await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.locator('.save > button').first().click();assert.equal(await page.locator('.plan').textContent(),plan);
let rest=false;for(let i=0;i<60&&await page.locator('.battle-log').count();i++){if(!rest&&await page.locator('.intent.rest').count()){rest=true;await page.locator('.intent').scrollIntoViewIfNeeded();await shot('rest')}
 for(const n of [['Diffindo','Glacius','Depulso'][i%3],'Skupienie'])if(await move(n).count()){await move(n).click();break}}
const review=page.locator('.duel-review');await review.waitFor();await review.scrollIntoViewIfNeeded();await shot('review');await page.getByRole('button',{name:'Zamknij analizę'}).click();assert.equal(await review.count(),0);
assert.deepEqual(errors,[]);console.log('PASS '+engine+': rival style, announced plan, focus cost, interrupted duel'+(rest?', rest':'')+', review, offline, no JS errors or horizontal overflow.');await browser.close();
