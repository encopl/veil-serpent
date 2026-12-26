import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const engine=process.env.BROWSER==='webkit'?'webkit':'chromium';const browser=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']}));
const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2});
const page=await context.newPage();page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(String(e)));
const baseURL=process.env.BASE_URL||'http://127.0.0.1:4173/';await page.goto(baseURL);await page.getByText('Nie masz jeszcze żadnego czarodzieja.').waitFor();
await page.screenshot({path:'/tmp/veil-home-'+engine+'.png'});await page.getByRole('button',{name:'Rozpocznij nową historię'}).click();await page.getByPlaceholder('np. Rowan Ashford').fill('Rowan Ashford');
await page.getByRole('button',{name:'Dalej'}).click();await page.getByRole('button',{name:/Ravenclaw/}).click();await page.getByRole('button',{name:'Dalej'}).click();await page.getByRole('button',{name:/Przekrocz bramy/}).click();
await page.getByRole('button',{name:/Przyjmij prośbę/}).click();
async function travel(name){await page.getByRole('button',{name:'Mapa',exact:false}).last().click();await page.getByRole('button',{name:new RegExp(name)}).click()}
await travel('Biblioteka');await page.getByRole('button',{name:/Pomóż Mirze/}).click();await travel('Dziedziniec');await page.getByRole('button',{name:/Otwórz ukryte przejście/}).click();await travel('Krypta pod wieżą');await page.getByRole('button',{name:/Zawiadom Rooka/}).click();await page.getByRole('button',{name:/Odtwórz wzór pieczęci/}).click();await page.getByText('Rozdział I ukończony').waitFor();await page.getByText('Zapisano lokalnie').waitFor();
await page.getByRole('button',{name:/Rozpocznij rozdział II/}).click();await travel('Wielka Sala');await page.getByRole('button',{name:/Powiedz, co naprawdę wiesz/}).click();await travel('Pokój wspólny');await page.getByRole('button',{name:/Porównaj źródła/}).click();await travel('Biblioteka');await page.getByRole('button',{name:/Poproś Mirę o pomoc/}).click();await travel('Krypta pod wieżą');await page.getByRole('button',{name:/Napraw rejestr/}).click();await page.getByRole('button',{name:/Powierz odkrycie Mirze/}).click();await page.getByText('Rozdział II ukończony').waitFor();await page.getByText('Zapisano lokalnie').waitFor();await page.screenshot({path:'/tmp/veil-game-'+engine+'.png'});
await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();await page.getByRole('button',{name:/Rowan Ashford Ravenclaw/}).click();await page.getByText('Rozdział II ukończony').waitFor();
await page.getByRole('button',{name:'Postać',exact:false}).last().click();const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Eksportuj kopię zapasową'}).click();const download=await downloadPromise;const path=await download.path();assert.ok(path);await page.getByRole('button',{name:'Menu główne'}).click();await page.locator('input[type=file]').setInputFiles(path);await page.getByRole('button',{name:'Menu główne'}).waitFor();await page.getByRole('button',{name:'Menu główne'}).click();await page.waitForFunction(()=>document.querySelectorAll('.save').length===2);assert.equal(await page.locator('.save').count(),2);assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);

// 0.3.0: zapis z 0.2.0 → plan → lekcja → nauka → egzamin → Puchar, a na końcu ponowne uruchomienie offline (sieć nadal wyłączona).
await page.locator('input[type=file]').setInputFiles(new URL('./fixtures/save-0.2.0-chapter2.json',import.meta.url).pathname);await page.getByText('Rozdział II ukończony').waitFor();
const overflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.game-content')].every(e=>e.scrollWidth<=e.clientWidth)),true);
const shot=name=>page.screenshot({path:'/tmp/veil-'+name+'-'+engine+'.png'});
const school=()=>page.getByRole('button',{name:'Otwórz plan szkolny'}).click();const day=()=>page.locator('.locale').innerText();
await school();await page.getByRole('heading',{name:'Szkoła'}).waitFor();await shot('plan');await overflow();
// Nawigacja nie zużywa czasu.
const before=await day();for(const t of ['Przedmioty','Egzaminy','Puchar','Plan']){await page.getByRole('tab',{name:t}).click();await overflow();await shot('tab-'+t)}assert.equal(await day(),before);
await page.getByRole('button',{name:/Przejdź: Sala Eliksirów/}).click();await page.getByRole('button',{name:/Weź udział: Eliksiry/}).click();
await page.getByText('Kiedy dodasz kolce jeżozwierza').waitFor();await shot('lesson');await overflow();
// Lekcja przerwana zamknięciem aplikacji wraca w tym samym miejscu.
await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.locator('.save > button').first().click();await page.getByRole('button',{name:/Po zdjęciu kociołka/}).click();await page.getByRole('button',{name:/Zostań przy notatkach/}).click();
await page.getByText('Eliksiry: Kolejność składników').waitFor();assert.notEqual(await day(),before);await page.getByText('Otrzymujesz napój regeneracyjny.').waitFor();await page.getByRole('button',{name:'Rozumiem'}).click();
for(const l of ['Sala Zaklęć','Szklarnie','Sala Eliksirów']){await travel(l);await page.locator('.location-art').waitFor();assert.notEqual(await page.locator('.location-art').evaluate(e=>getComputedStyle(e).backgroundImage),'none');await shot('loc-'+l.split(' ').pop())}
// Egzamin: ten sam zapis z przygotowaną wiedzą, dzień przed sobotnią sesją.
const {readFile}=await import('node:fs/promises');const save=JSON.parse(await readFile(new URL('./fixtures/save-0.2.0-chapter2.json',import.meta.url),'utf8'));
const ids=['charms','defence','transfiguration','herbology','potions','history'];const empty=()=>({attempts:0,best:null,last:null});
save.player.name='Egzamin';save.player.time=19;save.player.location='hall';save.player.school={subjects:Object.fromEntries(ids.map(i=>[i,{knowledge:60,practice:40,lessons:2,studies:0,drills:0}])),exams:{theory:empty(),practical:empty()},ledger:{},active:null,report:null,cup:null};
await page.getByRole('button',{name:'Menu główne'}).click();await page.locator('input[type=file]').setInputFiles({name:'egzamin.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))});
await school();await page.getByRole('button',{name:/Sesja egzaminów ·/}).click();await page.getByRole('tab',{name:'Egzaminy'}).click();await page.getByRole('button',{name:/Przystąp do egzaminu/}).first().click();
for(let i=1;i<=6;i++){await page.getByText('EGZAMIN TEORETYCZNY · '+i+'/6').waitFor();await page.locator('.choice').first().click()}
await page.getByText(/Egzamin teoretyczny: /).first().waitFor();await shot('exam-result');await page.getByRole('tab',{name:'Egzaminy'}).click();await page.getByText('Omówienie ostatniego podejścia').click();await page.getByRole('button',{name:/Przystąp do egzaminu/}).click();
for(let i=1;i<=3;i++){await page.getByText('EGZAMIN PRAKTYCZNY · '+i+'/3').waitFor();if(i===1)await shot('station');await page.locator('.choice:enabled').first().click()}
await page.getByText(/Egzamin praktyczny: /).first().waitFor();await page.getByRole('tab',{name:'Puchar'}).click();assert.equal(await page.locator('.cup-row').count(),4);await shot('cup');await overflow();
await page.getByText('Zapisano lokalnie').waitFor();await page.reload();await page.getByRole('button',{name:/Egzamin Slytherin/}).click();await school();await page.getByRole('tab',{name:'Egzaminy'}).click();assert.equal(await page.getByText('Najlepsza ocena').count(),2);assert.deepEqual(errors,[]);
console.log('PASS '+engine+': mobile creation, story choices, local persistence, offline reload, import/export, 0.2.0 save, lesson, exams, house cup, no JS errors or horizontal overflow.');await browser.close();
