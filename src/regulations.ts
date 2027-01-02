/**
 * Regulamin od 1.8.0. Ryzyko widać przed wyborem i nigdy nie jest losowe: kto pilnuje, co go omija i co grozi.
 * Stopień kary to waga czynu powiększona o wcześniejsze wpadki z tego roku. We wrześniu konto jest czyste. Czarna magia ma własne zasady.
 */
import {hasPerk} from './way';
import {WEEK} from './calendar';
import {LOCATIONS,type Location} from './data';
import {ensureSchool} from './education';
import {busy,moral,note,step,xp,type Player} from './engine';
import {PENANCE,REPAIR,type Warden} from './regulationTexts';
import {yearOf} from './year';
export {type Warden};
/** 1: upomnienie, 2: −5 punktów domu, 3: szlaban, 4: szlaban z zadaniem naprawczym. */
export type Level=1|2|3|4;
export type Risk={/** Kto pilnuje i dlaczego. */guard:string;level:Level;warden:Warden;/** Co sprawia, że nikt się nie dowie. Brak: wyjdzie na jaw na pewno. */escape?:{text:string;ok:(p:Player)=>boolean};/** Zakończenie, gdy sprawa wyszła na jaw. */caught:string};
export type Breach={id:string;year:number;level:Level};
export type RulesRecord={v:1;log:Breach[];/** Szlaban do odrobienia przed początkiem podanego miesiąca (licząc od początku gry). */due:{warden:Warden;repair:boolean;by:number}|null;/** Miesiąc ostatniego szlabanu. */last:number;repaired:number};
export const FINE=5,PENANCE_XP=10;
const EMPTY:RulesRecord={v:1,log:[],due:null,last:-1,repaired:0};
export const rulesOf=(p:Player):RulesRecord=>p.rules??EMPTY;
const breachesNow=(p:Player)=>rulesOf(p).log.filter(b=>b.year===yearOf(p)).length;
/** Wpadki z tego roku. We wrześniu nikt już o nich nie mówi. */
export const breaches=breachesNow;
export const repaired=(p:Player)=>rulesOf(p).repaired;
const month=(p:Player)=>Math.floor(p.time/WEEK);
/** Kara, która grozi teraz. Najwyżej jeden szlaban w miesiącu: następny zamienia się w odjęte punkty. */
export function penalty(p:Player,r:Risk):Level{const n=Math.max(1,Math.min(4,r.level+breachesNow(p))-(hasPerk(p,'guard')?1:0)) as Level;return n>=3&&(rulesOf(p).due||rulesOf(p).last===month(p))?2:n}
export const PENALTY:Record<Level,string>={1:'upomnienie',2:'−'+FINE+' punktów domu',3:'szlaban na jedną porę',4:'szlaban z zadaniem naprawczym i −'+FINE+' punktów domu'};
/** Umiejętność drogi zdejmuje z domu odjęte punkty, a reszta kary zostaje. */
export const penaltyText=(p:Player,n:Level)=>!hasPerk(p,'penance')||n===1||n===3?PENALTY[n]:n===2?'uwaga w dzienniku, bez straty punktów':'szlaban z zadaniem naprawczym';
/** Cała prawda o ryzyku, pokazywana przy wyborze. */
export const riskLine=(p:Player,r:Risk)=>r.guard+' '+(r.escape?.ok(p)?'Nikt się nie dowie: '+r.escape.text+'.':'Grozi: '+penaltyText(p,penalty(p,r))+'.'+(r.escape?' Unikniesz kary, jeśli: '+r.escape.text+'.':''));
const fine=(q:Player,id:string)=>{if(hasPerk(q,'penance'))return;const l=ensureSchool(q).ledger,k='regulamin:'+id;l[k]=Math.max(-50,(l[k]??0)-FINE)};
/** Zwraca zdania do raportu albo null, gdy nikt się nie dowiedział. */
export function offend(q:Player,id:string,r:Risk):string[]|null{
 if(r.escape?.ok(q))return null;const level=penalty(q,r),rec=q.rules??={...EMPTY,log:[]};rec.log.push({id,year:yearOf(q),level});rec.log=rec.log.slice(-40);
 if(level===2||level===4)fine(q,id);
 if(level>=3){rec.last=month(q);rec.due={warden:r.warden,repair:level===4,by:month(q)+2}}
 return [r.caught,'Kara: '+penaltyText(q,level)+'.'+(level>=3?' '+PENANCE[r.warden].name+' czeka: '+LOCATIONS[PENANCE[r.warden].place].name+'. Masz na to czas do końca następnego miesiąca.':'')];
}
export const penancePlace=(p:Player):Location|null=>rulesOf(p).due?PENANCE[rulesOf(p).due!.warden].place:null;
/** Scena szlabanu albo zadania naprawczego, które teraz czeka. */
export const penanceNow=(p:Player)=>{const d=rulesOf(p).due;return d?(d.repair?REPAIR:PENANCE[d.warden]):null};
export function ruleBlocked(p:Player,action:string):string|null{
 const [,verb,n]=action.split(':'),s=penanceNow(p);if(verb!=='serve'||!s||!/^[0-1]$/.test(n??''))return 'Nie masz niczego do odrobienia.';
 return busy(p)?'Najpierw dokończ to, co trwa.':p.location!==penancePlace(p)?'Udaj się: '+LOCATIONS[penancePlace(p)!].name+'.':null;
}
export function ruleAct(q:Player,action:string):boolean{
 if(ruleBlocked(q,action)!==null)return false;const r=q.rules!,s=penanceNow(q)!,c=s.choices[Number(action.split(':')[2])],repair=r.due!.repair;
 r.due=null;if(repair)r.repaired++;xp(q,PENANCE_XP);moral(q,c.moral,1);const lines=[c.result];
 if(repair){const l=ensureSchool(q).ledger,k='regulamin:'+r.log.at(-1)!.id;const back=!!l[k];if(l[k]){l[k]+=FINE;if(!l[k])delete l[k]}lines.push((back?'Naprawiona szkoda oddaje domowi '+FINE+' punktów. ':'Szkoda naprawiona. ')+'Doświadczenie +'+PENANCE_XP+'.')}else lines.push('Sprawa zamknięta. Doświadczenie +'+PENANCE_XP+'.');
 ensureSchool(q).report={title:s.title,lines};note(q,s.title+'. '+c.result);step(q);return true;
}
/** Nieodrobiony szlaban przepada razem z pięcioma punktami. Nowy rok zaczyna się z czystym kontem. */
export function settleRules(q:Player){
 const r=q.rules;if(!r?.due)return;const old=r.log.at(-1)!.year!==yearOf(q);
 if(old){r.due=null;return}
 if(month(q)>=r.due.by){r.due=null;fine(q,'spóźnienie');note(q,'Szlaban nie doczekał się Ciebie.'+(hasPerk(q,'penance')?'':' Dom traci '+FINE+' punktów.'))}
}
export const rulesTraces=(p:Player):string[]=>{const n=rulesOf(p).log.length;return n?['Regulamin: '+(n===1?'jeden wpis':n+(n<5?' wpisy':' wpisów'))+' w kartotece Filcha'+(repaired(p)?', a szkody naprawione co do sztuki.':'.')]:[]};
export function validateRules(x:unknown):x is RulesRecord{
 const r=x as RulesRecord|null,int=(v:unknown,min:number)=>Number.isInteger(v)&&(v as number)>=min;
 return !!r&&typeof r==='object'&&r.v===1&&Array.isArray(r.log)&&r.log.length<=40&&r.log.every(b=>!!b&&typeof b.id==='string'&&b.id.length<=40&&int(b.year,2)&&b.year<=7&&int(b.level,1)&&b.level<=4)&&int(r.last,-1)&&int(r.repaired,0)&&r.repaired<=40&&(r.due===null||(!!r.due&&typeof r.due==='object'&&Object.hasOwn(PENANCE,r.due.warden)&&typeof r.due.repair==='boolean'&&int(r.due.by,0)&&r.log.length>0));
}
