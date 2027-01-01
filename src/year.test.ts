import {describe,expect,it} from 'vitest';
import {act,battle,clock,createPlayer,maxHP,maxMana,move,validateSave,type Player} from './engine';
import {HOUSES,ORIGINS,SPELLS,type Origin,type SpellId} from './data';
import {WEEK,YEAR} from './calendar';
import {EXAM_IDS,SUBJECTS,SUBJECT_IDS,lessonsIn,practicalSets,theorySets} from './curriculum';
import {blocked,current,emptySchool,missedLessons,progress,schoolOf} from './education';
import {cupTable} from './cup';
import {schoolStatus} from './school';
import {ACQUAINTANCES,changeRelation,nameOf} from './social';
import {QUESTS,questScene,questStatus,questsWith} from './quests';
import {FORBIDDEN,RULES,SPELL_IDS,future,requirements,studyBlocked,studyPlace} from './spellcraft';
import {SUMMER_SCENES,closest,keyFate,leaveBlocked,leftBehind,summerScene} from './summer';
import {earnedPoints} from './specializations';
import {openOrders} from './craft';
import {ORDERS} from './orders';
import {openScenes,termScene} from './secondTerm';
import {tripsAhead,tripsNow,placeShut} from './travel';
import {roundsOf,tournamentBlocked} from './tournament';
import {FORMS} from './patronus';
import {monthOpen,yearOf,yearTime} from './year';
import saves6 from '../tests/fixtures/saves-0.6.0.json';
import saves7 from '../tests/fixtures/saves-0.7.0.json';
import saves8 from '../tests/fixtures/saves-0.8.0.json';
import {finishTask,castSpell} from './testTools';
const old=[saves6,saves7,saves8].flatMap((f,i)=>Object.entries(f.players as unknown as Record<string,Player>).map(([k,p])=>['0.'+(6+i)+'.0 '+k,p] as const));
const FATES=['knot-sealed','knot-shared','knot-kept'] as const;
/** Postać po pierwszym roku, z rozstrzygniętą drugą pieczęcią. */
function graduate(fate:typeof FATES[number]='knot-sealed',origin:Origin='ordinary',time=YEAR+3):Player{
 const p=act(createPlayer({name:'Rowan Ashford',portrait:1,house:'aster',origin,wand:'ash',trait:'mind'}),'welcome');
 Object.assign(p,{time,stage:10,level:11,coins:40});p.flags.push('crypt-open','reported','chapter2-truth','house-virtue','permit-home','knot-done',fate);
 p.school=emptySchool();for(const s of SUBJECT_IDS)p.school.subjects[s]={knowledge:80,practice:s==='history'?0:70,lessons:5,studies:2,drills:1};p.school.ledger={'lesson:charms:0':3,'exam:theory':10};p.school.exams.theory={attempts:1,best:72,last:null};
 for(const k of SPELL_IDS)if(RULES[k].yearMin===1)p.spells[k]=60;for(const a of Object.keys(p.attrs) as (keyof Player['attrs'])[])p.attrs[a]=7;p.tournament={round:4,day:60};
 return move({...p,hp:maxHP(p),mana:maxMana(p)},'hall');
}
const holidays=(p:Player,pick=0)=>{let q=act(p,'year:leave');for(let i=0;i<SUMMER_SCENES;i++)q=act(q,'year:pick:'+i+':'+pick);return q};
const second=(at=0,p=graduate())=>{const q=holidays(p);q.time+=at;q.hp=maxHP(q);q.mana=maxMana(q);return act(q,'school:dismiss')};
describe('1.0 pierwszy rok pozostaje nietknięty',()=>{
 it.each(old)('zapis %s to nadal pierwszy rok, bez dopisanych pól',(_,p)=>{const before=JSON.stringify(p);expect(validateSave(p)).toBe(true);expect(yearOf(p)).toBe(1);expect(yearTime(p)).toBe(p.time);questsWith(p,'available');openOrders(p);openScenes(p);expect(JSON.stringify(p)).toBe(before)});
 it('w pierwszym roku nie widać niczego z drugiego',()=>{const p=graduate();expect(openOrders(p).some(o=>o.year)).toBe(false);expect(openScenes(p).some(id=>termScene(id)!.year)).toBe(false);for(const k of SPELL_IDS)if(RULES[k].yearMin===2)expect(studyBlocked(move(p,studyPlace(k)),k)).not.toBeNull()});
});
describe('1.0 wakacje',()=>{
 it('wyjazd czeka na koniec roku, rozdział II i drugą pieczęć',()=>{const p=graduate();expect(leaveBlocked(p)).toBeNull();expect(leaveBlocked({...p,time:YEAR-1})).toMatch(/jeszcze trwa/);expect(leaveBlocked({...p,stage:9})).toMatch(/rozdział II/);expect(leaveBlocked({...p,flags:p.flags.filter(f=>f!=='knot-done')})).toMatch(/pieczęci/);expect(leaveBlocked(move(p,'library'))).toMatch(/Wielka Sala/);
  const early={...p,time:YEAR-1};expect(act(early,'year:leave')).toBe(early)});
 it.each(FATES.flatMap(f=>(Object.keys(ORIGINS) as Origin[]).map(o=>[f,o] as const)))('%s, %s: każdy wybór prowadzi do drugiego roku i daje poprawny zapis',(f,o)=>{
  for(let n=0;n<3;n++){let p=act(graduate(f,o),'year:leave');expect(p.summer).toBeDefined();expect(validateSave(p)).toBe(true);
   for(let i=0;i<SUMMER_SCENES;i++){const s=summerScene(p)!;expect(s.choices).toHaveLength(3);const q=act(p,'year:pick:'+i+':'+n);expect(q).not.toBe(p);expect(act(q,'year:pick:'+i+':'+n)).toBe(q);expect(validateSave(q)).toBe(true);expect(q.school!.report!.lines[0]).toBe(s.choices[n].result);p=q}
   expect(p.summer).toBeUndefined();expect(yearOf(p)).toBe(2);expect(p.flags).toContain('summer-home-'+n)}});
 it('w czasie wakacji nic innego nie działa, a los klucza zmienia ostatnią scenę',()=>{const p=act(graduate(),'year:leave');for(const a of ['rest','school:wait','trip:permit:home','spell:accio'])expect(act(p,a)).toBe(p);expect(move(p,'library')).toBe(p);expect(new Set(FATES.map(f=>keyFate(graduate(f)))).size).toBe(3)});
 it('pisze najbliższa osoba, a kto z nikim się nie zżył, dostaje list od Lupina',()=>{const p=graduate();p.rels.warden={trust:0,respect:0,fear:0};p.rels.mira={trust:0,respect:0,fear:0};p.rels.dorian={trust:0,respect:0,fear:0};expect(closest(p)).toBe('warden');
  for(const w of ACQUAINTANCES){const q=structuredClone(p);changeRelation(q,w,'trust',9);expect(closest(q)).toBe(w);const s=act(act(q,'year:leave'),'year:pick:0:0');expect(summerScene(s)!.title).toContain(nameOf(w));expect(summerScene(s)!.text.length).toBeGreaterThan(120)}});
 it('uczciwie pokazuje, co przepada, a co jedzie dalej',()=>{const {lost,kept}=leftBehind(graduate());expect(lost.join()).toContain('nierozpoczęte questy');expect(kept.join()).toContain('zaklęcia')});
});
describe('1.0 przeniesienie postaci',()=>{
 it('postać zachowuje siebie, a szkoła zaczyna się od nowa',()=>{const p=graduate(),q=holidays(p);for(const k of ['id','name','house','level','attrs','spells','items'] as const)expect(q[k]).toEqual(p[k]);expect([p.coins,p.coins+10]).toContain(q.coins);
  expect(q.time%WEEK).toBe(0);expect(q.time).toBeGreaterThanOrEqual(p.time);expect(clock(q)).toEqual({day:1,period:'Poranek'});expect(yearTime(q)).toBe(0);expect(schoolStatus(q).housePoints).toBe(0);expect(cupTable(q).every(r=>r.total===0)).toBe(true);
  for(const s of SUBJECT_IDS){expect(current(q,s)).toEqual({knowledge:0,practice:0,lessons:0});expect(progress(q,s)).toEqual({knowledge:80,practice:s==='history'?0:70,lessons:5});expect(missedLessons(q,s)).toBe(0)}
  expect(q.years!.first.exams).toEqual({theory:72,practical:null});expect(q.years!.first.tournament).toBe(4);expect(q.tournament).toBeUndefined();expect(schoolStatus(q).staff).toBe(schoolStatus(p).staff);expect(earnedPoints(q)).toBeGreaterThanOrEqual(earnedPoints(p))});
 it.each([YEAR,YEAR+1,YEAR+27,YEAR+28,YEAR*3+5])('czas %i zostaje wyrównany do poniedziałku i nigdy się nie cofa',t=>{const q=holidays(graduate('knot-sealed','ancient',t));expect(q.time).toBeGreaterThanOrEqual(t);expect(q.time%WEEK).toBe(0);expect(validateSave(q)).toBe(true)});
 it('drugi raz wyjechać nie można, a kopia jest zwykłym, osobnym zapisem',()=>{const q=second(YEAR);expect(leaveBlocked(q)).toMatch(/rozdział IV/);expect(validateSave({...graduate(),copy:true})).toBe(true);expect(holidays({...graduate(),copy:true}).copy).toBeUndefined()});
 it.each([['rok 3',{year:3}],['początek w środku tygodnia',{start:YEAR+1}],['początek w przyszłości',{start:YEAR*9}],['brak świadectwa',{first:undefined}]])('odrzuca uszkodzony zapis: %s',(_,edit)=>{const q=holidays(graduate());Object.assign(q.years!,edit);expect(validateSave(q)).toBe(false)});
 it('nierozpoczęte questy znikają, a rozpoczęty można dokończyć',()=>{let p=graduate();const quest=questsWith(p,'available').find(x=>x.size!=='short')!,s=questScene(p,quest)!,n=s.choices.findIndex(c=>!c.need&&!c.spell&&!c.potion&&!c.fight);p=act(move(p,s.location),'q:'+quest.id+':'+s.id+':'+n);expect(questStatus(p,quest)).toBe('active');
  const q=holidays(move(p,'hall'));expect(QUESTS.filter(x=>questStatus(q,x)==='available'&&x.start.year!==2)).toEqual([]);expect(questStatus(q,quest)).toBe('active');const now=questScene(q,quest)!,k=now.choices.findIndex(c=>!c.need&&!c.spell&&!c.potion&&!c.fight);expect(act(move(q,now.location),'q:'+quest.id+':'+now.id+':'+k)).not.toBe(q);expect(act(move(q,now.location),'q:'+quest.id+':'+now.id+':'+k).quests![quest.id].choices).toHaveLength(2)});
 it('wydarzenia i wyjazdy pierwszego roku nie wracają, a wieś jest otwarta od września',()=>{const q=second(5*WEEK);expect(openScenes(q).every(id=>termScene(id)!.kind==='class'||termScene(id)!.year===2)).toBe(true);expect(tripsNow(q).every(t=>t.year===2)).toBe(true);expect(tripsAhead(q).every(t=>t.year===2)).toBe(true);expect(placeShut(second(5*4),'village')).toBeNull();expect(openOrders(q).length).toBeGreaterThan(3);expect(openOrders(q).every(o=>o.year===2)).toBe(true)});
});
describe('1.0 program drugiego roku',()=>{
 const all=SUBJECT_IDS.flatMap(s=>lessonsIn(2,s).map(l=>({s,l})));
 it('ma 30 nowych lekcji, każda ze sztuczką opartą na czarze pierwszego roku',()=>{expect(all).toHaveLength(30);expect(new Set(all.map(x=>x.l.title)).size).toBe(30);const first=new Set(SUBJECT_IDS.flatMap(s=>lessonsIn(1,s).map(l=>l.title)));for(const {l} of all){expect(first.has(l.title)).toBe(false);expect(l.trick,l.title).toBeDefined();expect(RULES[l.trick!.spell].yearMin).toBe(1);expect(new Set(l.question.answers).size).toBe(3)}});
 it('dobra odpowiedź nie ma stałego miejsca',()=>{for(const i of [0,1,2])expect(all.filter(x=>x.l.question.correct===i).length).toBeGreaterThan(5)});
 it('każdy czar drugiego roku ma lekcję w swoim przedmiocie, najpóźniej wtedy, gdy jest wymagana',()=>{for(const k of SPELL_IDS){if(RULES[k].yearMin!==2||FORBIDDEN.includes(k)||k==='expulso')continue;const i=lessonsIn(2,RULES[k].subject).findIndex(l=>l.spell===k);expect(i,k).toBeGreaterThanOrEqual(0);expect(i+1,k).toBeLessThanOrEqual(RULES[k].lessons);if(RULES[k].lessons>3)expect(RULES[k].monthFrom,k).toBeGreaterThanOrEqual(5)}});
 it('egzaminy mają ten sam kształt co w pierwszym roku, ale inne pytania',()=>{for(const f of [theorySets,practicalSets])expect(f(2).map(x=>x.length)).toEqual(f(1).map(x=>x.length));expect(theorySets(2)[0][0].text).not.toBe(theorySets(1)[0][0].text);for(const set of practicalSets(2))for(const s of set)expect(s.options.some(o=>!o.spell||RULES[o.spell].yearMin===1)).toBe(true)});
 it('lekcja: sztuczka zużywa energię, podnosi opanowanie i wymaga znajomości czaru',()=>{const p=move(second(),SUBJECTS.charms.location),a=act(act(p,'school:lesson:charms'),'school:answer:1');const w=act(a,'school:approach:practice');expect(blocked({...w,spells:{light:0}},'school:cast')).toMatch(/Nie znasz/);const c=act(w,'school:cast');expect(c.mana).toBe(w.mana-SPELLS.ward.cost);expect(c.spells.ward).toBe(65);const q=finishTask(c);expect(current(q,'charms').lessons).toBe(1);expect(schoolStatus(q).housePoints).toBe(3);expect(validateSave(q)).toBe(true)});
 it('w pierwszym roku sztuczki nie ma',()=>{const p=move(graduate(),'classroom');p.school=emptySchool();p.time=YEAR;const a=act(act(p,'school:lesson:charms'),'school:answer:1');expect(blocked(act(a,'school:approach:practice'),'school:cast')).toMatch(/Nikt nie podsunął/)});
 it('zajęcia zaawansowane czekają na luty drugiego roku',()=>{const q=second();q.school=emptySchool();for(const s of SUBJECT_IDS)q.school.subjects[s].lessons=3;expect(blocked(q,'school:lesson:charms')).toMatch(/w lutym/);const feb=act(q,'school:wait:term');expect(yearTime(feb)).toBe(5*WEEK);expect(monthOpen(feb,5,2)).toBe(true)});
 it('Puchar drugiego roku rozstrzyga się raz, na końcu drugiego roku',()=>{let q=second(YEAR-1);expect(schoolOf(q).cup).toBeNull();q=act(q,'school:wait');expect(schoolOf(q).cup).not.toBeNull();const coins=q.coins;expect(act(q,'school:wait').coins).toBe(coins)});
 it('turniej ma nową drabinkę i czeka na luty',()=>{expect(roundsOf(second())).not.toEqual(roundsOf(graduate()));expect(tournamentBlocked(move(second(),'court'))).toMatch(/lutym/);let q=act(move(second(5*WEEK),'court'),'tour:fight');expect(q.combat!.kind).toBe('linnea');q.combat!.hp=1;q=battle(q,'spark');expect(q.tournament!.round).toBe(1)});
});
it('każde zamówienie drugiego roku płaci raz i nie wymaga receptury z późniejszego miesiąca',()=>{for(const o of ORDERS.filter(o=>'year' in o&&o.year===2))for(const way of ['paid','gift']){expect(o.monthFrom,o.id).toBeGreaterThanOrEqual(0);const p=second(o.monthFrom*WEEK);if(o.potion==='tonic')p.items.tonic=o.n;else p.craft={v:1,stock:{},potions:{[o.potion]:o.n},made:{},gear:[],worn:{},gathered:{},orders:{}};const q=act(p,'craft:order:'+o.id+':'+way);expect(q.coins-p.coins,o.id).toBe(way==='paid'?o.pay:0);expect(act(q,'craft:order:'+o.id+':'+way)).toBe(q);expect(validateSave(q)).toBe(true)}});
describe('1.0 zaklęcia drugiego roku',()=>{
 const taught=SPELL_IDS.filter(k=>RULES[k].yearMin===2&&!FORBIDDEN.includes(k));
 it('jest ich dziewięć, a Crucio nie uczy nikt',()=>{expect(taught).toHaveLength(9);const q=move(second(9*WEEK),'court');expect(future(q,'veil')).toBe(true);expect(studyBlocked(q,'veil')).toMatch(/nie jest dostępne/);const legacy={...graduate(),spells:{light:5,veil:40}} as Player;expect(holidays(legacy).spells.veil).toBe(40)});
 it('nauka z pierwszego roku nie zastępuje nauki z drugiego, ale wystarcza na zaległe czary',()=>{const q=second(9*WEEK);expect(requirements(q,'depulso').some(r=>!r.ok&&r.label.startsWith('lekcje'))).toBe(true);delete q.spells.reducto;expect(requirements(q,'reducto').filter(r=>r.theory).every(r=>r.ok)).toBe(true)});
 it.each(taught)('%s działa, zapisuje się i nie psuje walki',k=>{const q=second();q.spells[k]=50;q.location='court';const c=act({...q,combat:null},'rest');expect(c).toBeDefined();for(const kind of ['cedric','echo','acromantula'] as const){let p=structuredClone(q);p.time+=5*WEEK;p=act(p,'tour:fight');p.combat!.kind=kind;p.mana=maxMana(p);const n=battle(p,k as SpellId);if(SPELLS[k].combat){expect(n).not.toBe(p);expect(validateSave(n)).toBe(true);expect(n.mana).toBeLessThan(p.mana)}else expect(n).toBe(p)}});
 it('Patronus rani tylko cienie i echa',()=>{const q=second(5*WEEK);q.location='court';q.spells.patronum=0;const hit=(kind:'echo'|'cedric')=>{const p=act(q,'tour:fight');p.combat!.kind=kind;p.combat!.intent='strike';return p.combat!.hp-(battle(p,'patronum').combat?.hp??0)};expect(hit('cedric')).toBe(0);expect(hit('echo')).toBeGreaterThan(10)});
 it('Patronus ma postać z charakteru, można go przyjąć albo spróbować jutro',()=>{let q=second(8*WEEK);q.morals.honesty=15;q.location='court';q.school=emptySchool();Object.assign(q.school.subjects.defence,{knowledge:90,practice:90,lessons:5});q.study={patronum:{sessions:RULES.patronum.sessions,day:1,found:true}};q.mana=maxMana(q);
  q=castSpell(q,'patronum');expect(q.spells.patronum).toBe(0);expect(q.patronus!.form).toBe('honesty');expect(q.school!.report!.lines[0]).toBe(FORMS.honesty.text);expect(validateSave(q)).toBe(true);expect(act(q,'patronus:again')).toBe(q);const next=act({...q,time:q.time+4},'patronus:again');expect(next.patronus!.form).not.toBe('honesty');const kept=act(next,'patronus:keep');expect(kept.patronus!.kept).toBe(true);expect(act({...kept,time:kept.time+40},'patronus:again').patronus!.form).toBe(next.patronus!.form);expect(validateSave(kept)).toBe(true)});
});
it('dom nie zmienia przejścia między latami',()=>{for(const h of Object.keys(HOUSES) as (keyof typeof HOUSES)[]){const q=holidays({...graduate(),house:h});expect(schoolStatus(q).housePoints).toBe(0);expect(validateSave(q)).toBe(true)}expect(EXAM_IDS).toHaveLength(2)});
