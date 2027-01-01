import {describe,expect,it} from 'vitest';
import {SUBJECT_IDS,lessonsIn,theorySets,type Question} from './curriculum';
import {displayOrder} from './shuffle';
import type {SchoolYear} from './year';
const YEARS=[1,2,3,4,5,6,7] as const satisfies readonly SchoolYear[];
const lessons=YEARS.flatMap(y=>SUBJECT_IDS.flatMap(s=>lessonsIn(y,s).map(l=>l.question))),exams=YEARS.flatMap(y=>theorySets(y).flat());
/** Poprawna odpowiedź jest wyraźnie najdłuższa, więc zdradza się sama. */
const longest=(q:Question)=>q.answers.every((a,i)=>i===q.correct||a.length<q.answers[q.correct].length);
describe('1.7 treść pytań',()=>{
 it.each([['lekcje',lessons],['egzaminy',exams]] as const)('długość odpowiedzi nie zdradza rozwiązania: %s',(_,list)=>{const n=list.filter(longest).length;expect(n/list.length,n+'/'+list.length).toBeLessThanOrEqual(.4)});
 it('odpowiedzi w pytaniu nie powtarzają się',()=>{for(const q of [...lessons,...exams])expect(new Set(q.answers.map(a=>a.toLowerCase())).size,q.text).toBe(3)});
 it('kolejność na ekranie jest stała dla postaci, różna między postaciami i niczego nie gubi',()=>{
  const who=(name:string)=>({name,house:'thorn',wand:'ash',portrait:0}) as const,first=[0,0,0];
  for(let i=0;i<300;i++){const o=displayOrder(who('Uczeń '+i),'pytanie',3);expect([...o].sort()).toEqual([0,1,2]);expect(displayOrder(who('Uczeń '+i),'pytanie',3)).toEqual(o);first[o[0]]++}
  for(const n of first)expect(n).toBeGreaterThan(60);
 });
 it('poprawna odpowiedź wypada na każdym miejscu',()=>{for(const list of [lessons,exams])for(const i of [0,1,2])expect(list.filter(q=>q.correct===i).length/list.length).toBeGreaterThan(.25)});
});
