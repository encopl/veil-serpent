// Koniec czwartego roku → czwarte wakacje → piąty rok, bez sieci. Osobny plik, żeby mógł iść równolegle z pozostałymi.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const engine=process.env.BROWSER==='webkit'?'webkit':'chromium',browser=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']}));
const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await context.newPage(),errors=[];page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(String(e)));
await context.addInitScript(()=>{if(!localStorage.getItem('veil-settings'))localStorage.setItem('veil-settings','{"walk":false}')});
const overflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.game-content')].every(e=>e.scrollWidth<=e.clientWidth)),true);
const shot=async name=>{await page.screenshot({path:'/tmp/veil-y5-'+name+'-'+engine+'.png'});await overflow()};
const tab=n=>page.getByRole('button',{name:n,exact:false}).last().click(),button=n=>page.getByRole('button',{name:n});
const reopen=async()=>{await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.locator('.save > button',{hasNotText:'kopia'}).first().click()};
await page.goto(process.env.BASE_URL||'http://127.0.0.1:4173/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();
await page.locator('input[type=file]').setInputFiles(new URL('./fixtures/save-1.3.0-graduate4.json',import.meta.url).pathname);await page.getByText('Kufry stoją już w holu').waitFor();
await button(/Zakończ rok i jedź do domu/).click();await page.getByText('kopię postaci z końca czwartego roku',{exact:false}).scrollIntoViewIfNeeded();await shot('leave');await button(/Wsiądź do pociągu/).click();
await page.getByText('WAKACJE · 1/3').waitFor();await shot('summer-1');await page.locator('.choice').first().click();
// Zamknięcie gry w środku wakacji: ta sama scena i kopia z końca czwartego roku na liście.
await page.getByText('WAKACJE · 2/3').waitFor();await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.getByText('Kopie z końca roku (1)').click();await page.locator('.save').nth(1).waitFor();assert.equal(await page.getByText('kopia z końca roku').count(),1);await page.locator('.save > button',{hasNotText:'kopia'}).first().click();
await page.getByText('WAKACJE · 2/3').waitFor();await page.locator('.aside img').waitFor();await shot('summer-2');await page.locator('.choice').nth(1).click();await page.getByText('WAKACJE · 3/3').waitFor();await shot('summer-3');await page.locator('.choice').nth(2).click();
await page.getByText('Zaczynasz piąty rok',{exact:false}).waitFor();await page.getByText('Rozdział IX · Wypalone miejsce').waitFor();await shot('return');await button('Rozumiem').click();
// Pierwsze wydarzenie roku.
await page.getByText('Kufer pod sufitem').first().scrollIntoViewIfNeeded();await shot('posy');await button(/Usiądźcie pod nim i poczekajcie/).click();await page.getByText('Gracie we troje w karty',{exact:false}).waitFor();await button('Rozumiem').click();await reopen();
// Rozdział IX zaczyna się pierwszego dnia, a wybór przetrwa ponowne otwarcie gry.
const nine=page.locator('.quest',{hasText:'Wypalone miejsce'}).first();await nine.locator('summary').click();await nine.getByText('Szara sowa siada na dzbanku',{exact:false}).waitFor();await nine.scrollIntoViewIfNeeded();await shot('chapter9');await nine.getByRole('button',{name:/Kogo wypalono, zanim skończył/}).click();await page.getByText('odpowiada Draco natychmiast',{exact:false}).waitFor();await button('Rozumiem').click();await reopen();await page.getByText('Dwoje dzieci, jedno imię').first().waitFor();
await page.getByRole('button',{name:'Otwórz plan szkolny'}).click();await page.getByText('ROK V',{exact:false}).first().waitFor();for(const t of ['Plan','Przedmioty','Egzaminy','Puchar']){await page.getByRole('tab',{name:t}).click();await shot('tab-'+t)}
await page.getByRole('tab',{name:'Egzaminy'}).click();for(const y of ['pierwszego','drugiego','trzeciego','czwartego'])await page.getByText('Świadectwo '+y+' roku').click();await page.getByText('Świadectwo czwartego roku').scrollIntoViewIfNeeded();await shot('certificates');
await tab('Magia');await page.getByRole('tab',{name:'Wszystkie'}).click();const row=page.locator('.spell',{hasText:'Salvio Hexia'}).first();await row.locator('.spell-toggle').click();await row.getByText('Piąty rok.',{exact:false}).first().scrollIntoViewIfNeeded();await shot('salvio');
// Kopia z końca czwartego roku pozostaje osobną, grywalną postacią.
await page.reload();await page.getByText('Kopie z końca roku (1)').click();await page.locator('.save > button',{hasText:'kopia'}).click();await page.getByText('Kufry stoją już w holu').waitFor();assert.deepEqual(errors,[]);
console.log('PASS '+engine+': end of the fourth year, saved copy, interrupted fourth summer, fifth year, first event, chapter IX, school tabs, four certificates, spellbook, offline, no JS errors or horizontal overflow.');await browser.close();
