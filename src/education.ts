/** Reguły nauki. Moduł jest jedynym miejscem, które przyznaje postęp, oceny i punkty; UI tylko czyta stan i wysyła akcje. */
import {hasPerk} from './way';
import {ATTRS,LOCATIONS,SPELLS,type SpellId} from './data';
import {DAY,WEEK,calendar,slotLabel} from './calendar';
import {SUBJECTS,SUBJECT_IDS,TIMETABLE,EXAM_IDS,EXAM_SLOTS,THEORY_SETS,PRACTICAL_SETS,lessonsIn,practicalSets,theorySets,type ExamId,type StationOption,type SubjectId} from './curriculum';
import {hasTalent} from './talents';
import {noticeTrace} from './darkArts';
import {clamp,flag,maxHP,maxMana,moral,note,rel,step,xp,type Player} from './engine';
import {certificates,yearOf,yearTime,type SchoolYear} from './year';
import {SUPERVISED,answerSpell,creditLesson,discover} from './spellcraft';
import {CAST,discouraged,optionsOf,replay,rightPick,scored,type Asked,type Progress,type Task} from './lessonTasks';
import {taskOf} from './tasks';
import {changeRelation,nameOf,relationOf,type Acquaintance} from './social';
import {answerDegree,degreeBlocked,degreesOpen,sheetOf,startDegree,wayBlocked} from './degrees';
import type {Level} from './degreeSheets';
import {sheetTask} from './examSheet';
import {answerErrand,validErrand,type MentorId,type Tier} from './mentors';

export type SubjectRecord={knowledge:number;practice:number;lessons:number;studies:number;drills:number};
/** `marks` to punkty za kolejne pytania lub stacje ostatniego podejścia. */
export type ExamRecord={attempts:number;best:number|null;last:{score:number;set:number;marks:number[];day:number;/** Koncentracja 0–10. Brak oznacza arkusz i zasady sprzed 1.7.0. */focus?:number}|null};
/** Trwające zadanie. Brak pola oznacza lekcję sprzed wyboru sposobu pracy, także z zapisów sprzed 1.7.0. */
export type LessonWork={mode:'practice'|'help';picks:number[];/** Znany czar rozwiązał już jeden krok. */cast?:true;/** Flitwick pozwolił powtórzyć jeden krok. */again?:true;/** Cel ogłoszony przed McGonagall: true to praca na wzór, bez zapasu. */bold?:boolean;/** Podpowiedź z konsultacji. */tip?:true};
export type ActiveLesson={kind:'lesson';subject:SubjectId;lesson:number;answer:number|null;work?:LessonWork};
/** Ćwiczenia zaklęcia albo jego zaliczenie. Pytania wynikają z postępu nauki, więc zapis trzyma tylko odpowiedzi. */
export type ActiveSpell={kind:'spell';spell:SpellId;trial:boolean;picks:number[]};
/** Krótkie zadanie na początku nauki własnej i ćwiczeń. */
export type ActiveRepeat={kind:'repeat';subject:SubjectId;verb:'study'|'drill'};
/** Zadanie od nauczyciela: umiejętność, a potem wybór. */
export type ActiveErrand={kind:'errand';mentor:MentorId;tier:Tier;picks:number[]};
export type ActiveExam={kind:'exam';exam:ExamId;set:number;answers:number[];/** Koncentracja przy wejściu, 0–10. Brak oznacza egzamin zaczęty przed 1.7.0, dokończony po staremu. */focus?:number};
/** SUM albo OWUTEM z jednego przedmiotu: pytanie, a potem stacja. */
export type ActiveFinal={kind:'final';level:Level;subject:SubjectId;set:0|1;picks:number[]};
export type Report={title:string;lines:string[]};
export type SchoolRecord={
 subjects:Record<SubjectId,SubjectRecord>;
 exams:Record<ExamId,ExamRecord>;
 /** Punkty domu z nauki pod stałymi kluczami. Klucz jest nadpisywany, nie sumowany, więc nic nie nalicza się dwa razy. */
 ledger:Record<string,number>;
 active:ActiveLesson|ActiveExam|ActiveSpell|ActiveRepeat|ActiveErrand|ActiveFinal|null;
 report:Report|null;
 /** Ostatni błąd z lekcji danego przedmiotu: o nim mówi konsultacja. */
 slips?:Partial<Record<SubjectId,{lesson:number;step:number}>>;
 /** Podpowiedzi z konsultacji, które czekają na następną lekcję. */
 tips?:SubjectId[];
 /** Zamrożony wkład gracza po rozstrzygnięciu Pucharu Domów. */
 cup:{contribution:number;won:boolean;/** 2 od 0.4.0. Brak oznacza Puchar rozstrzygnięty według zasad z 0.3.0. */rule?:2}|null;
};
export const LESSONS_PER_SUBJECT=5,FIRST_TERM_LESSONS=3;
/** Miesiąc (od zera), w którym zaczyna się drugi semestr: luty. */
export const SECOND_TERM=5;
export const secondTerm=(time:number)=>time>=SECOND_TERM*WEEK;
/** Drugi semestr bieżącego roku. */
export const inSecondTerm=(p:Player)=>secondTerm(yearTime(p));
export const TOTAL_LESSONS=SUBJECT_IDS.length*LESSONS_PER_SUBJECT;
export const LESSON_MANA=3,DRILL_MANA=4,PRACTICAL_MANA=6;
export const EXAM_NAMES:Record<ExamId,string>={theory:'Egzamin teoretyczny',practical:'Egzamin praktyczny'};
export const EXAM_RULES:Record<ExamId,{field:'knowledge'|'practice';level:number;subjects:number}>={theory:{field:'knowledge',level:35,subjects:4},practical:{field:'practice',level:30,subjects:3}};
export const GRADES=[
 {min:85,name:'Wybitny',short:'W',points:15,xp:40,staff:3},
 {min:70,name:'Powyżej oczekiwań',short:'P',points:10,xp:30,staff:2},
 {min:50,name:'Zadowalający',short:'Z',points:5,xp:20,staff:1},
 {min:35,name:'Nędzny',short:'N',points:0,xp:0,staff:-1},
 {min:20,name:'Okropny',short:'O',points:0,xp:0,staff:-1},
 {min:0,name:'Troll',short:'T',points:0,xp:0,staff:-1}
] as const;
export const PASS=50;
export const gradeOf=(score:number)=>GRADES.find(g=>score>=g.min)??GRADES[GRADES.length-1];

export function emptySchool():SchoolRecord{
 return {subjects:Object.fromEntries(SUBJECT_IDS.map(s=>[s,{knowledge:0,practice:0,lessons:0,studies:0,drills:0}])) as SchoolRecord['subjects'],
  exams:{theory:{attempts:0,best:null,last:null},practical:{attempts:0,best:null,last:null}},ledger:{},active:null,report:null,cup:null};
}
export const schoolOf=(p:Player):SchoolRecord=>p.school??emptySchool();
export const ensureSchool=(q:Player)=>q.school??=emptySchool();
const ensure=ensureSchool;

/**
 * Zajęcia z 0.2.0 liczą się do nauki przez swoje flagi. Wartość jest wyliczana przy odczycie i nigdy nie trafia do rekordu,
 * dlatego nie wymaga migracji i nie może zostać przyznana drugi raz.
 */
const LEGACY:Partial<Record<SubjectId,{flag:string;knowledge:number;practice:number}[]>>={
 defence:[{flag:'lesson',knowledge:5,practice:10}],
 charms:[{flag:'utility-lesson',knowledge:5,practice:10},{flag:'library-study',knowledge:10,practice:0}]
};
export function current(p:Player,s:SubjectId){
 const r=schoolOf(p).subjects[s],old=(yearOf(p)>1?[]:LEGACY[s]??[]).filter(l=>p.flags.includes(l.flag));
 return {knowledge:Math.min(100,r.knowledge+old.reduce((n,l)=>n+l.knowledge,0)),practice:Math.min(100,r.practice+old.reduce((n,l)=>n+l.practice,0)),lessons:r.lessons};
}
/** Wszystko, co postać umie: świadectwa i bieżący rok. Z tego korzystają wymagania fabuły, mentorów i receptur, a szkoła z `current`. */
export function progress(p:Player,s:SubjectId){
 const years=[...certificates(p).map(c=>c.subjects[s]),current(p,s)],sum=(k:'knowledge'|'practice'|'lessons')=>years.reduce((n,y)=>n+y[k],0);
 return {knowledge:Math.min(100,sum('knowledge')),practice:Math.min(100,sum('practice')),lessons:sum('lessons')};
}
/** Najlepszy wynik egzaminu ze wszystkich lat. */
export function examOnRecord(p:Player,id:ExamId):number|null{return [...certificates(p).map(c=>c.exams[id]),schoolOf(p).exams[id].best].reduce((a,b)=>a===null?b:b===null?a:Math.max(a,b),null)}
/** Wynik z jednego, wskazanego roku. */
export const examInYear=(p:Player,id:ExamId,year:SchoolYear):number|null=>year===yearOf(p)?schoolOf(p).exams[id].best:certificates(p)[year-1]?.exams[id]??null;
export const bestExam=(p:Player,id:ExamId)=>examOnRecord(p,id)??0;
/** Malejące przyrosty: 8, 6, 4, 2, a potem zawsze 1, więc gotowość do egzaminu jest osiągalna dla każdego. */
export const repeatGain=(count:number)=>Math.max(1,8-2*count);
export const studyGain=(p:Player,count:number)=>hasTalent(p,'quick-notes')?Math.max(3,repeatGain(count)+2):repeatGain(count);
export const lessonMana=(p:Player)=>hasTalent(p,'matter-sense')?0:LESSON_MANA;
export const drillMana=(p:Player)=>hasTalent(p,'matter-sense')?0:DRILL_MANA;
export const studyCap=(lessons:number)=>40+20*lessons;

const inSlot=(time:number,slots:readonly (readonly [number,number])[])=>{const c=calendar(time);return slots.some(([d,t])=>d===c.weekday&&t===c.period)};
function nextSlot(time:number,slots:readonly (readonly [number,number])[]){let t=time;while(!inSlot(t,slots))t++;return t}
export const examSession=(time:number)=>inSlot(time,EXAM_SLOTS);
export const lessonNow=(time:number)=>SUBJECT_IDS.find(s=>inSlot(time,TIMETABLE[s]));
export const nextLessonTime=(time:number,s:SubjectId)=>nextSlot(time,TIMETABLE[s]);
/** Po dzisiejszym podejściu wskazuje kolejny dzień, chyba że drugi egzamin nadal można dziś zdać. */
export function nextExamTime(p:Player){
 const exams=schoolOf(p).exams,today=calendar(p.time).day,tried=EXAM_IDS.some(id=>exams[id].last?.day===today)||Object.values(p.degrees??{}).some(l=>Object.values(l).some(r=>r.day===today));
 const open=EXAM_IDS.some(id=>exams[id].last?.day!==today&&(exams[id].best??0)<GRADES[0].min&&examReadiness(p,id).ready)||degreesOpen(p);
 return nextSlot(tried&&!open?today*DAY:p.time,EXAM_SLOTS);
}
export function missedLessons(p:Player,s:SubjectId){
 const slots=(time:number)=>Math.floor(time/WEEK)*TIMETABLE[s].length+TIMETABLE[s].filter(([d,t])=>d*DAY+t<time%WEEK).length;
 const now=yearTime(p),start=SECOND_TERM*WEEK,first=Math.min(FIRST_TERM_LESSONS,slots(now)),second=secondTerm(now)?Math.min(LESSONS_PER_SUBJECT-FIRST_TERM_LESSONS,slots(now)-slots(start)):0;
 return Math.max(0,first+second-schoolOf(p).subjects[s].lessons);
}
export function examReadiness(p:Player,id:ExamId){
 const rule=EXAM_RULES[id],pool=SUBJECT_IDS.filter(s=>id==='theory'||SUBJECTS[s].practical);
 const met=pool.filter(s=>current(p,s)[rule.field]>=rule.level);
 return {...rule,pool,met,ready:met.length>=rule.subjects};
}
export const lessonOf=(p:Player,a:{subject:SubjectId;lesson:number})=>lessonsIn(yearOf(p),a.subject)[a.lesson];
export function hintedWrong(p:Player,a:ActiveLesson){const q=lessonOf(p,a).question;return p.attrs.mind>=5||hasTalent(p,'lecturer')?(q.correct===0?1:0):-1}
export const taskFor=(p:Player,a:{subject:SubjectId;lesson:number}):Task=>taskOf(yearOf(p),a.subject,a.lesson);
/** Stan zadania. Sprout daje obejrzeć więcej tropów, a Lupin nie liczy pierwszego odwrotu jako błędu. */
export function workOf(p:Player,a:ActiveLesson):Progress|null{return a.work?replay(taskFor(p,a),a.work.picks,a.subject==='herbology',a.subject==='defence'):null}
/** Snape i Binns mówią o błędach dopiero na końcu. */
export const silentTeacher=(s:SubjectId)=>s==='potions'||s==='history';
export const teamedUp=(p:Player,a:ActiveLesson)=>hasTalent(p,'guardian')||p.attrs.empathy>=5||relationOf(p,partnerOf(p,a)).trust>=4;
/** Kroki, w których ktoś podpowiada: partner w pierwszym, zgrany także w ostatnim, a nauczyciel po konsultacji w drugim. */
export function hintedSteps(p:Player,a:ActiveLesson):number[]{
 const t=taskFor(p,a),w=a.work;if(!w)return [];const all=scored(t),out=new Set<number>();
 if(w.mode==='help'){out.add(all[0]);if(teamedUp(p,a))out.add(all[all.length-1])}
 if(w.tip)out.add(all.find(i=>!out.has(i))??all[0]);
 return [...out];
}
const CLASSMATES=['hermione','harry','ron','luna'] as const;
/** Do pary siada ktoś, kogo postać już zna. Kto nie zna nikogo więcej, pracuje jak dotąd z Neville’em albo Draconem. */
export const partnerOf=(p:Player,a:ActiveLesson):Acquaintance=>{const met=[lessonOf(p,a).partner,...CLASSMATES.filter(k=>p.social?.people[k])];return met[(a.lesson+SUBJECT_IDS.indexOf(a.subject)+yearOf(p)-1)%met.length]};
const PRACTICE_NEED:Record<SchoolYear,readonly number[]>={1:[3,4,5,5,6],2:[5,6,6,7,7],3:[6,7,7,8,8],4:[7,8,8,9,9],5:[8,9,9,10,10],6:[9,9,10,10,11],7:[10,10,11,11,12]};
export const practiceNeed=(lesson:number,year:SchoolYear=1)=>PRACTICE_NEED[year][lesson];
/** Dlaczego kolejna lekcja przedmiotu jest teraz poza programem. */
export function programBlocked(p:Player,s:SubjectId){
 const n=schoolOf(p).subjects[s].lessons;
 return n>=LESSONS_PER_SUBJECT?'Ukończono program przedmiotu.':n>=FIRST_TERM_LESSONS&&!inSecondTerm(p)?'Zajęcia zaawansowane zaczynają się w lutym.':null;
}
/** Komisja prowadzi Stupefy i Protego osoby, która ich nie poznała, ale nie daje za to punktów opanowania. */
export const optionKnown=(p:Player,o:StationOption)=>!o.spell||p.spells[o.spell]!==undefined||SUPERVISED.includes(o.spell);

const isSubject=(s:string|undefined):s is SubjectId=>(SUBJECT_IDS as readonly string[]).includes(s??'');
const isExam=(s:string|undefined):s is ExamId=>(EXAM_IDS as readonly string[]).includes(s??'');
const passed=(p:Player,id:ExamId)=>(schoolOf(p).exams[id].best??0)>=PASS;
/** Czary, które Klub Pojedynków ćwiczy w danym roku. */
const DUEL_CLUB:Record<SchoolYear,readonly SpellId[]>={1:['spark','ward','bind','dispel'],2:['depulso','impede','petrify','reducto'],3:['relashio','impervius','expulso','incarcerous'],4:['avis','duro','totalum','bombarda'],5:['relashio','oppugno','maxima','salvio'],6:['descendo','evanesco','confringo','immobulus'],7:['defodio','horribilis','everte','ventus']};
/** Seminaria odbywają się raz w roku. */
export const seminarFlag=(p:Player,id:string)=>'seminar-'+id+(yearOf(p)>1?'-'+yearOf(p):'');

/** Zwraca powód niedostępności albo null. Silnik i UI korzystają z tej samej funkcji. */
export function blocked(p:Player,action:string):string|null{
 const [,verb,arg,many]=action.split(':'),s=schoolOf(p),a=s.active;
 if(p.combat)return 'Najpierw zakończ pojedynek.';
 if(verb==='dismiss')return s.report?null:'Brak raportu.';
 if(verb==='answer'){
  const i=Number(arg);if(!a||!/^\d$/.test(arg??'')||(i>2&&!(a.kind==='final'&&a.picks.length&&i===3)&&!(a.kind==='exam'&&a.exam==='theory'&&a.focus!==undefined)))return 'Nie trwają zajęcia.';
  if(a.kind==='lesson')return a.answer!==null?'Odpowiedź już padła.':hintedWrong(p,a)===i?'Wiesz, że to błędny trop.':null;
  if(a.kind==='final')return a.picks.length?wayBlocked(p,sheetOf(a).ways[i]):hasTalent(p,'lecturer')&&discouraged(sheetOf(a).ask)===i?'Wiesz, że to błędny trop.':null;
  if(a.kind!=='exam')return null;
  if(a.exam==='theory'&&a.focus!==undefined){const now=examProgress(p,a)?.now;return !now?'Nie trwają zajęcia.':i>=optionsOf(now.block)?'Nieznany wybór.':now.picks.includes(i)?'Już użyte.':hasTalent(p,'lecturer')&&!now.picks.length&&discouraged(now.block)===i?'Wiesz, że to błędny trop.':null}
  if(a.exam==='theory')return hasTalent(p,'lecturer')&&i===(theorySets(yearOf(p))[a.set][a.answers.length].correct===0?1:0)?'Wiesz, że to błędny trop.':null;
  const o=practicalSets(yearOf(p))[a.set][a.answers.length].options[i];return optionKnown(p,o)?null:'Nie znasz zaklęcia '+SPELLS[o.spell!].name+'.';
 }
 if(verb==='undo'&&a?.kind==='exam')return a.exam==='theory'&&a.focus!==undefined&&examProgress(p,a)?.now?.picks.length?null:'Nie ma czego cofnąć.';
 if(['pick','undo','cast','again','aim','finish'].includes(verb))return workBlocked(p,verb,arg);
 if(verb==='approach'){
  if(a?.kind!=='lesson'||a.answer===null)return 'Najpierw odpowiedz na pytanie.';
  if(a.work)return 'Zadanie już trwa.';
  if(arg==='practice')return p.mana<lessonMana(p)?'Wymaga '+LESSON_MANA+' EM.':null;
  if(arg==='help')return relationOf(p,partnerOf(p,a)).fear>=4?nameOf(partnerOf(p,a))+' boi się z Tobą pracować.':null;
  return arg==='solo'?null:'Nieznane podejście.';
 }
 if(a)return 'Najpierw dokończ '+({lesson:'lekcję',exam:'egzamin',spell:'ćwiczenia zaklęcia',repeat:'powtórkę',errand:'zadanie od nauczyciela',final:'egzamin'}[a.kind])+'.';
 if(p.stage<1)return 'Najpierw porozmawiaj z profesorem Lupinem w Wielkiej Sali.';
 const at=(l:Player['location'])=>p.location===l?null:'Udaj się: '+LOCATIONS[l].name+'.';
 switch(verb){
 case 'wait':
  if(arg===undefined)return null;
  if(arg==='exam')return nextExamTime(p)===p.time?'Sesja właśnie trwa.':null;
  if(arg==='term')return inSecondTerm(p)?'Drugi semestr już trwa.':SUBJECT_IDS.some(id=>s.subjects[id].lessons<FIRST_TERM_LESSONS)?'Najpierw ukończ po trzy lekcje z każdego przedmiotu.':null;
  if(!isSubject(arg))return 'Nieznany przedmiot.';
  if(programBlocked(p,arg))return programBlocked(p,arg);
  return nextLessonTime(p.time,arg)===p.time?'Zajęcia właśnie trwają.':null;
 case 'lesson':
  if(!isSubject(arg))return 'Nieznany przedmiot.';
  if(programBlocked(p,arg))return programBlocked(p,arg);
  if(nextLessonTime(p.time,arg)!==p.time)return 'Najbliższe zajęcia: '+slotLabel(nextLessonTime(p.time,arg))+'.';
  return at(SUBJECTS[arg].location);
 case 'makeup':{
  if(!isSubject(arg))return 'Nieznany przedmiot.';
  if(!missedLessons(p,arg))return 'Brak zaległych lekcji.';
  const c=calendar(p.time);if(c.period!==3&&c.weekday<5)return 'Zaległości nadrabia się wieczorem lub w weekend.';
  return at('library');}
 case 'study':
  if(!isSubject(arg))return 'Nieznany przedmiot.';
  if(many!==undefined&&!cycleAllowed(p,arg,verb,many))return 'Najpierw dwie krótkie powtórki.';
  if(current(p,arg).knowledge>=100)return 'Wiedza jest pełna.';
  if(current(p,arg).knowledge>=studyCap(s.subjects[arg].lessons))return 'Dalsza nauka wymaga kolejnej lekcji.';
  return at('library');
 case 'drill':
  if(!isSubject(arg)||!SUBJECTS[arg].practical)return 'Ten przedmiot nie ma ćwiczeń praktycznych.';
  if(many!==undefined&&!cycleAllowed(p,arg,verb,many))return 'Najpierw dwie krótkie powtórki.';
  if(!s.subjects[arg].lessons)return 'Najpierw ukończ pierwszą lekcję.';
  if(current(p,arg).practice>=100)return 'Praktyka jest pełna.';
  if(current(p,arg).practice>=studyCap(s.subjects[arg].lessons))return 'Dalsze ćwiczenia wymagają kolejnej lekcji.';
  return at(SUBJECTS[arg].location)??(p.mana<drillMana(p)?'Wymaga '+DRILL_MANA+' EM.':null);
 case 'exam':{
  if(!isExam(arg))return 'Nieznany egzamin.';
  const e=s.exams[arg],r=examReadiness(p,arg),today=calendar(p.time).day;
  if((e.best??0)>=GRADES[0].min)return 'Masz już najwyższą ocenę.';
  if(!r.ready)return (r.field==='knowledge'?'Wiedza':'Praktyka')+' '+r.level+'+ w '+r.subjects+' przedmiotach (masz '+r.met.length+').';
  if(!inSlot(p.time,EXAM_SLOTS))return 'Najbliższa sesja: '+slotLabel(nextExamTime(p))+'.';
  if(e.last?.day===today)return 'Kolejne podejście jest możliwe na następnej sesji.';
  return at('hall')??(arg==='practical'&&p.mana<PRACTICAL_MANA?'Wymaga '+PRACTICAL_MANA+' EM.':null);}
 case 'degree':return isSubject(many)?degreeBlocked(p,arg,many):'Nieznany przedmiot.';
 case 'seminar':
  if(!isExam(arg))return 'Nieznane seminarium.';
  if(p.flags.includes(seminarFlag(p,arg)))return 'Seminarium ukończone.';
  if(!passed(p,arg))return 'Wymaga zaliczenia: '+EXAM_NAMES[arg].toLowerCase()+'.';
  return at(arg==='theory'?'library':'court');
 default:return 'Nieznana czynność.';
 }
}

/** Pierwsze dwie powtórki w roku to krótkie zadania. Od trzeciej jedno dotknięcie może zająć do czterech pór. */
export const REPEAT_TASKS=2,CYCLE=4,REPEAT_SLIP=2;
const repeats=(p:Player,s:SubjectId,verb:'study'|'drill')=>schoolOf(p).subjects[s][verb==='study'?'studies':'drills'];
const cycleAllowed=(p:Player,s:SubjectId,verb:'study'|'drill',many:string)=>/^[1-4]$/.test(many)&&repeats(p,s,verb)>=REPEAT_TASKS;
export const repeatTask=(p:Player,s:SubjectId,verb:'study'|'drill')=>repeats(p,s,verb)<REPEAT_TASKS&&schoolOf(p).subjects[s].lessons>0;
/** Pytanie z jednej z ostatnich lekcji: w nauce własnej z omówienia, w ćwiczeniach z zadania. */
export function repeatQuestion(p:Player,a:ActiveRepeat):{lesson:string;text:string;options:readonly string[];correct:number;why:string}{
 const index=Math.max(0,schoolOf(p).subjects[a.subject].lessons-1-repeats(p,a.subject,a.verb)),at={subject:a.subject,lesson:index},l=lessonOf(p,at);
 const b=a.verb==='drill'?taskFor(p,at).blocks.find((x):x is Asked=>x.t==='choose'&&!x.fixed):undefined;
 return b?{lesson:l.title,text:b.text,options:b.options,correct:b.correct,why:b.why}:{lesson:l.title,text:l.question.text,options:l.question.answers,correct:l.question.correct,why:l.question.explain};
}
/** Jedna powtórka. Zwraca przyrost. */
function repeatOnce(q:Player,s:SubjectId,verb:'study'|'drill',slip=false):number{
 const r=schoolOf(q).subjects[s],study=verb==='study',field=study?'knowledge':'practice',full=study?studyGain(q,r.studies):repeatGain(r.drills),now=current(q,s)[field];
 const n=Math.max(0,Math.min(full-(slip?REPEAT_SLIP:0),studyCap(r.lessons)-now,100-now));r[field]=clamp(r[field]+n,0,100);if(study)r.studies++;else{r.drills++;q.mana-=drillMana(q)}step(q);return n;
}
/** Dlaczego cykl nie powinien iść dalej: lekcja, sesja, na którą można wejść, albo nowy miesiąc. */
function cycleStop(p:Player,s:SubjectId,verb:'study'|'drill'):string|null{
 const now=lessonNow(p.time);if(now&&!programBlocked(p,now))return 'zaczyna się lekcja: '+SUBJECTS[now].name;
 if(yearTime(p)%WEEK===0)return 'zaczyna się nowy miesiąc';
 if(examSession(p.time)&&(degreesOpen(p)||EXAM_IDS.some(id=>{const e=schoolOf(p).exams[id];return (e.best??0)<PASS&&e.last?.day!==calendar(p.time).day&&examReadiness(p,id).ready})))return 'trwa sesja egzaminów';
 return blocked(p,'school:'+verb+':'+s);
}
/** Przebieg cyklu na podanym stanie. Ekran woła go na kopii, żeby pokazać dokładny wynik przed decyzją. */
export function runCycle(q:Player,s:SubjectId,verb:'study'|'drill',want:number){let gain=0,done=0,why:string|null=null;while(done<want&&!why){gain+=repeatOnce(q,s,verb);done++;if(done<want)why=cycleStop(q,s,verb)}return {gain,done,why}}

/** Kroki zadania na lekcji. */
function workBlocked(p:Player,verb:string,arg?:string):string|null{
 const a=schoolOf(p).active;if(a?.kind!=='lesson'||!a.work)return 'Nie trwa żadne zadanie.';
 const w=a.work,at=workOf(p,a)!,now=at.now,last=at.steps[at.steps.length-1];
 if(verb==='aim')return a.subject!=='transfiguration'?'Ten nauczyciel o to nie pyta.':w.bold!==undefined?'Cel już ogłoszony.':arg==='bold'||arg==='sure'?null:'Nieznany cel.';
 if(a.subject==='transfiguration'&&w.bold===undefined)return 'Najpierw powiedz profesor McGonagall, jaki masz cel.';
 if(verb==='finish')return now?'Zadanie jeszcze trwa.':null;
 if(verb==='again')return a.subject!=='charms'?'Ten nauczyciel nie daje drugiej próby.':w.again?'Druga próba już za Tobą.':!last?.wrong||now?.picks.length?'Nie ma czego powtarzać.':null;
 if(!now)return 'Zadanie skończone.';
 if(verb==='undo')return now.picks.length&&now.block.t!=='look'?null:'Nie ma czego cofnąć.';
 if(verb==='cast'){
  const t=lessonOf(p,a).trick;
  return !t?'Nikt nie podsunął tu zaklęcia.':w.cast?'Jeden krok na lekcję wystarczy.':now.block.t==='look'||now.picks.length?'Zaklęcie pomaga na początku kroku.':p.spells[t.spell]===undefined?'Nie znasz zaklęcia '+SPELLS[t.spell].name+'.':p.mana<SPELLS[t.spell].cost?'Wymaga '+SPELLS[t.spell].cost+' EM.':null;
 }
 const i=Number(arg);if(!/^\d+$/.test(arg??'')||i>=optionsOf(now.block))return 'Nieznany wybór.';
 if(now.picks.includes(i))return now.block.t==='look'?'Już sprawdzone.':'Już użyte.';
 return hintedSteps(p,a).includes(now.index)&&discouraged(now.block)===i?'Wiesz, że to błędny trop.':null;
}
/** Wynik zadania: 2 wzorowo, 1 częściowo, 0 słabo. Cecha ratuje jeden błąd, chyba że cel ogłoszono „na wzór”. */
export function workResult(p:Player,a:ActiveLesson):{quality:0|1|2;mistakes:number;saved:boolean}{
 const n=workOf(p,a)?.mistakes??0,able=p.attrs[SUBJECTS[a.subject].attr]>=practiceNeed(a.lesson,yearOf(p)),saved=n>0&&able&&!a.work?.bold,left=n-(saved?1:0);
 return {quality:left<=0?2:left===1?1:0,mistakes:n,saved};
}
/** Następna właściwa akcja w trwającym zadaniu. Dla botów i testów, nie dla ekranu. */
export function solveStep(p:Player,wrong=false):string|null{
 const a=schoolOf(p).active;if(a?.kind==='spell'||a?.kind==='errand')return 'school:answer:'+(wrong?1:0);if(a?.kind==='final'){if(!a.picks.length)return 'school:answer:'+(wrong?1:0);const w=sheetOf(a).ways,open=w.map((x,i)=>i).filter(i=>wayBlocked(p,w[i])===null).sort((x,y)=>w[y].base-w[x].base);return 'school:answer:'+(wrong?open[open.length-1]:open[0])}
 if(a?.kind==='exam'){const t=a.exam==='theory',now=t&&a.focus!==undefined?examProgress(p,a)!.now!:null;if(now){const r=rightPick(now.block,now.picks.length),open=Array.from({length:optionsOf(now.block)},(_,i)=>i).filter(i=>blocked(p,'school:answer:'+i)===null);return 'school:answer:'+(wrong?open.reverse().find(i=>i!==r)??r:open.includes(r)?r:open[0])}
  const c=t?theorySets(yearOf(p))[a.set][a.answers.length].correct:0;if(t)return 'school:answer:'+(wrong?[2,1,0].find(i=>i!==c&&blocked(p,'school:answer:'+i)===null):c);
  const o=practicalSets(yearOf(p))[a.set][a.answers.length].options,open=o.map((x,i)=>i).filter(i=>optionKnown(p,o[i])).sort((x,y)=>o[y].base-o[x].base);return 'school:answer:'+(wrong?open[open.length-1]:open[0])}
 if(a?.kind==='repeat'){const right=repeatQuestion(p,a).correct;return 'school:answer:'+(wrong?(right+1)%3:right)}
 if(a?.kind!=='lesson'||!a.work)return null;const at=workOf(p,a)!;
 if(a.subject==='transfiguration'&&a.work.bold===undefined)return 'school:aim:sure';if(!at.now)return 'school:finish';
 const {block,picks}=at.now,right=rightPick(block,picks.length),open=Array.from({length:optionsOf(block)},(_,i)=>i).filter(i=>blocked(p,'school:pick:'+i)===null);
 return 'school:pick:'+(wrong?open.find(i=>i!==right)??right:open.includes(right)?right:open[0]);
}

function finishLesson(q:Player,s:SchoolRecord,a:ActiveLesson,approach:string){
 const year=yearOf(q),subject=SUBJECTS[a.subject],lesson=lessonOf(q,a),r=s.subjects[a.subject],right=a.answer===lesson.question.correct,partner=partnerOf(q,a),lines:string[]=[];
 let knowledge=6+(right?10:4),practice=subject.practical?4:0,points=right?1:0,mastered=false;
 lines.push(right?'Twoja odpowiedź była trafna.':'Odpowiedź była błędna, ale omówienie zostaje w pamięci.');
 if(a.work){
  const {quality,mistakes,saved}=workResult(q,a),need=practiceNeed(a.lesson,year),attr=ATTRS[subject.attr];mastered=quality===2&&approach==='practice';
  if(approach==='practice'){if(subject.practical)practice+=[4,9,16][quality];else knowledge+=[5,8,14][quality];points+=quality===2?2:0}
  else{if(subject.practical){knowledge+=4;practice+=[3,7,12][quality]}else knowledge+=[4,7,11][quality];points+=(quality===2?1:0)+(hasTalent(q,'guardian')?1:0);changeRelation(q,partner,'trust',1);moral(q,'compassion',1)}
  lines.push(quality===2?'Zadanie wyszło wzorowo.':quality===1?'Zadanie wyszło częściowo.':'Zadanie się posypało, ale wiesz już dlaczego.');
  if(saved)lines.push(attr+' '+need+'+ pozwala Ci naprawić jeden błąd.');else if(mistakes&&!a.work.bold)lines.push('Jeden błąd uratowałaby cecha '+attr+' '+need+'+.');
  if(a.work.bold&&quality===2){points++;lines.push('McGonagall unosi brew. „Zapowiedziane i wykonane”.')}
  if(approach==='help')lines.push(teamedUp(q,a)?nameOf(partner)+' i Ty rozumiecie się bez słów.':nameOf(partner)+' docenia, że robicie to razem.');
 }else{
  const good=q.attrs.mind>=5;knowledge+=good?14:10;practice+=subject.practical?2:0;lines.push(good?'Notatki układają się w spójną całość.':'Robisz dokładne notatki.');
 }
 const slip=a.work&&[...workOf(q,a)!.steps].reverse().find(x=>x.wrong);if(slip)(s.slips??={})[a.subject]={lesson:a.lesson,step:slip.index};
 gain(r,knowledge,practice);r.lessons++;s.ledger['lesson:'+a.subject+':'+a.lesson]=points;
 lines.push('Wiedza +'+knowledge+(practice?' · Praktyka +'+practice:'')+(points?' · Punkty domu +'+points:''));
 lessonRewards(q,a.subject,a.lesson,lines);const session=mastered&&lesson.session?creditLesson(q,lesson.session):null;if(session)lines.push(session);xp(q,8);s.active=null;s.report={title:subject.name+': '+lesson.title,lines};
 if(a.subject==='defence'&&noticeTrace(q))lines.push('Profesor Lupin dłużej niż zwykle przygląda się Twojej różdżce.');
 note(q,'Ukończono lekcję: '+subject.name+', „'+lesson.title+'”.'+(points?' Punkty domu: +'+points+'.':''));step(q);
}
function repeatReport(q:Player,s:SchoolRecord,id:SubjectId,verb:'study'|'drill',n:number,lines:string[]){
 const study=verb==='study',next=study?studyGain(q,s.subjects[id].studies):repeatGain(s.subjects[id].drills);
 s.report={title:(study?'Nauka własna: ':'Ćwiczenia: ')+SUBJECTS[id].name,lines:[...lines,(study?'Wiedza +':'Praktyka +')+n+'.','Następna powtórka da najwyżej +'+next+'.']};
}
function finishRepeat(q:Player,s:SchoolRecord,a:ActiveRepeat,pick:number){
 const x=repeatQuestion(q,a),right=pick===x.correct;s.active=null;repeatReport(q,s,a.subject,a.verb,repeatOnce(q,a.subject,a.verb,!right),[(right?'Dobrze. ':'To nie to. Lepiej: „'+x.options[x.correct]+'”. ')+x.why]);
}
function gain(r:SubjectRecord,knowledge:number,practice:number){r.knowledge=clamp(r.knowledge+knowledge,0,100);r.practice=clamp(r.practice+practice,0,100)}
function lessonRewards(q:Player,s:SubjectId,index:number,lines:string[]){
 const l=lessonsIn(yearOf(q),s)[index];
 if(l.spell&&discover(q,l.spell).length)lines.push('Odkryte zaklęcie: '+SPELLS[l.spell].name+'. Drogę nauki znajdziesz w księdze zaklęć.');
 if(l.tonic){q.items.tonic=(q.items.tonic||0)+1;lines.push('Otrzymujesz napój regeneracyjny.')}
}
function optionScore(p:Player,subject:SubjectId,o:StationOption){
 const skill=o.spell?p.spells[o.spell]===undefined?0:2+Math.floor(p.spells[o.spell]!*6/100):clamp(p.attrs[o.attr!]-2,0,8);
 return o.base+skill+Math.floor(current(p,subject).practice*12/100);
}
/** Od 1.7.0: teoria to odpowiedzi 45, wiedza 45 i koncentracja 10, a praktyka stacje 90 i koncentracja 10. */
export const EXAM_WEIGHTS={answers:45,knowledge:45,stations:90,focus:10} as const;
/** Koncentracja: po połowie z energii i zdrowia w chwili wejścia na salę. */
export const focusOf=(p:Player)=>clamp(Math.round(5*p.mana/maxMana(p)+5*p.hp/maxHP(p)),hasPerk(p,'focus')?8:0,EXAM_WEIGHTS.focus);
/** Stan arkusza teorii. Null oznacza odpowiedzi, które do niego nie pasują. */
export const examProgress=(p:Player,a:ActiveExam):Progress|null=>replay(sheetTask(yearOf(p),a.set),a.answers);
function finishExam(q:Player,s:SchoolRecord,a:ActiveExam){
 const record=s.exams[a.exam];let marks:number[],score:number;
 if(a.exam==='theory'){
  const known=SUBJECT_IDS.reduce((n,id)=>n+current(q,id).knowledge,0)/SUBJECT_IDS.length;
  if(a.focus===undefined){marks=theorySets(yearOf(q))[a.set].map((x,i)=>x.correct===a.answers[i]?10:0);score=marks.reduce((x,y)=>x+y,0)+Math.round(known*.4)}
  // Każde z sześciu zadań jest warte 7,5 punktu. Zamiana dwóch miejsc w kolejności zabiera połowę.
  else{marks=examProgress(q,a)!.steps.map(x=>x.wrong===0?2:x.wrong===1&&x.block.t==='order'?1:0);score=Math.round(marks.reduce((x,y)=>x+y,0)*EXAM_WEIGHTS.answers/12+known*EXAM_WEIGHTS.knowledge/100)+a.focus}
 }else{
  marks=practicalSets(yearOf(q))[a.set].map((x,i)=>optionScore(q,x.subject,x.options[a.answers[i]]));
  score=marks.reduce((x,y)=>x+y,0);if(a.focus!==undefined)score=Math.round(Math.min(100,score)*EXAM_WEIGHTS.stations/100)+a.focus;
 }
 score=clamp(score,0,100);const grade=gradeOf(score),before=record.best===null?null:gradeOf(record.best);
 record.attempts++;record.last={score,set:a.set,marks,day:calendar(q.time).day,...(a.focus===undefined?{}:{focus:a.focus})};record.best=Math.max(record.best??0,score);
 // Poprawa dopłaca wyłącznie różnicę względem najlepszej dotychczasowej oceny.
 const best=gradeOf(record.best),bonus=best.xp-(before?.xp??0);if(best.points)s.ledger['exam:'+a.exam]=best.points;if(bonus>0)xp(q,bonus);
 s.active=null;s.report={title:EXAM_NAMES[a.exam]+': '+grade.name,lines:[score+'/100 punktów.'+(a.focus===undefined?'':' Koncentracja: '+a.focus+'/10.'),score>=PASS?'Egzamin zaliczony.':'Egzamin niezaliczony. Możesz poprawić go na kolejnej sesji.',...(before&&best===before&&score>=PASS?['Najlepsza ocena pozostaje bez zmian: '+best.name+'.']:[])]};
 note(q,EXAM_NAMES[a.exam]+': '+grade.name+' ('+score+'/100).');step(q);
}

/** Umiejętność drogi: czekanie i nauka własna przy okazji pomagają odpocząć. */
const breathe=(q:Player)=>{if(hasPerk(q,'rest')){q.hp=clamp(q.hp+12,0,maxHP(q));q.mana=clamp(q.mana+12,0,maxMana(q))}};
/** Modyfikuje przekazaną kopię stanu. Zwraca false, gdy czynność jest niedostępna. */
export function schoolAct(q:Player,action:string):boolean{
 if(blocked(q,action)!==null)return false;
 const [,verb,arg,many]=action.split(':'),s=ensure(q),a=s.active;if(verb!=='answer')s.report=null;
 switch(verb){
 case 'dismiss':break;
 case 'answer':
  if(a!.kind==='lesson')a!.answer=Number(arg);
  else if(a!.kind==='spell')answerSpell(q,a!,Number(arg));
  else if(a!.kind==='final')answerDegree(q,a!,Number(arg));
  else if(a!.kind==='errand')answerErrand(q,a!,Number(arg));
  else if(a!.kind==='repeat')finishRepeat(q,s,a!,Number(arg));
  else{a!.answers.push(Number(arg));if(a!.exam==='theory'&&a!.focus!==undefined?!examProgress(q,a!)!.now:a!.answers.length===examLength(a!.exam))finishExam(q,s,a!)}
  break;
 case 'approach':{
  const l=a as ActiveLesson;if(arg==='solo'){finishLesson(q,s,l,arg);break}
  if(arg==='practice')q.mana-=lessonMana(q);l.work={mode:arg as LessonWork['mode'],picks:[]};if(s.tips?.includes(l.subject)){l.work.tip=true;s.tips=s.tips.filter(x=>x!==l.subject)}
  break;}
 case 'aim':(a as ActiveLesson).work!.bold=arg==='bold';break;
 case 'pick':(a as ActiveLesson).work!.picks.push(Number(arg));break;
 case 'undo':if(a?.kind==='exam')a.answers.pop();else (a as ActiveLesson).work!.picks.pop();break;
 case 'again':{const l=a as ActiveLesson,done=workOf(q,l)!.steps,n=done[done.length-1].picks.length;l.work!.picks.splice(-n);l.work!.again=true;break;}
 case 'cast':{const l=a as ActiveLesson,k=lessonOf(q,l).trick!.spell;q.mana-=SPELLS[k].cost;q.spells[k]=clamp((q.spells[k]??0)+5,0,100);l.work!.picks.push(CAST);l.work!.cast=true;break;}
 case 'finish':finishLesson(q,s,a as ActiveLesson,(a as ActiveLesson).work!.mode);break;
 case 'wait':breathe(q);step(q,arg===undefined?1:(arg==='exam'?nextExamTime(q):arg==='term'?q.time-yearTime(q)+SECOND_TERM*WEEK:nextLessonTime(q.time,arg as SubjectId))-q.time);break;
 case 'lesson':s.active={kind:'lesson',subject:arg as SubjectId,lesson:s.subjects[arg as SubjectId].lessons,answer:null};break;
 case 'makeup':{
  const id=arg as SubjectId,r=s.subjects[id],index=r.lessons,lesson=lessonsIn(yearOf(q),id)[index],practical=SUBJECTS[id].practical,lines=['Wiedza +8'+(practical?' · Praktyka +3':'')+'. Nadrobiona lekcja nie daje punktów domu.'];
  gain(r,8,practical?3:0);r.lessons++;lessonRewards(q,id,index,lines);xp(q,4);s.report={title:'Nadrobiono: '+lesson.title,lines};note(q,'Nadrobiono lekcję: '+SUBJECTS[id].name+', „'+lesson.title+'”.');step(q,2);break;}
 case 'study':case 'drill':{
  if(verb==='study')breathe(q);
  const id=arg as SubjectId;if(repeatTask(q,id,verb)){s.active={kind:'repeat',subject:id,verb};break}
  const {gain,done,why}=runCycle(q,id,verb,Number(many??1));repeatReport(q,s,id,verb,gain,done>1?['Pory dnia: '+done+'.'+(why?' Dalej nie: '+why.replace(/\.$/,'')+'.':'')]:[]);break;}
 case 'exam':{
  const id=arg as ExamId,focus=focusOf(q);if(id==='practical')q.mana-=PRACTICAL_MANA;
  s.active={kind:'exam',exam:id,set:s.exams[id].attempts%2,answers:[],focus};break;}
 case 'degree':s.active=startDegree(q,arg as Level,many as SubjectId);break;
 case 'seminar':
  flag(q,seminarFlag(q,arg));
  if(arg==='theory'){q.points++;xp(q,10);s.report={title:'Seminarium teorii magii',lines:['Otrzymujesz 1 punkt rozwoju i 10 doświadczenia.']};note(q,'Ukończono seminarium teorii magii.')}
  else{for(const k of DUEL_CLUB[yearOf(q)])if(q.spells[k]!==undefined)q.spells[k]=clamp(q.spells[k]!+15,0,100);s.report={title:'Klub Pojedynków',lines:['Opanowanie znanych czarów pojedynkowych wzrasta o 15.']};note(q,'Ukończono szkolenie w Klubie Pojedynków.')}
  step(q);break;
 }
 return true;
}

const int=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function validateSchool(x:unknown):x is SchoolRecord{
 if(!obj(x)||!obj(x.subjects)||!obj(x.exams)||!obj(x.ledger))return false;const s=x as SchoolRecord;
 if(!SUBJECT_IDS.every(id=>{const r=s.subjects[id];return obj(r)&&int(r.knowledge,0,100)&&int(r.practice,0,100)&&int(r.lessons,0,LESSONS_PER_SUBJECT)&&int(r.studies,0,1e6)&&int(r.drills,0,1e6)}))return false;
 if(!EXAM_IDS.every(id=>{const e=s.exams[id];return obj(e)&&int(e.attempts,0,1e6)&&(e.best===null||int(e.best,0,100))&&(e.last===null||(obj(e.last)&&int(e.last.score,0,100)&&int(e.last.set,0,1)&&int(e.last.day,1,1e9)&&(e.last.focus===undefined||int(e.last.focus,0,EXAM_WEIGHTS.focus))&&Array.isArray(e.last.marks)&&e.last.marks.length===examLength(id)&&e.last.marks.every(m=>int(m,0,100))))}))return false;
 if(!Object.values(s.ledger).every(v=>int(v,-50,50)))return false;
 const a=s.active;if(a!==null){
  if(!obj(a))return false;
  if(a.kind==='lesson'){if(!isSubject(a.subject)||!int(a.lesson,0,LESSONS_PER_SUBJECT-1)||a.lesson!==s.subjects[a.subject].lessons||!(a.answer===null||int(a.answer,0,2))||(a.work!==undefined&&(a.answer===null||!validWork(a.work))))return false}
  else if(a.kind==='spell'){if(!Object.hasOwn(SPELLS,a.spell)||typeof a.trial!=='boolean'||!Array.isArray(a.picks)||a.picks.length>2||(!a.trial&&a.picks.length>0)||!a.picks.every(v=>int(v,0,2)))return false}
  else if(a.kind==='errand'){if(!validErrand(a))return false}
  else if(a.kind==='repeat'){if(!isSubject(a.subject)||!(a.verb==='study'||(a.verb==='drill'&&SUBJECTS[a.subject].practical))||!s.subjects[a.subject].lessons||s.subjects[a.subject][a.verb==='study'?'studies':'drills']>=REPEAT_TASKS)return false}
  else if(a.kind==='exam'){if(!isExam(a.exam)||!int(a.set,0,1)||!Array.isArray(a.answers)||!(a.focus===undefined||int(a.focus,0,EXAM_WEIGHTS.focus)))return false;const sheet=a.exam==='theory'&&a.focus!==undefined;if(a.answers.length>=(sheet?20:examLength(a.exam))||!a.answers.every(v=>int(v,0,sheet?9:2)))return false}
  else if(a.kind==='final'){if(!(a.level==='sum'||a.level==='owutem')||!isSubject(a.subject)||!int(a.set,0,1)||!Array.isArray(a.picks)||a.picks.length>1||!a.picks.every(v=>int(v,0,2)))return false}
  else return false;
 }
 if(s.slips!==undefined&&!(obj(s.slips)&&Object.entries(s.slips).every(([k,v])=>isSubject(k)&&obj(v)&&int(v.lesson,0,LESSONS_PER_SUBJECT-1)&&int(v.step,0,9))))return false;
 if(s.tips!==undefined&&!(Array.isArray(s.tips)&&s.tips.length<=SUBJECT_IDS.length&&s.tips.every(isSubject)))return false;
 if(s.report!==null&&!(obj(s.report)&&typeof s.report.title==='string'&&Array.isArray(s.report.lines)&&s.report.lines.every(l=>typeof l==='string')))return false;
 return s.cup===null||(obj(s.cup)&&int(s.cup.contribution,-1000,1000)&&typeof s.cup.won==='boolean'&&(s.cup.rule===undefined||s.cup.rule===2));
}
const maybe=(v:unknown)=>v===undefined||v===true;
/** Sam kształt. Zgodność wyborów z zadaniem zależy od roku postaci i sprawdza ją `validateWork`. */
const validWork=(x:unknown):x is LessonWork=>obj(x)&&(x.mode==='practice'||x.mode==='help')&&Array.isArray(x.picks)&&x.picks.length<=40&&x.picks.every(v=>int(v,CAST,9))&&maybe(x.cast)&&maybe(x.again)&&maybe(x.tip)&&(x.bold===undefined||typeof x.bold==='boolean');
export function validateWork(p:Player):boolean{const a=p.school?.active;if(a?.kind==='exam'&&a.exam==='theory'&&a.focus!==undefined)return !!examProgress(p,a)?.now;return a?.kind!=='lesson'||!a.work||workOf(p,a)!==null}
const examLength=(id:ExamId)=>(id==='theory'?THEORY_SETS:PRACTICAL_SETS)[0].length;
