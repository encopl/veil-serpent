import {describe,expect,it} from 'vitest';
import {act,battle,createPlayer,maxHP,maxMana,move,validateSave,type Player} from './engine';
import {HOUSES,ORIGINS,SPELLS,type House,type Origin,type SpellId} from './data';
import {WEEK,YEAR} from './calendar';
import {SUBJECTS,SUBJECT_IDS,lessonsIn,practicalSets,theorySets} from './curriculum';
import {blocked,current,emptySchool,examInYear,examOnRecord,practiceNeed,progress,schoolOf,seminarFlag} from './education';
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
import {RULES,SPELL_IDS,requirements,studyBlocked,studyPath} from './spellcraft';
import {SUMMER_SCENES,leaveBlocked,leftBehind,summerScene} from './summer';
import {HOME_TWO,LETTERS_TWO,QUIET_TWO,type RoundFate} from './summer2';
import {THIRD_SCENES} from './thirdTerm';
import {roundsOf} from './tournament';
import {tripsAhead,tripsNow} from './travel';
import {certificates,validateYears,yearOf,yearTime} from './year';
import {finishTask} from './testTools';
const FATES=Object.keys(QUIET_TWO) as RoundFate[];
const learned=(knowledge:number,practice:number)=>Object.fromEntries(SUBJECT_IDS.map(s=>[s,{knowledge,practice:s==='history'?0:practice,lessons:5}])) as never;
/** Postać po drugim roku, z ukończonym rozdziałem IV. */
function graduate(fate:RoundFate='watch',origin:Origin='ordinary',time=2*YEAR+3):Player{
 const p=act(createPlayer({name:'Rowan Ashford',portrait:1,house:'aster',origin,wand:'ash',trait:'mind'}),'welcome');
 Object.assign(p,{time,stage:10,level:15,coins:40});p.flags.push('crypt-open','reported','chapter2-truth','house-virtue','permit-home','knot-done','knot-sealed','summer-home-0','tour-won');
 p.years={year:2,start:YEAR,base:35,first:{subjects:learned(60,50),exams:{theory:55,practical:null},points:50,won:false,tournament:4}};
 p.quests={ch3:{step:null,choices:[],ending:'friends',started:YEAR,day:100},ch4:{step:null,choices:[],ending:fate,started:YEAR+150,day:120}};
 p.school=emptySchool();for(const s of SUBJECT_IDS)p.school.subjects[s]={knowledge:70,practice:s==='history'?0:60,lessons:5,studies:2,drills:1};p.school.ledger={'lesson:charms:0':3};p.school.exams.theory={attempts:1,best:72,last:null};p.school.exams.practical={attempts:1,best:64,last:null};
 for(const k of SPELL_IDS)if(RULES[k].yearMin<3&&k!=='veil')p.spells[k]=60;for(const a of Object.keys(p.attrs) as (keyof Player['attrs'])[])p.attrs[a]=7;p.tournament={round:4,day:120};
 return move({...p,hp:maxHP(p),mana:maxMana(p)},'hall');
}
const holidays=(p:Player,pick=0)=>{let q=act(p,'year:leave');for(let i=0;i<SUMMER_SCENES;i++)q=act(q,'year:pick:'+i+':'+pick);return q};
const third=(at=0,p=graduate())=>{const q=holidays(p);q.time+=at;q.hp=maxHP(q);q.mana=maxMana(q);return act(q,'school:dismiss')};
describe('1.1 drugie wakacje',()=>{
 it('wyjazd czeka na koniec roku i rozdział IV',()=>{const p=graduate();expect(validateSave(p)).toBe(true);expect(leaveBlocked(p)).toBeNull();expect(leaveBlocked({...p,time:2*YEAR-1})).toMatch(/jeszcze trwa/);expect(leaveBlocked({...p,quests:{}})).toMatch(/rozdział IV/);const open=structuredClone(p);open.quests!.ch4={step:'s1',choices:[],started:YEAR,day:75} as never;expect(leaveBlocked(open)).toMatch(/rozdział IV/)});
 it.each(FATES.flatMap(f=>(Object.keys(ORIGINS) as Origin[]).map(o=>[f,o] as const)))('%s, %s: każdy wybór prowadzi do trzeciego roku i daje poprawny zapis',(f,o)=>{
  for(let n=0;n<3;n++){let p=act(graduate(f,o),'year:leave');
   for(let i=0;i<SUMMER_SCENES;i++){const s=summerScene(p)!,q=act(p,'year:pick:'+i+':'+n);expect(validateSave(p)).toBe(true);expect(q).not.toBe(p);expect(act(q,'year:pick:'+i+':'+n)).toBe(q);expect(q.school!.report!.lines[0]).toBe(s.choices[n].result);if(i===2)expect(s.title).toBe(QUIET_TWO[f].title);p=q}
   expect(p.summer).toBeUndefined();expect(yearOf(p)).toBe(3);expect(validateSave(p)).toBe(true);for(const k of ['home','letter','quiet'])expect(p.flags).toContain('summer2-'+k+'-'+n);expect(p.school!.report!.lines.at(-1)).toMatch(f==='open'?/oprócz jednego/:/tak, jak trzeba/)}});
 it('dom i listy są inne niż rok wcześniej, a kufer pamięta pierwsze wakacje',()=>{for(const w of ACQUAINTANCES){const p=graduate();changeRelation(p,w,'trust',10);changeRelation(p,w,'respect',10);const before=structuredClone(p);delete before.years;const a=act(p,'year:leave');expect(a.summer!.who).toBe(w);expect(summerScene(a)!.text).toContain('stara latarka');const now=summerScene(act(a,'year:pick:0:0'))!;expect(now.title).toContain(nameOf(w));
   const then=summerScene({...before,summer:{who:w,picks:[0]}})!;expect(now.text).not.toBe(then.text);expect(now.text.length).toBeGreaterThan(120)}});
 it('lista strat mówi o właściwym roku',()=>{const p=graduate();p.school!.subjects.charms.lessons=2;const {lost,kept}=leftBehind(p);expect(lost.join()).toContain('lekcje drugiego roku: 27 z 30');expect(kept.join()).toContain('z obu lat')});
});
describe('1.1 przejście na trzeci rok',()=>{
 it('zostają oba świadectwa, a nauka i egzaminy się sumują',()=>{const p=graduate(),q=holidays(p);expect(certificates(q)).toHaveLength(2);expect(q.years!.first).toEqual(p.years!.first);expect(q.years!.second).toMatchObject({exams:{theory:72,practical:64},tournament:4});expect(yearTime(q)).toBe(0);expect(q.time%WEEK).toBe(0);
  for(const s of SUBJECT_IDS){expect(current(q,s).lessons).toBe(0);expect(progress(q,s)).toEqual({knowledge:100,practice:s==='history'?0:100,lessons:10})}
  expect(examOnRecord(q,'theory')).toBe(72);expect([1,2,3].map(y=>examInYear(q,'theory',y as 1))).toEqual([55,72,null]);expect(schoolStatus(q).housePoints).toBe(0);expect(cupTable(q).every(r=>r.total===0)).toBe(true);expect(q.tournament).toBeUndefined();expect(seminarFlag(q,'theory')).toBe('seminar-theory-3')});
 it('punkty talentów z drugiego roku zostają',()=>{const p=graduate(),q=holidays(p);expect(earnedPoints(q)).toBeGreaterThanOrEqual(earnedPoints(p));for(const id of ['exam-theory-2','exam-practical-2'])expect(MILESTONES.find(m=>m.id===id)!.done(q),id).toBe(true);for(const m of MILESTONES.filter(m=>m.year===3))expect(m.done(p),m.id).toBe(false)});
 it('zapis trzeciego roku wymaga obu świadectw, a drugiego tylko jednego',()=>{const y=third().years!,{second,...one}=y;expect(validateYears(y,2*YEAR+WEEK)).toBe(true);expect(validateYears(one,3*YEAR)).toBe(false);expect(validateYears({...y,year:2},3*YEAR)).toBe(false);expect(validateYears({...one,year:2},3*YEAR)).toBe(true);expect(validateYears({...y,year:4},3*YEAR)).toBe(false);expect(validateYears({...y,second:{...second,won:1}},3*YEAR)).toBe(false)});
 it('trzeciego roku nie da się zamknąć bez rozdziału VI',()=>{const q=third(YEAR);expect(leaveBlocked(q)).toMatch(/rozdział VI\./);expect(act(q,'year:leave')).toBe(q)});
 it('oferta należy do trzeciego roku',()=>{const q=third(9*WEEK);expect(openOrders(q).map(o=>o.year)).toEqual(Array(6).fill(3));expect([...tripsNow(q),...tripsAhead(q)].filter(t=>t.year!==3)).toEqual([]);const open=QUESTS.filter(x=>questStatus(q,x)==='available');expect(open.length).toBeGreaterThan(10);expect(open.filter(x=>x.start.year!==3)).toEqual([]);expect(roundsOf(q)).not.toEqual(roundsOf(graduate()));expect(chapterStep(q)).toEqual({title:'Rozdział V · Izba Pożegnań',next:'Zdanie w pół słowa (Wielka Sala)'});expect(openOrders(graduate()).some(o=>(o.year as number)===3)).toBe(false);expect(openScenes(graduate()).some(id=>termScene(id)!.year===3)).toBe(false)});
 it('rozpoczęty quest z drugiego roku można dokończyć',()=>{const p=graduate(),quest=QUESTS.find(x=>x.start.year===2&&x.size!=='chapter')!;p.quests![quest.id]={step:quest.first,choices:[],started:YEAR,day:75} as never;expect(questStatus(holidays(p),quest)).toBe('active')});
 it('zaległy czar drugiego roku korzysta z całej dotychczasowej nauki, a nowy tylko z tegorocznej',()=>{const p=graduate();delete p.spells.depulso;const q=third(9*WEEK,p);expect(requirements(q,'depulso').filter(r=>r.theory).every(r=>r.ok)).toBe(true);expect(requirements(q,'avis').some(r=>!r.ok&&r.label.startsWith('lekcje'))).toBe(true)});
 it('turniej kończy się walką z Harrym i osobną nagrodą',()=>{let p=move(third(5*WEEK),'court');for(const kind of ['cho','fred','hermione','harry']){p=act({...p,hp:maxHP(p),mana:maxMana(p),location:'court',time:p.time+4},'tour:fight');expect(p.combat!.kind).toBe(kind);p.combat!.hp=1;p.combat!.intent='strike';p=battle(p,'spark')}expect(p.flags).toContain('tour-won-3');expect(p.flags).not.toContain('tour-won-2');expect(validateSave(p)).toBe(true)});
});
describe('1.1 program trzeciego roku',()=>{
 const all=SUBJECT_IDS.flatMap(s=>lessonsIn(3,s));
 it('ma 30 nowych lekcji, każda ze sztuczką opartą na czarze drugiego roku',()=>{expect(new Set(all.map(l=>l.title)).size).toBe(30);const past=new Set(SUBJECT_IDS.flatMap(s=>[...lessonsIn(1,s),...lessonsIn(2,s)].map(l=>l.title)));for(const l of all){expect(past.has(l.title),l.title).toBe(false);expect(RULES[l.trick!.spell].yearMin,l.title).toBe(2);expect(new Set(l.question.answers).size).toBe(3)}});
 it('dobra odpowiedź nie ma stałego miejsca, także na egzaminie',()=>{for(const i of [0,1,2]){expect(all.filter(l=>l.question.correct===i).length).toBeGreaterThan(7);for(const set of theorySets(3))expect(set.filter(q=>q.correct===i)).toHaveLength(2)}});
 it('każdy z ośmiu czarów ma lekcję w swoim przedmiocie, najpóźniej wtedy, gdy jest wymagana',()=>{const mine=SPELL_IDS.filter(k=>RULES[k].yearMin===3);expect(mine).toHaveLength(8);for(const k of mine){const i=lessonsIn(3,RULES[k].subject).findIndex(l=>l.spell===k);expect(i,k).toBeGreaterThanOrEqual(0);expect(i+1,k).toBeLessThanOrEqual(RULES[k].lessons);if(RULES[k].lessons>3)expect(RULES[k].monthFrom,k).toBeGreaterThanOrEqual(5);for(const m of Object.keys(RULES[k].mastery) as SpellId[])expect(RULES[m].yearMin,k).toBeLessThan(3);expect(studyPath(k)).toMatch(/^Trzeci rok\. /);expect(studyBlocked(graduate(),k)).toMatch(/trzeciego roku nauki. Najpierw zakończ drugi rok/)}});
 it('egzaminy mają ten sam kształt, a każdą stację da się zdać bez nowych czarów',()=>{for(const f of [theorySets,practicalSets])expect(f(3).map(x=>x.length)).toEqual(f(1).map(x=>x.length));for(const set of practicalSets(3))for(const s of set)expect(s.options.some(o=>o.base>=9&&(!o.spell||RULES[o.spell].yearMin<3)),s.title).toBe(true)});
 it('lekcja i próg ćwiczeń działają',()=>{const p=move(third(),SUBJECTS.charms.location),a=act(act(p,'school:lesson:charms'),'school:answer:0');const w=act(a,'school:approach:practice'),c=act(w,'school:cast');expect(c.mana).toBe(w.mana-SPELLS.depulso.cost);const q=finishTask(c);expect(current(q,'charms').lessons).toBe(1);expect(schoolStatus(q).housePoints).toBe(3);expect(practiceNeed(4,3)).toBeGreaterThan(practiceNeed(4,2));expect(validateSave(q)).toBe(true);expect(blocked(p,'school:lesson:charms')).toBeNull()});
});
describe('1.1 zaklęcia, zamówienia i wydarzenia',()=>{
 it.each(SPELL_IDS.filter(k=>RULES[k].yearMin===3))('%s działa i nie psuje walki',k=>{const q=move(third(5*WEEK),'court');q.spells[k]=50;for(const kind of ['harry','echo','acromantula','sentinel'] as const){const p=act(q,'tour:fight');p.combat!.kind=kind;p.hp=20;const n=battle(p,k);if(SPELLS[k].combat){expect(n).not.toBe(p);expect(validateSave(n)).toBe(true);expect(n.mana).toBeLessThan(p.mana)}else expect(n).toBe(p)}});
 it('Duro osłania mocniej w następnej turze, a Vulnera Sanentur leczy mocniej niż Episkey',()=>{const q=move(third(5*WEEK),'court');Object.assign(q.spells,{duro:0,vulnera:0});const p=act(q,'tour:fight');p.combat!.intent='counter';p.hp=20;expect(battle(p,'duro').combat!.carry).toBeGreaterThan(10);expect(battle(p,'vulnera').hp).toBeGreaterThan(battle(p,'mend').hp)});
 it('każde zamówienie płaci raz',()=>{const mine=ORDERS.filter(o=>'year' in o&&o.year===3);expect(mine).toHaveLength(6);for(const o of mine)for(const way of ['paid','gift']){const p=third(o.monthFrom*WEEK);p.craft={v:1,stock:{},potions:{[o.potion]:o.n},made:{},gear:[],worn:{},gathered:{},orders:{}};const q=act(p,'craft:order:'+o.id+':'+way);expect(q.coins-p.coins,o.id).toBe(way==='paid'?o.pay:0);expect(act(q,'craft:order:'+o.id+':'+way)).toBe(q);expect(validateSave(q)).toBe(true)}});
 it('dziesięć wydarzeń: każde działa raz i ma wybór bez zaklęć i progów',()=>{const ids=Object.keys(THIRD_SCENES);expect(ids).toHaveLength(10);for(const id of ids){const s=termScene(id)!,free=s.choices.filter(c=>!c.spell&&!c.need);expect(free.length,id).toBeGreaterThan(0);for(let n=0;n<3;n++){const p=move(third(9*WEEK),s.location);p.spells=Object.fromEntries(SPELL_IDS.map(k=>[k,30]));p.mana=maxMana(p);expect(sceneBlocked(p,'sc:'+id+':'+n),id).toBeNull();const q=act(p,'sc:'+id+':'+n);expect(q).not.toBe(p);expect(validateSave(q)).toBe(true);expect(act(q,'sc:'+id+':'+n)).toBe(q)}}});
 it('Nell pamięta wrzesień',()=>{const text=termScene('y3-whisper')!.text as (p:Player)=>string,p=third();expect(new Set([0,1,2].map(n=>text({...p,flags:[...p.flags,'sc:y3-trunk:'+n]}))).size).toBe(3);expect(text(p)).toMatch(/^Dziś/)});
});
it('nowe teksty nie zdradzają płci gracza',()=>{const scenes=Object.values(THIRD_SCENES) as readonly TermScene[],text=[...SUBJECT_IDS.flatMap(s=>lessonsIn(3,s).flatMap(l=>[l.intro,l.task,l.trick!.result,l.question.text,l.question.explain,...l.question.answers])),...practicalSets(3).flat().flatMap(s=>[s.text,...s.options.flatMap(o=>[o.text,o.result])]),...scenes.flatMap(s=>[typeof s.text==='string'?s.text:s.text(graduate()),...s.choices.flatMap(c=>[c.title,c.result])]),...FATES.flatMap(f=>[QUIET_TWO[f].text,...QUIET_TWO[f].choices.map(c=>c.result)]),...Object.values(HOME_TWO).flatMap(h=>[h.place,...h.choices.map(c=>c.result)]),...Object.values(LETTERS_TWO),...ORDERS.flatMap(o=>'year' in o&&o.year===3?[o.text,o.paid.result,o.gift.result]:[])];expect(text.filter(t=>/(?<![\p{L}])\p{L}+(łeś|łaś|łbyś|łabyś)(?![\p{L}])/u.test(t))).toEqual([])});
describe('1.1 trzy lata bez wstrzykiwania stanu',()=>{
 it.each((Object.keys(HOUSES) as House[]).map((h,i)=>[h,(['ambitious','calm','learning','explorer'] as Pace[])[i]] as const))('dom %s, styl %s',(h,pace)=>{let p=playYear(h,pace).p;p=playYear(h,pace,{},undefined,p).p;p=playYear(h,pace,{},x=>expect(validateSave(x)).toBe(true),p).p;
  const s=schoolOf(p);expect(yearOf(p)).toBe(3);expect(SUBJECT_IDS.reduce((n,k)=>n+s.subjects[k].lessons,0)).toBe(30);expect(s.cup).not.toBeNull();expect(s.exams.theory.best).toBeGreaterThanOrEqual(50);expect(p.spells.veil).toBeUndefined();if(pace!=='calm')expect(SPELL_IDS.filter(k=>RULES[k].yearMin===3&&p.spells[k]!==undefined).length).toBeGreaterThanOrEqual(6)},30000);
});
