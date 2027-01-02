// Koniec trzeciego roku → trzecie wakacje → czwarty rok, bez sieci. Osobny plik, żeby mógł iść równolegle z pozostałymi.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const engine=process.env.BROWSER==='webkit'?'webkit':'chromium',browser=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']}));
const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await context.newPage(),errors=[];page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(String(e)));
await context.addInitScript(()=>{if(!localStorage.getItem('veil-settings'))localStorage.setItem('veil-settings','{"walk":false}')});
const overflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.game-content')].every(e=>e.scrollWidth<=e.clientWidth)),true);
const shot=async name=>{await page.screenshot({path:'/tmp/veil-y4-'+name+'-'+engine+'.png'});await overflow()};
const tab=n=>page.getByRole('button',{name:n,exact:false}).last().click(),button=n=>page.getByRole('button',{name:n});
const reopen=async()=>{await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.locator('.save > button',{hasNotText:'kopia'}).first().click()};
await page.goto(process.env.BASE_URL||'http://127.0.0.1:4173/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();
await page.locator('input[type=file]').setInputFiles(new URL('./fixtures/save-1.2.0-graduate3.json',import.meta.url).pathname);await page.getByText('Kufry stoją już w holu').waitFor();
await button(/Zakończ rok i jedź do domu/).click();await page.getByText('kopię postaci z końca trzeciego roku',{exact:false}).scrollIntoViewIfNeeded();await shot('leave');await button(/Wsiądź do pociągu/).click();
await page.getByText('WAKACJE · 1/3').waitFor();await shot('summer-1');await page.locator('.choice').first().click();
// Zamknięcie gry w środku wakacji: ta sama scena i kopia z końca trzeciego roku na liście.
await page.getByText('WAKACJE · 2/3').waitFor();await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.getByText('Kopie z końca roku (1)').click();await page.locator('.save').nth(1).waitFor();assert.equal(await page.getByText('kopia z końca roku').count(),1);await page.locator('.save > button',{hasNotText:'kopia'}).first().click();
await page.getByText('WAKACJE · 2/3').waitFor();await page.locator('.aside img').waitFor();await shot('summer-2');await page.locator('.choice').nth(1).click();await page.getByText('WAKACJE · 3/3').waitFor();await shot('summer-3');await page.locator('.choice').nth(2).click();
await page.getByText('Zaczynasz czwarty rok',{exact:false}).waitFor();await page.getByText('Rozdział VII · Dziura po imieniu').waitFor();await shot('return');await button('Rozumiem').click();
// Pierwsze wydarzenie roku, z nowym chłopcem za kufrem.
await page.getByText('Ktoś za kufrem').first().scrollIntoViewIfNeeded();await shot('jasper');await button(/Usiądź przed kufrem i przedstaw się/).click();await page.getByText('Wystawia rękę',{exact:false}).waitFor();await button('Rozumiem').click();await reopen();
// Rozdział VII zaczyna się pierwszego dnia, a wybór przetrwa ponowne otwarcie gry.
const seven=page.locator('.quest',{hasText:'Dziura po imieniu'}).first();await seven.locator('summary').click();await seven.getByText('w liście są dziury',{exact:false}).waitFor();await seven.scrollIntoViewIfNeeded();await shot('chapter7');await seven.getByRole('button',{name:/Pozbieraj imiona i oddaj je/}).click();await page.getByText('Pasowało',{exact:false}).waitFor();await button('Rozumiem').click();await reopen();await page.getByText('od miesiąca: październik',{exact:false}).first().waitFor();
await page.getByRole('button',{name:'Otwórz plan szkolny'}).click();await page.getByText('ROK IV',{exact:false}).first().waitFor();for(const t of ['Plan','Przedmioty','Egzaminy','Puchar']){await page.getByRole('tab',{name:t}).click();await shot('tab-'+t)}
await page.getByRole('tab',{name:'Egzaminy'}).click();for(const y of ['pierwszego','drugiego','trzeciego'])await page.getByText('Świadectwo '+y+' roku').click();await page.getByText('Świadectwo trzeciego roku').scrollIntoViewIfNeeded();await shot('certificates');
await tab('Magia');await page.getByRole('tab',{name:'Wszystkie'}).click();const row=page.locator('.spell',{hasText:'Protego Maxima'}).first();await row.locator('.spell-toggle').click();await row.getByText('Czwarty rok.',{exact:false}).first().scrollIntoViewIfNeeded();await shot('maxima');
// Kopia z końca trzeciego roku pozostaje osobną, grywalną postacią.
await page.reload();await page.getByText('Kopie z końca roku (1)').click();await page.locator('.save > button',{hasText:'kopia'}).click();await page.getByText('Kufry stoją już w holu').waitFor();assert.deepEqual(errors,[]);
console.log('PASS '+engine+': end of the third year, saved copy, interrupted third summer, fourth year, first event, chapter VII, school tabs, three certificates, spellbook, offline, no JS errors or horizontal overflow.');await browser.close();
