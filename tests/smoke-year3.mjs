// Koniec drugiego roku → drugie wakacje → trzeci rok, bez sieci. Osobny plik, żeby mógł iść równolegle z pozostałymi.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const engine=process.env.BROWSER==='webkit'?'webkit':'chromium',browser=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']}));
const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await context.newPage(),errors=[];page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(String(e)));
await context.addInitScript(()=>{if(!localStorage.getItem('veil-settings'))localStorage.setItem('veil-settings','{"walk":false}')});
const overflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.game-content')].every(e=>e.scrollWidth<=e.clientWidth)),true);
const shot=async name=>{await page.screenshot({path:'/tmp/veil-y3-'+name+'-'+engine+'.png'});await overflow()};
const tab=n=>page.getByRole('button',{name:n,exact:false}).last().click(),button=n=>page.getByRole('button',{name:n});
const reopen=async()=>{await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.locator('.save > button',{hasNotText:'kopia'}).first().click()};
await page.goto(process.env.BASE_URL||'http://127.0.0.1:4173/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();
await page.locator('input[type=file]').setInputFiles(new URL('./fixtures/save-1.1.0-graduate2.json',import.meta.url).pathname);await page.getByText('Kufry stoją już w holu').waitFor();
await button(/Zakończ rok i jedź do domu/).click();await page.getByText('kopię postaci z końca drugiego roku',{exact:false}).scrollIntoViewIfNeeded();await shot('leave');await button(/Wsiądź do pociągu/).click();
await page.getByText('WAKACJE · 1/3').waitFor();await shot('summer-1');await page.locator('.choice').first().click();
// Zamknięcie gry w środku wakacji: ta sama scena i kopia z końca drugiego roku na liście.
await page.getByText('WAKACJE · 2/3').waitFor();await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.getByText('Kopie z końca roku (1)').click();await page.locator('.save').nth(1).waitFor();assert.equal(await page.getByText('kopia z końca roku').count(),1);await page.locator('.save > button',{hasNotText:'kopia'}).first().click();
await page.getByText('WAKACJE · 2/3').waitFor();await page.locator('.aside img').waitFor();await shot('summer-2');await page.locator('.choice').nth(1).click();await page.getByText('WAKACJE · 3/3').waitFor();await shot('summer-3');await page.locator('.choice').nth(2).click();
await page.getByText('Zaczynasz trzeci rok',{exact:false}).waitFor();await page.getByText('Rozdział V · Izba Pożegnań').waitFor();await shot('return');await button('Rozumiem').click();
// Pierwsze wydarzenie roku.
await page.getByText('Kufer większy od właścicielki').first().scrollIntoViewIfNeeded();await shot('nell');await button(/Zaprowadź ją pod same drzwi/).click();await page.getByText('Trasa zajmuje trzy razy dłużej',{exact:false}).waitFor();await button('Rozumiem').click();await reopen();
// Rozdział V zaczyna się pierwszego dnia, a wybór przetrwa ponowne otwarcie gry.
await page.getByText('Zdanie w pół słowa').first().waitFor();await page.getByText('Zdanie w pół słowa').first().scrollIntoViewIfNeeded();await shot('chapter-5');
await page.getByRole('button',{name:'Otwórz plan szkolny'}).click();await page.getByText('ROK III',{exact:false}).first().waitFor();for(const t of ['Plan','Przedmioty','Egzaminy','Puchar']){await page.getByRole('tab',{name:t}).click();await shot('tab-'+t)}
await page.getByRole('tab',{name:'Egzaminy'}).click();for(const y of ['pierwszego','drugiego'])await page.getByText('Świadectwo '+y+' roku').click();await page.getByText('Świadectwo drugiego roku').scrollIntoViewIfNeeded();await shot('certificates');
await tab('Magia');await page.getByRole('tab',{name:'Wszystkie'}).click();const row=page.locator('.spell',{hasText:'Vulnera Sanentur'}).first();await row.locator('.spell-toggle').click();await row.getByText('Trzeci rok.',{exact:false}).first().scrollIntoViewIfNeeded();await shot('vulnera');
// Kopia z końca drugiego roku pozostaje osobną, grywalną postacią.
await page.reload();await page.getByText('Kopie z końca roku (1)').click();await page.locator('.save > button',{hasText:'kopia'}).click();await page.getByText('Kufry stoją już w holu').waitFor();assert.deepEqual(errors,[]);
console.log('PASS '+engine+': end of the second year, saved copy, interrupted second summer, third year, first event, school tabs, both certificates, spellbook, offline, no JS errors or horizontal overflow.');await browser.close();
