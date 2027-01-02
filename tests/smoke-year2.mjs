// Koniec pierwszego roku → wakacje → pierwsza lekcja drugiego roku, bez sieci. Osobny plik, żeby mógł iść równolegle z smoke.mjs.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const engine=process.env.BROWSER==='webkit'?'webkit':'chromium',browser=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']}));
const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await context.newPage(),errors=[];page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(String(e)));
await context.addInitScript(()=>{if(!localStorage.getItem('veil-settings'))localStorage.setItem('veil-settings','{"walk":false}')});
const overflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.game-content')].every(e=>e.scrollWidth<=e.clientWidth)),true);
const shot=async name=>{await page.screenshot({path:'/tmp/veil-y2-'+name+'-'+engine+'.png'});await overflow()};
const tab=n=>page.getByRole('button',{name:n,exact:false}).last().click(),button=n=>page.getByRole('button',{name:n});
const reopen=async()=>{await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.locator('.save > button',{hasNotText:'kopia'}).first().click()};
await page.goto(process.env.BASE_URL||'http://127.0.0.1:4173/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();
await page.locator('input[type=file]').setInputFiles(new URL('./fixtures/save-1.0.0-graduate.json',import.meta.url).pathname);await page.getByText('Kufry stoją już w holu').waitFor();
// Wyjazd wymaga dwóch dotknięć i pokazuje, co przepada.
await button(/Zakończ rok i jedź do domu/).click();await page.getByText('Jedzie z Tobą').scrollIntoViewIfNeeded();await shot('leave');await button('Jeszcze zostaję').click();await button(/Zakończ rok i jedź do domu/).click();await button(/Wsiądź do pociągu/).click();
await page.getByText('WAKACJE · 1/3').waitFor();await shot('summer-1');await page.locator('.choice').first().click();await page.getByText('WAKACJE · 2/3').waitFor();
// Zamknięcie gry w środku wakacji: ta sama scena, a na liście jest kopia z końca roku.
await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.getByText('Kopie z końca roku (1)').click();await page.locator('.save').nth(1).waitFor();assert.equal(await page.getByText('kopia z końca roku').count(),1);await shot('slots');await page.locator('.save > button',{hasNotText:'kopia'}).first().click();
await page.getByText('WAKACJE · 2/3').waitFor();await page.locator('.aside img').waitFor();await shot('summer-2');await page.locator('.choice').nth(1).click();await page.getByText('WAKACJE · 3/3').waitFor();await shot('summer-3');await page.locator('.choice').nth(2).click();
await page.getByText('Rok II',{exact:false}).first().waitFor();await shot('return');await button('Rozumiem').click();
await tab('Mapa');await button(/Sala Zaklęć/).click();await page.getByRole('button',{name:'Otwórz plan szkolny'}).click();await button(/Weź udział: Zaklęcia/).click();await shot('lesson');await page.locator('.choice:enabled').first().click();await button(/Zrób to samodzielnie/).click();await page.getByText('Rozepnij nad ławką tarczę').scrollIntoViewIfNeeded();await shot('trick');await button(/Rozepnij nad ławką tarczę/).click();await page.getByText('Zaklęcie załatwiło ten krok.',{exact:false}).waitFor();await reopen();
for(let i=0;i<30&&!await button(/Zakończ lekcję/).isVisible();i++)await page.locator('.choice:enabled').first().click();await shot('lesson-end');await button(/Zakończ lekcję/).click();await button('Rozumiem').click();await reopen();
await page.getByRole('button',{name:'Otwórz plan szkolny'}).click();for(const t of ['Plan','Przedmioty','Egzaminy','Puchar']){await page.getByRole('tab',{name:t}).click();await shot('tab-'+t)}
await tab('Magia');await page.getByRole('tab',{name:'Wszystkie'}).click();const row=page.locator('.spell',{hasText:'Expecto Patronum'}).first();await row.locator('.spell-toggle').click();await row.scrollIntoViewIfNeeded();await shot('patronum');
await page.getByRole('button',{name:'Otwórz plan szkolny'}).click();await page.getByRole('tab',{name:'Egzaminy'}).click();await page.getByText('Świadectwo pierwszego roku').click();await page.getByText('Świadectwo pierwszego roku').scrollIntoViewIfNeeded();await shot('certificate');
// Rozdział III: stoi na początku Wielkiej Sali, ma własną etykietę i przechodzi do następnej sceny, która czeka na swój miesiąc.
await tab('Mapa');await button(/Wielka Sala/).click();await page.getByText('Rozdział III · Cztery oddechy').waitFor();const chapter=page.locator('.school-event.quest').first();await chapter.getByText('NOWY ROZDZIAŁ').waitFor();await chapter.locator('summary').click();await chapter.scrollIntoViewIfNeeded();await shot('chapter');
await chapter.locator('.choice:enabled').first().click();await page.getByText('ROZDZIAŁ · SCENA 2').waitFor();await page.getByText('Dalszy ciąg od miesiąca',{exact:false}).first().scrollIntoViewIfNeeded();await shot('chapter-later');await reopen();await page.getByText('ROZDZIAŁ · SCENA 2').waitFor();
// Kopia z końca roku pozostaje osobną, grywalną postacią.
await page.reload();await page.getByText('Kopie z końca roku (1)').click();await page.locator('.save > button',{hasText:'kopia'}).click();await page.getByText('Kufry stoją już w holu').waitFor();assert.deepEqual(errors,[]);
console.log('PASS '+engine+': end of the first year, saved copy, summer, interrupted summer, second-year lesson with a known spell, school tabs, spellbook, certificate, chapter III, offline, no JS errors or horizontal overflow.');await browser.close();
