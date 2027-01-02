/**
 * Nocny spacer od 2.6.0: raz w miesiącu, od drugiego roku, wieczorem z pokoju wspólnego. Dobrowolny i bez wpływu na historię.
 * Patrole chodzą stałymi drogami, więc nic nie zależy od losu. Kary liczy regulamin: te same stopnie, ten sam szlaban najwyżej raz w miesiącu.
 */
import {WEEK,calendar} from './calendar';
import {LOCATIONS,SPELLS} from './data';
import {ensureSchool} from './education';
import {busy,clamp,note,step,xp,type Player} from './engine';
import {FINDS,GUARD_TEXT,HOME_TEXT} from './nightTexts';
import {offend,rulesOf,type Risk} from './regulations';
import {bombsOf,takeBomb} from './shops';
import {yearOf} from './year';
export type NightRecord={v:1;/** Miesiąc ostatniego wyjścia, licząc od początku gry. */last:number;/** Ile znalezisk już jest, w stałej kolejności. */found:number;/** Trwa wyjście. Po zamknięciu gry zaczyna się od drzwi pokoju wspólnego. */out?:true};
export type GuardId=keyof typeof GUARD_TEXT;
export const NIGHT_XP=10,NIGHT_LUMOS=5;
const EMPTY:NightRecord={v:1,last:-1,found:0};
export const nightOf=(p:Player):NightRecord=>p.night??EMPTY;
const month=(p:Player)=>Math.floor(p.time/WEEK);
export const nextFind=(p:Player)=>FINDS[nightOf(p).found]??null;
/** Kto pilnuje miejsca znaleziska. Pierwsze trzy noce są łatwiejsze: chodzi tylko Filch z kotką. */
export const WARDEN:readonly (Exclude<GuardId,'filch'>|null)[]=[null,null,null,null,'snape','hagrid','wray','hagrid','snape',null];
export const guardsFor=(n:number):GuardId[]=>['filch',...(WARDEN[n]?[WARDEN[n]!]:[])];
export const riskOf=(g:GuardId):Risk=>({guard:GUARD_TEXT[g].guard,level:g==='hagrid'?1:2,warden:g,caught:GUARD_TEXT[g].caught});
export function nightBlocked(p:Player,action:string):string|null{
 const [,verb,who]=action.split(':'),r=nightOf(p);
 if(verb==='go'){
  if(yearOf(p)<2||p.stage<1)return 'Nocne spacery zaczynają się w drugim roku.';if(busy(p))return 'Najpierw dokończ to, co trwa.';if(!nextFind(p))return 'Zamek pokazał Ci już wszystkie swoje nocne miejsca.';
  if(r.last===month(p))return 'Następne wyjście w przyszłym miesiącu.';if(rulesOf(p).due)return 'Najpierw odrób szlaban.';
  return p.location!=='dorm'?'Udaj się: '+LOCATIONS.dorm.name+'.':calendar(p.time).period!==3?'Dopiero wieczorem.':null;
 }
 if(!r.out)return 'Teraz nie trwa nocny spacer.';
 if(verb==='bomb')return bombsOf(p)?null:'Nie masz łajnobomby.';
 return verb==='won'||verb==='back'||(verb==='caught'&&guardsFor(r.found).includes(who as GuardId))?null:'Nie ma takiej czynności.';
}
export function nightAct(q:Player,action:string):boolean{
 if(nightBlocked(q,action)!==null)return false;const [,verb,who]=action.split(':');
 if(verb==='go'){q.night={...nightOf(q),last:month(q),out:true};if(q.school)q.school.report=null;return true}
 if(verb==='bomb')return takeBomb(q);
 const r=q.night!;delete r.out;let title='Nocny spacer',lines:string[];
 if(verb==='won'){const f=FINDS[r.found++],lumos=q.spells.light!==undefined&&q.spells.light<100;title=f.name;xp(q,NIGHT_XP);if(lumos)q.spells.light=clamp(q.spells.light!+NIGHT_LUMOS,0,100);lines=[f.text,'Nocne znaleziska: '+r.found+' z '+FINDS.length+'. Doświadczenie +'+NIGHT_XP+'.'+(lumos?' '+SPELLS.light.name+' +'+NIGHT_LUMOS+'.':'')];note(q,'Nocny spacer: '+f.name+'.')}
 else if(verb==='back'){lines=[HOME_TEXT.bare];note(q,'Nocny spacer bez znaleziska.')}
 else{lines=offend(q,'noc',riskOf(who as GuardId))??[];note(q,'Nocny spacer kończy się spotkaniem: '+GUARD_TEXT[who as GuardId].name+'.')}
 step(q);ensureSchool(q).report={title,lines};return true;
}
export const nightTraces=(p:Player):string[]=>{const n=nightOf(p).found;return n?['Nocny zamek: '+(n===FINDS.length?'wszystkie znaleziska, co do jednego.':'znaleziska '+n+' z '+FINDS.length+'.')]:[]};
export function validateNight(x:unknown):x is NightRecord{
 const r=x as NightRecord|null;return !!r&&typeof r==='object'&&r.v===1&&Number.isInteger(r.last)&&r.last>=-1&&Number.isInteger(r.found)&&r.found>=0&&r.found<=FINDS.length&&(r.out===undefined||(r.out===true&&r.found<FINDS.length));
}
