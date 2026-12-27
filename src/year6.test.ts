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
import {HOME_FIVE,LETTERS_FIVE,QUIET_FIVE,type IsleFate} from './summer5';
import {SIXTH_SCENES} from './sixthTerm';
import {tripsAhead,tripsNow} from './travel';
import {certificates,validateYears,yearOf,yearTime} from './year';
const FATES=Object.keys(QUIET_FIVE) as IsleFate[];
const learned=(knowledge:number,practice:number)=>Object.fromEntries(SUBJECT_IDS.map(s=>[s,{knowledge,practice:s==='history'?0:practice,lessons:5}])) as never;
/** Postać po piątym roku, z ukończonym rozdziałem X. */
function graduate(fate:IsleFate='name',origin:Origin='ordinary',time=5*YEAR+3):Player{
 const p=act(createPlayer({name:'Rowan Ashford',portrait:1,house:'aster',origin,wand:'ash',trait:'mind'}),'welcome');
 Object.assign(p,{time,stage:10,level:22,coins:40});p.flags.push('crypt-open','reported','chapter2-truth','house-virtue','permit-home','knot-done','knot-sealed','summer-home-0','summer2-home-1','summer3-home-1','summer4-home-1','sc:y5-farewell:1');
 p.years={year:5,start:4*YEAR,base:35,first:{subjects:learned(60,50),exams:{theory:55,practical:null},points:50,won:false,tournament:4},second:{subjects:learned(70,60),exams:{theory:66,practical:61},points:90,won:true,tournament:2},third:{subjects:learned(72,62),exams:{theory:71,practical:68},points:95,won:false,tournament:3},fourth:{subjects:learned(73,63),exams:{theory:74,practical:70},points:99,won:false,tournament:4}};
 const done=(ending:string,day:number)=>({step:null,choices:[],ending,started:1,day});p.quests={ch3:done('friends',100),ch4:done('watch',120),ch5:done('keeper',160),ch6:done('hour',190),ch7:done('hers',230),ch8:done('returned',260),ch9:done('lamp',300),ch10:done(fate,330)};
 p.school=emptySchool();for(const s of SUBJECT_IDS)p.school.subjects[s]={knowledge:75,practice:s==='history'?0:65,lessons:5,studies:2,drills:1};p.school.ledger={'lesson:charms:0':3};p.school.exams.theory={attempts:1,best:78,last:null};p.school.exams.practical={attempts:1,best:69,last:null};
 for(const k of SPELL_IDS)if(RULES[k].yearMin<6&&k!=='veil')p.spells[k]=80;for(const a of Object.keys(p.attrs) as (keyof Player['attrs'])[])p.attrs[a]=7;p.tournament={round:4,day:330};
 return move({...p,hp:maxHP(p),mana:maxMana(p)},'hall');
}
const holidays=(p:Player,pick=0)=>{let q=act(p,'year:leave');for(let i=0;i<SUMMER_SCENES;i++)q=act(q,'year:pick:'+i+':'+pick);return q};
const sixth=(at=0,p=graduate())=>{const q=holidays(p);q.time+=at;q.hp=maxHP(q);q.mana=maxMana(q);return act(q,'school:dismiss')};
describe('1.4 piąte wakacje',()=>{
 it('wyjazd czeka na rozdział X',()=>{const p=graduate();expect(validateSave(p)).toBe(true);expect(leaveBlocked(p)).toBeNull();expect(leaveBlocked({...p,time:5*YEAR-1})).toMatch(/jeszcze trwa/);const {ch10,...rest}=p.quests!;expect(ch10).toBeDefined();expect(leaveBlocked({...p,quests:rest})).toMatch(/rozdział X\./)});
 it.each(FATES.flatMap(f=>(Object.keys(ORIGINS) as Origin[]).map(o=>[f,o] as const)))('%s, %s: każdy wybór prowadzi do szóstego roku i daje poprawny zapis',(f,o)=>{
  for(let n=0;n<3;n++){let p=act(graduate(f,o),'year:leave');
   for(let i=0;i<SUMMER_SCENES;i++){const s=summerScene(p)!,q=act(p,'year:pick:'+i+':'+n);expect(validateSave(p)).toBe(true);expect(q).not.toBe(p);expect(act(q,'year:pick:'+i+':'+n)).toBe(q);expect(q.school!.report!.lines[0]).toBe(s.choices[n].result);if(i===2)expect(s.title).toBe(QUIET_FIVE[f].title);p=q}
   expect(p.summer).toBeUndefined();expect(yearOf(p)).toBe(6);expect(validateSave(p)).toBe(true);for(const k of ['home','letter','quiet'])expect(p.flags).toContain('summer5-'+k+'-'+n);expect(p.school!.report!.lines.at(-1)).toMatch(/Zaczynasz szósty rok/);expect(p.school!.report!.lines.at(-1)).toMatch(f==='leash'?/oprócz jednego/:/tak, jak trzeba/)}});
 it('pisze najbliższa osoba, a kufer pamięta pierwsze wakacje',()=>{for(const w of ACQUAINTANCES){const p=graduate();changeRelation(p,w,'trust',10);changeRelation(p,w,'respect',10);const a=act(p,'year:leave');expect(a.summer!.who).toBe(w);expect(summerScene(a)!.text).toContain('stara latarka');const now=summerScene(act(a,'year:pick:0:0'))!;expect(now.title).toContain(nameOf(w));expect(now.text).toBe(LETTERS_FIVE[w])}});
 it('lista strat mówi o właściwym roku',()=>{const p=graduate();p.school!.subjects.charms.lessons=2;const {lost,kept}=leftBehind(p);expect(lost.join()).toContain('lekcje piątego roku: 27 z 30');expect(kept.join()).toContain('ze wszystkich lat')});
});
describe('1.4 przejście na szósty rok',()=>{
 it('zostaje pięć świadectw, a nauka się sumuje',()=>{const p=graduate(),q=holidays(p);expect(certificates(q)).toHaveLength(5);expect(q.years).toMatchObject({year:6,first:p.years!.first,second:p.years!.second,third:p.years!.third,fourth:p.years!.fourth,fifth:{exams:{theory:78,practical:69},tournament:4}});expect(yearTime(q)).toBe(0);expect(q.time%WEEK).toBe(0);
  for(const s of SUBJECT_IDS){expect(current(q,s).lessons).toBe(0);expect(progress(q,s).lessons).toBe(25)}expect(([1,2,3,4,5,6] as const).map(y=>examInYear(q,'theory',y))).toEqual([55,66,71,74,78,null]);expect(schoolStatus(q).housePoints).toBe(0);expect(cupTable(q).every(r=>r.total===0)).toBe(true);expect(seminarFlag(q,'theory')).toBe('seminar-theory-6')});
 it('punkty talentów zostają, a nowe czekają',()=>{const p=graduate(),q=holidays(p);expect(earnedPoints(q)).toBeGreaterThanOrEqual(earnedPoints(p));for(const m of MILESTONES.filter(m=>m.year===6)){expect(m.done(p),m.id).toBe(false);expect(m.done(q),m.id).toBe(false)}});
 it('zapis szóstego roku wymaga pięciu świadectw',()=>{const y=sixth().years!,{fifth:last,...rest}=y;expect(validateYears(y,6*YEAR)).toBe(true);expect(validateYears(rest,6*YEAR)).toBe(false);expect(validateYears({...y,year:5},6*YEAR)).toBe(false);expect(validateYears({...rest,year:5},6*YEAR)).toBe(true);expect(validateYears({...y,year:7},6*YEAR)).toBe(false);expect(validateYears({...y,fifth:{...last,won:1}},6*YEAR)).toBe(false)});
 it('siódmego roku nie ma i gra mówi to wprost',()=>{const q=sixth(YEAR);expect(leaveBlocked(q)).toMatch(/Siódmy rok/);expect(act(q,'year:leave')).toBe(q)});
 it('oferta należy do szóstego roku',()=>{const q=sixth(9*WEEK);expect(openOrders(q).map(o=>o.year)).toEqual(Array(6).fill(6));expect([...tripsNow(q),...tripsAhead(q)].filter(t=>t.year!==6)).toEqual([]);const open=QUESTS.filter(x=>questStatus(q,x)==='available');expect(open.length).toBeGreaterThan(8);expect(open.filter(x=>x.start.year!==6)).toEqual([]);expect(chapterStep(q)!.title).toBe('Rozdział XI · O jedno krzesło za dużo');expect(openScenes(graduate()).some(id=>termScene(id)!.year===6)).toBe(false);expect(openOrders(graduate()).some(o=>o.year===6)).toBe(false)});
 it('rozpoczęty quest z piątego roku można dokończyć',()=>{const p=graduate(),quest=QUESTS.find(x=>x.start.year===5&&x.size!=='chapter')!;p.quests![quest.id]={step:quest.first,choices:[],started:4*YEAR,day:300} as never;expect(questStatus(holidays(p),quest)).toBe('active')});
 it('turniej kończy się walką z Dumbledore’em i osobną nagrodą',()=>{let p=move(sixth(5*WEEK),'court');for(const kind of ['hagrid','sprout','snape','dumbledore']){p=act({...p,hp:maxHP(p),mana:maxMana(p),location:'court',time:p.time+4},'tour:fight');expect(p.combat!.kind).toBe(kind);p.combat!.hp=1;p.combat!.intent='strike';p=battle(p,'spark')}expect(p.flags).toContain('tour-won-6');expect(p.flags).not.toContain('tour-won-5');expect(validateSave(p)).toBe(true)});
});
describe('1.4 program szóstego roku',()=>{
 const all=SUBJECT_IDS.flatMap(s=>lessonsIn(6,s));
 it('ma 30 nowych lekcji, każda ze sztuczką opartą na czarze piątego roku',()=>{expect(new Set(all.map(l=>l.title)).size).toBe(30);const past=new Set(([1,2,3,4,5] as const).flatMap(y=>SUBJECT_IDS.flatMap(s=>lessonsIn(y,s).map(l=>l.title))));for(const l of all){expect(past.has(l.title),l.title).toBe(false);expect(RULES[l.trick!.spell].yearMin,l.title).toBe(5);expect(new Set(l.question.answers).size).toBe(3)}});
 it('dobra odpowiedź nie ma stałego miejsca, także na egzaminie',()=>{for(const i of [0,1,2]){expect(all.filter(l=>l.question.correct===i).length).toBeGreaterThan(7);for(const set of theorySets(6))expect(set.filter(q=>q.correct===i)).toHaveLength(2)}});
 const mine=SPELL_IDS.filter(k=>RULES[k].yearMin===6);
 it('ma osiem nowych czarów',()=>expect(mine).toHaveLength(8));
 it.each(mine)('%s ma lekcję w swoim przedmiocie albo wyrasta z czaru, który już znasz, i osiągalne wymagania',k=>{const r=RULES[k],i=lessonsIn(6,r.subject).findIndex(l=>l.spell===k);expect(i,k).toBeGreaterThanOrEqual(0);expect(i+1).toBeLessThanOrEqual(r.lessons);if(r.lessons>3)expect(r.monthFrom).toBeGreaterThanOrEqual(5);for(const m of Object.keys(r.mastery) as SpellId[])expect(RULES[m].yearMin).toBeLessThan(6);expect(studyPath(k)).toMatch(/^Szósty rok\. /);expect(studyBlocked(graduate(),k)).toMatch(/szóstego roku nauki. Najpierw zakończ piąty rok/)});
 it('egzaminy mają ten sam kształt, a każdą stację da się zdać bez nowych czarów',()=>{for(const f of [theorySets,practicalSets])expect(f(6).map(x=>x.length)).toEqual(f(1).map(x=>x.length));for(const set of practicalSets(6))for(const s of set)expect(s.options.some(o=>o.base>=9&&(!o.spell||RULES[o.spell].yearMin<6)),s.title).toBe(true);expect(practiceNeed(4,6)).toBeGreaterThan(practiceNeed(4,5))});
 it.each(mine)('%s działa i nie psuje walki',k=>{const q=move(sixth(5*WEEK),'court');q.spells[k]=50;for(const kind of ['dumbledore','echo','acromantula','sentinel'] as const){const p=act(q,'tour:fight');p.combat!.kind=kind;p.hp=20;const n=battle(p,k);if(SPELLS[k].combat){expect(n).not.toBe(p);expect(validateSave(n)).toBe(true);expect(n.mana).toBeLessThan(p.mana)}else expect(n).toBe(p)}});
 it('Arresto zatrzymuje silny atak, Horribilis klątwę, Defodio kruszy powłokę, a Rennervate przywraca koncentrację',()=>{const q=move(sixth(5*WEEK),'court');for(const k of ['arresto','horribilis','defodio','rennervate','immobulus','vulnera'] as const)q.spells[k]=0;const fight=(set:(p:Player)=>void)=>{const p=act(q,'tour:fight');Object.assign(p.combat!,{kind:'hermione',intent:'strike',hp:500,max:500,far:false,shell:0,power:0,focus:0});set(p);return p};
  const full=fight(p=>{p.combat!.intent='charge'});expect(battle(full,'arresto').hp).toBe(full.hp);const cursed=fight(p=>{p.combat!.kind='luna';p.combat!.intent='curse'});expect(battle(cursed,'horribilis').combat!.me).toEqual({});
  expect(battle(fight(p=>{p.combat!.shell=60}),'defodio').combat!.shell).toBeLessThan(52);expect(battle(fight(()=>{}),'immobulus').combat!.foe!.root).toBeGreaterThan(0);const hurt=(k:SpellId)=>battle(fight(p=>{p.hp=5;p.combat!.intent='guard'}),k);expect(hurt('rennervate').combat!.focus).toBe(1);expect(hurt('rennervate').hp).toBeGreaterThan(5);expect(hurt('rennervate').hp).toBeLessThan(hurt('vulnera').hp)});
});
describe('1.4 zamówienia i wydarzenia',()=>{
 it('każde zamówienie płaci raz',()=>{const mine=ORDERS.filter(o=>'year' in o&&o.year===6);expect(mine).toHaveLength(6);for(const o of mine)for(const way of ['paid','gift']){const p=sixth(o.monthFrom*WEEK);p.craft={v:1,stock:{},potions:{[o.potion]:o.n},made:{},gear:[],worn:{},gathered:{},orders:{}};p.items.tonic=3;const q=act(p,'craft:order:'+o.id+':'+way);expect(q.coins-p.coins,o.id).toBe(way==='paid'?o.pay:0);expect(act(q,'craft:order:'+o.id+':'+way)).toBe(q);expect(validateSave(q)).toBe(true)}});
 it('dziesięć wydarzeń: każde działa raz i ma wybór bez zaklęć i progów, a każdy nowy czar przydaje się w którymś',()=>{const ids=Object.keys(SIXTH_SCENES);expect(ids).toHaveLength(10);const used=new Set<SpellId>();for(const id of ids){const s=termScene(id)!,free=s.choices.filter(c=>!c.spell&&!c.need);for(const c of s.choices)if(c.spell)used.add(c.spell);expect(free.length,id).toBeGreaterThan(0);for(let n=0;n<3;n++){const p=move(sixth(9*WEEK+5*4),s.location);p.spells=Object.fromEntries(SPELL_IDS.map(k=>[k,30]));p.mana=maxMana(p);expect(sceneBlocked(p,'sc:'+id+':'+n),id).toBeNull();const q=act(p,'sc:'+id+':'+n);expect(q).not.toBe(p);expect(validateSave(q)).toBe(true);expect(act(q,'sc:'+id+':'+n)).toBe(q)}}expect(used.size).toBe(8)});
 it('Posy pamięta czerwiec, a Tobiasz list od siostry',()=>{const say=(id:string,flag:string)=>(termScene(id)!.text as (p:Player)=>string)({...sixth(),flags:[flag]});expect(new Set([0,1,2].map(n=>say('y6-letter','sc:y5-farewell:'+n))).size).toBe(3);for(const id of ['y6-teach','y6-farewell'])expect(new Set([0,1,2].map(n=>say(id,'sc:y6-letter:'+n))).size).toBe(3);expect(say('y6-letter','x')).toMatch(/^„W tym roku/)});
});
it('nowe teksty nie zdradzają płci gracza',()=>{const scenes=Object.values(SIXTH_SCENES) as readonly TermScene[],text=[...SUBJECT_IDS.flatMap(s=>lessonsIn(6,s).flatMap(l=>[l.intro,l.task,l.trick!.result,l.question.text,l.question.explain,...l.question.answers])),...practicalSets(6).flat().flatMap(s=>[s.text,...s.options.flatMap(o=>[o.text,o.result])]),...scenes.flatMap(s=>[typeof s.text==='string'?s.text:s.text(graduate()),...s.choices.flatMap(c=>[c.title,c.desc,c.result])]),...FATES.flatMap(f=>[QUIET_FIVE[f].text,...QUIET_FIVE[f].choices.map(c=>c.result)]),...Object.values(HOME_FIVE).flatMap(h=>[h.place,...h.choices.map(c=>c.result)]),...Object.values(LETTERS_FIVE),...ORDERS.flatMap(o=>'year' in o&&o.year===6?[o.text,o.paid.result,o.gift.result]:[])];expect(text.filter(t=>/(?<![\p{L}])\p{L}+(łeś|łaś|łbyś|łabyś)(?![\p{L}])/u.test(t))).toEqual([])});
describe('1.4 sześć lat bez wstrzykiwania stanu',()=>{
 it.each((Object.keys(HOUSES) as House[]).map((h,i)=>[h,(['ambitious','calm','learning','explorer'] as Pace[])[i]] as const))('dom %s, styl %s',(h,pace)=>{let p=playYear(h,pace).p;for(let y=2;y<6;y++)p=playYear(h,pace,{},undefined,p).p;p=playYear(h,pace,{},x=>expect(validateSave(x)).toBe(true),p).p;
  const s=schoolOf(p);expect(yearOf(p)).toBe(6);expect(SUBJECT_IDS.reduce((n,k)=>n+s.subjects[k].lessons,0)).toBe(30);expect(s.cup).not.toBeNull();expect(s.exams.theory.best).toBeGreaterThanOrEqual(50);expect(p.spells.veil).toBeUndefined();if(pace!=='calm')expect(SPELL_IDS.filter(k=>RULES[k].yearMin===6&&p.spells[k]!==undefined).length).toBeGreaterThanOrEqual(6)},120000);
});
