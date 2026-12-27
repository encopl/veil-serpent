// Koniec piątego roku → piąte wakacje → szósty rok, bez sieci. Osobny plik, żeby mógł iść równolegle z pozostałymi.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const engine=process.env.BROWSER==='webkit'?'webkit':'chromium',browser=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']}));
const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await context.newPage(),errors=[];page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(String(e)));
const overflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.game-content')].every(e=>e.scrollWidth<=e.clientWidth)),true);
const shot=async name=>{await page.screenshot({path:'/tmp/veil-y6-'+name+'-'+engine+'.png'});await overflow()};
const tab=n=>page.getByRole('button',{name:n,exact:false}).last().click(),button=n=>page.getByRole('button',{name:n});
const reopen=async()=>{await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.locator('.save > button',{hasNotText:'kopia'}).first().click()};
await page.goto(process.env.BASE_URL||'http://127.0.0.1:4173/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();
await page.locator('input[type=file]').setInputFiles(new URL('./fixtures/save-1.4.0-graduate5.json',import.meta.url).pathname);await page.getByText('Kufry stoją już w holu').waitFor();
await button(/Zakończ rok i jedź do domu/).click();await page.getByText('kopię postaci z końca piątego roku',{exact:false}).scrollIntoViewIfNeeded();await shot('leave');await button(/Wsiądź do pociągu/).click();
await page.getByText('WAKACJE · 1/3').waitFor();await shot('summer-1');await page.locator('.choice').first().click();
// Zamknięcie gry w środku wakacji: ta sama scena i kopia z końca piątego roku na liście.
await page.getByText('WAKACJE · 2/3').waitFor();await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.locator('.save').nth(1).waitFor();assert.equal(await page.getByText('kopia z końca roku').count(),1);await page.locator('.save > button',{hasNotText:'kopia'}).first().click();
await page.getByText('WAKACJE · 2/3').waitFor();await page.locator('.aside img').waitFor();await shot('summer-2');await page.locator('.choice').nth(1).click();await page.getByText('WAKACJE · 3/3').waitFor();await shot('summer-3');await page.locator('.choice').nth(2).click();
await page.getByText('Zaczynasz szósty rok',{exact:false}).waitFor();await page.getByText('Rozdział XI · O jedno krzesło za dużo').waitFor();await shot('return');await button('Rozumiem').click();
// Pierwsze wydarzenie roku.
await page.getByText('Pusta kartka z domu').first().scrollIntoViewIfNeeded();await shot('tobiasz');await button(/Napiszcie do siostry i zapytajcie/).click();await page.getByText('Odpowiedź przychodzi rano',{exact:false}).waitFor();await button('Rozumiem').click();await reopen();
// Rozdział XI zaczyna się pierwszego dnia, a wybór przetrwa ponowne otwarcie gry.
const eleven=page.locator('.quest',{hasText:'O jedno krzesło za dużo'}).first();await eleven.locator('summary').click();await eleven.getByText('liczy łyżki',{exact:false}).waitFor();await eleven.scrollIntoViewIfNeeded();await shot('chapter11');await eleven.getByRole('button',{name:/Zostań na kolacji i patrz/}).click();await page.getByText('Liczysz głowy od prawej',{exact:false}).waitFor();await button('Rozumiem').click();await reopen();await page.getByText('Ten od kogoś innego').first().waitFor();
await page.getByRole('button',{name:'Otwórz plan szkolny'}).click();await page.getByText('ROK VI',{exact:false}).first().waitFor();for(const t of ['Plan','Przedmioty','Egzaminy','Puchar']){await page.getByRole('tab',{name:t}).click();await shot('tab-'+t)}
await page.getByRole('tab',{name:'Egzaminy'}).click();for(const y of ['pierwszego','drugiego','trzeciego','czwartego','piątego'])await page.getByText('Świadectwo '+y+' roku').click();await page.getByText('Świadectwo piątego roku').scrollIntoViewIfNeeded();await shot('certificates');
await tab('Magia');await page.getByRole('tab',{name:'Wszystkie'}).click();const row=page.locator('.spell',{hasText:'Protego Horribilis'}).first();await row.locator('.spell-toggle').click();await row.getByText('Szósty rok.',{exact:false}).first().scrollIntoViewIfNeeded();await shot('horribilis');
// Kopia z końca piątego roku pozostaje osobną, grywalną postacią.
await page.reload();await page.locator('.save > button',{hasText:'kopia'}).click();await page.getByText('Kufry stoją już w holu').waitFor();assert.deepEqual(errors,[]);
console.log('PASS '+engine+': end of the fifth year, saved copy, interrupted fifth summer, sixth year, first event, chapter XI, school tabs, five certificates, spellbook, offline, no JS errors or horizontal overflow.');await browser.close();
