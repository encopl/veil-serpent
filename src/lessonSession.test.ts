import {finishTask} from './testTools';
import {afterEach,beforeEach,expect,test} from 'vitest';
import {readdirSync,readFileSync} from 'node:fs';
import {act,createPlayer,move,validateSave,type Player} from './engine';
import {WEEK} from './calendar';
import {SUBJECTS,SUBJECT_IDS,TIMETABLE,type SubjectId} from './curriculum';
import {ensureSchool} from './education';
import {RULES,SUPERVISED,creditLesson,experiments,studyBlocked,studyOf} from './spellcraft';
import {playYear} from './campaignSim';
beforeEach(()=>{experiments.lessonSession=true});afterEach(()=>{experiments.lessonSession=false});
/** Postać na zajęciach z danej lekcji, w pierwszym terminie danego tygodnia. */
const ready=(s:SubjectId,lesson:number,week:number,skill=9):Player=>{
 const p=createPlayer({name:'Lekcja',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});p.stage=10;p.mana=60;p.flags.push('chapter2');for(const a in p.attrs)p.attrs[a as keyof Player['attrs']]=skill;
 const [d,t]=TIMETABLE[s][0];p.time=week*WEEK+d*4+t;const school=ensureSchool(p);school.subjects={...school.subjects,[s]:{...school.subjects[s],lessons:lesson,knowledge:60,practice:40}};return move(p,SUBJECTS[s].location);
};
const lesson=(p:Player,s:SubjectId,approach='practice',slip=false)=>{let q=act(p,'school:lesson:'+s);expect(q).not.toBe(p);const a=q.school!.active as {lesson:number};q=act(q,'school:answer:'+SUBJECTS[s].lessons[a.lesson].question.correct);return finishTask(act(q,'school:approach:'+approach),slip)};
test('dla gracza eksperyment jest wyłączony i żaden plik gry go nie włącza',()=>{
 experiments.lessonSession=false;const q=lesson(ready('charms',0,0),'charms');expect(studyOf(q,'levitate').sessions).toBe(0);
 for(const f of readdirSync('src').filter(f=>/\.tsx?$/.test(f)&&!f.includes('.test.')&&f!=='spellcraft.ts'))expect(readFileSync('src/'+f,'utf8'),f).not.toContain('experiments');
 expect(readFileSync('src/spellcraft.ts','utf8')).toContain('experiments={lessonSession:false}');
});
test('wzorowe ćwiczenie zalicza jedną sesję, bez dodatkowych nagród i bez poznania czaru',()=>{
 const p=ready('charms',0,0),q=lesson(p,'charms');experiments.lessonSession=false;const plain=lesson(p,'charms');
 expect(studyOf(q,'levitate')).toMatchObject({sessions:1});expect(q.spells.levitate).toBeUndefined();
 for(const k of ['xp','level','mana','time','spells','attrs','house'] as const)expect(q[k],k).toEqual(plain[k]);expect(q.school!.subjects).toEqual(plain.school!.subjects);
 const text=q.school!.report!.lines.join(' ');expect(text).toContain('pierwsza sesja: ');expect(text).toContain('(1/2)');
});
test('kolejna sesja dopiero następnego dnia, a odświeżenie niczego nie dolicza',()=>{
 let q=lesson(ready('charms',0,0),'charms');expect(studyBlocked(move(q,'classroom'),'levitate')).toMatch(/jutro/);
 q=JSON.parse(JSON.stringify(q));expect(validateSave(q)).toBe(true);expect(act(q,'school:approach:practice')).toBe(q);expect(creditLesson(q,'levitate')).toBeNull();expect(studyOf(q,'levitate').sessions).toBe(1);
});
test('bez wzorowego ćwiczenia, przed miesiącem, bez teorii i przy trwającej nauce sesji nie ma',()=>{
 expect(studyOf(lesson(ready('charms',0,0,1),'charms','practice',true),'levitate').sessions).toBe(0);
 for(const other of ['solo','help'])expect(studyOf(lesson(ready('charms',0,0),'charms',other),'levitate').sessions,other).toBe(0);
 expect(studyOf(lesson(ready('herbology',1,1),'herbology'),'flame').sessions).toBe(0);expect(studyOf(lesson(ready('herbology',1,3),'herbology'),'flame').sessions).toBe(1);
 const weak=ready('charms',4,5);weak.school!.subjects.charms.knowledge=0;expect(studyOf(lesson(weak,'charms'),'silence').sessions).toBe(0);expect(studyOf(lesson(ready('charms',4,5),'charms'),'silence').sessions).toBe(1);
 const going=ready('charms',0,0);going.study={levitate:{sessions:1,day:1}};expect(studyOf(lesson(going,'charms'),'levitate').sessions).toBe(1);
});
test('znane czary, pokazy pod okiem nauczyciela i drugi rok nie dostają sesji',()=>{
 const p=ready('charms',4,5);p.spells.silence=3;expect(creditLesson(p,'silence')).toBeNull();for(const k of [...SUPERVISED,'expulso','veil'] as const)expect(creditLesson(p,k),k).toBeNull();
});
test('powiązania są jawne: jeden czar na lekcję, z właściwego przedmiotu i pierwszego roku',()=>{
 const links=SUBJECT_IDS.flatMap(s=>SUBJECTS[s].lessons.filter(l=>l.session).map(l=>({s,k:l.session!})));expect(links.map(l=>l.k).sort()).toEqual(['flame','levitate','mend','silence','unlock']);
 for(const {s,k} of links){expect(RULES[k].subject).toBe(s);expect(RULES[k].yearMin).toBe(1);expect(SUPERVISED).not.toContain(k)}
});
test('rok w wariancie B: historia i egzaminy ukończone, a pierwszego dnia nie ma dodatkowych czarów',()=>{
 const p=playYear('aster','calm',{},x=>{if(x.time<4)expect(Object.keys(x.spells).every(k=>k==='light')).toBe(true)});
 expect(p.storyDay).toBeGreaterThan(0);for(const e of ['theory','practical'] as const)expect(p.p.school!.exams[e].best).toBeGreaterThanOrEqual(50);
});
