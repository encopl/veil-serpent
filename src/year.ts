/**
 * Rok nauki należy do postaci. Licznik `time` nigdy się nie cofa, a każdy następny rok zapamiętuje tylko chwilę swojego początku,
 * więc wszystkie dawne daty w zapisie zachowują sens. Brak pola `years` oznacza pierwszy rok, także w starych zapisach.
 */
import {WEEK} from './calendar';
import {EXAM_IDS,SUBJECT_IDS,type ExamId,type SubjectId} from './curriculum';
import type {Player} from './engine';
export type SchoolYear=1|2|3|4|5|6|7;
export type Learned={knowledge:number;practice:number;lessons:number};
/** Świadectwo ukończonego roku: wyniki, nie pełna historia. */
export type Certificate={subjects:Record<SubjectId,Learned>;exams:Record<ExamId,number|null>;points:number;won:boolean;tournament:number};
export type YearRecord={year:2|3|4|5|6|7;/** Chwila rozpoczęcia, zawsze początek tygodnia. */start:number;/** Punkty domu za czyny z poprzedniego roku. Nie liczą się do nowego Pucharu. */base:number;first:Certificate;/** Świadectwo drugiego roku, obecne dokładnie od trzeciego. */second?:Certificate;/** Świadectwo trzeciego roku, obecne dokładnie od czwartego. */third?:Certificate;/** Świadectwo czwartego roku, obecne dokładnie od piątego. */fourth?:Certificate;/** Świadectwo piątego roku, obecne dokładnie od szóstego. */fifth?:Certificate;/** Świadectwo szóstego roku, obecne dokładnie od siódmego. */sixth?:Certificate};
export const yearOf=(p:Player):SchoolYear=>p.years?.year??1;
/** Czas od początku bieżącego roku szkolnego. */
export const yearTime=(p:Player)=>p.time-(p.years?.start??0);
/** Miesiąc bieżącego roku już nadszedł. Miesiące poprzedniego roku są zawsze za nami. */
export const monthOpen=(p:Player,month:number,year:SchoolYear=1)=>yearOf(p)>year||(yearOf(p)===year&&yearTime(p)>=month*WEEK);
/** Świadectwa ukończonych lat, od pierwszego. */
export const certificates=(p:Player):readonly Certificate[]=>p.years?[p.years.first,p.years.second,p.years.third,p.years.fourth,p.years.fifth,p.years.sixth].filter(c=>c!==undefined):[];
export const LAST_YEAR:SchoolYear=7;
export const ROMAN:Record<SchoolYear,string>={1:'I',2:'II',3:'III',4:'IV',5:'V',6:'VI',7:'VII'};
/** „Świadectwo pierwszego roku”, „lekcje drugiego roku”. */
export const OF_YEAR:Record<SchoolYear,string>={1:'pierwszego',2:'drugiego',3:'trzeciego',4:'czwartego',5:'piątego',6:'szóstego',7:'siódmego'};
const int=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;
const obj=(v:unknown):v is object=>!!v&&typeof v==='object'&&!Array.isArray(v);
function validateCertificate(x:unknown):x is Certificate{
 const c=x as Certificate;
 return obj(c)&&obj(c.subjects)&&SUBJECT_IDS.every(s=>obj(c.subjects[s])&&int(c.subjects[s].knowledge,0,100)&&int(c.subjects[s].practice,0,100)&&int(c.subjects[s].lessons,0,5))
  &&obj(c.exams)&&EXAM_IDS.every(e=>c.exams[e]===null||int(c.exams[e],0,100))&&int(c.points,-1000,1000)&&typeof c.won==='boolean'&&int(c.tournament,0,4);
}
export function validateYears(x:unknown,time:number):x is YearRecord{
 const r=x as YearRecord;
 return obj(r)&&(r.year===2||r.year===3||r.year===4||r.year===5||r.year===6||r.year===7)&&int(r.start,0,time)&&r.start%WEEK===0&&int(r.base,-1000,1000)&&validateCertificate(r.first)&&(r.year>2?validateCertificate(r.second):r.second===undefined)&&(r.year>3?validateCertificate(r.third):r.third===undefined)&&(r.year>4?validateCertificate(r.fourth):r.fourth===undefined)&&(r.year>5?validateCertificate(r.fifth):r.fifth===undefined)&&(r.year>6?validateCertificate(r.sixth):r.sixth===undefined);
}
