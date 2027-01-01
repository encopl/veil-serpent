/**
 * SUM-y z sześciu przedmiotów na końcu piątego roku i OWUTEM-y z trzech wybranych w siódmym. Ocena mówi, co postać umie,
 * i niczego nie zamyka: zły wynik można poprawić, a przejście do następnego roku nigdy od niego nie zależy.
 */
import {SPELLS} from './data';
import {WEEK,calendar} from './calendar';
import {SUBJECTS,SUBJECT_IDS,type SubjectId} from './curriculum';
import {GRADES,PASS,current,ensureSchool,examSession,gradeOf,type ActiveFinal} from './education';
import {SHEETS,type Approach,type Level,type Sheet} from './degreeSheets';
import {SPECIALIZATIONS,affinity} from './specializations';
import {certificates,yearOf,yearTime} from './year';
import {clamp,note,step,type Player} from './engine';
/** `best` i `last` to punkty z najlepszego i ostatniego podejścia, `day` to dzień ostatniego. */
export type DegreeRecord={best:number;last:number;tries:number;day:number};
export type Degrees=Partial<Record<Level,Partial<Record<SubjectId,DegreeRecord>>>>;
export const LEVEL_NAMES:Record<Level,string>={sum:'SUM',owutem:'OWUTEM'};
export const CHOSEN=3,NEED_KNOWLEDGE=35,DOOR=70,SPEC_FROM=25,STUDY_POINTS=50;
/** Pytanie i stacja razem dają połowę oceny. Na OWUTEM-ach sam pomysł jest wart o 5 mniej, więc umiejętność waży więcej. */
export const POINTS:Record<Level,{ask:number;station:number}>={sum:{ask:15,station:35},owutem:{ask:20,station:30}};
/** Poprawka SUM-ów kończy się z październikiem szóstego roku. */
export const RESIT_UNTIL=2*WEEK;
export const degreeOf=(p:Player,level:Level,s:SubjectId)=>p.degrees?.[level]?.[s];
export const chosen=(p:Player)=>SUBJECT_IDS.filter(s=>degreeOf(p,'owutem',s));
/** Nauka, z której liczy się ocena. Na poprawce w szóstym roku nadal chodzi o rok piąty. */
export const basis=(p:Player,level:Level,s:SubjectId)=>level==='sum'&&yearOf(p)===6?certificates(p)[4].subjects[s]:current(p,s);
/** Czy w ogóle jest teraz czas na te egzaminy. */
export const degreeSeason=(p:Player,level:Level)=>level==='sum'?yearOf(p)===5||(yearOf(p)===6&&yearTime(p)<RESIT_UNTIL):yearOf(p)===7;
export const sheetOf=(a:ActiveFinal):Sheet=>SHEETS[a.level][a.subject][a.set];
const today=(p:Player)=>calendar(p.time).day;
export function degreeBlocked(p:Player,level:string|undefined,s:SubjectId):string|null{
 if(level!=='sum'&&level!=='owutem')return 'Nieznany egzamin.';if(!degreeSeason(p,level))return level==='sum'?'SUM-y zdaje się w piątym roku, a poprawia do końca października szóstego.':'OWUTEM-y zdaje się w siódmym roku.';
 const r=degreeOf(p,level,s);if((r?.best??0)>=GRADES[0].min)return 'Masz już najwyższą ocenę.';
 if(level==='owutem'&&!r&&chosen(p).length>=CHOSEN)return 'Wybrano już trzy przedmioty.';
 if(basis(p,level,s).knowledge<NEED_KNOWLEDGE)return 'Wymaga wiedzy '+NEED_KNOWLEDGE+' (masz '+basis(p,level,s).knowledge+').';
 if(!examSession(p.time))return 'Poczekaj na sesję egzaminów.';if(r?.day===today(p))return 'Kolejne podejście jest możliwe na następnej sesji.';
 return p.location==='hall'?null:'Udaj się: Wielka Sala.';
}
/** Jest jeszcze coś, do czego można dziś podejść po raz pierwszy albo poprawić z oceny niezdającej. */
export const degreesOpen=(p:Player)=>(['sum','owutem'] as const).some(l=>degreeSeason(p,l)&&SUBJECT_IDS.some(s=>(degreeOf(p,l,s)?.best??0)<PASS&&degreeBlocked({...p,location:'hall'},l,s)===null));
export const startDegree=(p:Player,level:Level,subject:SubjectId):ActiveFinal=>({kind:'final',level,subject,set:((degreeOf(p,level,subject)?.tries??0)%2) as 0|1,picks:[]});
/** Dlaczego tego podejścia nie da się wybrać. */
export function wayBlocked(p:Player,w:Approach):string|null{
 if('spell' in w)return p.spells[w.spell]===undefined?'Nie znasz zaklęcia '+SPELLS[w.spell].name+'.':null;
 return 'spec' in w&&affinity(p,w.spec)<SPEC_FROM?'Wymaga biegłości '+SPEC_FROM+': '+SPECIALIZATIONS[w.spec].name+'.':null;
}
/** Pomysł do 15 punktów i umiejętność do 20: opanowanie czaru, cecha albo biegłość. */
const skill=(p:Player,w:Approach)=>'spell' in w?Math.floor((p.spells[w.spell]??0)/5):'spec' in w?Math.floor(affinity(p,w.spec)/4):(p.attrs[w.attr]-1)*2;
export const wayScore=(p:Player,w:Approach,level:Level)=>Math.min(POINTS[level].station,Math.max(0,w.base-(level==='owutem'?5:0))+clamp(skill(p,w),0,20));
/** Ile z oceny daje sama nauka: 50 punktów, z tego w przedmiotach praktycznych 20 za praktykę. */
export function studyPoints(p:Player,level:Level,s:SubjectId){const b=basis(p,level,s);return Math.round(SUBJECTS[s].practical?b.knowledge*.3+b.practice*.2:b.knowledge*.5)}
export function answerDegree(q:Player,a:ActiveFinal,pick:number){
 a.picks.push(pick);if(a.picks.length<2)return;const x=sheetOf(a),w=x.ways[pick],s=ensureSchool(q),name=LEVEL_NAMES[a.level]+', '+SUBJECTS[a.subject].name;
 const right=a.picks[0]===x.ask.correct,study=studyPoints(q,a.level,a.subject),station=wayScore(q,w,a.level),max=POINTS[a.level],score=clamp(study+(right?max.ask:0)+station,0,100),grade=gradeOf(score),list=(q.degrees??={})[a.level]??={},before=list[a.subject];
 list[a.subject]={best:Math.max(before?.best??0,score),last:score,tries:(before?.tries??0)+1,day:today(q)};s.active=null;
 s.report={title:name+': '+grade.name,lines:[w.result,(right?'✓ ':'✗ Lepiej: „'+x.ask.options[x.ask.correct]+'”. ')+x.ask.why,score+'/100: nauka '+study+'/'+STUDY_POINTS+', pytanie '+(right?max.ask:0)+'/'+max.ask+', stacja '+station+'/'+max.station+'.',score>=PASS?'Egzamin zaliczony.':'Egzamin niezaliczony. Możesz poprawić go na kolejnej sesji'+(a.level==='sum'?', najpóźniej w październiku szóstego roku.':'.'),...(before&&before.best>score?['Liczy się lepszy wynik: '+gradeOf(before.best).name+'.']:[])]};
 note(q,name+': '+grade.name+' ('+score+'/100).');step(q);
}
/** Dobra ocena z SUM-u otwiera zadanie nauczyciela w ostatnich latach także bez zaufania. */
export const doorOpen=(p:Player,s:SubjectId)=>(degreeOf(p,'sum',s)?.best??0)>=DOOR;
const PROFILE:Record<SubjectId,string>={
 charms:'Zaklęcia były tym, w czym słychać było Twoją rękę. Flitwick zapisał Ci w testamencie batutę, chociaż wciąż jest w świetnym zdrowiu.',
 defence:'Obronę zdaje się raz, a sprawdza przez całe życie. Na dyplomie Lupin dopisał ołówkiem: „Wraca do domu. I przyprowadza innych”.',
 transfiguration:'Dyplom z transmutacji jest na zwykłym pergaminie, dopóki się go nie dotknie. McGonagall nie robi takich rzeczy dla wszystkich.',
 herbology:'Sprout włożyła w dyplom z zielarstwa sadzonkę. Wymagała podlewania w podróży i żyje do dzisiaj.',
 potions:'Snape podpisał dyplom z eliksirów i dodał jedno słowo: „Wystarczająco”. Ci, którzy go znali, prosili, żeby pokazać im to z bliska.',
 history:'Dyplom z historii magii ma cztery przypisy. Binns odczytał je na głos i ani razu nie pomylił Twojego nazwiska.'
};
const listing=(p:Player,level:Level)=>SUBJECT_IDS.flatMap(s=>{const r=degreeOf(p,level,s);return r?[SUBJECTS[s].name+' ('+gradeOf(r.best).name.toLowerCase()+')']:[]}).join(', ');
/** Zdanie o SUM-ach do kroniki piątego roku. */
export function sumNote(p:Player):string|null{const all=SUBJECT_IDS.flatMap(s=>degreeOf(p,'sum',s)?.best??[]);if(!all.length)return null;const passed=all.filter(n=>n>=PASS).length;return 'SUM-y zdane: '+passed+' z '+SUBJECT_IDS.length+'.'}
/** Profil absolwenta. Postać bez OWUTEM-ów, także ze starszych wersji, nie dostaje o nich ani słowa. */
export function profile(p:Player):string[]{
 const mine=chosen(p);if(!mine.length)return [];const best=mine.reduce((a,b)=>degreeOf(p,'owutem',b)!.best>degreeOf(p,'owutem',a)!.best?b:a),passed=mine.filter(s=>degreeOf(p,'owutem',s)!.best>=PASS);
 return ['OWUTEM-y: '+listing(p,'owutem')+'.',passed.length?PROFILE[best]:'Żaden OWUTEM nie poszedł po Twojej myśli. W tamtych tygodniach mało kto pytał o oceny, a ci, którym udało się pomóc, nie zapytali nigdy.'];
}
/** Do testów. */
export const PROFILE_TEXTS=PROFILE;
export function validateDegrees(x:unknown):x is Degrees{
 const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v),int=(v:unknown,a:number,b:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=a&&v<=b;
 return obj(x)&&Object.entries(x).every(([l,list])=>(l==='sum'||l==='owutem')&&obj(list)&&Object.keys(list).length<=(l==='sum'?SUBJECT_IDS.length:CHOSEN)&&Object.entries(list).every(([s,r])=>(SUBJECT_IDS as readonly string[]).includes(s)&&obj(r)&&int(r.best,0,100)&&int(r.last,0,100)&&int(r.tries,1,1e6)&&int(r.day,1,1e9)));
}
