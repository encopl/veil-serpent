/**
 * Rok nauki należy do postaci. Licznik `time` nigdy się nie cofa, a drugi rok zapamiętuje tylko chwilę swojego początku,
 * więc wszystkie dawne daty w zapisie zachowują sens. Brak pola `years` oznacza pierwszy rok, także w starych zapisach.
 */
import {WEEK} from './calendar';
import {EXAM_IDS,SUBJECT_IDS,type ExamId,type SubjectId} from './curriculum';
import type {Player} from './engine';
export type SchoolYear=1|2;
export type Learned={knowledge:number;practice:number;lessons:number};
/** Świadectwo ukończonego roku: wyniki, nie pełna historia. */
export type Certificate={subjects:Record<SubjectId,Learned>;exams:Record<ExamId,number|null>;points:number;won:boolean;tournament:number};
export type YearRecord={year:2;/** Chwila rozpoczęcia, zawsze początek tygodnia. */start:number;/** Punkty domu za czyny z poprzedniego roku. Nie liczą się do nowego Pucharu. */base:number;first:Certificate};
export const yearOf=(p:Player):SchoolYear=>p.years?.year??1;
/** Czas od początku bieżącego roku szkolnego. */
export const yearTime=(p:Player)=>p.time-(p.years?.start??0);
/** Miesiąc bieżącego roku już nadszedł. Miesiące poprzedniego roku są zawsze za nami. */
export const monthOpen=(p:Player,month:number,year:SchoolYear=1)=>yearOf(p)>year||(yearOf(p)===year&&yearTime(p)>=month*WEEK);
export const certificate=(p:Player)=>p.years?.first;
export const ROMAN:Record<SchoolYear,string>={1:'I',2:'II'};
const int=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;
const obj=(v:unknown):v is object=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function validateYears(x:unknown,time:number):x is YearRecord{
 const r=x as YearRecord;if(!obj(r)||r.year!==2||!int(r.start,0,time)||r.start%WEEK||!int(r.base,-1000,1000)||!obj(r.first))return false;const c=r.first;
 return obj(c.subjects)&&SUBJECT_IDS.every(s=>obj(c.subjects[s])&&int(c.subjects[s].knowledge,0,100)&&int(c.subjects[s].practice,0,100)&&int(c.subjects[s].lessons,0,5))
  &&obj(c.exams)&&EXAM_IDS.every(e=>c.exams[e]===null||int(c.exams[e],0,100))&&int(c.points,-1000,1000)&&typeof c.won==='boolean'&&int(c.tournament,0,4);
}
