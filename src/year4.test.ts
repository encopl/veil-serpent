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
import {HOME_THREE,LETTERS_THREE,QUIET_THREE,type VoiceFate} from './summer3';
import {FOURTH_SCENES} from './fourthTerm';
import {tripsAhead,tripsNow} from './travel';
import {certificates,validateYears,yearOf,yearTime} from './year';
const FATES=Object.keys(QUIET_THREE) as VoiceFate[];
const learned=(knowledge:number,practice:number)=>Object.fromEntries(SUBJECT_IDS.map(s=>[s,{knowledge,practice:s==='history'?0:practice,lessons:5}])) as never;
/** Postać po trzecim roku, z ukończonym rozdziałem VI. */
function graduate(fate:VoiceFate='hour',origin:Origin='ordinary',time=3*YEAR+3):Player{
 const p=act(createPlayer({name:'Rowan Ashford',portrait:1,house:'aster',origin,wand:'ash',trait:'mind'}),'welcome');
 Object.assign(p,{time,stage:10,level:18,coins:40});p.flags.push('crypt-open','reported','chapter2-truth','house-virtue','permit-home','knot-done','knot-sealed','summer-home-0','summer2-home-1','sc:y3-farewell:1');
 p.years={year:3,start:2*YEAR,base:35,first:{subjects:learned(60,50),exams:{theory:55,practical:null},points:50,won:false,tournament:4},second:{subjects:learned(70,60),exams:{theory:66,practical:61},points:90,won:true,tournament:2}};
 const done=(ending:string,day:number)=>({step:null,choices:[],ending,started:1,day});p.quests={ch3:done('friends',100),ch4:done('watch',120),ch5:done('keeper',160),ch6:done(fate,190)};
 p.school=emptySchool();for(const s of SUBJECT_IDS)p.school.subjects[s]={knowledge:75,practice:s==='history'?0:65,lessons:5,studies:2,drills:1};p.school.ledger={'lesson:charms:0':3};p.school.exams.theory={attempts:1,best:78,last:null};p.school.exams.practical={attempts:1,best:69,last:null};
 for(const k of SPELL_IDS)if(RULES[k].yearMin<4&&k!=='veil')p.spells[k]=80;for(const a of Object.keys(p.attrs) as (keyof Player['attrs'])[])p.attrs[a]=7;p.tournament={round:4,day:190};
 return move({...p,hp:maxHP(p),mana:maxMana(p)},'hall');
}
const holidays=(p:Player,pick=0)=>{let q=act(p,'year:leave');for(let i=0;i<SUMMER_SCENES;i++)q=act(q,'year:pick:'+i+':'+pick);return q};
const fourth=(at=0,p=graduate())=>{const q=holidays(p);q.time+=at;q.hp=maxHP(q);q.mana=maxMana(q);return act(q,'school:dismiss')};
describe('1.2 trzecie wakacje',()=>{
 it('wyjazd czeka na rozdział VI',()=>{const p=graduate();expect(validateSave(p)).toBe(true);expect(leaveBlocked(p)).toBeNull();expect(leaveBlocked({...p,time:3*YEAR-1})).toMatch(/jeszcze trwa/);const {ch6,...rest}=p.quests!;expect(ch6).toBeDefined();expect(leaveBlocked({...p,quests:rest})).toMatch(/rozdział VI\./)});
 it.each(FATES.flatMap(f=>(Object.keys(ORIGINS) as Origin[]).map(o=>[f,o] as const)))('%s, %s: każdy wybór prowadzi do czwartego roku i daje poprawny zapis',(f,o)=>{
  for(let n=0;n<3;n++){let p=act(graduate(f,o),'year:leave');
   for(let i=0;i<SUMMER_SCENES;i++){const s=summerScene(p)!,q=act(p,'year:pick:'+i+':'+n);expect(validateSave(p)).toBe(true);expect(q).not.toBe(p);expect(act(q,'year:pick:'+i+':'+n)).toBe(q);expect(q.school!.report!.lines[0]).toBe(s.choices[n].result);if(i===2)expect(s.title).toBe(QUIET_THREE[f].title);p=q}
   expect(p.summer).toBeUndefined();expect(yearOf(p)).toBe(4);expect(validateSave(p)).toBe(true);for(const k of ['home','letter','quiet'])expect(p.flags).toContain('summer3-'+k+'-'+n);expect(p.school!.report!.lines.at(-1)).toMatch(/Zaczynasz czwarty rok/);expect(p.school!.report!.lines.at(-1)).toMatch(f==='master'?/oprócz jednego/:/tak, jak trzeba/)}});
 it('pisze najbliższa osoba, a kufer pamięta pierwsze wakacje',()=>{for(const w of ACQUAINTANCES){const p=graduate();changeRelation(p,w,'trust',10);changeRelation(p,w,'respect',10);const a=act(p,'year:leave');expect(a.summer!.who).toBe(w);expect(summerScene(a)!.text).toContain('stara latarka');const now=summerScene(act(a,'year:pick:0:0'))!;expect(now.title).toContain(nameOf(w));expect(now.text).toBe(LETTERS_THREE[w])}});
 it('lista strat mówi o właściwym roku',()=>{const p=graduate();p.school!.subjects.charms.lessons=2;const {lost,kept}=leftBehind(p);expect(lost.join()).toContain('lekcje trzeciego roku: 27 z 30');expect(kept.join()).toContain('ze wszystkich lat')});
 it('trzecie wakacje nie zdradzają, kto oddał Głosowi swój głos',()=>{for(const s of Object.values(QUIET_THREE))expect(JSON.stringify(s)).not.toMatch(/pierwszy stróż|matka Osmunda|zapomniany uczeń/i)});
});
describe('1.2 przejście na czwarty rok',()=>{
 it('zostają trzy świadectwa, a nauka się sumuje',()=>{const p=graduate(),q=holidays(p);expect(certificates(q)).toHaveLength(3);expect(q.years).toMatchObject({year:4,first:p.years!.first,second:p.years!.second,third:{exams:{theory:78,practical:69},tournament:4}});expect(yearTime(q)).toBe(0);expect(q.time%WEEK).toBe(0);
  for(const s of SUBJECT_IDS){expect(current(q,s).lessons).toBe(0);expect(progress(q,s).lessons).toBe(15)}expect(([1,2,3,4] as const).map(y=>examInYear(q,'theory',y))).toEqual([55,66,78,null]);expect(schoolStatus(q).housePoints).toBe(0);expect(cupTable(q).every(r=>r.total===0)).toBe(true);expect(seminarFlag(q,'theory')).toBe('seminar-theory-4')});
 it('punkty talentów zostają, a nowe czekają',()=>{const p=graduate(),q=holidays(p);expect(earnedPoints(q)).toBeGreaterThanOrEqual(earnedPoints(p));for(const m of MILESTONES.filter(m=>m.year===4)){expect(m.done(p),m.id).toBe(false);expect(m.done(q),m.id).toBe(false)}});
 it('zapis czwartego roku wymaga trzech świadectw',()=>{const y=fourth().years!,{third,...two}=y;expect(validateYears(y,4*YEAR)).toBe(true);expect(validateYears(two,4*YEAR)).toBe(false);expect(validateYears({...y,year:3},4*YEAR)).toBe(false);expect(validateYears({...two,year:3},4*YEAR)).toBe(true);expect(validateYears({...y,year:5},4*YEAR)).toBe(false);expect(validateYears({...y,third:{...third,won:1}},4*YEAR)).toBe(false)});
 it('czwartego roku nie da się zamknąć bez rozdziału VIII',()=>{const q=fourth(YEAR);expect(leaveBlocked(q)).toMatch(/rozdział VIII\./);expect(act(q,'year:leave')).toBe(q)});
 it('oferta należy do czwartego roku',()=>{const q=fourth(9*WEEK);expect(openOrders(q).map(o=>o.year)).toEqual(Array(6).fill(4));expect([...tripsNow(q),...tripsAhead(q)].filter(t=>t.year!==4)).toEqual([]);const open=QUESTS.filter(x=>questStatus(q,x)==='available');expect(open.length).toBeGreaterThan(8);expect(open.filter(x=>x.start.year!==4)).toEqual([]);expect(chapterStep(q)!.title).toBe('Rozdział VII · Dziura po imieniu');expect(openScenes(graduate()).some(id=>termScene(id)!.year===4)).toBe(false);expect(openOrders(graduate()).some(o=>o.year===4)).toBe(false)});
 it('rozpoczęty quest z trzeciego roku można dokończyć',()=>{const p=graduate(),quest=QUESTS.find(x=>x.start.year===3&&x.size!=='chapter')!;p.quests![quest.id]={step:quest.first,choices:[],started:2*YEAR,day:150} as never;expect(questStatus(holidays(p),quest)).toBe('active')});
 it('turniej kończy się walką z Lupinem i osobną nagrodą',()=>{let p=move(fourth(5*WEEK),'court');for(const kind of ['ron','luna','neville','lupin']){p=act({...p,hp:maxHP(p),mana:maxMana(p),location:'court',time:p.time+4},'tour:fight');expect(p.combat!.kind).toBe(kind);p.combat!.hp=1;p.combat!.intent='strike';p=battle(p,'spark')}expect(p.flags).toContain('tour-won-4');expect(p.flags).not.toContain('tour-won-3');expect(validateSave(p)).toBe(true)});
});
describe('1.2 program czwartego roku',()=>{
 const all=SUBJECT_IDS.flatMap(s=>lessonsIn(4,s));
 it('ma 30 nowych lekcji, każda ze sztuczką opartą na czarze trzeciego roku',()=>{expect(new Set(all.map(l=>l.title)).size).toBe(30);const past=new Set(([1,2,3] as const).flatMap(y=>SUBJECT_IDS.flatMap(s=>lessonsIn(y,s).map(l=>l.title))));for(const l of all){expect(past.has(l.title),l.title).toBe(false);expect(RULES[l.trick!.spell].yearMin,l.title).toBe(3);expect(new Set(l.question.answers).size).toBe(3)}});
 it('dobra odpowiedź nie ma stałego miejsca, także na egzaminie',()=>{for(const i of [0,1,2]){expect(all.filter(l=>l.question.correct===i).length).toBeGreaterThan(7);for(const set of theorySets(4))expect(set.filter(q=>q.correct===i)).toHaveLength(2)}});
 const mine=SPELL_IDS.filter(k=>RULES[k].yearMin===4);
 it('ma osiem nowych czarów',()=>expect(mine).toHaveLength(8));
 it.each(mine)('%s ma lekcję w swoim przedmiocie albo wyrasta z czaru, który już znasz, i osiągalne wymagania',k=>{const r=RULES[k],i=lessonsIn(4,r.subject).findIndex(l=>l.spell===k);expect(i,k).toBeGreaterThanOrEqual(0);expect(i+1).toBeLessThanOrEqual(r.lessons);if(r.lessons>3)expect(r.monthFrom).toBeGreaterThanOrEqual(5);for(const m of Object.keys(r.mastery) as SpellId[])expect(RULES[m].yearMin).toBeLessThan(4);expect(studyPath(k)).toMatch(/^Czwarty rok\. /);expect(studyBlocked(graduate(),k)).toMatch(/czwartego roku nauki. Najpierw zakończ trzeci rok/)});
 it('egzaminy mają ten sam kształt, a każdą stację da się zdać bez nowych czarów',()=>{for(const f of [theorySets,practicalSets])expect(f(4).map(x=>x.length)).toEqual(f(1).map(x=>x.length));for(const set of practicalSets(4))for(const s of set)expect(s.options.some(o=>o.base>=9&&(!o.spell||RULES[o.spell].yearMin<4)),s.title).toBe(true);expect(practiceNeed(4,4)).toBeGreaterThan(practiceNeed(4,3))});
 it.each(mine)('%s działa i nie psuje walki',k=>{const q=move(fourth(5*WEEK),'court');q.spells[k]=50;for(const kind of ['lupin','echo','acromantula','sentinel'] as const){const p=act(q,'tour:fight');p.combat!.kind=kind;p.hp=20;const n=battle(p,k);if(SPELLS[k].combat){expect(n).not.toBe(p);expect(validateSave(n)).toBe(true);expect(n.mana).toBeLessThan(p.mana)}else expect(n).toBe(p)}});
 it('Oppugno po Avis i Bombarda w osłonę biją mocniej, Maxima osłania mocniej niż Totalum',()=>{const q=move(fourth(5*WEEK),'court');Object.assign(q.spells,{oppugno:0,bombarda:0,maxima:0,totalum:0});const fight=(set:(p:Player)=>void)=>{const p=act(q,'tour:fight');Object.assign(p.combat!,{kind:'hermione',intent:'strike',hp:500,max:500,far:false});p.combat!.power=20;set(p);return p},dealt=(p:Player,k:SpellId)=>500-battle(p,k).combat!.hp;
  expect(dealt(fight(p=>{p.combat!.last='avis'}),'oppugno')).toBeGreaterThan(dealt(fight(()=>{}),'oppugno')+5);expect(dealt(fight(p=>{p.combat!.shell=0;p.combat!.intent='guard'}),'bombarda')).toBeGreaterThan(8);expect(battle(fight(()=>{}),'maxima').hp).toBeGreaterThanOrEqual(battle(fight(()=>{}),'totalum').hp)});
});
describe('1.2 zamówienia i wydarzenia',()=>{
 it('każde zamówienie płaci raz',()=>{const mine=ORDERS.filter(o=>'year' in o&&o.year===4);expect(mine).toHaveLength(6);for(const o of mine)for(const way of ['paid','gift']){const p=fourth(o.monthFrom*WEEK);p.craft={v:1,stock:{},potions:{[o.potion]:o.n},made:{},gear:[],worn:{},gathered:{},orders:{}};p.items.tonic=3;const q=act(p,'craft:order:'+o.id+':'+way);expect(q.coins-p.coins,o.id).toBe(way==='paid'?o.pay:0);expect(act(q,'craft:order:'+o.id+':'+way)).toBe(q);expect(validateSave(q)).toBe(true)}});
 it('dziesięć wydarzeń: każde działa raz i ma wybór bez zaklęć i progów, a każdy nowy czar poza Oppugno przydaje się w którymś',()=>{const ids=Object.keys(FOURTH_SCENES);expect(ids).toHaveLength(10);const used=new Set<SpellId>();for(const id of ids){const s=termScene(id)!,free=s.choices.filter(c=>!c.spell&&!c.need);for(const c of s.choices)if(c.spell)used.add(c.spell);expect(free.length,id).toBeGreaterThan(0);for(let n=0;n<3;n++){const p=move(fourth(9*WEEK),s.location);p.spells=Object.fromEntries(SPELL_IDS.map(k=>[k,30]));p.mana=maxMana(p);expect(sceneBlocked(p,'sc:'+id+':'+n),id).toBeNull();const q=act(p,'sc:'+id+':'+n);expect(q).not.toBe(p);expect(validateSave(q)).toBe(true);expect(act(q,'sc:'+id+':'+n)).toBe(q)}}expect(used.size).toBe(7)});
 it('Nell pamięta czerwcową rozmowę, a Jasper wrzesień',()=>{const say=(id:string,flag:string)=>(termScene(id)!.text as (p:Player)=>string)({...fourth(),flags:[flag]});expect(new Set([0,1,2].map(n=>say('y4-trunk','sc:y3-farewell:'+n))).size).toBe(3);expect(new Set([0,1,2].map(n=>say('y4-wand','sc:y4-trunk:'+n))).size).toBe(3);expect(say('y4-trunk','x')).toMatch(/^Na środku/)});
});
it('nowe teksty nie zdradzają płci gracza',()=>{const scenes=Object.values(FOURTH_SCENES) as readonly TermScene[],text=[...SUBJECT_IDS.flatMap(s=>lessonsIn(4,s).flatMap(l=>[l.intro,l.task,l.trick!.result,l.question.text,l.question.explain,...l.question.answers])),...practicalSets(4).flat().flatMap(s=>[s.text,...s.options.flatMap(o=>[o.text,o.result])]),...scenes.flatMap(s=>[typeof s.text==='string'?s.text:s.text(graduate()),...s.choices.flatMap(c=>[c.title,c.desc,c.result])]),...FATES.flatMap(f=>[QUIET_THREE[f].text,...QUIET_THREE[f].choices.map(c=>c.result)]),...Object.values(HOME_THREE).flatMap(h=>[h.place,...h.choices.map(c=>c.result)]),...Object.values(LETTERS_THREE),...ORDERS.flatMap(o=>'year' in o&&o.year===4?[o.text,o.paid.result,o.gift.result]:[])];expect(text.filter(t=>/(?<![\p{L}])\p{L}+(łeś|łaś|łbyś|łabyś)(?![\p{L}])/u.test(t))).toEqual([])});
describe('1.2 cztery lata bez wstrzykiwania stanu',()=>{
 it.each((Object.keys(HOUSES) as House[]).map((h,i)=>[h,(['ambitious','calm','learning','explorer'] as Pace[])[i]] as const))('dom %s, styl %s',(h,pace)=>{let p=playYear(h,pace).p;for(let y=2;y<4;y++)p=playYear(h,pace,{},undefined,p).p;p=playYear(h,pace,{},x=>expect(validateSave(x)).toBe(true),p).p;
  const s=schoolOf(p);expect(yearOf(p)).toBe(4);expect(SUBJECT_IDS.reduce((n,k)=>n+s.subjects[k].lessons,0)).toBe(30);expect(s.cup).not.toBeNull();expect(s.exams.theory.best).toBeGreaterThanOrEqual(50);expect(p.spells.veil).toBeUndefined();if(pace!=='calm')expect(SPELL_IDS.filter(k=>RULES[k].yearMin===4&&p.spells[k]!==undefined).length).toBeGreaterThanOrEqual(6)},60000);
});
