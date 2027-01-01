/**
 * Arkusz teorii od 1.7.0: po jednym zadaniu z przedmiotu, w tym kolejność, szukanie błędu i źródła. Zadania pochodzą
 * z lekcji tego samego roku, a trzy pytania z dotychczasowych zestawów. Arkusz jest stały dla roku i zestawu.
 */
import {SUBJECT_IDS,theorySets,type SubjectId} from './curriculum';
import type {Block,Task} from './lessonTasks';
import {taskOf} from './tasks';
import type {SchoolYear} from './year';
export type SheetItem={subject:SubjectId;block:Exclude<Block,{t:'look'}|{t:'pair'}>;/** Sytuacja z lekcji, bez której zadanie nie ma sensu. */lead?:string;docs?:Task['docs']};
const LESSONS=[0,1,2,3,4] as const;
export function theorySheet(year:SchoolYear,set:number):readonly SheetItem[]{
 const all=SUBJECT_IDS.flatMap(s=>LESSONS.map(i=>({s,task:taskOf(year,s,i)}))),pick=<T,>(list:readonly T[])=>list[set%list.length];
 const paper=pick(all.filter(x=>x.task.kind==='sources')),fault=pick(all.filter(x=>x.task.kind==='fault'&&x.s!==paper.s)),order=pick(all.filter(x=>x.task.kind==='order'&&x.s!==paper.s&&x.s!==fault.s));
 const special=new Map<SubjectId,SheetItem>();
 for(const {s,task} of [fault,order])special.set(s,{subject:s,lead:task.lead,block:task.blocks[0] as SheetItem['block']});
 special.set(paper.s,{subject:paper.s,docs:paper.task.docs,block:paper.task.blocks[set%2] as SheetItem['block']});
 return SUBJECT_IDS.map(s=>{const q=theorySets(year)[set].find(x=>x.subject===s)!;return special.get(s)??{subject:s,block:{t:'choose',text:q.text,options:q.answers,correct:q.correct,why:q.explain}}});
}
/** Arkusz w postaci zadania, żeby odpowiedzi odtwarzał ten sam mechanizm co na lekcji. */
export const sheetTask=(year:SchoolYear,set:number):Task=>({kind:'care',lead:'',blocks:theorySheet(year,set).map(x=>x.block)});
