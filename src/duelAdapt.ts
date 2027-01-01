/** Adaptacja: rywal zauważa nawyk, mówi o tym, a dopiero potem przez kilka tur gra inaczej. Zna tylko ruchy, które już się wydarzyły. */
import {SPELLS,type SpellId} from './data';
import {ENEMIES,SPELL_TAG,TAGS,type Intent,type Tag} from './enemies';
import {rivalOf} from './duelStyles';
import {yearOf} from './year';
import type {Combat} from './combat';
import type {Player} from './engine';
export const PLAN_IDS=['breach','sweep','press','ready','ward','riposte'] as const;
export type PlanId=typeof PLAN_IDS[number];
/** `of` to zaklęcie albo rodzaj magii, których dotyczy plan. */
export type Plan={id:PlanId;left:number;of?:string};
export const PLAN_TURNS=3,PLAN_REST=4;
/** Najsilniejsza kara jest taka jak dawniej za powtórkę. Kary się nie mnożą. */
export const FORESEEN=.6,EXPECTED=.75,WARDED=.8,BREACH=.7,PRESSED=1.25;
export const PLANS:Record<PlanId,{name:string;said:string;tip:string}>={
 breach:{name:'Przełamanie',said:'Widzi, że czekasz za osłoną.',tip:'Osłona zatrzymuje teraz mniej. Pomoże unik, przerwanie albo atak.'},
 sweep:{name:'Szeroki zamach',said:'Widzi, że stawiasz na uniki.',tip:'Szykuje szerokie impulsy. Pomoże osłona albo przerwanie.'},
 press:{name:'Nacisk',said:'Widzi, jak często się skupiasz.',tip:'Mocniej uderza w trakcie Skupienia. Koncentrację da też czysty unik.'},
 ready:{name:'Przygotowana odpowiedź',said:'Zna już to zaklęcie: ',tip:'To zaklęcie działa teraz słabiej i łatwiej je odbić. Użyj innego.'},
 ward:{name:'Dobrana ochrona',said:'Spodziewa się tego rodzaju magii: ',tip:'Ten rodzaj magii działa teraz słabiej. Sięgnij po inny.'},
 riposte:{name:'Odpowiedź cios za cios',said:'Widzi, że tylko atakujesz.',tip:'Po Twoim trafieniu uderzy mocniej. Wystarczy jedna tura obrony.'}
};
export const planText=(p:Plan)=>PLANS[p.id].said+(p.of?(p.id==='ready'?SPELLS[p.of as SpellId].name:TAGS[p.of as Tag])+'.':'');
const isSpell=(a:string):a is SpellId=>Object.hasOwn(SPELLS,a);
export const isAttack=(a:string)=>isSpell(a)&&['Ofensywa','Kontrola','Magia zakazana'].includes(SPELLS[a].category);
const isShield=(a:string)=>isSpell(a)&&SPELLS[a].category==='Obrona'&&a!=='riddikulus'&&a!=='relashio';
/** Ile razy w jednej walce rywal potrafi zmienić plan. Istoty, które nie myślą, nie zmieniają go wcale. */
export function lessons(p:Player,c:Combat){const r=rivalOf(p,c),w=ENEMIES[c.kind].wits;if(!r?.tell)return 0;const y=yearOf(p);return y===1?Math.min(1,w):r.style==='tactician'&&y>2?9:w}
/** Nawyk widoczny w sześciu ostatnich ruchach. */
export function habit(c:Combat):Omit<Plan,'left'>|null{
 const t=c.trail??[],n=(f:(a:string)=>boolean)=>t.filter(f).length,keen=ENEMIES[c.kind].wits>=3;
 if(n(isShield)>=3)return {id:'breach'};if(n(a=>a==='dodge')>=3)return {id:'sweep'};if(n(a=>a==='focus')>=3)return {id:'press'};
 const near=keen?t.slice(0,4):t,same=near.find((a,i)=>isAttack(a)&&near.filter(x=>x===a).length>=(keen?2:3)&&near.indexOf(a)===i);if(same)return {id:'ready',of:same};
 const tags=t.filter(isAttack).map(a=>SPELL_TAG[a as SpellId]),tag=tags.find(g=>g&&tags.filter(x=>x===g).length>=4);if(tag)return {id:'ward',of:tag};
 return n(isAttack)>=5?{id:'riposte'}:null;
}
/** Wywoływane na koniec tury, przed wyborem zamiaru. Zwraca nowy plan, żeby walka mogła go zapowiedzieć. */
export function adapt(p:Player,c:Combat):Plan|null{
 if(c.plan){if(--c.plan.left<=0){delete c.plan;c.wait=PLAN_REST}return null}
 if(c.wait){c.wait--;if(!c.wait)delete c.wait;return null}
 if((c.learned??0)>=lessons(p,c))return null;const h=habit(c);if(!h)return null;
 c.learned=(c.learned??0)+1;return c.plan={...h,left:PLAN_TURNS};
}
/** Kara do siły czaru wynikająca z planu. */
export function expected(c:Combat,a:SpellId){const x=c.plan;return x?.id==='ready'&&x.of===a?EXPECTED:x?.id==='ward'&&x.of===SPELL_TAG[a]?WARDED:1}
export function planWeights(c:Combat,add:(i:Intent,n:number)=>void){switch(c.plan?.id){
 case 'breach':add('charge',3);add('strike',2);break;
 case 'sweep':add('charge',6);break;
 case 'press':add('strike',3);add('charge',2);break;
 case 'ready':add('counter',4);add('guard',2);break;
 case 'ward':add('guard',2);break;
 case 'riposte':add('strike',3);break;
}}
/** Oddech rywala: impuls i ataki go zużywają, inne ruchy oddają. */
export const MAX_BREATH=5;
export const breathCost=(i:Intent)=>i==='charge'?2:i==='strike'?1:-1;
const TIRELESS=['armour','shadow','boggart','snare','echo','mirror'];
export const tires=(c:Combat)=>c.rules===2&&ENEMIES[c.kind].tier<3&&!TIRELESS.includes(c.kind);
export function validatePlan(x:unknown):x is Plan{
 const p=x as Plan|null;return !!p&&typeof p==='object'&&(PLAN_IDS as readonly string[]).includes(p.id)&&Number.isInteger(p.left)&&p.left>0&&p.left<=PLAN_TURNS&&(p.id==='ready'?typeof p.of==='string'&&isSpell(p.of):p.id==='ward'?typeof p.of==='string'&&Object.hasOwn(TAGS,p.of):p.of===undefined);
}
