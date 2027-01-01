/**
 * Zakazana magia rozróżnia sześć rzeczy: wiedzę, poznanie zaklęcia, ćwiczenie, użycie, wykrycie i konsekwencje.
 * Ślad to magiczny osad po użyciu. Podejrzenie to to, co naprawdę dotarło do ludzi. Świat reaguje wyłącznie na podejrzenie.
 */
import {hasPerk} from './way';
import {SPELLS} from './data';
import {DAY} from './calendar';
import {ensureSchool,progress} from './education';
import type {EnemyId} from './enemies';
import {busy,clamp,flag,moral,note,rel,step,type Player} from './engine';
import {studyBlocked} from './spellcraft';
import {hasTalent} from './talents';
export type DarkRecord={knowledge:number;uses:number;trace:number;suspicion:number;/** Dzień ostatniego przeliczenia śladu. */day:number;inquiry:'none'|'open'|'cleared'|'punished'};
export const INQUIRY_AT=10,TRACE_VISIBLE=6,LIE_LIMIT=6,KNOWLEDGE_TO_LEARN=30,MAX_KNOWLEDGE=40;
const today=(p:Player)=>Math.floor(p.time/DAY);
/** Stan na dziś. Ślad i podejrzenie słabną o 1 co dwa dni gry. */
export function darkOf(p:Player):DarkRecord{
 const d=p.dark;if(!d)return {knowledge:0,uses:0,trace:0,suspicion:0,day:today(p),inquiry:'none'};
 const every=hasPerk(p,'trace')?1:2,n=Math.max(0,Math.floor((today(p)-d.day)/every));return {...d,trace:Math.max(0,d.trace-n),suspicion:Math.max(0,d.suspicion-n),day:d.day+n*every};
}
const open=(q:Player)=>q.dark=darkOf(q);
export function addTrace(q:Player,trace:number,suspicion:number){const d=open(q);d.trace=Math.min(30,d.trace+(hasTalent(q,'covered-tracks')?Math.ceil(trace/2):trace));d.suspicion=Math.min(30,d.suspicion+suspicion)}
/** Głos daje wiedzę zakazaną, nigdy samo zaklęcie. */
export function whisper(q:Player){const d=open(q);d.knowledge=Math.min(MAX_KNOWLEDGE,d.knowledge+10)}
/** Kto może zobaczyć walkę. Krypta i szklarnia po zmroku są puste. */
const WITNESSES:Partial<Record<EnemyId,{n:number;text:string}>>={acromantula:{n:2,text:'Pierwszoroczniacy widzieli czerwony błysk.'},boggart:{n:1,text:'Ktoś stał za drzwiami klasy.'},books:{n:1,text:'Między regałami zgasła czyjaś lampa.'}};
export function darkUsed(q:Player,kind:EnemyId):string|null{const w=WITNESSES[kind];addTrace(q,4,w?w.n*4:0);q.dark!.uses++;return w?.text??null}
/** Nauczyciel obrony wyczuwa silny ślad na lekcji. */
export function noticeTrace(q:Player){if(!q.dark||darkOf(q).trace<TRACE_VISIBLE)return false;addTrace(q,0,2);return true}
export function checkInquiry(q:Player){
 if(!q.dark)return;const d=darkOf(q);if(d.inquiry==='open'||d.suspicion<INQUIRY_AT||!d.trace)return;
 open(q).inquiry='open';note(q,'Profesor Lupin prosi Cię o rozmowę w Wielkiej Sali. Nie mówi, o co chodzi.');
}
/** Kara z rozdziału II rozlicza wszystkie wcześniejsze użycia, więc dochodzenie nie wraca do nich drugi raz. */
export function darkPunished(q:Player){Object.assign(open(q),{trace:0,suspicion:0,inquiry:'punished'})}
/** Odwrotny kierunek: czyny ukarane w dochodzeniu nie są karane ponownie w rozdziale II. */
export const darkSettled=(p:Player)=>p.dark?.inquiry==='punished'&&darkOf(p).trace===0;
export const inquiryOpen=(p:Player)=>p.dark?.inquiry==='open';
const ally=(p:Player)=>(['mira','dorian'] as const).filter(n=>p.rels[n].trust>=8).sort((a,b)=>p.rels[b].trust-p.rels[a].trust)[0];
export const lieWorks=(p:Player)=>darkOf(p).trace<LIE_LIMIT;
/** Powód niedostępności albo null, wspólny dla silnika i UI. */
export function darkBlocked(p:Player,action:string):string|null{
 const verb=action.split(':')[1],d=darkOf(p);if(busy(p))return 'Najpierw dokończ bieżącą czynność.';
 const at=(l:Player['location'],name:string)=>p.location===l?null:'Udaj się: '+name+'.';
 if(['confess','lie','ally'].includes(verb)){if(!inquiryOpen(p))return 'Nikt Cię o nic nie pyta.';if(verb==='ally'&&!ally(p))return 'Wymaga zaufania Neville’a lub Draco 8+.';return at('hall','Wielka Sala')}
 if(inquiryOpen(p))return 'Najpierw porozmawiaj z profesorem Lupinem w Wielkiej Sali.';
 switch(verb){
 case 'read':return progress(p,'defence').lessons<3?'Wymaga trzech lekcji Obrony.':d.knowledge>=MAX_KNOWLEDGE?'Znasz już wszystko, co jest w tych księgach.':p.time%DAY!==3?'Dział Ksiąg Zakazanych jest pusty tylko wieczorem.':at('library','Biblioteka');
 case 'learn':return p.spells.veil!==undefined?'Znasz to zaklęcie.':studyBlocked(p,'veil');
 case 'practice':return p.spells.veil===undefined?'Nie znasz żadnego zakazanego zaklęcia.':p.spells.veil>=100?'Opanowane w pełni.':p.mana<SPELLS.veil.cost?'Wymaga '+SPELLS.veil.cost+' EM.':at('crypt','Krypta pod wieżą');
 case 'cleanse':return !d.trace?'Twoja różdżka jest czysta.':p.spells.dispel===undefined?'Wymaga znajomości Finite Incantatem.':p.mana<SPELLS.dispel.cost?'Wymaga '+SPELLS.dispel.cost+' EM.':at('dorm','Pokój wspólny');
 default:return 'Nieznana czynność.';
 }
}
export const permitted=(p:Player)=>p.rels.warden.trust>=8;
export function darkAct(q:Player,action:string):boolean{
 if(darkBlocked(q,action)!==null)return false;const verb=action.split(':')[1],d=open(q);
 // Kara trafia pod jeden stały klucz: kolejne dochodzenie może ją pogłębić, ale nigdy się nie sumuje.
 const punish=(n:number)=>{const l=ensureSchool(q).ledger;l['dark:inquiry']=Math.min(l['dark:inquiry']??0,n);Object.assign(d,{trace:0,suspicion:0,inquiry:'punished'})};
 switch(verb){
 case 'read':d.knowledge=Math.min(MAX_KNOWLEDGE,d.knowledge+10);if(!permitted(q))d.suspicion+=2;moral(q,'ambition',1);if(d.knowledge>=KNOWLEDGE_TO_LEARN)flag(q,'dark-scholar');step(q);note(q,permitted(q)?'Za zgodą Lupina przeczytano kolejny rozdział o klątwach.':'Przeczytano kolejny rozdział o klątwach. Lampa bibliotekarki przeszła bardzo blisko.');break;
 // Crucio wymaga drugiego roku, więc `dark:learn` pozostaje zablokowane w `darkBlocked`.
 case 'learn':return false;
 case 'practice':q.mana-=SPELLS.veil.cost;q.spells.veil=clamp((q.spells.veil??0)+10,0,100);moral(q,'cruelty',1);addTrace(q,3,0);step(q);note(q,'Ćwiczenia w krypcie zostawiły na różdżce nowy ślad.');break;
 case 'cleanse':q.mana-=SPELLS.dispel.cost;d.trace=Math.max(0,d.trace-6);step(q,2);note(q,'Finite Incantatem osłabiło ślad na różdżce.');break;
 case 'confess':punish(-10);moral(q,'honesty',3);rel(q,'warden','trust',1);step(q);note(q,'Przyznanie się kosztowało dom 10 punktów. Lupin zapamiętał, że nie musiał pytać dwa razy.');break;
 case 'lie':
  moral(q,'honesty',-3);
  if(lieWorks(q)){d.inquiry='cleared';d.suspicion=4;note(q,'Priori Incantatem nie pokazało niczego wyraźnego. Lupin oddał Ci różdżkę bez słowa.')}
  else{punish(-20);rel(q,'warden','trust',-4);rel(q,'mira','fear',2);note(q,'Priori Incantatem pokazało prawdę. Dom stracił 20 punktów, a Lupin część zaufania.')}step(q);break;
 case 'ally':{const n=ally(q)!;d.inquiry='cleared';d.suspicion=3;rel(q,n,'trust',-3);step(q);note(q,(n==='mira'?'Neville':'Draco')+' ręczy za Ciebie. Ta przysługa miała swoją cenę.');break;}
 }
 return true;
}
const int=(v:unknown,max:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=max;
export function validateDark(x:unknown):x is DarkRecord{
 if(!x||typeof x!=='object')return false;const d=x as DarkRecord;
 return int(d.knowledge,MAX_KNOWLEDGE)&&int(d.uses,1e6)&&int(d.trace,100)&&int(d.suspicion,100)&&int(d.day,1e9)&&['none','open','cleared','punished'].includes(d.inquiry);
}
