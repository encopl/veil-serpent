import {describe,expect,it} from 'vitest';
import {act,battle,createPlayer,maxHP,maxMana,move,validateSave,type Player} from './engine';
import {HOUSES,ORIGINS,SPELLS,type House,type Origin,type SpellId} from './data';
import {WEEK,YEAR} from './calendar';
import {SUBJECT_IDS,lessonsIn,practicalSets,theorySets} from './curriculum';
import {current,emptySchool,examInYear,practiceNeed,progress,schoolOf,seminarFlag} from './education';
import {chapterStep} from './chapters';
import {cupTable} from './cup';
import {openOrders} from './craft';
import {ORDERS} from './orders';
import {playYear,type Pace} from './campaignSim';
import {schoolStatus} from './school';
import {openScenes,sceneBlocked,termScene,type TermScene} from './secondTerm';
import {ACQUAINTANCES,changeRelation,nameOf} from './social';
import {QUESTS,questStatus} from './quests';
import {MILESTONES,earnedPoints} from './specializations';
import {RULES,SPELL_IDS,studyBlocked,studyPath} from './spellcraft';
import {SUMMER_SCENES,leaveBlocked,leftBehind,summerScene} from './summer';
import {HOME_FOUR,LETTERS_FOUR,QUIET_FOUR,type WordFate} from './summer4';
import {FIFTH_SCENES} from './fifthTerm';
import {tripsAhead,tripsNow} from './travel';
import {certificates,validateYears,yearOf,yearTime} from './year';
const FATES=Object.keys(QUIET_FOUR) as WordFate[];
const learned=(knowledge:number,practice:number)=>Object.fromEntries(SUBJECT_IDS.map(s=>[s,{knowledge,practice:s==='history'?0:practice,lessons:5}])) as never;
/** Postać po czwartym roku, z ukończonym rozdziałem VIII. */
function graduate(fate:WordFate='returned',origin:Origin='ordinary',time=4*YEAR+3):Player{
 const p=act(createPlayer({name:'Rowan Ashford',portrait:1,house:'aster',origin,wand:'ash',trait:'mind'}),'welcome');
 Object.assign(p,{time,stage:10,level:20,coins:40});p.flags.push('crypt-open','reported','chapter2-truth','house-virtue','permit-home','knot-done','knot-sealed','summer-home-0','summer2-home-1','summer3-home-1','sc:y4-farewell:1');
 p.years={year:4,start:3*YEAR,base:35,first:{subjects:learned(60,50),exams:{theory:55,practical:null},points:50,won:false,tournament:4},second:{subjects:learned(70,60),exams:{theory:66,practical:61},points:90,won:true,tournament:2},third:{subjects:learned(72,62),exams:{theory:71,practical:68},points:95,won:false,tournament:3}};
 const done=(ending:string,day:number)=>({step:null,choices:[],ending,started:1,day});p.quests={ch3:done('friends',100),ch4:done('watch',120),ch5:done('keeper',160),ch6:done('hour',190),ch7:done('hers',230),ch8:done(fate,260)};
 p.school=emptySchool();for(const s of SUBJECT_IDS)p.school.subjects[s]={knowledge:75,practice:s==='history'?0:65,lessons:5,studies:2,drills:1};p.school.ledger={'lesson:charms:0':3};p.school.exams.theory={attempts:1,best:78,last:null};p.school.exams.practical={attempts:1,best:69,last:null};
 for(const k of SPELL_IDS)if(RULES[k].yearMin<5&&k!=='veil')p.spells[k]=80;for(const a of Object.keys(p.attrs) as (keyof Player['attrs'])[])p.attrs[a]=7;p.tournament={round:4,day:260};
 return move({...p,hp:maxHP(p),mana:maxMana(p)},'hall');
}
const holidays=(p:Player,pick=0)=>{let q=act(p,'year:leave');for(let i=0;i<SUMMER_SCENES;i++)q=act(q,'year:pick:'+i+':'+pick);return q};
const fifth=(at=0,p=graduate())=>{const q=holidays(p);q.time+=at;q.hp=maxHP(q);q.mana=maxMana(q);return act(q,'school:dismiss')};
describe('1.3 czwarte wakacje',()=>{
 it('wyjazd czeka na rozdział VIII',()=>{const p=graduate();expect(validateSave(p)).toBe(true);expect(leaveBlocked(p)).toBeNull();expect(leaveBlocked({...p,time:4*YEAR-1})).toMatch(/jeszcze trwa/);const {ch8,...rest}=p.quests!;expect(ch8).toBeDefined();expect(leaveBlocked({...p,quests:rest})).toMatch(/rozdział VIII\./)});
 it.each(FATES.flatMap(f=>(Object.keys(ORIGINS) as Origin[]).map(o=>[f,o] as const)))('%s, %s: każdy wybór prowadzi do piątego roku i daje poprawny zapis',(f,o)=>{
  for(let n=0;n<3;n++){let p=act(graduate(f,o),'year:leave');
   for(let i=0;i<SUMMER_SCENES;i++){const s=summerScene(p)!,q=act(p,'year:pick:'+i+':'+n);expect(validateSave(p)).toBe(true);expect(q).not.toBe(p);expect(act(q,'year:pick:'+i+':'+n)).toBe(q);expect(q.school!.report!.lines[0]).toBe(s.choices[n].result);if(i===2)expect(s.title).toBe(QUIET_FOUR[f].title);p=q}
   expect(p.summer).toBeUndefined();expect(yearOf(p)).toBe(5);expect(validateSave(p)).toBe(true);for(const k of ['home','letter','quiet'])expect(p.flags).toContain('summer4-'+k+'-'+n);expect(p.school!.report!.lines.at(-1)).toMatch(/Zaczynasz piąty rok/);expect(p.school!.report!.lines.at(-1)).toMatch(f==='owned'?/oprócz jednego/:/tak, jak trzeba/)}});
 it('pisze najbliższa osoba, a kufer pamięta pierwsze wakacje',()=>{for(const w of ACQUAINTANCES){const p=graduate();changeRelation(p,w,'trust',10);changeRelation(p,w,'respect',10);const a=act(p,'year:leave');expect(a.summer!.who).toBe(w);expect(summerScene(a)!.text).toContain('stara latarka');const now=summerScene(act(a,'year:pick:0:0'))!;expect(now.title).toContain(nameOf(w));expect(now.text).toBe(LETTERS_FOUR[w])}});
 it('lista strat mówi o właściwym roku',()=>{const p=graduate();p.school!.subjects.charms.lessons=2;const {lost,kept}=leftBehind(p);expect(lost.join()).toContain('lekcje czwartego roku: 27 z 30');expect(kept.join()).toContain('ze wszystkich lat')});
 it('czwarte wakacje nie zdradzają, kto oddał Głosowi swój głos',()=>{for(const s of Object.values(QUIET_FOUR))expect(JSON.stringify(s)).not.toMatch(/pierwszy stróż|matka Osmunda|zapomniany uczeń/i)});
});
describe('1.3 przejście na piąty rok',()=>{
 it('zostają cztery świadectwa, a nauka się sumuje',()=>{const p=graduate(),q=holidays(p);expect(certificates(q)).toHaveLength(4);expect(q.years).toMatchObject({year:5,first:p.years!.first,second:p.years!.second,third:p.years!.third,fourth:{exams:{theory:78,practical:69},tournament:4}});expect(yearTime(q)).toBe(0);expect(q.time%WEEK).toBe(0);
  for(const s of SUBJECT_IDS){expect(current(q,s).lessons).toBe(0);expect(progress(q,s).lessons).toBe(20)}expect(([1,2,3,4,5] as const).map(y=>examInYear(q,'theory',y))).toEqual([55,66,71,78,null]);expect(schoolStatus(q).housePoints).toBe(0);expect(cupTable(q).every(r=>r.total===0)).toBe(true);expect(seminarFlag(q,'theory')).toBe('seminar-theory-5')});
 it('punkty talentów zostają, a nowe czekają',()=>{const p=graduate(),q=holidays(p);expect(earnedPoints(q)).toBeGreaterThanOrEqual(earnedPoints(p));for(const m of MILESTONES.filter(m=>m.year===5)){expect(m.done(p),m.id).toBe(false);expect(m.done(q),m.id).toBe(false)}});
 it('zapis piątego roku wymaga czterech świadectw',()=>{const y=fifth().years!,{fourth:last,...rest}=y;expect(validateYears(y,5*YEAR)).toBe(true);expect(validateYears(rest,5*YEAR)).toBe(false);expect(validateYears({...y,year:4},5*YEAR)).toBe(false);expect(validateYears({...rest,year:4},5*YEAR)).toBe(true);expect(validateYears({...y,year:6},5*YEAR)).toBe(false);expect(validateYears({...y,fourth:{...last,won:1}},5*YEAR)).toBe(false)});
 it('piątego roku nie da się zamknąć bez rozdziału X',()=>{const q=fifth(YEAR);expect(leaveBlocked(q)).toMatch(/rozdział X\./);expect(act(q,'year:leave')).toBe(q)});
 it('oferta należy do piątego roku',()=>{const q=fifth(9*WEEK);expect(openOrders(q).map(o=>o.year)).toEqual(Array(6).fill(5));expect([...tripsNow(q),...tripsAhead(q)].filter(t=>t.year!==5)).toEqual([]);const open=QUESTS.filter(x=>questStatus(q,x)==='available');expect(open.length).toBeGreaterThan(8);expect(open.filter(x=>x.start.year!==5)).toEqual([]);expect(chapterStep(q)!.title).toBe('Rozdział IX · Wypalone miejsce');expect(openScenes(graduate()).some(id=>termScene(id)!.year===5)).toBe(false);expect(openOrders(graduate()).some(o=>o.year===5)).toBe(false)});
 it('rozpoczęty quest z czwartego roku można dokończyć',()=>{const p=graduate(),quest=QUESTS.find(x=>x.start.year===4&&x.size!=='chapter')!;p.quests![quest.id]={step:quest.first,choices:[],started:3*YEAR,day:220} as never;expect(questStatus(holidays(p),quest)).toBe('active')});
 it('turniej kończy się walką z Flitwickiem i osobną nagrodą',()=>{let p=move(fifth(5*WEEK),'court');for(const kind of ['percy','malfoy','mcgonagall','flitwick']){p=act({...p,hp:maxHP(p),mana:maxMana(p),location:'court',time:p.time+4},'tour:fight');expect(p.combat!.kind).toBe(kind);p.combat!.hp=1;p.combat!.intent='strike';p=battle(p,'spark')}expect(p.flags).toContain('tour-won-5');expect(p.flags).not.toContain('tour-won-4');expect(validateSave(p)).toBe(true)});
});
describe('1.3 program piątego roku',()=>{
 const all=SUBJECT_IDS.flatMap(s=>lessonsIn(5,s));
 it('ma 30 nowych lekcji, każda ze sztuczką opartą na czarze czwartego roku',()=>{expect(new Set(all.map(l=>l.title)).size).toBe(30);const past=new Set(([1,2,3,4] as const).flatMap(y=>SUBJECT_IDS.flatMap(s=>lessonsIn(y,s).map(l=>l.title))));for(const l of all){expect(past.has(l.title),l.title).toBe(false);expect(RULES[l.trick!.spell].yearMin,l.title).toBe(4);expect(new Set(l.question.answers).size).toBe(3)}});
 it('dobra odpowiedź nie ma stałego miejsca, także na egzaminie',()=>{for(const i of [0,1,2]){expect(all.filter(l=>l.question.correct===i).length).toBeGreaterThan(7);for(const set of theorySets(5))expect(set.filter(q=>q.correct===i)).toHaveLength(2)}});
 const mine=SPELL_IDS.filter(k=>RULES[k].yearMin===5);
 it('ma osiem nowych czarów',()=>expect(mine).toHaveLength(8));
 it.each(mine)('%s ma lekcję w swoim przedmiocie albo wyrasta z czaru, który już znasz, i osiągalne wymagania',k=>{const r=RULES[k],i=lessonsIn(5,r.subject).findIndex(l=>l.spell===k);expect(i,k).toBeGreaterThanOrEqual(0);expect(i+1).toBeLessThanOrEqual(r.lessons);if(r.lessons>3)expect(r.monthFrom).toBeGreaterThanOrEqual(5);for(const m of Object.keys(r.mastery) as SpellId[])expect(RULES[m].yearMin).toBeLessThan(5);expect(studyPath(k)).toMatch(/^Piąty rok\. /);expect(studyBlocked(graduate(),k)).toMatch(/piątego roku nauki. Najpierw zakończ czwarty rok/)});
 it('egzaminy mają ten sam kształt, a każdą stację da się zdać bez nowych czarów',()=>{for(const f of [theorySets,practicalSets])expect(f(5).map(x=>x.length)).toEqual(f(1).map(x=>x.length));for(const set of practicalSets(5))for(const s of set)expect(s.options.some(o=>o.base>=9&&(!o.spell||RULES[o.spell].yearMin<5)),s.title).toBe(true);expect(practiceNeed(4,5)).toBeGreaterThan(practiceNeed(4,4))});
 it.each(mine)('%s działa i nie psuje walki',k=>{const q=move(fifth(5*WEEK),'court');q.spells[k]=50;for(const kind of ['flitwick','echo','acromantula','sentinel'] as const){const p=act(q,'tour:fight');p.combat!.kind=kind;p.hp=20;const n=battle(p,k);if(SPELLS[k].combat){expect(n).not.toBe(p);expect(validateSave(n)).toBe(true);expect(n.mana).toBeLessThan(p.mana)}else expect(n).toBe(p)}});
 it('Descendo po Leviosie i Evanesco w osłonę biją mocniej, Salvio przerywa urok, a Ferula leczy słabiej niż Vulnera',()=>{const q=move(fifth(5*WEEK),'court');for(const k of ['descendo','evanesco','salvio','ferula','vulnera'] as const)q.spells[k]=0;const fight=(set:(p:Player)=>void)=>{const p=act(q,'tour:fight');Object.assign(p.combat!,{kind:'hermione',intent:'strike',hp:500,max:500,far:false,shell:0,power:0});set(p);return p},dealt=(p:Player,k:SpellId)=>500-battle(p,k).combat!.hp;
  expect(dealt(fight(p=>{p.combat!.last='levitate'}),'descendo')).toBeGreaterThan(dealt(fight(()=>{}),'descendo')+5);expect(dealt(fight(p=>{p.combat!.intent='guard'}),'evanesco')).toBeGreaterThanOrEqual(dealt(fight(()=>{}),'evanesco'));
  const cursed=battle(fight(p=>{p.combat!.kind='luna';p.combat!.intent='curse'}),'salvio');expect(cursed.combat!.me).toEqual({});const hurt=(k:SpellId)=>battle(fight(p=>{p.hp=5;p.combat!.intent='guard'}),k).hp;expect(hurt('ferula')).toBeGreaterThan(5);expect(hurt('ferula')).toBeLessThan(hurt('vulnera'))});
});
describe('1.3 zamówienia i wydarzenia',()=>{
 it('każde zamówienie płaci raz',()=>{const mine=ORDERS.filter(o=>'year' in o&&o.year===5);expect(mine).toHaveLength(6);for(const o of mine)for(const way of ['paid','gift']){const p=fifth(o.monthFrom*WEEK);p.craft={v:1,stock:{},potions:{[o.potion]:o.n},made:{},gear:[],worn:{},gathered:{},orders:{}};p.items.tonic=3;const q=act(p,'craft:order:'+o.id+':'+way);expect(q.coins-p.coins,o.id).toBe(way==='paid'?o.pay:0);expect(act(q,'craft:order:'+o.id+':'+way)).toBe(q);expect(validateSave(q)).toBe(true)}});
 it('dziesięć wydarzeń: każde działa raz i ma wybór bez zaklęć i progów, a każdy nowy czar przydaje się w którymś',()=>{const ids=Object.keys(FIFTH_SCENES);expect(ids).toHaveLength(10);const used=new Set<SpellId>();for(const id of ids){const s=termScene(id)!,free=s.choices.filter(c=>!c.spell&&!c.need);for(const c of s.choices)if(c.spell)used.add(c.spell);expect(free.length,id).toBeGreaterThan(0);for(let n=0;n<3;n++){const p=move(fifth(9*WEEK),s.location);p.spells=Object.fromEntries(SPELL_IDS.map(k=>[k,30]));p.mana=maxMana(p);expect(sceneBlocked(p,'sc:'+id+':'+n),id).toBeNull();const q=act(p,'sc:'+id+':'+n);expect(q).not.toBe(p);expect(validateSave(q)).toBe(true);expect(act(q,'sc:'+id+':'+n)).toBe(q)}}expect(used.size).toBe(8)});
 it('Jasper pamięta czerwcową rozmowę, a Posy swój kufer',()=>{const say=(id:string,flag:string)=>(termScene(id)!.text as (p:Player)=>string)({...fifth(),flags:[flag]});expect(new Set([0,1,2].map(n=>say('y5-trunk','sc:y4-farewell:'+n))).size).toBe(3);expect(new Set([0,1,2].map(n=>say('y5-coins','sc:y5-trunk:'+n))).size).toBe(3);expect(say('y5-trunk','x')).toMatch(/^Pod sufitem/)});
});
it('nowe teksty nie zdradzają płci gracza',()=>{const scenes=Object.values(FIFTH_SCENES) as readonly TermScene[],text=[...SUBJECT_IDS.flatMap(s=>lessonsIn(5,s).flatMap(l=>[l.intro,l.task,l.trick!.result,l.question.text,l.question.explain,...l.question.answers])),...practicalSets(5).flat().flatMap(s=>[s.text,...s.options.flatMap(o=>[o.text,o.result])]),...scenes.flatMap(s=>[typeof s.text==='string'?s.text:s.text(graduate()),...s.choices.flatMap(c=>[c.title,c.desc,c.result])]),...FATES.flatMap(f=>[QUIET_FOUR[f].text,...QUIET_FOUR[f].choices.map(c=>c.result)]),...Object.values(HOME_FOUR).flatMap(h=>[h.place,...h.choices.map(c=>c.result)]),...Object.values(LETTERS_FOUR),...ORDERS.flatMap(o=>'year' in o&&o.year===5?[o.text,o.paid.result,o.gift.result]:[])];expect(text.filter(t=>/(?<![\p{L}])\p{L}+(łeś|łaś|łbyś|łabyś)(?![\p{L}])/u.test(t)&&!t.includes('„Zauważyłeś”, mówi.'))).toEqual([])});
describe('1.3 pięć lat bez wstrzykiwania stanu',()=>{
 it.each((Object.keys(HOUSES) as House[]).map((h,i)=>[h,(['ambitious','calm','learning','explorer'] as Pace[])[i]] as const))('dom %s, styl %s',(h,pace)=>{let p=playYear(h,pace).p;for(let y=2;y<5;y++)p=playYear(h,pace,{},undefined,p).p;p=playYear(h,pace,{},x=>expect(validateSave(x)).toBe(true),p).p;
  const s=schoolOf(p);expect(yearOf(p)).toBe(5);expect(SUBJECT_IDS.reduce((n,k)=>n+s.subjects[k].lessons,0)).toBe(30);expect(s.cup).not.toBeNull();expect(s.exams.theory.best).toBeGreaterThanOrEqual(50);expect(p.spells.veil).toBeUndefined();if(pace!=='calm')expect(SPELL_IDS.filter(k=>RULES[k].yearMin===5&&p.spells[k]!==undefined).length).toBeGreaterThanOrEqual(6)},90000);
});
