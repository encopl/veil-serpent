/**
 * Jedyne miejsce, które nadaje postaci zaklęcie. Lekcje, fabuła, questy i mentorzy mogą najwyżej coś odkryć (`discover`).
 * Droga: nieodkryte → teoria → ćwiczenia → zaliczenie → poznane. Progi pochodzą z `content/spell-progression.json`.
 */
import progression from '../content/spell-progression.json';
import {LOCATIONS,SPELLS,type Location,type SpellId} from './data';
import {DAY,MONTHS} from './calendar';
import {OF_YEAR,monthOpen,yearOf,type SchoolYear} from './year';
import {SUBJECTS,type SubjectId} from './curriculum';
import {bestExam,current,ensureSchool,progress,schoolOf,type ActiveSpell} from './education';
import {TRIALS_NEEDED,sessionAim,sessionDrill,trialDrills,type Drill} from './spellTasks';
import {meetPatronus,patronusLines} from './patronus';
import {busy,clamp,note,step,xp,type Player} from './engine';
/** Czary, które działają pod okiem nauczyciela, zanim postać je pozna: na szkolnych pojedynkach i przed komisją. */
export const SUPERVISED:readonly SpellId[]=['spark','ward'];
export type SpellRule={yearMin:SchoolYear;monthFrom:number;subject:SubjectId;lessons:number;knowledge:number;practice:number;sessions:number;levelMin:number;mastery:Partial<Record<SpellId,number>>;requiresPassedPracticalExam?:boolean;requiresExplicitDarkStoryConsent?:boolean};
const YEAR_NAME:Record<SchoolYear,string>={1:'pierwszy',2:'drugi',3:'trzeci',4:'czwarty',5:'piąty',6:'szósty',7:'siódmy'};
export const RULES=progression.spells as Record<SpellId,SpellRule>;
export const SPELL_IDS=Object.keys(SPELLS) as SpellId[];
/** Ukończone ćwiczenia i dzień ostatnich (od 1, 0 oznacza nigdy). */
export type StudyRecord={sessions:number;day:number;found?:boolean;/** Nieudane zaliczenia i dzień ostatniego z nich. */tries?:number;failed?:number};
export type StudyRecords=Partial<Record<SpellId,StudyRecord>>;
/** Program danego czaru: zaklęcia bieżącego roku liczą tylko tegoroczną naukę, a zaległe całą dotychczasową. */
const studied=(p:Player,k:SpellId)=>(RULES[k].yearMin===yearOf(p)&&yearOf(p)>1?current:progress)(p,RULES[k].subject);
const opened=(p:Player,k:SpellId)=>monthOpen(p,RULES[k].monthFrom,RULES[k].yearMin);
/** Czar z roku, którego postać jeszcze nie zaczęła. */
export const future=(p:Player,k:SpellId)=>FORBIDDEN.includes(k)||RULES[k].yearMin>yearOf(p);
/** Tych czarów nikt nie uczy. Postać ze starego zapisu, która już je zna, niczego nie traci. */
export const FORBIDDEN:readonly SpellId[]=['veil'];
/** Praktyka za ćwiczenia udane i nieudane. Same ćwiczenia liczą się zawsze. */
export const SESSION_PRACTICE={good:3,weak:1} as const,EXAM_FOR_SPELL=70;
export type Stage='undiscovered'|'theory'|'practice'|'exam'|'known';
export const STAGES:readonly Stage[]=['undiscovered','theory','practice','exam','known'];
export const STAGE_NAMES:Record<Stage,string>={undiscovered:'Nieodkryte',theory:'Teoria',practice:'Ćwiczenia',exam:'Zaliczenie',known:'Poznane'};
/** Każde ćwiczenia mają własny cel. Ostatnie zawsze sprawdzają cały czar, a ich cel należy tylko do niego. */
export const sessionGoal=(k:SpellId,n:number)=>sessionAim(k,n,RULES[k].sessions);
export const studyOf=(p:Player,k:SpellId):StudyRecord=>p.study?.[k]??{sessions:0,day:0};
export const studyPlace=(k:SpellId):Location=>SUBJECTS[RULES[k].subject].location;
const today=(p:Player)=>Math.floor(p.time/DAY)+1;
export type Requirement={label:string;ok:boolean;/** Potrzebne już do ćwiczeń, a nie dopiero do zaliczenia. */theory?:boolean};
/** Pełna lista wymagań w kolejności, w jakiej gracz je spełnia. Wspólna dla silnika i księgi zaklęć. */
export function requirements(p:Player,k:SpellId):Requirement[]{
 const r=RULES[k],s=studied(p,k),name=SUBJECTS[r.subject].name,out:Requirement[]=[];
 if(future(p,k))out.push({label:YEAR_NAME[r.yearMin]+' rok nauki',ok:false,theory:true});
 if(r.monthFrom)out.push({label:'od miesiąca: '+MONTHS[r.monthFrom].toLowerCase(),ok:opened(p,k),theory:true});
 if(r.lessons)out.push({label:'lekcje ('+name+'): '+Math.min(s.lessons,r.lessons)+'/'+r.lessons,ok:s.lessons>=r.lessons,theory:true});
 if(r.knowledge)out.push({label:'wiedza ('+name+'): '+Math.min(s.knowledge,r.knowledge)+'/'+r.knowledge,ok:s.knowledge>=r.knowledge,theory:true});
 out.push({label:'ćwiczenia w różne dni: '+Math.min(studyOf(p,k).sessions,r.sessions)+'/'+r.sessions,ok:studyOf(p,k).sessions>=r.sessions});
 if(r.practice)out.push({label:'praktyka ('+name+'): '+Math.min(s.practice,r.practice)+'/'+r.practice,ok:s.practice>=r.practice});
 if(r.levelMin>1)out.push({label:'poziom '+r.levelMin,ok:p.level>=r.levelMin});
 for(const [m,n] of Object.entries(r.mastery) as [SpellId,number][])out.push({label:'opanowanie '+SPELLS[m].name+': '+Math.min(p.spells[m]??0,n)+'/'+n,ok:(p.spells[m]??-1)>=n});
 if(r.requiresPassedPracticalExam)out.push({label:'egzamin praktyczny na P',ok:bestExam(p,'practical')>=EXAM_FOR_SPELL});
 if(r.requiresExplicitDarkStoryConsent)out.push({label:'świadoma decyzja w zakazanym wątku',ok:false});
 return out;
}
export function spellStage(p:Player,k:SpellId):Stage{
 if(p.spells[k]!==undefined)return 'known';const theory=requirements(p,k).filter(r=>r.theory),s=studyOf(p,k);
 if(theory.every(r=>r.ok))return s.sessions>=RULES[k].sessions?'exam':'practice';
 const r=RULES[k],open=opened(p,k)&&studied(p,k).lessons>=r.lessons;
 return open||s.found||s.sessions?'theory':'undiscovered';
}
const missing=(p:Player,k:SpellId,theory:boolean)=>{const list=requirements(p,k).filter(r=>!r.ok&&(!theory||r.theory)).map(r=>r.label);return list.length?'Wymaga: '+list.join(', ')+'.':null};
/** Akcja `spell:<id>`: następne ćwiczenia albo zaliczenie, zależnie od etapu. */
export function studyBlocked(p:Player,k:SpellId):string|null{
 if(p.spells[k]!==undefined)return 'Znasz to zaklęcie.';if(FORBIDDEN.includes(k))return 'To zaklęcie nie jest dostępne dla uczniów.';if(future(p,k))return 'Zaklęcie '+OF_YEAR[RULES[k].yearMin]+' roku nauki. Najpierw zakończ '+YEAR_NAME[(RULES[k].yearMin-1) as SchoolYear]+' rok.';
 if(busy(p))return 'Najpierw dokończ bieżącą czynność.';if(p.stage<1)return 'Najpierw porozmawiaj z profesorem Lupinem.';
 const stage=spellStage(p,k),why=missing(p,k,stage!=='exam');if(why)return why;
 if(stage==='practice'&&studyOf(p,k).day===today(p))return 'Dzisiejsze ćwiczenia za Tobą. Wróć jutro.';
 if(stage==='exam'&&studyOf(p,k).failed===today(p))return 'Dzisiejsza próba nie wyszła. Spróbuj ponownie jutro.';
 const place=studyPlace(k);if(p.location!==place)return 'Udaj się: '+LOCATIONS[place].name+'.';
 return p.mana<SPELLS[k].cost?'Wymaga '+SPELLS[k].cost+' EM.':null;
}
const record=(q:Player,k:SpellId)=>(q.study??={})[k]??={sessions:0,day:0};
/** Wpis o nowym zaklęciu. Celowo nieeksportowany: nikt poza tym plikiem nie nadaje czaru. */
function learn(q:Player,k:SpellId){if(q.spells[k]!==undefined)return;q.spells[k]=0;note(q,'Poznano: '+SPELLS[k].name);if(k==='patronum')meetPatronus(q)}
/** Zaczyna ćwiczenia albo zaliczenie. Wynik zapisuje dopiero ostatnia decyzja gracza. */
export function studySpell(q:Player,id:string):boolean{
 if(!Object.hasOwn(SPELLS,id)||studyBlocked(q,id as SpellId)!==null)return false;
 const k=id as SpellId,s=ensureSchool(q);q.mana-=SPELLS[k].cost;s.report=null;s.active={kind:'spell',spell:k,trial:spellStage(q,k)==='exam',picks:[]};return true;
}
/** Pytania trwających ćwiczeń lub zaliczenia. Poprawna odpowiedź ma w danych numer 0. */
export const drillsOf=(p:Player,a:ActiveSpell):readonly Drill[]=>a.trial?trialDrills(a.spell,studyOf(p,a.spell).tries??0):[sessionDrill(a.spell,studyOf(p,a.spell).sessions,RULES[a.spell].sessions)];
/** Decyzja podczas ćwiczeń albo zaliczenia. Wywołuje ją wyłącznie `schoolAct`, który wcześniej sprawdza stan. */
export function answerSpell(q:Player,a:ActiveSpell,pick:number){
 const k=a.spell,r=RULES[k],drills=drillsOf(q,a),name=SPELLS[k].name,school=ensureSchool(q);a.picks.push(pick);if(a.picks.length<drills.length)return;
 school.active=null;const s=record(q,k),good=a.picks.filter(x=>x===0).length,review=drills.map((d,i)=>(a.picks[i]?'✗ Lepiej: „'+d.options[0]+'”. ':'✓ ')+d.why);
 // Zaliczenie nie zajmuje pory dnia: czas kosztowały ćwiczenia.
 if(a.trial){
  if(good<TRIALS_NEEDED){s.tries=(s.tries??0)+1;s.failed=today(q);school.report={title:'Zaliczenie: '+name+' jeszcze nie dziś',lines:['Udane próby: '+good+'/'+drills.length+', potrzebne '+TRIALS_NEEDED+'. Nic nie przepada, wróć jutro.',...review]};note(q,'Nieudane zaliczenie: '+name+'.');return}
  learn(q,k);xp(q,4+2*SPELLS[k].difficulty);school.report={title:'Zaliczenie: '+name,lines:[...(k==='patronum'?patronusLines(q):['Czar wychodzi czysto, bez podpowiedzi. Od dziś należy do Ciebie.']),(4+2*SPELLS[k].difficulty)+' doświadczenia. Opanowanie rośnie dalej przez użycie i trening.',...review]};return;
 }
 const goal=sessionGoal(k,s.sessions),subject=school.subjects[r.subject],gain=SESSION_PRACTICE[good?'good':'weak'];s.sessions++;s.day=today(q);subject.practice=clamp(subject.practice+gain,0,100);xp(q,2);
 const left=r.sessions-s.sessions,need=left?null:missing(q,k,false);
 school.report={title:name+': ćwiczenia '+s.sessions+'/'+r.sessions,lines:['Cel: '+goal+'. '+(good?'Udało się.':'Tym razem słabiej, ale ćwiczenia się liczą.'),...review,'Praktyka +'+gain+' · 2 doświadczenia.',left?'Następne ćwiczenia najwcześniej jutro.':need?'Do zaliczenia brakuje jeszcze czegoś. '+need:'Możesz podejść do zaliczenia.']};
 note(q,'Ćwiczenia: '+name+' ('+s.sessions+'/'+r.sessions+').');step(q);
}
/** Trwające ćwiczenia muszą pasować do postępu postaci. Sprawdza to odczyt zapisu. */
export const validActiveSpell=(p:Player):boolean=>{const a=schoolOf(p).active;return a?.kind!=='spell'||(Object.hasOwn(SPELLS,a.spell)&&p.spells[a.spell]===undefined&&!FORBIDDEN.includes(a.spell)&&a.trial===(studyOf(p,a.spell).sessions>=RULES[a.spell].sessions))};
/** Najwyższy próg z przedmiotu dla czarów, których postać jeszcze nie zna, a które są już w jej programie. */
export const spellNeed=(p:Player,s:SubjectId,field:'knowledge'|'practice')=>Math.max(0,...SPELL_IDS.filter(k=>RULES[k].subject===s&&p.spells[k]===undefined&&!future(p,k)).map(k=>RULES[k][field]));
/** Pokaz, notatka albo podpowiedź: zaklęcie trafia do księgi jako odkryte. Nie zastępuje ćwiczeń ani żadnego wymagania. */
export function discover(q:Player,...spells:SpellId[]):SpellId[]{
 return spells.filter(k=>{if(q.spells[k]!==undefined||studyOf(q,k).found)return false;record(q,k).found=true;return true});
}
/**
 * Eksperyment z 0.7.0, wyłączony dla gracza. Włączają go tylko symulacja i testy; wersja produkcyjna wymaga osobnej zgody autora gry.
 */
export const experiments={lessonSession:false};
/**
 * Wzorowo wykonane ćwiczenie z lekcji jako pierwsza sesja jednego czaru. Wymaga pełnej teorii i nie daje niczego poza samą sesją:
 * nagrody lekcji już policzono. Kolejne sesje, dni i zaliczenie zostają. Czary dozwolone pod okiem nauczyciela pozostają pokazem.
 */
export function creditLesson(q:Player,k:SpellId):string|null{
 const s=studyOf(q,k);if(!experiments.lessonSession||q.stage<1||SUPERVISED.includes(k)||s.sessions||s.day===today(q)||spellStage(q,k)!=='practice')return null;
 Object.assign(record(q,k),{sessions:1,day:today(q)});const left=missing(q,k,false);
 return 'To ćwiczenie liczy się jako pierwsza sesja: '+SPELLS[k].name+' (1/'+RULES[k].sessions+'). Następna najwcześniej jutro.'+(left?' '+left:'');
}
/** Lumos: jedyny czar pokazany i ćwiczony podczas samego wprowadzenia, więc rozmowa z Lupinem jest jego sesją. */
export function introduction(q:Player){if(q.spells.light!==undefined)return;Object.assign(record(q,'light'),{sessions:RULES.light.sessions,day:today(q),found:true});learn(q,'light')}
/** Zdanie o drodze nauki dla księgi zaklęć, tworzone z tych samych danych co wymagania. */
export function studyPath(k:SpellId):string{
 const r=RULES[k];if(FORBIDDEN.includes(k))return 'To zaklęcie nie jest dostępne dla uczniów.';if(k==='light')return 'Wprowadzenie z profesorem Lupinem.';
 return (r.yearMin>1?YEAR_NAME[r.yearMin][0].toUpperCase()+YEAR_NAME[r.yearMin].slice(1)+' rok. ':'')+SUBJECTS[r.subject].name+', '+LOCATIONS[studyPlace(k)].name+', od miesiąca: '+MONTHS[r.monthFrom].toLowerCase()+'.';
}
/** Czary, nad którymi można dziś popracować w tym miejscu. */
export const studiesHere=(p:Player)=>SPELL_IDS.filter(k=>p.spells[k]===undefined&&studyPlace(k)===p.location&&['practice','exam'].includes(spellStage(p,k)));
export function validateStudy(x:unknown):x is StudyRecords{
 const int=(v:unknown,max:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=max;
 return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.entries(x).every(([k,v])=>{const r=v as StudyRecord;return Object.hasOwn(SPELLS,k)&&!!r&&typeof r==='object'&&int(r.sessions,RULES[k as SpellId].sessions)&&int(r.day,1e9)&&(r.tries===undefined||int(r.tries,1e6))&&(r.failed===undefined||int(r.failed,1e9))&&(r.found===undefined||typeof r.found==='boolean')});
}
