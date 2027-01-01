import {describe,expect,it} from 'vitest';
import {act,battle,createPlayer,maxHP,maxMana,move,validateSave,type Player} from './engine';
import {HOUSES,ORIGINS,SPELLS,type House,type Origin,type SpellId} from './data';
import {WEEK,YEAR} from './calendar';
import {SUBJECT_IDS,lessonsIn,practicalSets,theorySets} from './curriculum';
import {current,emptySchool,examInYear,practiceNeed,progress,schoolOf,seminarFlag} from './education';
import {chapterStep} from './chapters';
import {chronicle} from './chronicle';
import {cupTable} from './cup';
import {openOrders} from './craft';
import {ORDERS} from './orders';
import {playYear,type Pace} from './campaignSim';
import {schoolStatus} from './school';
import {openScenes,sceneBlocked,termScene,type TermScene} from './secondTerm';
import {ACQUAINTANCES,changeRelation,nameOf} from './social';
import {QUESTS,questRecord,questStatus} from './quests';
import {MILESTONES,earnedPoints} from './specializations';
import {RULES,SPELL_IDS,studyBlocked,studyPath} from './spellcraft';
import {SUMMER_SCENES,leaveBlocked,leftBehind,summerScene} from './summer';
import {HOME_SIX,LETTERS_SIX,QUIET_SIX,type PlateFate} from './summer6';
import {SEVENTH_SCENES} from './seventhTerm';
import {travelOf,tripsAhead,tripsNow} from './travel';
import {TRIPS} from './trips';
import {certificates,validateYears,yearOf,yearTime} from './year';
const FATES=Object.keys(QUIET_SIX) as PlateFate[];
const learned=(knowledge:number,practice:number)=>Object.fromEntries(SUBJECT_IDS.map(s=>[s,{knowledge,practice:s==='history'?0:practice,lessons:5}])) as never;
/** Postać po szóstym roku, z ukończonym rozdziałem XII. */
function graduate(fate:PlateFate='chair',origin:Origin='ordinary',time=6*YEAR+3):Player{
 const p=act(createPlayer({name:'Rowan Ashford',portrait:1,house:'aster',origin,wand:'ash',trait:'mind'}),'welcome');
 Object.assign(p,{time,stage:10,level:24,coins:40});p.flags.push('crypt-open','reported','chapter2-truth','house-virtue','permit-home','knot-done','knot-sealed','summer-home-0','summer2-home-1','summer3-home-1','summer4-home-1','summer5-home-1','sc:y5-farewell:1','sc:y6-farewell:1');
 p.years={year:6,start:5*YEAR,base:35,first:{subjects:learned(60,50),exams:{theory:55,practical:null},points:50,won:false,tournament:4},second:{subjects:learned(70,60),exams:{theory:66,practical:61},points:90,won:true,tournament:2},third:{subjects:learned(72,62),exams:{theory:71,practical:68},points:95,won:false,tournament:3},fourth:{subjects:learned(73,63),exams:{theory:74,practical:70},points:99,won:false,tournament:4},fifth:{subjects:learned(74,64),exams:{theory:75,practical:70},points:98,won:true,tournament:4}};
 const done=(ending:string,day:number)=>({step:null,choices:[],ending,started:1,day});p.quests={ch3:done('friends',100),ch4:done('watch',120),ch5:done('keeper',160),ch6:done('hour',190),ch7:done('hers',230),ch8:done('returned',260),ch9:done('lamp',300),ch10:done('name',330),ch11:done('counted',370),ch12:done(fate,400)};
 p.school=emptySchool();for(const s of SUBJECT_IDS)p.school.subjects[s]={knowledge:75,practice:s==='history'?0:65,lessons:5,studies:2,drills:1};p.school.ledger={'lesson:charms:0':3};p.school.exams.theory={attempts:1,best:78,last:null};p.school.exams.practical={attempts:1,best:69,last:null};
 for(const k of SPELL_IDS)if(RULES[k].yearMin<7&&k!=='veil')p.spells[k]=80;for(const a of Object.keys(p.attrs) as (keyof Player['attrs'])[])p.attrs[a]=7;p.tournament={round:4,day:400};
 return move({...p,hp:maxHP(p),mana:maxMana(p)},'hall');
}
const holidays=(p:Player,pick=0)=>{let q=act(p,'year:leave');for(let i=0;i<SUMMER_SCENES;i++)q=act(q,'year:pick:'+i+':'+pick);return q};
const seventh=(at=0,p=graduate())=>{const q=holidays(p);q.time+=at;q.hp=maxHP(q);q.mana=maxMana(q);return act(q,'school:dismiss')};
describe('1.5 szóste wakacje',()=>{
 it('wyjazd czeka na rozdział XII',()=>{const p=graduate();expect(validateSave(p)).toBe(true);expect(leaveBlocked(p)).toBeNull();expect(leaveBlocked({...p,time:6*YEAR-1})).toMatch(/jeszcze trwa/);const {ch12,...rest}=p.quests!;expect(ch12).toBeDefined();expect(leaveBlocked({...p,quests:rest})).toMatch(/rozdział XII\./)});
 it.each(FATES.flatMap(f=>(Object.keys(ORIGINS) as Origin[]).map(o=>[f,o] as const)))('%s, %s: każdy wybór prowadzi do siódmego roku i daje poprawny zapis',(f,o)=>{
  for(let n=0;n<3;n++){let p=act(graduate(f,o),'year:leave');
   for(let i=0;i<SUMMER_SCENES;i++){const s=summerScene(p)!,q=act(p,'year:pick:'+i+':'+n);expect(validateSave(p)).toBe(true);expect(q).not.toBe(p);expect(act(q,'year:pick:'+i+':'+n)).toBe(q);expect(q.school!.report!.lines[0]).toBe(s.choices[n].result);if(i===2)expect(s.title).toBe(QUIET_SIX[f].title);p=q}
   expect(p.summer).toBeUndefined();expect(yearOf(p)).toBe(7);expect(validateSave(p)).toBe(true);for(const k of ['home','letter','quiet'])expect(p.flags).toContain('summer6-'+k+'-'+n);expect(p.school!.report!.lines.at(-1)).toMatch(/Zaczynasz siódmy rok/)}});
 it('pisze najbliższa osoba, a kufer pamięta pierwsze wakacje',()=>{for(const w of ACQUAINTANCES){const p=graduate();changeRelation(p,w,'trust',10);changeRelation(p,w,'respect',10);const a=act(p,'year:leave');expect(a.summer!.who).toBe(w);expect(summerScene(a)!.text).toContain('stara latarka');const now=summerScene(act(a,'year:pick:0:0'))!;expect(now.title).toContain(nameOf(w));expect(now.text).toBe(LETTERS_SIX[w])}});
 it('lista strat mówi o właściwym roku',()=>{const p=graduate();p.school!.subjects.charms.lessons=2;const {lost,kept}=leftBehind(p);expect(lost.join()).toContain('lekcje szóstego roku: 27 z 30');expect(kept.join()).toContain('ze wszystkich lat')});
});
describe('1.5 przejście na siódmy rok',()=>{
 it('zostaje sześć świadectw, a nauka się sumuje',()=>{const p=graduate(),q=holidays(p);expect(certificates(q)).toHaveLength(6);expect(q.years).toMatchObject({year:7,first:p.years!.first,second:p.years!.second,third:p.years!.third,fourth:p.years!.fourth,fifth:p.years!.fifth,sixth:{exams:{theory:78,practical:69},tournament:4}});expect(yearTime(q)).toBe(0);expect(q.time%WEEK).toBe(0);
  for(const s of SUBJECT_IDS){expect(current(q,s).lessons).toBe(0);expect(progress(q,s).lessons).toBe(30)}expect(([1,2,3,4,5,6,7] as const).map(y=>examInYear(q,'theory',y))).toEqual([55,66,71,74,75,78,null]);expect(schoolStatus(q).housePoints).toBe(0);expect(cupTable(q).every(r=>r.total===0)).toBe(true);expect(seminarFlag(q,'theory')).toBe('seminar-theory-7')});
 it('punkty talentów zostają, a nowe czekają',()=>{const p=graduate(),q=holidays(p);expect(earnedPoints(q)).toBeGreaterThanOrEqual(earnedPoints(p));for(const m of MILESTONES.filter(m=>m.year===7)){expect(m.done(p),m.id).toBe(false);expect(m.done(q),m.id).toBe(false)}});
 it('zapis siódmego roku wymaga sześciu świadectw',()=>{const y=seventh().years!,{sixth:last,...rest}=y;expect(validateYears(y,7*YEAR)).toBe(true);expect(validateYears(rest,7*YEAR)).toBe(false);expect(validateYears({...y,year:6},7*YEAR)).toBe(false);expect(validateYears({...rest,year:6},7*YEAR)).toBe(true);expect(validateYears({...y,year:8},7*YEAR)).toBe(false);expect(validateYears({...y,sixth:{...last,won:1}},7*YEAR)).toBe(false)});
 it('ósmego roku nie ma i gra mówi to wprost, także po finale',()=>{const q=seventh(YEAR);expect(leaveBlocked(q)).toMatch(/ostatni rok/);q.quests!.ch14={step:null,choices:[],ending:'dawn',started:1,day:480};expect(leaveBlocked(q)).toMatch(/ostatni rok/);expect(act(q,'year:leave')).toBe(q)});
 it('oferta należy do siódmego roku',()=>{const q=seventh(9*WEEK);expect(openOrders(q).map(o=>o.year)).toEqual(Array(4).fill(7));expect([...tripsNow(q),...tripsAhead(q)].filter(t=>t.year!==7)).toEqual([]);const open=QUESTS.filter(x=>questStatus(q,x)==='available');expect(open.length).toBeGreaterThan(8);expect(open.filter(x=>x.start.year!==7)).toEqual([]);expect(chapterStep(q)!.title).toBe('Rozdział XIII · Kto gasi świece');expect(openScenes(graduate()).some(id=>termScene(id)!.year===7)).toBe(false);expect(openOrders(graduate()).some(o=>o.year===7)).toBe(false)});
 it('rozpoczęty quest z szóstego roku można dokończyć',()=>{const p=graduate(),quest=QUESTS.find(x=>x.start.year===6&&x.size!=='chapter')!;p.quests![quest.id]={step:quest.first,choices:[],started:5*YEAR,day:380} as never;expect(questStatus(holidays(p),quest)).toBe('active')});
 it('turniej kończy się walką z własnym odbiciem i osobną nagrodą',()=>{let p=move(seventh(5*WEEK),'court');for(const kind of ['tonks','bill','moody','mirror']){p=act({...p,hp:maxHP(p),mana:maxMana(p),location:'court',time:p.time+4},'tour:fight');expect(p.combat!.kind).toBe(kind);Object.assign(p.combat!,{hp:1,shell:0,intent:'strike'});p=battle(p,'spark')}expect(p.flags).toContain('tour-won-7');expect(p.flags).not.toContain('tour-won-6');expect(validateSave(p)).toBe(true)});
});
describe('1.5 program siódmego roku',()=>{
 const all=SUBJECT_IDS.flatMap(s=>lessonsIn(7,s));
 it('ma 30 nowych lekcji, każda ze sztuczką opartą na czarze z poprzednich lat albo poznanym wcześniej w tym roku',()=>{for(const s of SUBJECT_IDS)lessonsIn(7,s).forEach((l,i)=>{const r=RULES[l.trick!.spell];expect(r.yearMin<7||r.monthFrom<2*i,l.title).toBe(true)});expect(new Set(all.map(l=>l.title)).size).toBe(30);const past=new Set(([1,2,3,4,5,6] as const).flatMap(y=>SUBJECT_IDS.flatMap(s=>lessonsIn(y,s).map(l=>l.title))));for(const l of all){expect(past.has(l.title),l.title).toBe(false);expect(new Set(l.question.answers).size).toBe(3)}});
 it('dobra odpowiedź nie ma stałego miejsca, także na egzaminie',()=>{for(const i of [0,1,2]){expect(all.filter(l=>l.question.correct===i).length).toBeGreaterThan(7);for(const set of theorySets(7))expect(set.filter(q=>q.correct===i)).toHaveLength(2)}});
 const mine=SPELL_IDS.filter(k=>RULES[k].yearMin===7);
 it('ma osiem nowych czarów',()=>expect(mine).toHaveLength(8));
 it.each(mine)('%s ma lekcję w swoim przedmiocie albo wyrasta z czaru, który już znasz, i osiągalne wymagania',k=>{const r=RULES[k],i=lessonsIn(7,r.subject).findIndex(l=>l.spell===k);expect(i,k).toBeGreaterThanOrEqual(0);expect(i+1).toBeLessThanOrEqual(r.lessons);if(r.lessons>3)expect(r.monthFrom).toBeGreaterThanOrEqual(5);for(const m of Object.keys(r.mastery) as SpellId[])expect(RULES[m].yearMin<7||RULES[m].monthFrom<r.monthFrom,m).toBe(true);expect(studyPath(k)).toMatch(/^Siódmy rok\. /);expect(studyBlocked(graduate(),k)).toMatch(/siódmego roku nauki. Najpierw zakończ szósty rok/)});
 it('egzaminy mają ten sam kształt, a każdą stację da się zdać bez nowych czarów',()=>{for(const f of [theorySets,practicalSets])expect(f(7).map(x=>x.length)).toEqual(f(1).map(x=>x.length));for(const set of practicalSets(7))for(const s of set)expect(s.options.some(o=>o.base>=9&&(!o.spell||RULES[o.spell].yearMin<7)),s.title).toBe(true);expect(practiceNeed(4,7)).toBeGreaterThan(practiceNeed(4,6))});
 it.each(mine)('%s działa i nie psuje walki',k=>{const q=move(seventh(5*WEEK),'court');q.spells[k]=50;for(const kind of ['mirror','echo','voldemort','sentinel'] as const){const p=act(q,'tour:fight');p.combat!.kind=kind;p.hp=20;const n=battle(p,k);if(SPELLS[k].combat){expect(n).not.toBe(p);expect(validateSave(n)).toBe(true);expect(n.mana).toBeLessThan(p.mana)}else expect(n).toBe(p)}});
 it('Baubillious bije najmocniej, Solem rani mrok, Ventus przerywa rozpęd, a Oklumencja klątwę',()=>{const q=move(seventh(5*WEEK),'court');for(const k of mine)q.spells[k]=0;const fight=(set:(p:Player)=>void)=>{const p=act(q,'tour:fight');Object.assign(p.combat!,{kind:'hermione',intent:'strike',hp:500,max:500,far:false,shell:0,power:0,focus:0});set(p);return p};
  const dealt=(k:SpellId,kind:'hermione'|'echo'='hermione')=>500-battle(fight(p=>{p.combat!.kind=kind;p.combat!.intent='strike';p.combat!.focus=2}),k).combat!.hp;expect(dealt('baubillious')).toBeGreaterThan(dealt('confringo'));expect(dealt('solem','echo')).toBeGreaterThan(dealt('everte','echo'));
  const charge=fight(p=>{p.combat!.intent='charge'});expect(battle(charge,'ventus').hp).toBe(charge.hp);const cursed=fight(p=>{p.combat!.kind='luna';p.combat!.intent='curse'});expect(battle(cursed,'occlumens').combat!.me).toEqual({})});
});
describe('1.5 zamówienia i wydarzenia',()=>{
 it('każde zamówienie płaci raz',()=>{const mine=ORDERS.filter(o=>'year' in o&&o.year===7);expect(mine).toHaveLength(4);for(const o of mine)for(const way of ['paid','gift']){const p=seventh(o.monthFrom*WEEK);p.craft={v:1,stock:{},potions:{[o.potion]:o.n},made:{},gear:[],worn:{},gathered:{},orders:{}};p.items.tonic=3;const q=act(p,'craft:order:'+o.id+':'+way);expect(q.coins-p.coins,o.id).toBe(way==='paid'?o.pay:0);expect(act(q,'craft:order:'+o.id+':'+way)).toBe(q);expect(validateSave(q)).toBe(true)}});
 it('osiem wydarzeń: każde działa raz i ma wybór bez zaklęć i progów',()=>{const ids=Object.keys(SEVENTH_SCENES);expect(ids).toHaveLength(8);const used=new Set<SpellId>();for(const id of ids){const s=termScene(id)!,free=s.choices.filter(c=>!c.spell&&!c.need);for(const c of s.choices)if(c.spell)used.add(c.spell);expect(free.length,id).toBeGreaterThan(0);for(let n=0;n<3;n++){const p=move(seventh(9*WEEK+5*4),s.location);p.spells=Object.fromEntries(SPELL_IDS.map(k=>[k,30]));p.mana=maxMana(p);expect(sceneBlocked(p,'sc:'+id+':'+n),id).toBeNull();const q=act(p,'sc:'+id+':'+n);expect(q).not.toBe(p);expect(validateSave(q)).toBe(true);expect(act(q,'sc:'+id+':'+n)).toBe(q)}}expect(used.size).toBeGreaterThanOrEqual(5)});
 it('Tobiasz pamięta szósty czerwiec',()=>{const say=(flag:string)=>(termScene('y7-candle')!.text as (p:Player)=>string)({...seventh(),flags:[flag]});expect(new Set([0,1,2].map(n=>say('sc:y6-farewell:'+n))).size).toBe(3)});
});
it('nowe teksty nie zdradzają płci gracza',()=>{const scenes=Object.values(SEVENTH_SCENES) as readonly TermScene[],text=[...SUBJECT_IDS.flatMap(s=>lessonsIn(7,s).flatMap(l=>[l.intro,l.task,l.trick!.result,l.question.text,l.question.explain,...l.question.answers])),...practicalSets(7).flat().flatMap(s=>[s.text,...s.options.flatMap(o=>[o.text,o.result])]),...scenes.flatMap(s=>[typeof s.text==='string'?s.text:s.text(graduate()),...s.choices.flatMap(c=>[c.title,c.desc,c.result])]),...FATES.flatMap(f=>[QUIET_SIX[f].text,...QUIET_SIX[f].choices.map(c=>c.result)]),...Object.values(HOME_SIX).flatMap(h=>[h.place,...h.choices.map(c=>c.result)]),...Object.values(LETTERS_SIX),...ORDERS.flatMap(o=>'year' in o&&o.year===7?[o.text,o.paid.result,o.gift.result]:[])];expect(text.filter(t=>/(?<![\p{L}])\p{L}+(łeś|łaś|łbyś|łabyś)(?![\p{L}])/u.test(t))).toEqual([])});
describe('1.5 siedem lat bez wstrzykiwania stanu',()=>{
 it.each((Object.keys(HOUSES) as House[]).map((h,i)=>[h,(['ambitious','calm','learning','explorer'] as Pace[])[i]] as const))('dom %s, styl %s: rok, rozdziały, wyprawy i kronika',(h,pace)=>{let p=playYear(h,pace).p;for(let y=2;y<7;y++)p=playYear(h,pace,{travel:true},undefined,p).p;p=playYear(h,pace,{travel:true},x=>expect(validateSave(x)).toBe(true),p).p;
  const s=schoolOf(p),spells=SPELL_IDS.filter(k=>RULES[k].yearMin===7&&p.spells[k]!==undefined).length;expect(yearOf(p)).toBe(7);expect(SUBJECT_IDS.reduce((n,k)=>n+s.subjects[k].lessons,0)).toBe(30);expect(s.cup).not.toBeNull();expect(s.exams.theory.best).toBeGreaterThanOrEqual(50);expect(p.spells.veil).toBeUndefined();if(pace!=='calm')expect(spells).toBeGreaterThanOrEqual(6);
  expect(questRecord(p,'ch13')?.ending,'XIII').toBeTruthy();expect(questRecord(p,'ch14')?.ending,'XIV').toBeTruthy();expect(chapterStep(p)).toEqual({title:'Rok VII · Kronika zamknięta',next:null});expect(Object.keys(travelOf(p).done).filter(id=>TRIPS.find(t=>t.id===id&&'year' in t&&t.year===7)).length).toBeGreaterThanOrEqual(3);
  // Kronika ma stronę dla każdego domkniętego rozdziału: trzy z pierwszego roku i dwanaście z następnych.
  expect(chronicle(p)!.pages.length).toBeGreaterThanOrEqual(14)},180000);
});
