import {describe,it,expect,vi} from 'vitest';
import {act,battle,clock,createPlayer,maxMana,move,startCombat,train,validateSave,type Player} from './engine';
import {HOUSES,SPELLS,type House} from './data';
import {DAY,WEEK,YEAR,calendar} from './calendar';
import {PRACTICAL_SETS,SUBJECTS,SUBJECT_IDS,TIMETABLE,type ExamId,type SubjectId} from './curriculum';
import {blocked,examProgress,examReadiness,gradeOf,missedLessons,nextExamTime,nextLessonTime,progress,schoolOf,solveStep} from './education';
import {finishTask,repeatOnce} from './testTools';
import {cupTable,othersScore} from './cup';
import {schoolStatus} from './school';
import old1 from '../tests/fixtures/save-0.1.0-chapter1.json';
import old2 from '../tests/fixtures/save-0.2.0-chapter2.json';
import oldDetention from '../tests/fixtures/save-0.2.0-detention.json';

const make=(house:House='aster')=>act(createPlayer({name:'Rowan Ashford',portrait:1,house,origin:'ordinary',wand:'ash',trait:'mind'}),'welcome');
const load=(f:{player:unknown})=>structuredClone(f.player) as Player;
const run=(p:Player,...actions:string[])=>actions.reduce((q,a)=>{const n=act(q,a);if(n===q)throw Error(a+': '+blocked(q,a));return n},p);
const restore=(p:Player):Player=>({...p,mana:maxMana(p)});
function attend(p:Player,s:SubjectId,approach='solo',right=true,slip=false){
 if(nextLessonTime(p.time,s)!==p.time)p=run(p,'school:wait:'+s);
 p=run(restore(move(p,SUBJECTS[s].location)),'school:lesson:'+s);
 const l=schoolOf(p).active;if(l?.kind!=='lesson')throw Error();
 const c=SUBJECTS[s].lessons[l.lesson].question.correct;
 return finishTask(run(p,'school:answer:'+(right?c:c===2?1:2),'school:approach:'+approach),slip);
}
/** Wejście na najbliższą sesję, na której ten egzamin jest jeszcze możliwy. */
function enter(p:Player,id:ExamId){
 // Gdy drugi egzamin jest dziś nadal otwarty, przeczekaj resztę sesji.
 do p=run(p,nextExamTime(p)===p.time?'school:wait':'school:wait:exam');while(nextExamTime(p)!==p.time||schoolOf(p).exams[id].last?.day===calendar(p.time).day);
 return run(restore(move(p,'hall')),'school:exam:'+id);
}
function sit(p:Player,id:ExamId,pick:(i:number,set:number)=>number){
 p=enter(p,id);for(let i=0;schoolOf(p).active;i++){const a=schoolOf(p).active;p=run(p,'school:answer:'+pick(i,a?.kind==='exam'?a.set:0))}return p;
}
/** Arkusz teorii: pierwsze `good` zadań dobrze, reszta źle. */
function paper(p:Player,good:number){
 p=enter(p,'theory');for(let a=schoolOf(p).active;a?.kind==='exam';a=schoolOf(p).active)p=run(p,solveStep(p,examProgress(p,a)!.now!.index>=good)!);return p;
}
function graduate(p:Player,approach='practice',lessons=3){for(let n=0;n<lessons;n++)for(const s of SUBJECT_IDS)p=attend(p,s,approach);return p}

describe('0.3 kalendarz',()=>{
 it('wynika wyłącznie z licznika czynności i zachowuje cztery pory dnia',()=>{
  expect(calendar(0)).toMatchObject({day:1,period:0,weekday:0,month:0,semester:1});
  expect(calendar(WEEK)).toMatchObject({day:8,weekday:0,month:1});expect(calendar(5*WEEK).semester).toBe(2);
  expect(calendar(YEAR+3)).toMatchObject({month:9,extended:true});
  for(const t of [0,5,16,99])expect(calendar(t).day).toBe(clock({...make(),time:t}).day);
 });
 it('nie przyznaje niczego po dowolnie długiej nieobecności',()=>{
  const p=attend(make(),'history');vi.useFakeTimers();
  try{vi.setSystemTime(new Date('2050-01-01'));const q=JSON.parse(JSON.stringify(p)) as Player;expect(validateSave(q)).toBe(true);expect(q).toEqual(p);expect(cupTable(q)).toEqual(cupTable(p));const m=move(q,'dorm');expect(m.time).toBe(p.time);expect(schoolOf(m).subjects).toEqual(schoolOf(p).subjects)}finally{vi.useRealTimers()}
 });
 it('nie ma kolizji w planie, a każdy przedmiot wraca dwa razy w tygodniu',()=>{
  const all=SUBJECT_IDS.flatMap(s=>TIMETABLE[s].map(x=>x.join()));expect(new Set(all).size).toBe(12);
  for(const s of SUBJECT_IDS)for(let t=0;t<WEEK;t++)expect(nextLessonTime(t,s)-t).toBeLessThan(WEEK);
 });
 it('czekanie zużywa czas, ale nie odnawia zasobów',()=>{const p={...make(),mana:1};const q=run(p,'school:wait');expect(q.time).toBe(p.time+1);expect(q.mana).toBe(1);expect(q.xp).toBe(p.xp)});
});

describe('0.3 lekcje',()=>{
 it('wymagają terminu i miejsca, a wejście bez dokończenia nie kosztuje czasu',()=>{
  let p=make();expect(blocked(p,'school:lesson:charms')).toContain('Najbliższe zajęcia');expect(act(p,'school:lesson:charms')).toBe(p);
  expect(blocked(p,'school:lesson:history')).toContain('Biblioteka');p=run(move(p,'library'),'school:lesson:history');expect(p.time).toBe(1);
  expect(move(p,'hall')).toBe(p);expect(act(p,'library-study')).toBe(p);expect(train(p,'spark')).toBe(p);expect(startCombat(p,'duel')).toBe(p);expect(validateSave(p)).toBe(true);
 });
 it('każda lekcja daje nagrodę dokładnie raz',()=>{
  let p=graduate({...make(),time:5*WEEK},'practice',5);expect(schoolStatus(p).lessons).toBe(30);const ledger=Object.keys(schoolOf(p).ledger);expect(ledger.length).toBe(30);
  for(const s of SUBJECT_IDS){const at=move({...p,time:nextLessonTime(p.time,s)},SUBJECTS[s].location);expect(act(at,'school:lesson:'+s)).toBe(at);expect(act(at,'school:makeup:'+s)).toBe(at)}
  expect(p.spells).toEqual({light:0});for(const k of ['dispel','flame','mend'] as const)expect(p.study?.[k]?.found).toBe(true);expect(p.items.tonic).toBe(6);
 });
 it('odpowiedź, atrybuty i relacje zmieniają wynik bez losowania',()=>{
  const good=attend(make(),'history','solo',true),bad=attend(make(),'history','solo',false);expect(progress(good,'history').knowledge).toBeGreaterThan(progress(bad,'history').knowledge);
  const p=make(),friend=structuredClone(p);friend.rels.mira.trust=4;friend.rels.dorian.trust=4;expect(progress(attend(friend,'potions','help'),'potions').practice).toBe(16);expect(progress(attend(p,'history','help'),'history')).toMatchObject({practice:0,knowledge:27});const slow=structuredClone(p);slow.attrs.mind=1;expect(progress(attend(p,'history','help'),'history').knowledge).toBeGreaterThan(progress(attend(slow,'history','help',true,true),'history').knowledge);
  const strong=structuredClone(p);strong.attrs.resolve=6;expect(progress(attend(strong,'defence','practice'),'defence').practice).toBe(20);
  const third=(q:Player)=>{q.time=0;q.school={...schoolOf(q),subjects:{...schoolOf(q).subjects,defence:{knowledge:0,practice:0,lessons:2,studies:0,drills:0}}};return progress(attend(q,'defence','practice',true,true),'defence').practice};
  expect(third(structuredClone(strong))).toBeGreaterThan(third(structuredClone(p)));
  const feared=structuredClone(p);feared.rels.mira.fear=5;const l=run(move(feared,'library'),'school:lesson:history','school:answer:1');expect(blocked(l,'school:approach:help')).toContain('boi się');expect(blocked(l,'school:approach:solo')).toBeNull();
 });
 it('pominięte zajęcia można nadrobić, z mniejszą nagrodą i bez punktów domu',()=>{
  let p=make();for(let i=0;i<6;i++)p=run(p,'school:wait');expect(missedLessons(p,'history')).toBe(1);expect(act(move(p,'library'),'school:makeup:history').time).toBe(p.time+2);
  const q=run(move(p,'library'),'school:makeup:history');expect(schoolStatus(q).housePoints).toBe(0);expect(schoolStatus(q).lessons).toBe(1);expect(missedLessons(q,'history')).toBe(0);
 });
 it('nauka własna słabnie, ma limit i nie daje doświadczenia ani punktów',()=>{
  let p=move(make(),'library');const gains:number[]=[];for(let i=0;i<6;i++){const k=progress(p,'charms').knowledge;p=run(p,'school:study:charms');gains.push(progress(p,'charms').knowledge-k)}
  expect(gains).toEqual([8,6,4,2,1,1]);expect(p.xp).toBe(make().xp);expect(schoolStatus(p).housePoints).toBe(0);
  for(let i=0;i<200&&!blocked(p,'school:study:charms');i++)p=run(p,'school:study:charms');expect(progress(p,'charms').knowledge).toBe(40);
 });
});

describe('0.3 egzaminy',()=>{
 it('gotowość wynika z wiedzy i praktyki, nie z upływu czasu',()=>{const p=move({...make(),time:20*DAY+0},'hall');for(let t=0;t<WEEK;t++)expect(blocked({...p,time:100+t},'school:exam:theory')).toContain('Wiedza 35+');expect(examReadiness(p,'practical').ready).toBe(false)});
 it('egzamin teoretyczny da się oblać, a potem poprawić, z wypłatą tylko różnicy',()=>{
  let p=graduate(make());p=paper(p,0);const e=()=>schoolOf(p).exams.theory;
  expect(gradeOf(e().best!).points).toBe(0);expect(schoolOf(p).ledger['exam:theory']).toBeUndefined();const staff=schoolStatus(p).staff;
  expect(act(p,'school:exam:theory')).toBe(p);expect(e().last!.marks).toEqual([0,0,0,0,0,0]);
  p=paper(p,4);const first=gradeOf(e().best!);expect(first.points).toBeGreaterThan(0);expect(e().last!.set).toBe(1);expect(schoolStatus(p).staff).toBeGreaterThan(staff);
  p=paper(p,6);const best=gradeOf(e().best!);expect(best.min).toBeGreaterThan(first.min);expect(schoolOf(p).ledger['exam:theory']).toBe(best.points);
 });
 it('słabsze podejście nie obniża oceny ani nie dopłaca nagród',()=>{
  let p=graduate(make(),'solo');p=paper(p,4);const best=schoolOf(p).exams.theory.best,points=schoolStatus(p).housePoints,total=p.level*1e4+p.xp;
  expect(best).toBeLessThan(85);p=paper(p,0);expect(schoolOf(p).exams.theory.best).toBe(best);expect(schoolStatus(p).housePoints).toBe(points);expect(p.level*1e4+p.xp).toBe(total);
 });
 it('egzamin praktyczny nagradza trafny pomysł i karze siłowe rozwiązania',()=>{
  const best=(i:number,set:number)=>{const o=PRACTICAL_SETS[set][i].options;return o.reduce((m,x,n)=>x.base>o[m].base&&(!x.spell||['ward','bind','flame','dispel'].includes(x.spell))?n:m,0)};
  const worst=(i:number,set:number)=>{const o=PRACTICAL_SETS[set][i].options;return o.reduce((m,x,n)=>x.base<o[m].base?n:m,0)};
  const p={...graduate(make())};Object.assign(p.spells,{ward:0,dispel:0,flame:0,bind:0,repair:0});
  const w=sit(p,'practical',worst),b=sit(p,'practical',best);expect(schoolOf(w).exams.practical.best).toBeLessThan(50);expect(schoolOf(b).exams.practical.best).toBeGreaterThanOrEqual(50);
  expect(schoolOf(sit(w,'practical',best)).exams.practical.best).toBeGreaterThanOrEqual(50);
 });
 it('po podejściu wskazuje kolejny dzień sesji, jeśli dziś nie ma już czego zdawać',()=>{let p=paper(graduate(make(),'solo'),6);expect(examReadiness(p,'practical').ready).toBe(false);expect(calendar(nextExamTime(p)).day).toBeGreaterThan(calendar(p.time-1).day)});
 it('zaliczenie otwiera jednorazowe seminarium',()=>{
  let p=graduate(make());expect(blocked(p,'school:seminar:theory')).toContain('Wymaga zaliczenia');p=move(paper(p,6),'library');const points=p.points;p=run(p,'school:seminar:theory');expect(p.points).toBeGreaterThan(points);expect(act(p,'school:seminar:theory')).toBe(p);
 });
 it('każda stacja ma opcję dostępną bez dodatkowych zaklęć',()=>{for(const st of PRACTICAL_SETS.flat())expect(st.options.some(o=>o.attr||['spark','ward','light'].includes(o.spell!))).toBe(true)});
 it('nawet same błędne odpowiedzi nie zamykają drogi do gotowości i zaliczenia',()=>{
  let p=make('thorn');for(const s of SUBJECT_IDS)p=attend(p,s,'solo',false);for(let n=0;n<300&&!(examReadiness(p,'theory').ready&&examReadiness(p,'practical').ready);n++){
   const s=SUBJECT_IDS[n%6];p=restore(move(p,'library'));if(!blocked(p,'school:study:'+s))p=repeatOnce(p,'school:study:'+s,true);p=restore(move(p,SUBJECTS[s].location));if(!blocked(p,'school:drill:'+s))p=repeatOnce(p,'school:drill:'+s,true)}
  expect(examReadiness(p,'theory').ready).toBe(true);expect(examReadiness(p,'practical').ready).toBe(true);p=paper(p,6);expect(schoolOf(p).exams.theory.best).toBeGreaterThanOrEqual(50);
 });
});

describe('0.3 Puchar Domów',()=>{
 it('oddziela osobisty wkład od wyniku domu i liczy go raz',()=>{const p=attend(make(),'history');const row=cupTable(p).find(r=>r.house===p.house)!;expect(row.player).toBe(schoolStatus(p).housePoints);expect(row.total).toBe(row.others+row.player);expect(cupTable(p).filter(r=>r.player).length).toBe(1)});
 it('jest deterministyczny i nie zmienia się po imporcie z nowym id',()=>{const p={...make(),time:90};expect(cupTable({...p,id:'inne'})).toEqual(cupTable(p))});
 it('nie faworyzuje domu przez sam wybór gracza',()=>{
  const wins:Record<string,number>={};let own=0;const n=2000,keys=Object.keys(HOUSES) as House[];
  for(let i=0;i<n;i++){const scores=keys.map(h=>othersScore('Uczeń '+i+'|ordinary|ash|0',h,YEAR)),w=keys[scores.indexOf(Math.max(...scores))];wins[w]=(wins[w]??0)+1;if(w===keys[i%4])own++}
  for(const h of keys)expect(wins[h]/n).toBeGreaterThan(.2),expect(wins[h]/n).toBeLessThan(.3);expect(own/n).toBeLessThan(.3);
 });
 it('rozstrzyga się raz, a późniejsze punkty nie zmieniają wyniku',()=>{
  let p=run({...make(),time:YEAR-1},'school:wait');const cup=schoolOf(p).cup;expect(cup).not.toBeNull();expect(p.journal.filter(j=>j.startsWith('Puchar Domów')).length).toBe(1);const table=cupTable(p);
  p=attend(p,'history');expect(schoolOf(p).cup).toEqual(cup);expect(cupTable(p)).toEqual(table);expect(p.journal.filter(j=>j.startsWith('Puchar Domów')).length).toBe(1);expect(schoolOf(p).ledger['lesson:history:0']).toBeGreaterThanOrEqual(1);
 });
 it('rozstrzyga się także po treningu i po czynności, która przeskakuje koniec roku',()=>{expect(schoolOf(train(move({...make(),spells:{spark:0},time:YEAR-1},'court'),'spark')).cup).not.toBeNull();expect(schoolOf(run({...make(),time:YEAR-2},'school:wait:charms')).cup).not.toBeNull()});
});

describe('0.3 zgodność zapisów',()=>{
 it.each([['0.1.0',old1],['0.2.0 po rozdziale II',old2],['0.2.0 ze szlabanem',oldDetention]] as const)('wczytuje zapis %s bez zmiany danych i pozwala grać dalej',(_,f)=>{
  const p=load(f);expect(validateSave(p)).toBe(true);expect(p.school).toBeUndefined();
  let q=attend(p,'potions');expect(validateSave(q)).toBe(true);
  expect({house:q.house,origin:q.origin,wand:q.wand,stage:q.stage,route:q.route,flags:q.flags,attrs:q.attrs,rels:q.rels,morals:q.morals,coins:q.coins}).toEqual({house:p.house,origin:p.origin,wand:p.wand,stage:p.stage,route:p.route,flags:p.flags,attrs:p.attrs,rels:p.rels,morals:p.morals,coins:p.coins});
  expect(q.spells).toEqual(p.spells);expect(q.time).toBeGreaterThan(p.time);expect(schoolStatus(q).housePoints).toBe(schoolStatus(p).housePoints+1);
 });
 it('uznaje dawne lekcje raz i nie pozwala ich powtórzyć',()=>{
  const p=load(old2);expect(progress(p,'defence')).toMatchObject({knowledge:5,practice:10});expect(progress(p,'charms')).toMatchObject({knowledge:15,practice:10});expect(schoolStatus(p).lessons).toBe(3);
  for(const [l,a] of [['court','lesson'],['court','utility-lesson'],['library','library-study']] as const){const q=move(p,l);expect(act(q,a)).toBe(q)}
  const q=attend(p,'defence');expect(progress(q,'defence').practice-schoolOf(q).subjects.defence.practice).toBe(10);
 });
 it('kontynuuje fabułę ze szlabanem',()=>{let p=act(move(load(oldDetention),'hall'),'council-truth');p=act(move(p,'library'),'detention');expect(schoolStatus(p).detention).toBe(false);expect(act(p,'investigate-open').stage).toBe(8)});
 it('odrzuca uszkodzony rekord szkoły',()=>{
  const p=attend(make(),'history'),bad=(f:(q:Player)=>void)=>{const q=structuredClone(p);f(q);return validateSave(q)};expect(validateSave(p)).toBe(true);
  expect(bad(q=>{q.school!.subjects.charms.knowledge=999})).toBe(false);expect(bad(q=>{(q.school as any).exams={}})).toBe(false);expect(bad(q=>{(q.school as any).ledger['x']='9'})).toBe(false);expect(bad(q=>{(q as any).school=null})).toBe(false);expect(bad(q=>{q.school!.active={kind:'lesson',subject:'history',lesson:0,answer:null}})).toBe(false);expect(bad(q=>{q.location='azkaban' as any})).toBe(false);
 });
 it.each(Object.keys(HOUSES) as House[])('dom %s kończy program, oba egzaminy i rok',h=>{
  let p=graduate(make(h),'help');p=paper(p,6);for(const s of SUBJECT_IDS)p=restore(move(p,SUBJECTS[s].location));
  p=sit(p,'practical',i=>1);expect(schoolOf(p).exams.theory.best).toBeGreaterThanOrEqual(50);expect(schoolOf(p).exams.practical.attempts).toBe(1);while(p.time<YEAR)p=run(p,'school:wait');expect(schoolOf(p).cup).not.toBeNull();expect(validateSave(p)).toBe(true);
 });
});

describe('0.3 nowe zaklęcia',()=>{
 const duel=(intent:'strike'|'guard'|'charge')=>{const p=startCombat(move({...make(),spells:{spark:0,ward:0,light:0,dispel:0,flame:0}},'court'),'duel');p.combat!.intent=intent;return p};
 it('Finite Incantatem omija osłonę, a bez niej jest słabe',()=>{const hit=(p:Player,k:'dispel'|'spark')=>p.combat!.hp-(battle(p,k).combat?.hp??0);expect(hit(duel('guard'),'dispel')).toBeGreaterThan(hit(duel('guard'),'spark'));expect(hit(duel('strike'),'dispel')).toBeLessThan(hit(duel('strike'),'spark'))});
 it('Incendio parzy dokładnie dwie kolejne tury, a osłona zapobiega oparzeniu',()=>{
  let p=battle(duel('strike'),'flame');const hp=p.combat!.hp;expect(validateSave(p)).toBe(true);p=battle(p,'focus');expect(p.combat!.hp).toBe(hp-3);p=battle(p,'focus');expect(p.combat!.hp).toBe(hp-6);p=battle(p,'focus');expect(p.combat!.hp).toBe(hp-6);
  expect(battle(duel('guard'),'flame').combat!.burn).toBeUndefined();expect(SPELLS.flame.name).toBe('Incendio');
 });
});
