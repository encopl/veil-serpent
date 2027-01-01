import {describe,expect,it} from 'vitest';
import {playYear} from './campaignSim';
import {WEEK,YEAR} from './calendar';
import {act,createPlayer,move,validateSave,type Player} from './engine';
import {EVENINGS,HOST_IDS,eveningBlocked,eveningFree,eveningsOf,nextEvening,promise} from './evenings';
import {LIFE_SCENES} from './lifeTerm';
import {PENALTY,breaches,penalty,penanceNow,penancePlace,riskLine,rulesOf,type Level} from './regulations';
import {PENANCE} from './regulationTexts';
import {lastExam,remark,teacherRemark} from './remarks';
import {openScenes,sceneBlocked,termScene,type TermScene} from './secondTerm';
import {ACQUAINTANCES,changeRelation,relationOf} from './social';
import {SPELL_IDS} from './spellcraft';
import {TEMPTATIONS,TEMPTATION_IDS} from './temptations';
import {TRIP_MEMORY,tripMemory} from './tripMemory';
import {TRIPS,type Trip} from './trips';
import {yearOf} from './year';
const trips=TRIPS as readonly Trip[];
/** Prawdziwy zapis z początku danego roku: bot kończy poprzednie lata wyłącznie przez publiczne akcje. */
const YEARS:Record<number,Player>=(()=>{let p=playYear('thorn','calm').p;const out:Record<number,Player>={};for(let y=2;y<=7;y++){p=playYear('thorn','calm',{persona:{skip:['sceny']}},()=>{},p).p;out[y]=p}for(const q of Object.values(out))if(q.path)delete q.path.skills;return out})();
/** Ta sama postać, cofnięta do wybranego miesiąca swojego roku. */
const at=(y:number,month:number,period=0):Player=>{const p=structuredClone(YEARS[y]),start=p.years!.start;p.time=start+month*WEEK+period;p.hp=20;p.mana=60;p.coins=100;p.flags=p.flags.filter(f=>!/^sc:/.test(f)||!(f.split(':')[1] in LIFE_SCENES||f.split(':')[1] in TEMPTATIONS));p.location='dorm';delete p.rules;delete p.evenings;return p};
const ALL:Record<string,TermScene>={...LIFE_SCENES,...TEMPTATIONS};
const choose=(p:Player,id:string,n:number)=>act(move(p,termScene(id)!.location),'sc:'+id+':'+n);
describe('wydarzenia roku',()=>{
 it('po cztery w latach II–VII, w różnych miesiącach, razem 24',()=>{const v=Object.values(LIFE_SCENES) as TermScene[];expect(v).toHaveLength(24);for(let y=2;y<=7;y++)expect(v.filter(s=>s.year===y)).toHaveLength(4)});
 it.each(Object.keys(ALL))('%s: każdy wybór kończy się poprawnym zapisem, a jedna droga niczego nie wymaga',id=>{
  const s=ALL[id],p=at(s.year!,9);if(id==='s5-club')p.clubs={v:1,member:['chess'],done:{},now:null};
  for(const k of SPELL_IDS)if(k!=='veil')p.spells[k]??=40;
  expect(openScenes(p)).toContain(id);expect(s.choices.some(c=>!c.need&&!c.spell&&!c.risk),id).toBe(true);
  s.choices.forEach((_,n)=>{const q=choose(p,id,n);expect(q,id+n).not.toBe(p);expect(validateSave(JSON.parse(JSON.stringify(q)))).toBe(true);expect(q.time).toBe(p.time+1);expect(q.coins).toBeGreaterThanOrEqual(0);expect(sceneBlocked(q,'sc:'+id+':'+n)).toBe('Wydarzenie zakończone.')})});
 it('tekst zależy od wcześniejszych decyzji: każde wydarzenie ma co najmniej dwa warianty',()=>{
  for(const [id,s] of Object.entries(LIFE_SCENES) as [string,TermScene][]){const seen=new Set<string>();
   for(let i=0;i<40;i++){const p=at(s.year!,9);for(const x of Object.keys(LIFE_SCENES))p.flags.push('sc:'+x+':'+i%3);p.flags=i%2?p.flags.filter(f=>!f.startsWith('sc:')):p.flags;
    if(i%3===0)p.flags=p.flags.filter(f=>!['council-truth','reported','house-virtue','dark-exposed','dark-used'].includes(f));if(i%5===0)p.flags.push('y2-key','y3-bottle','y5-napkin');if(i%7===0)p.flags.push('council-truth','house-virtue','dark-exposed');for(const w of ACQUAINTANCES){const r=relationOf(p,w);changeRelation(p,w,'trust',(i%4?i%4*7-7:-9)-r.trust);changeRelation(p,w,'fear',(i%3)*4-r.fear)}
    if(i%6===1)p.clubs={v:1,member:['chess'],done:{},now:null};if(i%6===2)p.quidditch={v:1,season:{year:yearOf(p),role:'chaser',team:0,trained:[],played:{},watched:[],fan:[]},past:[{year:2,role:'chaser',played:3,won:3,champion:true}],match:null} as Player['quidditch'];
    seen.add(typeof s.text==='string'?s.text:s.text(p))}
   expect(seen.size,id).toBeGreaterThanOrEqual(2);for(const t of seen)expect(t,id).not.toMatch(/undefined|\[object/)}});
 it('prezent kosztuje dokładnie tyle, ile zapowiada, i nie zostawia długu',()=>{const p=at(2,4),q=choose(p,'y2-gifts',0);expect(q.coins).toBe(90);const poor={...at(2,4),coins:9};expect(sceneBlocked(move(poor,'dorm'),'sc:y2-gifts:0')).toBe('Wymaga: 10 sykli.')});
 it('żaden tekst nie zdradza płci gracza',()=>{const s=JSON.stringify([ALL,EVENINGS,PENANCE,TRIP_MEMORY],(_,v)=>typeof v==='function'?String(v):v);expect(s.match(/(?<![\p{L}])(zrobiłeś|zrobiłaś|byłeś|byłaś|miałeś|miałaś|mogłeś|mogłaś|powinieneś|powinnaś|gotowy jesteś|gotowa jesteś|\p{L}+(łeś|łaś))(?![\p{L}])/iu)).toBeNull()});
});
describe('wolne wieczory',()=>{
 it('36 scen, a około połowa niczego nie daje',()=>{const all=HOST_IDS.flatMap(h=>EVENINGS[h].scenes);expect(all).toHaveLength(36);const free=all.filter(s=>!s.gain).length;expect(free).toBeGreaterThanOrEqual(15);expect(free).toBeLessThanOrEqual(21);expect(new Set(all.map(s=>s.title)).size).toBe(36)});
 it('raz w miesiącu, tylko wieczorem i w pokoju wspólnym',()=>{const p=at(3,2,3);expect(eveningBlocked({...p,time:p.time-1},'eve:house')).toBe('Dopiero wieczorem.');expect(eveningBlocked({...p,location:'hall'},'eve:house')).toMatch(/Udaj się/);
  const q=act(p,'eve:house');expect(q.time).toBe(p.time+1);expect(eveningFree(q)).toBe(false);expect(act({...q,time:q.time+4},'eve:ron')).toEqual({...q,time:q.time+4});expect(eveningBlocked({...q,time:q.time+WEEK-1},'eve:house')).toBeNull()});
 it('zapowiedź przed wyborem zgadza się z tym, co się dzieje, przez wszystkie 36 wieczorów',()=>{let p=at(4,0,3);p.spells.bind=50;p.spells.ward=50;p.spells.light=50;p.spells.flame=50;p.spells.unlock=50;for(const w of ACQUAINTANCES)changeRelation(p,w,'trust',3-relationOf(p,w).trust);
  for(const h of HOST_IDS)while(nextEvening(p,h)){p=structuredClone(p);p.evenings={...eveningsOf(p),last:-1};p.location='dorm';if(p.time%4!==3)p.time+=3;const said=promise(p,h),w=EVENINGS[h].who,q=act(p,'eve:'+h);expect(q,h).not.toBe(p);
   const gained=(w?relationOf(q,w).trust-relationOf(p,w).trust:0)>0||JSON.stringify(q.spells)!==JSON.stringify(p.spells)||JSON.stringify(q.craft)!==JSON.stringify(p.craft)||/Przy okazji/.test(q.school!.report!.lines.join());expect(gained,h+said).toBe(!said.startsWith('bez punktów'));expect(q.xp).toBe(p.xp);expect(validateSave(JSON.parse(JSON.stringify(q)))).toBe(true);p=q}
  expect(HOST_IDS.every(h=>eveningsOf(p).seen[h]===4)).toBe(true);expect(eveningFree(p)).toBe(false)});
 it('otwartej krzywdy wieczór nie zagłaszcze, a kto nie ufa, ten się wymawia',()=>{const p=at(6,2,3);for(const id of ['q-y7-neville-lost'])p.flags.push(id);const before=p.rels.mira.trust=5;expect(promise(p,'mira')).toMatch(/naprawić/);const q=act(p,'eve:mira');expect(q.rels.mira.trust).toBe(before);expect(q.school!.report!.lines[0]).toMatch(/pojedynkę/);p.rels.dorian.trust=-1;expect(eveningBlocked(p,'eve:dorian')).toMatch(/wymawia/)});
});
describe('kto co o Tobie sądzi',()=>{
 it('zdania zmieniają się z wynikami, a odczyt niczego nie zapisuje',()=>{const p=at(5,6),copy=JSON.stringify(p);for(const w of ACQUAINTANCES)remark(p,w);teacherRemark(p,'wray');teacherRemark(p,'crewe');lastExam(p);expect(JSON.stringify(p)).toBe(copy);
  const win=structuredClone(p);win.quidditch={v:1,season:{year:5,role:'chaser',team:3,trained:[],played:{0:{us:200,them:50}},watched:[],fan:[]},past:[],match:null} as unknown as Player['quidditch'];const loss=structuredClone(win);loss.quidditch!.season.played[0]={us:10,them:50} as never;expect(remark(win,'ron')).not.toBe(remark(loss,'ron'));expect(remark(win,'dorian')).toMatch(/Wygrana/)});
});
describe('regulamin',()=>{
 it('osiem pokus, w każdym roku od II, każda z widocznym strażnikiem i legalną drogą',()=>{expect(TEMPTATION_IDS).toHaveLength(8);const seen=new Set(TEMPTATION_IDS.map(id=>TEMPTATIONS[id].year));expect(seen.size).toBe(6);
  for(const id of TEMPTATION_IDS){const c=(TEMPTATIONS[id] as TermScene).choices;expect(c.filter(x=>x.risk)).toHaveLength(1);expect(c[0].risk!.guard.length).toBeGreaterThan(20);expect(c.slice(1).every(x=>!x.risk&&!x.need)).toBe(true)}});
 it('ta sama decyzja ma zawsze ten sam skutek, zgodny z zapowiedzią',()=>{for(const id of TEMPTATION_IDS){const s=TEMPTATIONS[id] as TermScene,r=s.choices[0].risk!;for(const lucky of [true,false]){const p=at(s.year!,9);for(const a of Object.keys(p.attrs) as (keyof Player['attrs'])[])p.attrs[a]=lucky?12:1;changeRelation(p,'fred','trust',lucky?20:-20);p.rels.warden.trust=lucky?20:0;if(lucky){p.spells.silence=50;p.spells.totalum=50}else{delete p.spells.silence;delete p.spells.totalum}
   const safe=!!r.escape?.ok(p),line=riskLine(p,r),level=penalty(p,r),q=choose(p,id,0);expect(safe,id).toBe(lucky&&!!r.escape);expect(line).toContain(safe?'Nikt się nie dowie':PENALTY[level]);expect(rulesOf(q).log).toHaveLength(safe?0:1);expect(q.school!.report!.lines.join(' ')).toContain(safe?s.choices[0].result.slice(0,40):'Kara: '+PENALTY[level]);expect(JSON.stringify(choose(p,id,0).rules)).toBe(JSON.stringify(q.rules))}}});
 it('stopnie rosną z wpadkami tego roku, najwyżej jeden szlaban w miesiącu, a wrzesień czyści konto',()=>{const p=at(3,3),r=(level:Level)=>({guard:'x',level,warden:'filch' as const,caught:'x'});expect(penalty(p,r(1))).toBe(1);p.rules={v:1,log:[{id:'a',year:3,level:1}],due:null,last:-1,repaired:0};expect(penalty(p,r(1))).toBe(2);expect(penalty(p,r(2))).toBe(3);p.rules.last=Math.floor(p.time/WEEK);expect(penalty(p,r(2))).toBe(2);p.rules.log[0].year=2;expect(breaches(p)).toBe(0);expect(penalty(p,r(1))).toBe(1)});
 it('szlaban to jedna scena u właściwej osoby, a spóźnienie kosztuje dokładnie pięć punktów',()=>{for(const [w,s] of Object.entries(PENANCE)){for(const repair of [false,true])for(const n of [0,1]){const p=at(4,2);p.rules={v:1,log:[{id:'r4-corridor',year:4,level:repair?4:3}],due:{warden:w as never,repair,by:Math.floor(p.time/WEEK)+2},last:0,repaired:0};expect(penancePlace(p)).toBe(s.place);expect(act({...p,location:'crypt'},'rule:serve:0').rules!.due).not.toBeNull();const q=act(move(p,s.place),'rule:serve:'+n);expect(q.rules!.due).toBeNull();expect(q.rules!.repaired).toBe(+repair);expect(q.time).toBe(p.time+1);expect(penanceNow(q)).toBeNull();expect(validateSave(JSON.parse(JSON.stringify(q)))).toBe(true)}}
  const p=at(4,2,0);p.rules={v:1,log:[{id:'r4-corridor',year:4,level:3}],due:{warden:'filch',repair:false,by:Math.floor(p.time/WEEK)+1},last:0,repaired:0};let q=p;while(q.rules!.due)q=act(q,'school:wait');expect(q.time-p.time).toBe(WEEK);expect(q.school!.ledger['regulamin:spóźnienie']).toBe(-5)});
 it('czas oczekiwania i zapis z uszkodzonym regulaminem są odrzucane',()=>{const p=at(4,2);for(const bad of [{v:2},{v:1,log:'x'},{v:1,log:[],due:{warden:'filch',repair:false,by:1},last:0,repaired:0},{v:1,log:[{id:'x',year:9,level:1}],due:null,last:0,repaired:0}])expect(validateSave({...p,rules:bad})).toBe(false);for(const bad of [{v:1,seen:{x:1},last:0},{v:1,seen:{ron:5},last:0},{v:1,seen:[],last:0}])expect(validateSave({...p,evenings:bad})).toBe(false)});
});
describe('wyprawy pamiętają',()=>{
 it('dwanaście wypraw ma czwarty wybór z zaklęciem na końcu listy i wspomnienie każdego towarzysza',()=>{const four=trips.filter(t=>t.beats.some(b=>b.choices.length===4));expect(four.map(t=>t.id).sort()).toEqual(Object.keys(TRIP_MEMORY).sort());expect(four).toHaveLength(12);for(let y=2;y<=7;y++)expect(four.filter(t=>t.year===y)).toHaveLength(2);
  for(const t of four){const b=t.beats.filter(x=>x.choices.length===4);expect(b).toHaveLength(1);expect(b[0].choices[3].spell).toBeDefined();for(const [w,,text] of TRIP_MEMORY[t.id].lines){expect(t.who).toContain(w);expect(text.length).toBeGreaterThan(40)}}
  expect(trips.filter(t=>t.year&&!t.beats.some(b=>b.choices.some(c=>c.spell)))).toEqual([])});
 it('ciężka krzywda odzywa się zamiast miłego wspomnienia',()=>{const p=at(7,9);p.flags.push('q-y7-neville-lost');expect(tripMemory(p,'orphanage',0,'mira')).toMatch(/pojedynkę/);expect(tripMemory(p,'orphanage',1,'mira')).toBeNull()});
});
describe('cały rok z życiem szkolnym',()=>{
 it('bot z drużyną, dwoma klubami, wieczorami i słabością do pokus przechodzi rok III bez martwego zapisu',()=>{const {p}=playYear('sol','ambitious',{persona:{sport:'chaser',clubs:['chess','herb'],evenings:true,rebel:true}},q=>{if(q.time%9===0&&!validateSave(JSON.parse(JSON.stringify(q))))throw Error('zapis '+q.time)},at(2,10));
  expect(yearOf(p)).toBe(3);expect(p.time-p.years!.start).toBeGreaterThanOrEqual(YEAR);expect(Object.values(eveningsOf(p).seen).reduce((a,b)=>a!+b!,0)).toBeGreaterThanOrEqual(8);expect(rulesOf(p).log.length+p.flags.filter(f=>/^sc:r3-.*:0$/.test(f)).length).toBeGreaterThan(0)},60_000);
});
