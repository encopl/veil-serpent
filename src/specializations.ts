/**
 * Specjalizacje nie są klasami. Biegłość jest wyliczana z tego, co postać rzeczywiście zrobiła: opanowania zaklęć,
 * nauki, decyzji i charakteru. Nic nie jest zapisywane, więc stare zapisy dostają uczciwy wynik bez migracji,
 * a żadnego osiągnięcia nie da się policzyć dwa razy. Dom nie występuje w żadnym wzorze.
 */
import type {Attribute,Moral,SpellId} from './data';
import type {SubjectId} from './curriculum';
import {bestExam,examInYear,progress,schoolOf,PASS} from './education';
import {SUBJECT_IDS} from './curriculum';
import type {Player} from './engine';
import {yearOf} from './year';
export const SPEC_IDS=['duelist','defender','healer','transmuter','scholar','dark'] as const;
export type SpecId=typeof SPEC_IDS[number];
type Source={spells:readonly SpellId[];study:Partial<Record<SubjectId,'knowledge'|'practice'>>;attr:Attribute;flags:Readonly<Record<string,number>>;morals:Partial<Record<Moral,number>>};
export type Specialization={name:string;icon:string;color:string;desc:string;hint:string;source:Source};
export const SPECIALIZATIONS:Record<SpecId,Specialization>={
 duelist:{name:'Pojedynkowicz',icon:'⚔',color:'#d98f78',desc:'Narzuca rytm, przerywa ataki i nie daje przeciwnikowi odetchnąć.',hint:'Opanowanie Stupefy, Expelliarmus i Incendio, praktyka z Obrony, wygrane pojedynki, Moc.',
  source:{spells:['spark','bind','flame','petrify','reducto','expulso','tickle','depulso','incarcerous','bombarda','oppugno','confringo','defodio','everte','baubillious'],study:{defence:'practice'},attr:'power',flags:{'duel-win':10,'shadow-defeated':10,'seminar-practical':6},morals:{}}},
 defender:{name:'Obrońca',icon:'◇',color:'#8fb4d9',desc:'Wytrzymuje więcej niż inni i staje między zagrożeniem a słabszymi.',hint:'Opanowanie Protego i Finite Incantatem, praktyka z Obrony, lojalne decyzje, Determinacja.',
  source:{spells:['ward','dispel','impede','riddikulus','impervius','relashio','patronum','inimicum','totalum','maxima','salvio','horribilis','occlumens','solem'],study:{defence:'practice'},attr:'resolve',flags:{reported:8,'house-virtue':8,'chapter2-truth':8},morals:{loyalty:1.5,sacrifice:1.5}}},
 healer:{name:'Uzdrowiciel',icon:'✚',color:'#93cfa2',desc:'Leczy, oczyszcza i szuka wyjścia, po którym nikt nie zostaje ranny.',hint:'Opanowanie Episkey, Zielarstwo i Eliksiry, pokojowe rozwiązania, Empatia.',
  source:{spells:['mend','aguamenti','vulnera','anapneo','orchideus','ferula','herbivicus','meteo','rennervate','tergeo'],study:{herbology:'practice',potions:'practice'},attr:'empathy',flags:{peaceful:10,'investigate-friends':6,'chapter2-friend':8},morals:{compassion:2}}},
 transmuter:{name:'Mistrz transmutacji',icon:'◬',color:'#cdb27a',desc:'Zmienia otoczenie, zamiast się do niego dostosowywać.',hint:'Opanowanie Reparo, Wingardium Leviosa i Alohomora, Transmutacja i Zaklęcia, Kontrola.',
  source:{spells:['repair','levitate','unlock','accio','diffindo','glacius','engorgio','reducio','locomotor','avis','duro','piertotum','ascendio','descendo','evanesco','geminio','erecto','arresto','immobulus','ventus','fidelius'],study:{transfiguration:'practice',charms:'practice'},attr:'control',flags:{'utility-lesson':8,'seal-lifted':8,'register-restored':8},morals:{}}},
 scholar:{name:'Badacz magii',icon:'▤',color:'#a9a0e0',desc:'Zna odpowiedź, zanim inni zadadzą pytanie. Dostrzega to, co ukryte.',hint:'Wiedza z Historii Magii i Zaklęć, Lumos i Silencio, badanie ksiąg i run, Intelekt.',
  source:{spells:['light','silence','confundo','flagrate','revelio','sonorus','muffliato','prior','protean','aparecium','deletrius'],study:{history:'knowledge',charms:'knowledge',transfiguration:'knowledge'},attr:'mind',flags:{'library-study':8,'extra-clue':10,'investigate-open':6,'seminar-theory':8},morals:{honesty:.5}}},
 dark:{name:'Czarnoksiężnik',icon:'◈',color:'#c088c9',desc:'Sięga po to, czego inni się boją. Potęga zostawia ślady i dłużników.',hint:'Księgi o klątwach, układ z Głosem, zakazana magia, ambicja, żądza władzy i strach innych. Można ją rozwijać w każdym domu.',
  source:{spells:['veil'],study:{},attr:'power',flags:{'dark-used':12,'house-temptation':6,'council-secret':6,'investigate-secret':8,'chapter2-secret':10,'dark-scholar':6},morals:{ambition:1.5,power:2,cruelty:2}}}
};
const positive=(n:number)=>Math.max(0,n);
/** Biegłość 0–100. Składniki: zaklęcia do 40, nauka do 30, atrybut do 15, czyny i charakter do 45. */
export function affinity(p:Player,id:SpecId){
 const s=SPECIALIZATIONS[id].source;
 const spells=Math.min(40,s.spells.reduce((n,k)=>n+(p.spells[k]??0)*.2,0));
 const study=Object.entries(s.study) as [SubjectId,'knowledge'|'practice'][];
 const learning=study.length?30*study.reduce((n,[k,f])=>n+progress(p,k)[f],0)/study.length/100:0;
 // Od 1.9.0: o klątwach można też po prostu czytać. Dzięki temu ta droga nie wymaga okrucieństwa.
 const books=id==='dark'?Math.min(30,Math.floor((p.dark?.knowledge??0)*.6)):0;
 const attr=Math.min(15,positive(p.attrs[s.attr]-3)*3);
 const deeds=Object.entries(s.flags).reduce((n,[f,v])=>n+(p.flags.includes(f)?v:0),0);
 const character=Object.entries(s.morals).reduce((n,[k,w])=>n+positive(p.morals[k as Moral])*w!,0);
 return Math.min(100,Math.round(spells+learning+books+attr+Math.min(45,deeds+character)));
}
export const TIERS=[{name:'Nowicjusz',need:10},{name:'Adept',need:25},{name:'Znawca',need:40},{name:'Mistrz',need:60}] as const;
export const rankOf=(value:number)=>TIERS.filter(t=>value>=t.need).at(-1)?.name??'Początek drogi';

export type Milestone={id:string;label:string;points:number;/** Rok, od którego jest pokazywany. */year?:2|3|4|5|6|7;done:(p:Player)=>boolean};
const has=(f:string)=>(p:Player)=>p.flags.includes(f);
const subjectsDone=(n:number)=>(p:Player)=>SUBJECT_IDS.filter(s=>progress(p,s).lessons>=3).length>=n;
/**
 * Punkty talentów pochodzą wyłącznie z jednorazowych kamieni milowych. Liczbę punktów wylicza się z listy, więc postać ze starego zapisu
 * ma dokładnie tyle, ile nowa po tych samych osiągnięciach. Trening i pojedynki treningowe nie dają punktów.
 */
export const MILESTONES:readonly Milestone[]=[
 ...[2,3,4,5,6,7,8].map(l=>({id:'level-'+l,label:'Poziom '+l,points:1,done:(p:Player)=>p.level>=l})),
 {id:'chapter-1',label:'Ukończenie rozdziału I',points:1,done:p=>p.stage>=5},
 {id:'chapter-2',label:'Ukończenie rozdziału II',points:1,done:p=>p.stage>=10},
 {id:'subjects-2',label:'Trzy lekcje z 2 przedmiotów',points:1,done:subjectsDone(2)},
 {id:'subjects-4',label:'Trzy lekcje z 4 przedmiotów',points:1,done:subjectsDone(4)},
 {id:'subjects-6',label:'Trzy lekcje ze wszystkich przedmiotów',points:1,done:subjectsDone(6)},
 {id:'exam-theory',label:'Zaliczony egzamin teoretyczny',points:1,done:p=>bestExam(p,'theory')>=PASS},
 {id:'exam-practical',label:'Zaliczony egzamin praktyczny',points:1,done:p=>bestExam(p,'practical')>=PASS},
 {id:'duel',label:'Pierwszy wygrany pojedynek',points:1,done:has('duel-win')},
 {id:'knot',label:'Rozstrzygnięcie sprawy drugiej pieczęci',points:1,done:has('knot-done')},
 {id:'tournament',label:'Zwycięstwo w turnieju pojedynków',points:1,done:has('tour-won')},
 {id:'mentor',label:'Ukończenie nauki u mentora',points:1,done:has('mentor-graduate')},
 // Drugi rok. W pierwszym te warunki nigdy nie są spełnione, więc bilans starych postaci się nie zmienia.
 ...[10,12,14].map(l=>({id:'level-'+l,label:'Poziom '+l,points:1,year:2 as const,done:(p:Player)=>yearOf(p)>1&&p.level>=l})),
 {id:'exam-theory-2',label:'Egzamin teoretyczny drugiego roku',points:1,year:2,done:p=>(examInYear(p,'theory',2)??0)>=PASS},
 {id:'exam-practical-2',label:'Egzamin praktyczny drugiego roku',points:1,year:2,done:p=>(examInYear(p,'practical',2)??0)>=PASS},
 {id:'tournament-2',label:'Zwycięstwo w turnieju drugiego roku',points:1,year:2,done:has('tour-won-2')},
 ...[16,18].map(l=>({id:'level-'+l,label:'Poziom '+l,points:1,year:3 as const,done:(p:Player)=>yearOf(p)>2&&p.level>=l})),
 {id:'exam-theory-3',label:'Egzamin teoretyczny trzeciego roku',points:1,year:3,done:p=>(examInYear(p,'theory',3)??0)>=PASS},
 {id:'exam-practical-3',label:'Egzamin praktyczny trzeciego roku',points:1,year:3,done:p=>(examInYear(p,'practical',3)??0)>=PASS},
 {id:'tournament-3',label:'Zwycięstwo w turnieju trzeciego roku',points:1,year:3,done:has('tour-won-3')},
 {id:'level-20',label:'Poziom 20',points:1,year:4,done:p=>yearOf(p)>3&&p.level>=20},
 {id:'exam-theory-4',label:'Egzamin teoretyczny czwartego roku',points:1,year:4,done:p=>(examInYear(p,'theory',4)??0)>=PASS},
 {id:'exam-practical-4',label:'Egzamin praktyczny czwartego roku',points:1,year:4,done:p=>(examInYear(p,'practical',4)??0)>=PASS},
 {id:'tournament-4',label:'Zwycięstwo w turnieju czwartego roku',points:1,year:4,done:has('tour-won-4')},
 {id:'level-22',label:'Poziom 22',points:1,year:5,done:p=>yearOf(p)>4&&p.level>=22},
 {id:'exam-theory-5',label:'Egzamin teoretyczny piątego roku',points:1,year:5,done:p=>(examInYear(p,'theory',5)??0)>=PASS},
 {id:'exam-practical-5',label:'Egzamin praktyczny piątego roku',points:1,year:5,done:p=>(examInYear(p,'practical',5)??0)>=PASS},
 {id:'tournament-5',label:'Zwycięstwo w turnieju piątego roku',points:1,year:5,done:has('tour-won-5')},
 {id:'level-24',label:'Poziom 24',points:1,year:6,done:p=>yearOf(p)>5&&p.level>=24},
 {id:'exam-theory-6',label:'Egzamin z teorii szóstego roku',points:1,year:6,done:p=>(examInYear(p,'theory',6)??0)>=PASS},
 {id:'exam-practical-6',label:'Egzamin praktyczny szóstego roku',points:1,year:6,done:p=>(examInYear(p,'practical',6)??0)>=PASS},
 {id:'tournament-6',label:'Zwycięstwo w turnieju szóstego roku',points:1,year:6,done:has('tour-won-6')},
 {id:'level-26',label:'Poziom 26',points:1,year:7,done:p=>yearOf(p)>6&&p.level>=26},
 {id:'exam-theory-7',label:'Egzamin teoretyczny siódmego roku',points:1,year:7,done:p=>(examInYear(p,'theory',7)??0)>=PASS},
 {id:'exam-practical-7',label:'Egzamin praktyczny siódmego roku',points:1,year:7,done:p=>(examInYear(p,'practical',7)??0)>=PASS},
 {id:'tournament-7',label:'Zwycięstwo w turnieju siódmego roku',points:1,year:7,done:has('tour-won-7')}
];
export const earnedPoints=(p:Player)=>MILESTONES.reduce((n,m)=>n+(m.done(p)?m.points:0),0);
