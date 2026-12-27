import {describe,expect,it} from 'vitest';
import {act,createPlayer,maxHP,maxMana,validateSave,type Player} from './engine';
import {WEEK,YEAR} from './calendar';
import {SUBJECTS,SUBJECT_IDS,theorySets,practicalSets,type SubjectId} from './curriculum';
import {CHOSEN,PROFILE_TEXTS,degreeBlocked,degreeOf,doorOpen,profile,sheetOf,startDegree,sumNote,wayBlocked} from './degrees';
import {SHEETS,type Level} from './degreeSheets';
import {blocked,emptySchool,examSession,focusOf,gradeOf,schoolOf,solveStep,type ActiveExam} from './education';
import {theorySheet} from './examSheet';
import {mentorBlocked,mentorPlace} from './mentors';
import {SPELL_IDS} from './spellcraft';
import {replay} from './lessonTasks';
import {sheetTask} from './examSheet';
import {yearNotes} from './chronicleYears';
import {leaveBlocked} from './summer';
import {LAST_YEAR,type SchoolYear} from './year';
const YEARS=[1,2,3,4,5,6,7] as const,json=(p:Player)=>JSON.parse(JSON.stringify(p)) as Player;
/** Postać podczas sesji egzaminów w podanym miesiącu roku, z równą nauką. */
function at(year:SchoolYear,month=7,level=60):Player{
 const p=act(createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'}),'welcome'),c={subjects:Object.fromEntries(SUBJECT_IDS.map(s=>[s,{knowledge:level,practice:level,lessons:5}])),exams:{theory:60,practical:60},points:0,won:false,tournament:0};
 if(year>1)p.years={year,start:(year-1)*YEAR,base:0,...Object.fromEntries(['first','second','third','fourth','fifth','sixth'].slice(0,year-1).map(k=>[k,c]))} as never;
 p.time=(year-1)*YEAR+month*WEEK;while(!examSession(p.time))p.time++;p.school=emptySchool();for(const s of SUBJECT_IDS)p.school.subjects[s]={knowledge:level,practice:level,lessons:5,studies:0,drills:0};
 for(const k of SPELL_IDS)if(k!=='veil')p.spells[k]=60;p.location='hall';p.hp=maxHP(p);p.mana=maxMana(p);return p}
const finish=(p:Player,wrong=false)=>{for(let n=0;schoolOf(p).active&&n<40;n++){const q=act(p,solveStep(p,wrong)!);expect(q).not.toBe(p);p=q}return p};
const sit=(p:Player,level:Level,s:SubjectId,wrong=false)=>finish(act(p,'school:degree:'+level+':'+s),wrong);
describe('1.7 egzaminy roczne',()=>{
 it('każdy arkusz ma sześć przedmiotów, kolejność, szukanie błędu i źródła z dokumentami, a zestawy się różnią',()=>{for(const y of YEARS){for(const set of [0,1]){const x=theorySheet(y,set);expect(x.map(i=>i.subject)).toEqual([...SUBJECT_IDS]);expect(x.filter(i=>i.block.t==='order')).toHaveLength(1);expect(x.filter(i=>i.block.t==='choose'&&i.block.fixed==='lines')).toHaveLength(1);const d=x.filter(i=>i.docs);expect(d).toHaveLength(1);expect(d[0].block.t==='choose'&&d[0].block.fixed).toBe('docs')}expect(theorySheet(y,0)).not.toEqual(theorySheet(y,1))}});
 it('koncentracja zależy od energii i zdrowia i widać ją w wyniku',()=>{
  const p=at(1);expect(focusOf(p)).toBe(10);const tired={...p,mana:0,hp:Math.round(maxHP(p)/2)};expect(focusOf(tired)).toBeLessThanOrEqual(3);
  const a=finish(act(p,'school:exam:theory')).school!.exams.theory.last!,b=finish(act(tired,'school:exam:theory')).school!.exams.theory.last!;expect(a.score).toBe(Math.round(45+60*.45)+10);expect(a.focus).toBe(10);expect(a.score-b.score).toBe(10-focusOf(tired));
 });
 it('zamiana miejsc w kolejności zabiera połowę, a ruch można cofnąć',()=>{
  let p=act(at(1),'school:exam:theory');while((()=>{const a=p.school!.active as ActiveExam;return replay(sheetTask(1,a.set),a.answers)!.now!.block.t!=='order'})())p=act(p,solveStep(p)!);
  const q=act(p,'school:answer:1');expect(act(q,'school:undo').school!.active).toEqual(p.school!.active);expect(act(p,'school:undo')).toBe(p);let r=act(q,'school:answer:0');r=finish(r);expect(r.school!.exams.theory.last!.marks.filter(m=>m===1).length).toBeLessThanOrEqual(1);
  const n=(()=>{const b=theorySheet(1,0).find(x=>x.block.t==='order')!.block;return b.t==='order'?b.items.length:0})();let s=act(act(p,'school:answer:1'),'school:answer:0');for(let i=2;i<n;i++)s=act(s,'school:answer:'+i);s=finish(s);expect(s.school!.exams.theory.last!.marks).toContain(1);
 });
 it('stacje dają 90, a koncentracja 10',()=>{const q=finish(act(at(3),'school:exam:practical')).school!.exams.practical.last!;expect(q.score).toBe(Math.round(Math.min(100,q.marks.reduce((a,b)=>a+b,0))*.9)+10)});
 it.each(YEARS)('rok %i: egzamin zaczęty przed 1.7.0 kończy się po staremu',y=>{
  for(const [exam,n] of [['theory',6],['practical',3]] as const){let p=at(y);p.school!.active={kind:'exam',exam,set:1,answers:exam==='theory'?[theorySets(y)[1][0].correct]:[0]};p=json(p);expect(validateSave(p)).toBe(true);p=finish(p);const l=p.school!.exams[exam].last!;expect(l.marks).toHaveLength(n);expect(l.focus).toBeUndefined();expect(l.score).toBe(exam==='theory'?60+Math.round(60*.4):Math.min(100,l.marks.reduce((a,b)=>a+b,0)));expect(practicalSets(y)[1]).toHaveLength(3)}
 });
 it('zapis w połowie nowego arkusza działa, a niepasujące odpowiedzi są odrzucane',()=>{let p=act(at(4),'school:exam:theory');for(let i=0;i<3;i++){p=act(p,solveStep(p)!);expect(validateSave(json(p))).toBe(true)}for(const answers of [[9],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]]){const q=json(p);(q.school!.active as ActiveExam).answers=answers;expect(validateSave(q)).toBe(false)}});
 it.each(YEARS)('rok %i: żaden układ pomyłek nie zacina arkusza',y=>{for(const set of [0,1])for(const every of [1,2,3,5])for(let shift=0;shift<every;shift++){let p=act(at(y),'school:exam:theory');(p.school!.active as ActiveExam).set=set;for(let n=0;p.school!.active;n++){const a=p.school!.active as ActiveExam,q=act(p,solveStep(p,(a.answers.length+shift)%every===0)!);expect(q,`${set}/${every}/${shift}`).not.toBe(p);p=q}expect(p.school!.exams.theory.last!.marks).toHaveLength(6)}});
 it.each(YEARS)('rok %i: same błędne odpowiedzi wyraźnie obniżają wynik',y=>{const p=at(y);const good=finish(act(p,'school:exam:theory')).school!.exams.theory.last!.score,bad=finish(act(p,'school:exam:theory'),true).school!.exams.theory.last!.score;expect(good-bad).toBeGreaterThanOrEqual(38);expect(bad).toBeLessThan(50)});
});
const sheets=(['sum','owutem'] as const).flatMap(l=>SUBJECT_IDS.flatMap(s=>([0,1] as const).map(set=>({l,s,set,x:SHEETS[l][s][set]}))));
describe('1.7 SUM-y i OWUTEM-y: treść',()=>{
 it('24 arkusze: każde pytanie i stacja inne, jedno podejście specjalizacji i zawsze droga bez zaklęć',()=>{
  expect(new Set(sheets.map(x=>x.x.title)).size).toBe(24);expect(new Set(sheets.map(x=>x.x.ask.text)).size).toBe(24);const p=act(createPlayer({name:'A',portrait:0,house:'sol',origin:'ordinary',wand:'ash',trait:'mind'}),'welcome');
  for(const {x} of sheets){expect(x.ways.filter(w=>'spec' in w)).toHaveLength(1);expect('spec' in x.ways[3]).toBe(true);expect(x.ways.some(w=>w.base>=8&&'attr' in w&&wayBlocked(p,w)===null),x.title).toBe(true)}
 });
 it('teksty nie zakładają płci, a długość nie zdradza odpowiedzi',()=>{for(const {x} of sheets)for(const t of [x.text,x.title,x.ask.text,x.ask.why,...x.ask.options,...x.ways.flatMap(w=>[w.text,w.result]),...Object.values(PROFILE_TEXTS)])expect(t,t).not.toMatch(/\p{L}+(łeś|łaś|łbyś|łabyś)(?!\p{L})/u);expect(sheets.filter(({x})=>x.ask.options[0].length>Math.max(x.ask.options[1].length,x.ask.options[2].length)).length/24).toBeLessThanOrEqual(.4)});
});
describe('1.7 SUM-y',()=>{
 it.each(SUBJECT_IDS)('%s: ocena z nauki i zadania, jedna pora, raz na sesję, bez nagród poza oceną',s=>{
  const p=at(5),q=sit(p,'sum',s),r=degreeOf(q,'sum',s)!;expect(q.time-p.time).toBe(1);expect(r).toMatchObject({tries:1,best:r.last});expect(r.best).toBeGreaterThanOrEqual(60);expect(q.xp).toBe(p.xp);expect(q.school!.ledger).toEqual(p.school!.ledger);expect(validateSave(json(q))).toBe(true);expect(gradeOf(r.best).short).toMatch(/Z|P|W/);
  const bad=sit(p,'sum',s,true);expect(degreeOf(bad,'sum',s)!.best).toBeLessThan(50);expect(degreeBlocked({...bad,time:bad.time-1},'sum',s)).toMatch(/następnej sesji/);const later={...bad,time:bad.time+WEEK};while(!examSession(later.time))later.time++;expect(degreeBlocked(later,'sum',s)).toBeNull();
  const again=sit(later,'sum',s);expect(degreeOf(again,'sum',s)!.best).toBeGreaterThan(degreeOf(bad,'sum',s)!.best);expect(sheetOf(startDegree(later,'sum',s)).title).not.toBe(sheetOf(startDegree(p,'sum',s)).title);
 });
 it('poprawka trwa do końca października szóstego roku i liczy naukę z piątego',()=>{const p=at(6,1);for(const s of SUBJECT_IDS)p.school!.subjects[s]={knowledge:0,practice:0,lessons:0,studies:0,drills:0};expect(degreeBlocked(p,'sum','charms')).toBeNull();expect(degreeOf(sit(p,'sum','charms'),'sum','charms')!.best).toBeGreaterThan(60);expect(degreeBlocked(at(6,2),'sum','charms')).toMatch(/do końca października/);expect(degreeBlocked(at(4),'sum','charms')).toMatch(/piątym roku/)});
 it('ocena P otwiera zadanie nauczyciela bez zaufania tylko w ostatnich latach',()=>{const p={...at(6),mentors:{marrin:{trust:-20,tasks:0,pupil:false,talked:0,trained:0}},location:mentorPlace('marrin')};p.morals.power=0;expect(mentorBlocked(p,'mentor:marrin:own')).toMatch(/SUM-u na P/);p.degrees={sum:{charms:{best:70,last:70,tries:1,day:9}}};expect(doorOpen(p,'charms')).toBe(true);expect(mentorBlocked(p,'mentor:marrin:own')).toBeNull();p.degrees.sum!.charms!.best=69;expect(mentorBlocked(p,'mentor:marrin:own')).not.toBeNull()});
 it('zły wynik ani brak podejścia nie zatrzymuje roku',()=>{let p=at(5);p=sit(p,'sum','history',true);p.time=5*YEAR;p.stage=10;p.location='hall';expect(leaveBlocked(p)).toBe(leaveBlocked({...p,degrees:undefined}));expect(leaveBlocked(p)).not.toMatch(/SUM|egzamin/i);expect(sumNote(p)).toMatch(/SUM-y zdane: \d z 6/);expect(yearNotes(p)[5]).toMatch(/SUM-y zdane/)});
});
describe('1.7 OWUTEM-y',()=>{
 it('trzy przedmioty z wyboru, czwartego nie ma, a poprawka zostaje',()=>{
  let p=at(LAST_YEAR);for(const s of ['charms','potions','history'] as const){p=sit({...p,location:'hall'},'owutem',s);while(!examSession(p.time))p.time++}
  expect(Object.keys(p.degrees!.owutem!)).toHaveLength(CHOSEN);expect(degreeBlocked(p,'owutem','defence')).toMatch(/trzy przedmioty/);expect(blocked(p,'school:degree:owutem:defence')).toMatch(/trzy przedmioty/);expect(profile(p)).toHaveLength(2);expect(validateSave(json(p))).toBe(true);
 });
 it('kronika postaci bez OWUTEM-ów o nich milczy, a niezdane opisuje bez kary',()=>{const p=at(LAST_YEAR);expect(profile(p)).toEqual([]);expect(profile(sit(p,'owutem','charms',true)).length).toBe(2);p.degrees={owutem:{charms:{best:20,last:20,tries:1,day:1}}};expect(profile(p)[1]).toMatch(/Żaden OWUTEM/)});
 it('uszkodzone oceny są odrzucane, a zapis bez nich działa',()=>{const p=at(7);expect(validateSave(p)).toBe(true);for(const degrees of [[],{x:{}},{sum:{x:{best:1,last:1,tries:1,day:1}}},{sum:{charms:{best:101,last:1,tries:1,day:1}}},{owutem:Object.fromEntries(SUBJECT_IDS.slice(0,4).map(s=>[s,{best:1,last:1,tries:1,day:1}]))}])expect(validateSave({...p,degrees}),JSON.stringify(degrees)).toBe(false);for(const active of [{kind:'final',level:'x',subject:'charms',set:0,picks:[]},{kind:'final',level:'sum',subject:'charms',set:2,picks:[]},{kind:'final',level:'sum',subject:'charms',set:0,picks:[0,1]}])expect(validateSave({...p,school:{...p.school!,active}})).toBe(false);expect(Object.keys(SUBJECTS)).toHaveLength(6)});
});
