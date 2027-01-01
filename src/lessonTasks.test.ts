import {describe,expect,it} from 'vitest';
import {act,createPlayer,maxMana,move,validateSave,type Player} from './engine';
import {SUBJECTS,SUBJECT_IDS,lessonsIn,type SubjectId} from './curriculum';
import {DAY,WEEK} from './calendar';
import {SPELLS} from './data';
import {LESSON_MANA,blocked,partnerOf,schoolOf,solveStep,taskFor,workOf,type ActiveLesson} from './education';
import {CAST,DUEL,RETREAT,discouraged,optionsOf,replay,rightPick,scored,type Task} from './lessonTasks';
import {taskOf} from './tasks';
import type {SchoolYear} from './year';

const YEARS=[1,2,3,4,5,6,7] as const;
const ALL=YEARS.flatMap(y=>SUBJECT_IDS.flatMap(s=>[0,1,2,3,4].map(i=>({y:y as SchoolYear,s,i,task:taskOf(y as SchoolYear,s,i),name:y+' '+s+' '+(i+1)}))));
const solve=(t:Task,patient=false)=>{const picks:number[]=[];for(;;){const at=replay(t,picks,patient)!;if(!at.now)return picks;picks.push(rightPick(at.now.block,at.now.picks.length))}};
/** Postać na lekcji z wybranym sposobem pracy. */
export function inClass(s:SubjectId,lesson=0,year:SchoolYear=1,mode:'practice'|'help'='practice',change:(p:Player)=>void=()=>{}):Player{
 let p=createPlayer({name:'Rowan Ashford',portrait:1,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});p=act(p,'welcome');
 if(year>1){const c={subjects:Object.fromEntries(SUBJECT_IDS.map(x=>[x,{knowledge:50,practice:50,lessons:5}])),exams:{theory:null,practical:null},points:0,won:false,tournament:0} as never;
  p.years={year,start:0,base:0,first:c,...(year>2&&{second:c}),...(year>3&&{third:c}),...(year>4&&{fourth:c}),...(year>5&&{fifth:c}),...(year>6&&{sixth:c})} as never}
 p.time=6*WEEK;p.school=structuredClone(schoolOf(p));p.school.subjects[s].lessons=lesson;change(p);p.mana=maxMana(p);
 p=act(p,'school:wait:'+s);p=move(p,SUBJECTS[s].location);p=act(p,'school:lesson:'+s);
 p=act(p,'school:answer:'+lessonsIn(year,s)[lesson].question.correct);return act(p,'school:approach:'+mode);
}
const active=(p:Player)=>schoolOf(p).active as ActiveLesson;
const finish=(p:Player,wrong:(n:number)=>boolean=()=>false)=>{for(let n=0;schoolOf(p).active&&n<60;n++){const a=solveStep(p,wrong(n))!,q=act(p,a);expect(q,a+': '+blocked(p,a)).not.toBe(p);p=q}return p};
/** Myli się w każdym ocenianym kroku. */
const fail=(p:Player)=>{for(let n=0;schoolOf(p).active&&n<60;n++){const at=workOf(p,active(p))!,first=!at.now?.picks.length,a=solveStep(p,first)!;p=act(p,a)}return p};

describe('1.7 zadania z lekcji: treść',()=>{
 it.each(ALL.map(x=>[x.name,x] as const))('%s ma poprawne dane',(_,{task:t,s})=>{
  expect(t.lead.length).toBeGreaterThan(20);expect(scored(t).length).toBeGreaterThanOrEqual(2);
  for(const b of t.blocks){
   if(b.t==='look'){expect(b.clues).toHaveLength(4);expect(t.blocks[0]).toBe(b)}
   if(b.t==='order'){expect(b.items.length).toBeGreaterThanOrEqual(4);expect(new Set(b.items).size).toBe(b.items.length);expect(b.items.length).toBeLessThanOrEqual(6)}
   if(b.t==='pair'){expect(b.tools.length).toBeGreaterThan(b.needs.length);expect(b.use).toHaveLength(b.needs.length);expect(new Set(b.tools).size).toBe(b.tools.length)}
   if(b.t==='choose'){expect(b.correct).toBeLessThan(b.options.length);expect(new Set(b.options).size).toBe(b.options.length)}
   if(b.t!=='look')expect(b.why.length).toBeGreaterThan(15);
  }
  const patient=s==='herbology',picks=solve(t,patient);expect(replay(t,picks,patient)).toMatchObject({now:null,mistakes:0});expect(picks.length).toBeLessThanOrEqual(14);
 });
 it('przedmiot ma co najmniej trzy rodzaje zadań w roku i nigdy dwóch takich samych z rzędu',()=>{
  for(const y of YEARS)for(const s of SUBJECT_IDS){const k=[0,1,2,3,4].map(i=>taskOf(y as SchoolYear,s,i).kind);expect(new Set(k).size,y+s).toBeGreaterThanOrEqual(3);k.forEach((x,i)=>{if(i)expect(x,y+s+(i+1)).not.toBe(k[i-1])})}
 });
 it('długość odpowiedzi nie zdradza rozwiązania',()=>{
  const asks=ALL.flatMap(x=>x.task.blocks).flatMap(b=>b.t==='choose'&&!b.fixed?[b]:[]),n=asks.filter(b=>b.options.every((o,i)=>i===b.correct||o.length<b.options[b.correct].length)).length;
  expect(n/asks.length,n+'/'+asks.length).toBeLessThanOrEqual(.4);
 });
 it('teksty nie zakładają płci gracza ani nie używają prostych cudzysłowów',()=>{
  const text=JSON.stringify(ALL.map(x=>x.task)),mine=ALL.flatMap(x=>x.task.blocks).flatMap(b=>b.t==='choose'?b.options:[]).join(' ');expect(text.match(/\p{L}+(łeś|łaś|łbyś|łabyś)(?!\p{L})/gu)??[]).toEqual([]);
  expect((mine.match(/\p{L}+(łem|łam)(?!\p{L})/gu)??[]).filter(w=>!['ciałem','szkłem','światłem','źródłem','stołem','hasłem','tyłem','krzesłem','wołam','odsyłam','wysyłam','przywołam','posyłam','kołem','skrzydłem','godłem','mydłem','tłem'].includes(w.toLowerCase()))).toEqual([]);expect(text).not.toMatch(/\\"|—|–/);
 });
});

describe('1.7 zadania z lekcji: zasady',()=>{
 it('bezbłędne zadanie daje tyle, ile dawało wzorowe ćwiczenie, i zajmuje jedną porę dnia',()=>{
  const p=inClass('charms'),q=finish(p);expect(q.time).toBe(p.time+1);expect(schoolOf(q).subjects.charms).toMatchObject({practice:20,knowledge:16,lessons:1});expect(schoolOf(q).ledger['lesson:charms:0']).toBe(3);
  expect(p.mana).toBe(maxMana(p)-LESSON_MANA);expect(q.mana).toBe(p.mana);
 });
 it('jeden błąd i wiele błędów dają mniej, a cecha ratuje dokładnie jeden',()=>{
  const weak=(p:Player)=>{p.attrs.resolve=1},strong=(p:Player)=>{p.attrs.resolve=9},practice=(p:Player)=>schoolOf(p).subjects.defence.practice;
  expect(practice(finish(inClass('defence',1,1,'practice',weak),n=>n===3))).toBe(13);expect(practice(finish(inClass('defence',1,1,'practice',strong),n=>n===3))).toBe(20);
  expect(practice(fail(inClass('defence',1,1,'practice',weak)))).toBe(8);
 });
 it('każde zadanie da się przejść bez żadnego trafienia i nigdy nie blokuje lekcji',()=>{
  for(const {s,i,y} of ALL){const q=fail(inClass(s,i,y));expect(schoolOf(q).active,s+i).toBeNull();expect(schoolOf(q).subjects[s].lessons).toBe(i+1);expect(validateSave(q)).toBe(true)}
 });
 it('zapis w dowolnym miejscu zadania wczytuje się i pozwala grać dalej',()=>{
  for(const {s,i,y} of ALL){let p=inClass(s,i,y);for(let n=0;schoolOf(p).active&&n<60;n++){const r=JSON.parse(JSON.stringify(p));expect(validateSave(r),s+i+' krok '+n).toBe(true);p=act(r,solveStep(r)!)}}
 });
 it('odrzuca zapis z wyborami spoza zadania',()=>{
  const bad=(f:(a:ActiveLesson)=>void)=>{const p=structuredClone(inClass('potions'));f(active(p));return validateSave(p)};
  expect(bad(()=>{})).toBe(true);expect(bad(a=>{a.work!.picks=[0,0]})).toBe(false);expect(bad(a=>{a.work!.picks=[9]})).toBe(false);expect(bad(a=>{a.work!.picks=Array(20).fill(0)})).toBe(false);expect(bad(a=>{a.answer=null})).toBe(false);expect(bad(a=>{(a.work as any).mode='x'})).toBe(false);
 });
 it('cofnięcie działa w układaniu, a po zamknięciu kroku już nie',()=>{
  let p=inClass('potions');p=act(p,'school:pick:2');expect(act(p,'school:pick:2')).toBe(p);p=act(p,'school:undo');expect(active(p).work!.picks).toEqual([]);expect(act(p,'school:undo')).toBe(p);
  for(let n=0;n<5;n++)p=act(p,'school:pick:'+n);expect(act(p,'school:undo')).toBe(p);
 });
 it('zamiana dwóch miejsc to jeden błąd',()=>{const t=taskOf(1,'potions',0)!;expect(replay(t,[1,0,2,3,4,0])!.mistakes).toBe(1);expect(replay(t,[4,0,1,2,3,0])!.mistakes).toBe(2)});
 it('Flitwick daje jedną powtórkę kroku, a inni nauczyciele nie',()=>{
  let p=inClass('charms');p=act(p,'school:pick:0');expect(workOf(p,active(p))!.mistakes).toBe(1);p=act(p,'school:again');expect(workOf(p,active(p))!.mistakes).toBe(0);p=act(p,'school:pick:0');expect(blocked(p,'school:again')).toContain('za Tobą');
  let q=inClass('defence');q=act(q,'school:pick:2');expect(blocked(q,'school:again')).toContain('nie daje');
 });
 it('Lupin nie karze pierwszego odwrotu, a następny już tak',()=>{
  let p=inClass('defence');p=act(act(p,'school:pick:'+RETREAT),'school:pick:'+RETREAT);expect(workOf(p,active(p))!.mistakes).toBe(1);
 });
 it('McGonagall pyta o cel; wzorowa praca daje punkt, ale nie wybacza',()=>{
  let p=inClass('transfiguration',0,1,'practice',q=>{q.attrs.power=9});expect(blocked(p,'school:pick:0')).toContain('McGonagall');p=act(p,'school:aim:bold');expect(act(p,'school:aim:sure')).toBe(p);
  expect(schoolOf(finish(p)).ledger['lesson:transfiguration:0']).toBe(4);expect(schoolOf(finish(p,n=>n===0)).subjects.transfiguration.practice).toBe(13);
 });
 it('partner odradza jeden trop w pierwszym kroku, a zgrany także w ostatnim',()=>{
  const p=inClass('charms',0,1,'help',q=>{q.attrs.empathy=1;q.rels.mira.trust=0}),b=taskFor(p,active(p))!.blocks[0];expect(blocked(p,'school:pick:'+discouraged(b))).toContain('błędny trop');
  const steps=(trust:number)=>{let q=inClass('charms',0,1,'help',x=>{x.attrs.empathy=1;x.rels.mira.trust=trust});q=act(act(q,'school:pick:2'),'school:pick:1');return blocked(q,'school:pick:'+discouraged(taskFor(q,active(q))!.blocks[2]))};
  expect(steps(0)).toBeNull();expect(steps(4)).toContain('błędny trop');
 });
 it('do pary siada ktoś znajomy, a zaufanie rośnie właśnie jemu',()=>{
  const alone=inClass('charms',0,1,'help');expect(partnerOf(alone,active(alone))).toBe('mira');
  const met=(k:number)=>inClass('charms',k,1,'help',q=>{q.social={v:1,people:{luna:{trust:3,respect:0,fear:0},hermione:{trust:0,respect:0,fear:0}}}});
  expect([0,1,2].map(k=>{const p=met(k);return partnerOf(p,active(p))})).toEqual(['mira','hermione','luna']);
  const q=finish(met(2));expect(q.social!.people.luna!.trust).toBe(4);expect(q.rels.mira.trust).toBe(met(2).rels.mira.trust);
  const scared=inClass('charms',2,1,undefined as never,x=>{x.social={v:1,people:{luna:{trust:0,respect:0,fear:5},hermione:{trust:0,respect:0,fear:0}}}});delete active(scared).work;expect(blocked(scared,'school:approach:help')).toContain('Luna');
 });
 it('notatki zostają krótką lekcją z dawną nagrodą',()=>{
  let p=inClass('charms');p=structuredClone(p);delete active(p).work;p=act(p,'school:approach:solo');expect(schoolOf(p).active).toBeNull();expect(schoolOf(p).subjects.charms.practice).toBe(6);
 });
 it('odwrót jest zawsze w tym samym miejscu na liście ruchów',()=>expect(DUEL[RETREAT]).toBe('Wycofaj się'));
 it.runIf(YEARS.length>1)('znany czar rozwiązuje jeden krok, kosztuje energię i rozwija opanowanie o 5',()=>{
  const k=lessonsIn(2,'charms')[0].trick!.spell;let p=inClass('charms',0,2,'practice',q=>{q.spells[k]=10});expect(blocked({...p,spells:{}},'school:cast')).toContain('Nie znasz');
  const m=p.mana;p=act(p,'school:cast');expect(active(p).work!.picks).toEqual([CAST]);expect(p.mana).toBe(m-SPELLS[k].cost);expect(p.spells[k]).toBe(15);expect(workOf(p,active(p))!.mistakes).toBe(0);expect(blocked(p,'school:cast')).toContain('Jeden krok');
 });
 it('opcji jest zawsze dość na jeden błędny wybór',()=>{for(const {task} of ALL)for(const b of task.blocks)expect(optionsOf(b)).toBeGreaterThanOrEqual(3)});
});
