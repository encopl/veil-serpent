/** Wolny wieczór od 1.8.0: raz w miesiącu szkolnym, w pokoju wspólnym, z kimś, kogo znasz. Około połowa wieczorów celowo nic nie daje i gra mówi to wcześniej. */
import {hasPerk} from './way';
import {WEEK,calendar} from './calendar';
import {addStock,INGREDIENTS} from './craft';
import {LOCATIONS,SPELLS} from './data';
import {ensureSchool} from './education';
import {busy,clamp,note,step,type Player} from './engine';
import {EVENINGS,HOST_IDS,type Evening,type Gain,type HostId} from './eveningTexts';
import {questScene,questsWith} from './quests';
import {hurtOf,remark} from './remarks';
import {changeRelation,nameOf,relationOf} from './social';
import {yearOf} from './year';
export {EVENINGS,HOST_IDS,type HostId};
export type EveningRecord={v:1;/** Ile wieczorów z daną osobą. */seen:Partial<Record<HostId,number>>;/** Miesiąc ostatniego wieczoru, licząc od początku gry. */last:number;/** Od 1.9.0: drugi wieczór w tym samym miesiącu. */twice?:true};
export const EVENING_PERIOD=3,PRACTICE=5;
export const eveningsOf=(p:Player):EveningRecord=>p.evenings??{v:1,seen:{},last:-1};
const month=(p:Player)=>Math.floor(p.time/WEEK);
export const eveningsSeen=(p:Player,h:HostId)=>eveningsOf(p).seen[h]??0;
export const nextEvening=(p:Player,h:HostId):Evening|null=>EVENINGS[h].scenes[eveningsSeen(p,h)]??null;
/** Miesiąc bez wieczoru, i ktoś, z kim da się go spędzić. */
/** Wieczór tego miesiąca już był. Umiejętność drogi daje drugi. */
const spent=(p:Player)=>eveningsOf(p).last===month(p)&&(!hasPerk(p,'evening')||!!eveningsOf(p).twice);
export const eveningFree=(p:Player)=>yearOf(p)>=2&&p.stage>=1&&!spent(p)&&HOST_IDS.some(h=>nextEvening(p,h));
/** Otwarta krzywda zostaje między ludźmi: wieczór jest możliwy, ale zaufania nie dodaje. */
const heals=(p:Player,h:HostId)=>{const w=EVENINGS[h].who;return !w||hurtOf(p,w)===null};
const openQuest=(p:Player)=>{const q=questsWith(p,'active').find(x=>x.id===p.tracked)??questsWith(p,'active')[0];return q?{title:q.title,scene:questScene(p,q)!}:null};
/** Co daje ten wieczór. Pokazywane przed wyborem. */
export function promise(p:Player,h:HostId):string{
 const g=nextEvening(p,h)?.gain;
 if(g==='trust')return heals(p,h)?'zaufanie +1':'bez punktów: najpierw trzeba naprawić to, co było';
 if(g==='hint')return openQuest(p)?'podpowiedź do otwartej sprawy':'bez punktów, po prostu wieczór';
 if(typeof g==='object'){if('item' in g)return INGREDIENTS[g.item].name+' +1';const now=p.spells[g.spell];if(now!==undefined&&now<100)return SPELLS[g.spell].name+' +'+PRACTICE+' opanowania'}
 return 'bez punktów, po prostu wieczór';
}
export function eveningBlocked(p:Player,action:string):string|null{
 const h=action.split(':')[1] as HostId;
 if(!(HOST_IDS as readonly string[]).includes(h))return 'Nie ma takiej osoby.';if(yearOf(p)<2||p.stage<1)return 'Wolne wieczory zaczynają się w drugim roku.';
 if(busy(p))return 'Najpierw dokończ to, co trwa.';if(!nextEvening(p,h))return 'Te wieczory są już Wasze. Nic więcej nie trzeba planować.';
 if(spent(p))return 'Następny wolny wieczór w przyszłym miesiącu.';
 if(p.location!=='dorm')return 'Udaj się: '+LOCATIONS.dorm.name+'.';if(calendar(p.time).period!==EVENING_PERIOD)return 'Dopiero wieczorem.';
 const w=EVENINGS[h].who;return w&&relationOf(p,w).trust<0?'Dziś się wymawia. Potrzebne zaufanie co najmniej 0.':null;
}
const settleGain=(q:Player,h:HostId,g:Gain|undefined):string|null=>{
 const w=EVENINGS[h].who;
 if(g==='trust'){if(!w||!heals(q,h))return null;changeRelation(q,w,'trust',1);return nameOf(w)+': zaufanie +1.'}
 if(g==='hint'){const o=openQuest(q);return o?'Przy okazji wraca sprawa „'+o.title+'”. Następny krok: '+LOCATIONS[o.scene.location].name+', „'+o.scene.title+'”.':null}
 if(!g)return null;
 if('item' in g){addStock(q,g.item,1);return INGREDIENTS[g.item].name+' +1.'}
 const now=q.spells[g.spell];if(now===undefined||now>=100)return null;q.spells[g.spell]=clamp(now+PRACTICE,0,100);return SPELLS[g.spell].name+' +'+PRACTICE+'.';
};
/** Co ta osoba dziś o Tobie powie, zanim wieczór się zacznie. */
export const greeting=(p:Player,h:HostId)=>{const w=EVENINGS[h].who;return w?remark(p,w):null};
export function eveningAct(q:Player,action:string):boolean{
 if(eveningBlocked(q,action)!==null)return false;const h=action.split(':')[1] as HostId,s=nextEvening(q,h)!,said=greeting(q,h),gain=settleGain(q,h,s.gain),r=q.evenings??={v:1,seen:{},last:-1};
 r.seen[h]=eveningsSeen(q,h)+1;if(r.last===month(q))r.twice=true;else delete r.twice;r.last=month(q);ensureSchool(q).report={title:EVENINGS[h].name+': '+s.title,lines:[...(said?[said]:[]),s.text,...(gain?[gain]:[])]};note(q,'Wieczór ('+EVENINGS[h].name+'): '+s.title.toLowerCase()+'.');step(q);return true;
}
export const eveningTraces=(p:Player):string[]=>{const full=HOST_IDS.filter(h=>eveningsSeen(p,h)>=4).map(h=>EVENINGS[h].name);return full.length?['Wieczory, które zostają: '+full.join(', ')+'.']:[]};
export function validateEvenings(x:unknown):x is EveningRecord{
 const r=x as EveningRecord|null;return !!r&&typeof r==='object'&&r.v===1&&Number.isInteger(r.last)&&r.last>=-1&&(r.twice===undefined||r.twice===true)&&!!r.seen&&typeof r.seen==='object'&&!Array.isArray(r.seen)&&Object.entries(r.seen).every(([k,n])=>(HOST_IDS as readonly string[]).includes(k)&&Number.isInteger(n)&&n!>=1&&n!<=4);
}
