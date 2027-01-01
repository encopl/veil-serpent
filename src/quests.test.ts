import {describe,expect,it} from 'vitest';
import {act,battle,createPlayer,maxHP,maxMana,move,validateSave,type Player} from './engine';
import {HOUSES,SPELLS,type House} from './data';
import {WEEK} from './calendar';
import {mentorOf} from './mentors';
import {schoolOf} from './education';
import {thinking} from './combatSim';
import {HIDDEN,QUESTS,QUEST_XP,choiceVisible,meets,questFightDone,whyNot,questBlocked,questOf,questRecord,questScene,questStatus,questsWith,sceneLater,sceneText,stepOf,type Condition,type Quest} from './quests';
import old1 from '../tests/fixtures/save-0.1.0-chapter1.json';
import old2 from '../tests/fixtures/save-0.2.0-chapter2.json';
import quest5 from '../tests/fixtures/save-0.5.0-mid-quest.json';
import fight5 from '../tests/fixtures/save-0.5.0-mid-fight.json';
import old3 from '../tests/fixtures/save-0.3.0-semester1.json';
import {ENEMIES} from './enemies';
import {grown,contexts,reach,satisfy,second,third,fourth,fifth,sixth,seventh} from '../tests/questPlayer';
import {STORY_FLAGS,questProblems} from './questCheck';
const fresh=(house:House='aster')=>createPlayer({name:'Rowan Ashford',portrait:0,house,origin:'ordinary',wand:'ash',trait:'mind'});
const rested=(p:Player):Player=>({...p,hp:maxHP(p),mana:maxMana(p)});
/** Postać, która spełnia warunki startu questa niezależnie od pozostałych. */
function ready(q:Quest):Player{
 let p=rested(fresh(q.start.house?.[0]??'aster'));p.stage=10;p.time=9*WEEK;if(q.start.year)p=({2:second,3:third,4:fourth,5:fifth,6:sixth,7:seventh}[q.start.year])(p,9*WEEK);p.flags.push('crypt-open');satisfy(p,q.start);expect(meets(p,q.start)).toBe(true);return p;
}
const pick=(p:Player,q:Quest,n:number)=>{const s=questScene(p,q)!;return act(rested(reach(p,s.location)),'q:'+q.id+':'+s.id+':'+n)};
const OLD=QUESTS.filter(q=>!/^(v\d+-|y[2-7]-|ch\d+$)/.test(q.id));
describe('questy: dane',()=>{
 it('czterdzieści questów z 0.5.0 zachowuje identyfikatory',()=>{expect(OLD).toHaveLength(40)});
 it('pakiety przechodzą walidator, ten sam co w buildzie',()=>{expect(questProblems(QUESTS)).toEqual([])});
});
describe('questy: rozgrywka',()=>{
 it.each(QUESTS.map(q=>[q.id,q] as const))('%s: każda scena, opcja, wariant i zakończenie jest osiągalne w prawidłowym stanie gry',(_,q)=>{
  const read=JSON.stringify([q.entries,q.steps.map(s=>[s.variants,s.choices.map(c=>c.need)])]);
  const endings=new Set<string>(),texts=new Set<string>(),taken=new Set<string>(),fights=new Set<string>();
  for(const start of contexts(q,grown(ready(q)))){
   const memo=new Set<string>();
   const walk=(p:Player)=>{
    const r=questRecord(p,q.id),key=(r?.step??r?.ending??'')+'|'+p.flags.filter(f=>f.startsWith('q-'+q.id)&&read.includes('"'+f+'"')).sort().join();if(memo.has(key))return;memo.add(key);expect(validateSave(JSON.parse(JSON.stringify(p)))).toBe(true);
    if(r?.step===null){endings.add(r.ending!);for(const s of q.steps)s.choices.forEach((_c,n)=>expect(act(move(p,s.location),'q:'+q.id+':'+s.id+':'+n).quests).toEqual(p.quests));return}
    const s=questScene(p,q)!;texts.add(s.id+'|'+sceneText(p,s));
    // Przerwa między scenami: najpierw blokuje, potem mija.
    if(s.wait){expect(sceneLater(p,s)).toMatch(/za \d+ (dzień|dni)/);p=structuredClone(p);p.quests![q.id].day-=s.wait;expect(sceneLater(p,s)).toBeNull()}
    s.choices.forEach((c,n)=>{const before=rested(reach(p,s.location)),a='q:'+q.id+':'+s.id+':'+n;if(questBlocked(before,a)){expect(act(before,a)).toBe(before);return}const next=act(before,a);expect(next).not.toBe(before);taken.add(s.id+':'+n);
     if(c.fight){
      expect(next.combat?.encounter).toBe(a);let won=structuredClone(next);won.combat!.hp=1;won.hp=300;for(let i=0;won.combat&&i<60;i++)won=battle(won,thinking(won));
      let lost=structuredClone(next);lost.hp=1;for(let i=0;lost.combat&&i<60;i++)lost=battle(lost,'focus');
      if(!fights.has(a)){fights.add(a);const at=(x:Player,t:string)=>{const y=questRecord(x,q.id)!;return t.startsWith('end:')?y.step===null&&y.ending===t.slice(4):y.step===t};expect(at(won,c.fight.win)).toBe(true);expect(at(lost,c.fight.lose)).toBe(true);if(ENEMIES[c.fight.enemy].tier<3)expect(at(battle(next,'flee'),c.fight.lose)).toBe(true);else expect(battle(next,'flee')).toBe(next)}
      walk(won);walk(lost);return}
     expect(next.time).toBe(before.time+1);expect(act(next,a)).toBe(next);walk(next)});
   };
   walk(start);
  }
  expect([...endings].sort()).toEqual(q.endings.map(e=>e.id).sort());
  expect(q.steps.flatMap(s=>s.choices.map((_c,n)=>s.id+':'+n)).filter(x=>!taken.has(x))).toEqual([]);
  expect(q.steps.flatMap(s=>[s.text,...(s.variants??[]).map(v=>v.text)].map(x=>s.id+'|'+x)).filter(x=>!texts.has(x)).map(x=>x.slice(0,60))).toEqual([]);
 },30_000);
 it.each(QUESTS.map(q=>[q.id,q] as const))('%s: nowa postać bez zaklęć, rozwoju i walki dochodzi do końca',(_,q)=>{
  for(const entry of [0,...(q.entries??[]).map((_e,i)=>i+1)])for(const last of [false,true]){let p=ready(q);if(entry)satisfy(p,q.entries![entry-1].when);p.spells={} as Player['spells'];let n=0;
   while(questStatus(p,q)!=='finished'){const s=questScene(p,q)!,open=s.choices.map((c,i)=>({c,i})).filter(({c})=>!c.need&&!c.spell&&!c.potion&&!c.fight);p=pick(p,q,(last?open.at(-1)!:open[0]).i);expect(++n).toBeLessThan(q.size==='chapter'?12:8)}
   expect(p.spells).toEqual({})}
 });
 it.each([['ash','secret','portrait'],['ash','amends','page'],['portrait','archive','armour'],['name','archive','memories'],['surname','boundary','shared'],['wound','self','diagnosis'],['duel','pause','reputation'],['privilege','fair','surname'],['seed','joint','plants']])('%s:%s otwiera dodatkową opcję w %s i zmienia następną scenę',(from,ending,to)=>{
  const q=questOf(to)!,p=ready(q),s=stepOf(q,q.first)!,n=s.choices.findIndex(c=>c.need);expect(n).toBeGreaterThanOrEqual(0);
  (p.quests??={})[from]={step:null,choices:[],ending:questOf(from)!.endings.find(e=>e.id!==ending)!.id,started:1,day:1};if(q.start.any||meets(p,q.start)){expect(choiceVisible(p,s.choices[n])).toBe(false);expect(pick(p,q,n).quests).toEqual(p.quests)}
  p.quests[from].ending=ending;const next=JSON.parse(JSON.stringify(pick(p,q,n))) as Player;expect(validateSave(next)).toBe(true);const scene=questScene(next,q)!;expect(sceneText(next,scene)).not.toBe(scene.text);
 });
 it('wymagania miejsca, zaklęcia i zajętej postaci mają powód',()=>{const q=questOf('ash')!,p=ready(q);expect(questBlocked(move(p,'court'),'q:ash:s1:1')).toMatch(/Biblioteka/);expect(questBlocked(move(p,'library'),'q:ash:s1:0')).toMatch(/Nie znasz/);expect(questBlocked(p,'q:ash:s2:0')).toMatch(/minęła/);expect(questBlocked(p,'q:nic:s1:0')).toBe('Nieznany wybór.');for(const a of ['q:','q:ash','q:ash:s1','q:ash:s1:9','q:ash:s1:x'])expect(act(p,a)).toBe(p)});
 it('nagroda trafia do księgi punktów i mentorów raz',()=>{const q=questOf('wound')!;let p=ready(q);while(questStatus(p,q)!=='finished'){const s=questScene(p,q)!,n=Math.max(0,s.choices.findIndex(c=>c.next==='end:team'));p=pick(p,q,n)}expect(questRecord(p,'wound')!.ending).toBe('team');expect(schoolOf(p).ledger['quest:wound']).toBe(3);expect(mentorOf(p,'rook').trust).toBe(1);expect(schoolOf(p).report!.lines.join(' ')).toContain(QUEST_XP.medium+' doświadczenia')});
 it('przed lutym katalog oferuje co najmniej 18 questów, a pierwszy dzień nie zalewa gracza',()=>{
  const early=new Set<string>();for(const house of Object.keys(HOUSES) as House[]){const p=fresh(house);expect(questsWith(p,'available')).toEqual([]);const q=act(p,'welcome');expect(questsWith(q,'available').length).toBeLessThanOrEqual(5);q.time=5*WEEK-1;q.stage=5;const list=questsWith(q,'available');expect(list.length).toBeGreaterThanOrEqual(18);list.forEach(x=>early.add(x.id))}
  expect(early.size).toBeGreaterThanOrEqual(23);
 });
 it('stare zapisy pozostają bez zmian i mogą zacząć questy',()=>{for(const f of [old1,old2,old3]){const p=structuredClone(f.player) as unknown as Player;expect(p.quests).toBeUndefined();expect(validateSave(p)).toBe(true);p.combat=null;if(p.school)p.school.active=null;if(p.stage>=1){const q=questsWith(p,'available')[0];expect(q).toBeTruthy();const n=questScene(p,q)!.choices.findIndex(c=>!c.need&&!c.spell);const next=pick(p,q,n);expect(next.quests![q.id]).toBeTruthy();expect(next.spells).toEqual(p.spells)}}});
 it('uszkodzony stan questa jest odrzucany, a nieznany quest zachowany',()=>{const p=fresh();const bad=(r:unknown)=>validateSave({...p,quests:r});const ok={step:null,choices:['s1:0'],ending:'amends',started:1,day:2};expect(bad({ash:ok})).toBe(true);expect(bad({przyszly:{...ok,ending:'x'}})).toBe(true);for(const r of [[],null,{ash:null},{ash:{...ok,ending:'zmyslone'}},{ash:{...ok,ending:undefined}},{ash:{...ok,step:'s1'}},{ash:{step:'s9',choices:[],started:1,day:1}},{ash:{...ok,day:0}},{ash:{...ok,choices:[1]}}])expect(bad(r)).toBe(false)});
});
describe('0.6 questy: warunki rozwoju',()=>{
 const base=()=>{const p=fresh();p.level=4;p.attrs={power:3,control:3,mind:4,resolve:3,empathy:3,perception:3};return p};
 const cases:[string,Condition,(p:Player,d:number)=>void][]=[
  ['attr',{attr:{mind:5}},(p,d)=>{p.attrs.mind=5+d}],['levelMin',{levelMin:4},(p,d)=>{p.level=4+d}],['moral',{moral:{honesty:3}},(p,d)=>{p.morals.honesty=3+d}],
  ['lessons',{lessons:{charms:2}},(p,d)=>{p.school=schoolWith(p,{lessons:2+d})}],['knowledge',{knowledge:{charms:25}},(p,d)=>{p.school=schoolWith(p,{knowledge:25+d})}],['practice',{practice:{charms:25}},(p,d)=>{p.school=schoolWith(p,{practice:25+d})}],
  ['mastery',{mastery:{levitate:20}},(p,d)=>{p.spells.levitate=20+d}],['mentorTrust',{mentorTrust:{rook:4}},(p,d)=>{(p.mentors??={}).rook={...mentorOf(p,'rook'),trust:4+d}}],
  ['rel',{rel:{dorian:{trust:4}}},(p,d)=>{p.rels.dorian.trust=4+d}],
 ];
 function schoolWith(p:Player,charms:{lessons?:number;knowledge?:number;practice?:number}){const s=structuredClone(schoolOf(p));s.subjects={...s.subjects,charms:{...s.subjects.charms,...charms}};return s}
 it.each(cases)('%s: poniżej progu nie, na progu i powyżej tak',(_,c,set)=>{for(const [d,ok] of [[-1,false],[0,true],[1,true]] as const){const p=base();set(p,d);const before=JSON.stringify(p);expect(meets(p,c)).toBe(ok);expect(JSON.stringify(p)).toBe(before)}});
 it('opanowanie wymaga znajomości czaru także przy progu zero',()=>{const p=base();expect(meets(p,{mastery:{repair:0}})).toBe(false);p.spells.repair=0;expect(meets(p,{mastery:{repair:0}})).toBe(true)});
 it('talent, biegłość, flagsNone oraz zagnieżdżone any działają razem',()=>{
  const p=base();expect(meets(p,{talent:'guardian'})).toBe(false);const strong=grown(base());expect(meets(strong,{affinity:{scholar:1}})).toBe(true);expect(meets(p,{affinity:{scholar:100}})).toBe(false);
  expect(meets(p,{flagsNone:['reported']})).toBe(true);p.flags.push('reported');expect(meets(p,{flagsNone:['reported','peaceful']})).toBe(false);
  const c:Condition={flagsAll:['reported'],any:[{attr:{mind:9}},{levelMin:4,any:[{flagsAll:['peaceful']},{moral:{honesty:2}}]}]};expect(meets(p,c)).toBe(false);p.morals.honesty=2;expect(meets(p,c)).toBe(true);p.level=3;expect(meets(p,c)).toBe(false);p.attrs.mind=9;expect(meets(p,c)).toBe(true);p.flags=[];expect(meets(p,c)).toBe(false)});
 it('stary zapis bez pól szkolnych czyta się jako brak postępu',()=>{for(const f of [old1,old2]){const p=structuredClone(f.player) as unknown as Player,before=JSON.stringify(p);expect(meets(p,{practice:{potions:90}})).toBe(false);expect(meets(p,{mentorTrust:{rook:15}})).toBe(false);expect(meets(p,{talent:'soothing'})).toBe(false);expect(JSON.stringify(p)).toBe(before)}});
 it('powód blokady nazywa próg rozwoju, a warunek fabularny pozostaje ukryty',()=>{const p=base();expect(whyNot(p,{attr:{mind:5}})).toContain('5');expect(whyNot(p,{attr:{mind:5},flagsAll:['peaceful']})).toBe(HIDDEN);expect(whyNot(p,{any:[{attr:{mind:5}},{flagsAll:['peaceful']}]})).toContain('5');expect(whyNot(p,{any:[{flagsAll:['peaceful']}]})).toBe(HIDDEN);expect(whyNot(p,undefined)).toBeNull()});
});
describe('0.6 questy: walidator',()=>{
 const broken=(edit:(q:any)=>void)=>{const q=structuredClone(questOf('ash')!);edit(q);return questProblems([...QUESTS.filter(x=>x.id!=='ash'),q as Quest]).join(' ')};
 it.each<[string,(q:any)=>void,RegExp]>([
  ['literówka w polu',q=>{q.start.stagemin=1},/nieznane pole stagemin/],['nieznany atrybut',q=>{q.steps[0].choices[0].need={attr:{wisdom:5}}},/nieznany identyfikator wisdom/],['zły typ progu',q=>{q.steps[0].choices[0].need={attr:{mind:'5'}}},/poza zakresem/],
  ['pusty próg',q=>{q.steps[0].choices[0].need={knowledge:{}}},/musi zawierać progi/],['praktyka z historii',q=>{q.steps[0].choices[0].need={practice:{history:5}}},/nieznany identyfikator history/],['nieznany talent',q=>{q.steps[0].choices[0].need={talent:'fly'}},/nieznany talent/],
  ['miesiąc po końcu roku',q=>{q.start.monthFrom=12},/poza rokiem/],['zaklęcie spoza roku I',q=>{q.steps[0].choices[0].need={mastery:{expulso:0}}},/niedostępne w roku/],['nieznana flaga',q=>{q.start.flagsAll=['repported']},/nieznana flaga/],['flaga bez producenta',q=>{q.start.flagsAll=['q-ash-nic']},/nikt nie ustawia/],
  ['sprzeczne flagi',q=>{q.start.flagsAll=['reported'];q.start.flagsNone=['reported']},/sprzeczny/],['cykl zależności',q=>{q.start.quest={id:'ash',ending:q.endings[0].id}},/cykl/],['pętla scen',q=>{q.steps.at(-1).choices[0].next=q.first},/pętla/],['nieznane przejście',q=>{q.steps[0].choices[0].next='s99';delete q.steps[0].choices[0].fight},/nieznane przejście/]])('odrzuca: %s',(_,edit,problem)=>{expect(broken(edit)).toMatch(problem)});
 it('każda flaga fabularna z listy jest ustawiana przez kod gry',()=>{const src=Object.values(import.meta.glob(['./*.ts','./*.tsx','!./*.test.ts','!./questCheck.ts'],{query:'?raw',import:'default',eager:true})).join('\n');for(const f of STORY_FLAGS)expect(src.includes("'"+f+"'")||f.startsWith('knot-')).toBe(true)});
});
describe('0.6 questy: trwałość',()=>{
 const reload=(p:Player)=>JSON.parse(JSON.stringify(p)) as Player;
 const withChoice=(test:(c:Quest['steps'][number]['choices'][number])=>boolean)=>QUESTS.find(q=>stepOf(q,q.first)!.choices.some(c=>test(c)&&!c.need))!;
 it('czar kosztuje EM i uczy raz, także po odświeżeniu i podwójnym dotknięciu',()=>{const q=withChoice(c=>!!c.spell),s=stepOf(q,q.first)!,n=s.choices.findIndex(c=>c.spell&&!c.need),spell=s.choices[n].spell!,a='q:'+q.id+':'+s.id+':'+n;const p=rested(move(ready(q),s.location));p.spells[spell]=20;const next=reload(act(p,a));expect(next.spells[spell]).toBe(30);expect(next.mana).toBe(p.mana-SPELLS[spell].cost);expect(act(next,a)).toBe(next);
  const dry={...p,mana:0};expect(questBlocked(dry,a)).toMatch(/EM/);expect(act(dry,a)).toBe(dry);const none=structuredClone(p);delete none.spells[spell];expect(questBlocked(none,a)).toMatch(/Nie znasz/)});
 it('wynik walki rozstrzyga się raz, a zamknięta gra wraca do tego samego starcia',()=>{const q=QUESTS.find(x=>x.steps.some(s=>s.choices.some(c=>c.fight)))!,s=q.steps.find(x=>x.choices.some(c=>c.fight))!,n=s.choices.findIndex(c=>c.fight),c=s.choices[n],a='q:'+q.id+':'+s.id+':'+n;const p=rested(move(grown(ready(q)),s.location));(p.quests??={})[q.id]={step:s.id,choices:[],started:1,day:1};
  const fight=reload(act(p,a));expect(validateSave(fight)).toBe(true);expect(fight.combat?.encounter).toBe(a);expect(act(fight,a)).toBe(fight);const lost=reload(battle(fight,'flee'));expect(lost.combat).toBeNull();expect(questRecord(lost,q.id)!.step===c.fight!.lose||questRecord(lost,q.id)!.step===null).toBe(true);
  const again=structuredClone(lost);questFightDone(again,a,true);expect(again.quests).toEqual(lost.quests);expect(again.xp).toBe(lost.xp)});
 it('po rozstrzygnięciu Pucharu questy nie dopisują punktów domu',()=>{const q=questOf('wound')!;let p=ready(q);p.school={...schoolOf(p),cup:{contribution:100,won:true,rule:2}};const before=structuredClone(schoolOf(p).ledger);while(questStatus(p,q)!=='finished'){const s=questScene(p,q)!;p=pick(p,q,Math.max(0,s.choices.findIndex(c=>c.next==='end:team')))}expect(schoolOf(p).ledger).toEqual(before);expect(schoolOf(p).report!.lines.join(' ')).not.toContain('punkty domu')});
 it('zapisy z 0.5.0 w połowie questa i w połowie walki kończą się w nowej wersji',()=>{
  let p=structuredClone(quest5.player) as unknown as Player;expect(validateSave(p)).toBe(true);expect(questRecord(p,'book')!.step).toBeNull();expect(questRecord(p,'clock')!.step).toBeNull();const q=questOf('plants')!;expect(questStatus(p,q)).toBe('active');const kept=structuredClone(p.quests!);
  while(questStatus(p,q)!=='finished')p=pick(p,q,questScene(p,q)!.choices.findIndex(c=>!c.need&&!c.spell&&!c.potion&&!c.fight));expect(p.quests!.book).toEqual(kept.book);expect(p.quests!.clock).toEqual(kept.clock);
  const f=structuredClone(fight5.player) as unknown as Player;expect(validateSave(f)).toBe(true);expect(f.combat?.encounter).toBe('q:armour:s2:2');expect(questRecord(battle(f,'flee'),'armour')!.step).toBe('s3-lose');const won=structuredClone(f);won.combat!.hp=1;won.hp=300;let w=won;for(let i=0;w.combat&&i<60;i++)w=battle(w,thinking(w));expect(questRecord(w,'armour')!.step).toBe('s3-win')});
});
