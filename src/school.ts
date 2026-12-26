import type {House} from './data';
import type {Player} from './engine';
import {EXAM_IDS,SUBJECT_IDS} from './curriculum';
import {examOnRecord,gradeOf,schoolOf} from './education';
import {yearOf} from './year';
export const HOUSE_TRIALS={
 veyr:{title:'Przemyśl następny ruch',desc:'Sfrustrowany uczeń chce włamać się do zamkniętej szafki. Możesz wykazać strategiczne myślenie i znaleźć pozwolenie albo uzyskać przewagę bez zgody.',virtue:'Zdobądź zgodę opiekuna',temptation:'Wykorzystaj sekret ucznia'},
 aster:{title:'Zagadka zaginionego zapisu',desc:'Dwa sprzeczne fragmenty zapisków wymagają analizy. Możesz podzielić się odkryciem albo przypisać sobie cudze zasługi.',virtue:'Porównaj źródła i podziel się wynikiem',temptation:'Przejmij cudze odkrycie'},
 thorn:{title:'Próba odwagi',desc:'Młodszy uczeń obawia się szkolnego wyzwania. Możesz mu pomóc bez rozgłosu albo wykorzystać sytuację, aby zaimponować innym.',virtue:'Wesprzyj ucznia',temptation:'Zdobądź uznanie jego kosztem'},
 sol:{title:'Zobowiązanie wobec domu',desc:'Współlokator nie ukończył obowiązków i prosi o wsparcie. Możesz pomóc lub wynegocjować korzyść za milczenie.',virtue:'Pomóż bez oczekiwania nagrody',temptation:'Zażądaj przysługi za milczenie'}
} satisfies Record<House,{title:string;desc:string;virtue:string;temptation:string}>;
export type SchoolStatus={housePoints:number;staff:number;students:number;lessons:number;detention:boolean};
export function schoolStatus(p:Player):SchoolStatus{
 const f=(k:string)=>p.flags.includes(k),s=schoolOf(p);
 const lessons=(yearOf(p)>1?0:['lesson','utility-lesson','library-study'].filter(f).length)+SUBJECT_IDS.reduce((n,id)=>n+s.subjects[id].lessons,0);
 const study=Object.values(s.ledger).reduce((a,b)=>a+b,0),exams=EXAM_IDS.reduce((n,id)=>{const best=examOnRecord(p,id);return n+(best===null?0:gradeOf(best).staff)},0);
 const housePoints=(f('reported')?15:0)+(f('peaceful')?10:0)+(f('duel-win')?5:0)+(f('house-virtue')?10:0)+(f('house-temptation')?-5:0)+(f('investigate-open')?10:0)+(f('investigate-secret')?-5:0)+(f('chapter2-truth')?15:0)+(f('chapter2-secret')?-5:0)+(f('dark-exposed')?-25:0)+(f('detention-served')?5:0)+study-(p.years?.base??0);
 const staff=Math.max(-20,Math.min(20,p.rels.warden.trust+(f('reported')?3:0)+(f('dark-exposed')?-8:0)+(f('chapter2-truth')?3:0)+(f('detention-served')?2:0)+exams));
 const students=Math.max(-20,Math.min(20,Math.round((p.rels.mira.trust+p.rels.dorian.trust+p.rels.mira.respect+p.rels.dorian.respect-p.rels.mira.fear-p.rels.dorian.fear)/2)+(f('house-virtue')?2:0)+(f('house-temptation')?-2:0)));
 return {housePoints,staff,students,lessons,detention:f('dark-exposed')&&!f('detention-served')}
}
export type SchoolEvent={title:string;desc:string;choices:{title:string;description:string;action:string;disabled?:boolean}[]};
export function houseEvent(p:Player):SchoolEvent|undefined{
 if(p.stage<1||p.location!=='dorm'||p.flags.includes('house-virtue')||p.flags.includes('house-temptation'))return;
 const t=HOUSE_TRIALS[p.house];
 return {title:t.title,desc:t.desc,choices:[{title:t.virtue,description:'Wzmacnia relacje · punkty domu',action:'house-virtue'},{title:t.temptation,description:'Korzyść osobista · możliwe konsekwencje',action:'house-temptation'}]};
}
