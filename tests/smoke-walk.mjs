// Spacer 2D na ekranie telefonu: drążek, dotknięcie, drzwi, questy, wynik czynności, mapa, lista i wyłączenie. Bez sieci.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const engine=process.env.BROWSER==='webkit'?'webkit':'chromium',browser=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']}));
const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await context.newPage(),errors=[];page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(String(e)));
const shot=async name=>{await page.screenshot({path:'/tmp/veil-walk-'+name+'-'+engine+'.png'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.walk-sheet,.walk')].every(e=>e.scrollWidth<=e.clientWidth+1)),true,'Szerokość: '+name);assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.walk button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.width<44||r.height<44)}).map(b=>b.textContent)),[],'Małe przyciski: '+name)};
const sheet=page.locator('.walk-sheet'),act=page.locator('.walk-act'),place=page.locator('.walk-place > b'),hint=page.locator('.walk-place small'),close=()=>sheet.getByRole('button',{name:'Zamknij',exact:true}).click();
/** Nazwa miejsca w nagłówku. Przejście przez drzwi czeka na zapis postaci. */
const inside=name=>page.waitForFunction(n=>document.querySelector('.walk-place > b')?.textContent===n,name);
/** Dotyka punktu na planie, jeśli widać go na ekranie, a dalszą drogę przechodzi bez czekania na zegar. */
const walkTo=async(x,y)=>{await page.evaluate(([x,y])=>{const w=document.querySelector('.walk canvas').walk;w.tap(x*48,y*48-30);for(let i=0;i<4000&&w.moving&&!w.s.stop;i++)w.update(1/60);w.cam={x:w.me.x,y:w.me.y-34}},[x,y]);await page.waitForTimeout(80)};
await page.goto(process.env.BASE_URL||'http://127.0.0.1:4173/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();
// Nowa postać zaczyna w Wielkiej Sali, a pierwsza scena czeka przy stole nauczycielskim.
await page.getByRole('button',{name:/Rozpocznij nową historię/}).click();await page.getByPlaceholder('np. Rowan Ashford').fill('Próba Spaceru');await page.getByRole('button',{name:/^Dalej/}).click();await page.getByRole('button',{name:/Hufflepuff/}).click();await page.getByRole('button',{name:/^Dalej/}).click();await page.getByRole('button',{name:/Przekrocz bramy/}).click();
await page.locator('.walk canvas').waitFor();await inside('Wielka Sala');assert.match(await hint.textContent(),/Lupinem/);await shot('start');
// Drążek: przeciągnięcie palcem rusza postać.
const where=()=>page.evaluate(()=>{const m=document.querySelector('.walk canvas').walk.me;return [m.x,m.y]}),from=await where();
await page.mouse.move(110,560);await page.mouse.down();await page.mouse.move(110,500,{steps:5});await page.waitForTimeout(500);assert.equal(await page.locator('.walk-stick').isVisible(),true);await page.mouse.up();assert.ok((await where())[1]<from[1]-25);assert.equal(await page.locator('.walk-stick').isVisible(),false);
// Prawdziwe dotknięcie ekranu też prowadzi.
const mid=await where();await page.waitForTimeout(500);await page.touchscreen.tap(196,300);await page.waitForTimeout(700);assert.ok((await where())[1]<mid[1]-25);
await walkTo(8,8.5);await sheet.getByRole('heading',{name:'Przybycie do Hogwartu'}).waitFor();await shot('scena');await sheet.getByRole('button',{name:/Przyjmij prośbę/}).click();await sheet.getByRole('heading',{name:'Przybycie do Hogwartu'}).waitFor({state:'detached'});await close();assert.equal(await sheet.count(),0);
// Do biblioteki na piechotę: miejsce zmienia się samo.
await walkTo(33.2,13.4);await inside('Biblioteka');await sheet.getByRole('heading',{name:'Zaginiona księga'}).waitFor();await close();
// Zamknięte drzwi podają powód, otwarte prowadzą do osobnej sali i z powrotem pod te same drzwi.
await walkTo(31.9,46.9);await sheet.getByText('Zamknięte. Odkryj przejście.').waitFor();await close();
await walkTo(26,23.3);await inside('Sala Zaklęć');await page.waitForTimeout(500);await shot('klasa');await walkTo(56.2,10.4);await sheet.locator('.walk-talk').waitFor();await close();await walkTo(58,16.4);await inside('Korytarz');assert.equal(await hint.textContent(),'Sala Zaklęć');await shot('korytarz');
// Mapa działa jak dotąd i stawia postać przy wejściu. Zamknięcie gry niczego nie gubi.
await page.getByRole('button',{name:/^◈/}).click();await page.getByRole('button',{name:/Pokój wspólny/}).click();await inside('Pokój wspólny');await shot('pokoj');await page.reload();await page.locator('.resume').click();await inside('Pokój wspólny');
await walkTo(32.7,31.2);const period=await page.locator('.walk-date b').textContent();await sheet.getByRole('button',{name:/Odpocznij/}).click();await page.waitForFunction(was=>document.querySelector('.walk-date b').textContent!==was,period);await close();
// Starszy zapis: wynik czynności otwiera się sam, questy stoją przy osobach, a lista ma wszystko.
await page.getByRole('button',{name:'Menu główne'}).click();await page.locator('input[type=file]').setInputFiles(new URL('./fixtures/save-1.6.0-tournament.json',import.meta.url).pathname);await sheet.getByText('Ćwiczenia: Eliksiry').waitFor();await sheet.getByRole('button',{name:'Rozumiem'}).click();await page.waitForFunction(()=>!document.querySelector('.walk-sheet'));
await walkTo(28,46.3);await sheet.getByRole('button',{name:/Stań do walki: Hagrid/}).waitFor();await close();
// Lochy, szklarnie i krypta: wejście drzwiami, kociołek, otwarcie gry w środku i wyjście na Dziedziniec.
await page.getByRole('button',{name:/^◈/}).click();await page.getByRole('button',{name:/Sala Eliksirów/}).click();await inside('Sala Eliksirów');await walkTo(77.8,12.2);await sheet.getByRole('heading',{name:'Kociołek',exact:true}).first().waitFor();await shot('kociolek');await close();await walkTo(80,16.4);await inside('Korytarz');
await walkTo(7.5,38.3);await inside('Szklarnie');await page.reload();await page.locator('.resume').click();await inside('Szklarnie');await page.waitForTimeout(400);await shot('szklarnie');await walkTo(58,39.4);await inside('Dziedziniec');
await walkTo(31.9,46.9);await inside('Krypta pod wieżą');await page.waitForTimeout(500);await shot('krypta');await walkTo(80,39.4);await inside('Dziedziniec');
const quest=await page.evaluate(()=>{const w=document.querySelector('.walk canvas').walk,n=w.folk.find(n=>n.quest&&n.at==='library');return n&&[n.x/48,n.y/48]});assert.ok(quest);await walkTo(33,14);if(await sheet.count())await close();await walkTo(quest[0],quest[1]);await sheet.locator('.quest').first().waitFor();const offer=sheet.locator('details.quest:not([open]) > summary').first();if(await offer.count())await offer.click();await shot('quest');await sheet.locator('.quest .choice:not([disabled])').first().click();await sheet.waitFor();await shot('wynik');for(let i=0;i<3&&await sheet.count();i++)await close();
await page.getByRole('button',{name:'Lumos'}).click();assert.equal(await page.getByRole('button',{name:'Lumos'}).getAttribute('aria-pressed'),'true');
await page.getByRole('button',{name:'Lista'}).click();await shot('lista');await sheet.getByRole('button',{name:/Wyłącz spacer/}).click();await page.getByRole('button',{name:/Przejdź do innej lokalizacji/}).waitFor();assert.equal(await page.locator('.walk').count(),0);
assert.deepEqual(errors,[]);console.log('PASS '+engine+': castle walk, stick, tap, scene, doors, classroom, dungeon, greenhouse, crypt, map, reload, rest, report, quest at a person, list, switch off, offline, no JS errors or overflow.');await browser.close();
