import {LOCATIONS,SPELLS,type Attribute,type Location,type Moral,type SpellId} from './data';
import {DAY} from './calendar';
import {SUBJECTS,type SubjectId} from './curriculum';
import {darkOf,inquiryOpen} from './darkArts';
import {ensureSchool,progress} from './education';
import {busy,clamp,flag,note,step,xp,type Player} from './engine';
import {SPECIALIZATIONS,affinity,type SpecId} from './specializations';
export const MENTOR_IDS=['rook','marrin','wray','brant','crewe','quill'] as const;
export type MentorId=typeof MENTOR_IDS[number];
type Task={title:string;desc:string;need:(p:Player)=>string|null;result:string};
export type Mentor={name:string;subject:SubjectId;specs:readonly SpecId[];likes:Moral;dislikes:Moral;attr:Attribute;spells:readonly SpellId[];desc:string;prefers:string;talk:readonly [string,string,string];refuse:string;welcome:string;tasks:readonly [Task,Task]};
/** Zapis przechowuje tylko to, co wydarzyło się między graczem a nauczycielem. Reszta zaufania wynika z zachowania i nauki. */
export type MentorRecord={trust:number;tasks:number;pupil:boolean;/** Dzień +1, 0 oznacza nigdy. */talked:number;trained:number};
export type MentorRecords=Partial<Record<MentorId,MentorRecord>>;
export const ACCEPT_AT=6,MAX_MENTORS=2,TRAIN_GAIN=20,TALK_LIMIT=8;
const rule=(ok:boolean,text:string)=>ok?null:'Wymaga: '+text+'.';
const mastery=(k:SpellId,n:number)=>(p:Player)=>rule((p.spells[k]??-1)>=n,'opanowanie '+SPELLS[k].name+' '+n);
const learned=(s:SubjectId,f:'knowledge'|'practice',n:number)=>(p:Player)=>rule(progress(p,s)[f]>=n,(f==='knowledge'?'wiedza':'praktyka')+' '+n+' ('+SUBJECTS[s].name+')');
const flagged=(list:readonly string[],text:string)=>(p:Player)=>rule(list.some(f=>p.flags.includes(f)),text);
export const MENTORS:Record<MentorId,Mentor>={
 rook:{name:'prof. Remus Lupin',subject:'defence',specs:['defender','duelist'],likes:'honesty',dislikes:'cruelty',attr:'resolve',spells:['ward','bind','dispel','impede','petrify'],desc:'Mówi cicho, zauważa wszystko i nie znosi popisów. Bywa zmęczony, ale na lekcjach nigdy tego nie widać.',prefers:'Ceni uczciwość. Okrucieństwo wyczuwa z drugiego końca korytarza.',
  talk:['„Nie pytam, ile zaklęć znasz. Pytam, z ilu umiesz zrezygnować”.','Lupin łamie tabliczkę czekolady i podaje Ci większą połowę. „Na strach. Działa lepiej, niż się wydaje”.','„Nie uczę Was wygrywać. Uczę Was wracać do domu”.'],refuse:'„Jeszcze nie. I wiesz, dlaczego”.',welcome:'„O świcie na dziedzińcu. Weź rękawice”.',
  tasks:[{title:'Tarcza dla innych',desc:'Pokaż pewne Protego. Opanowanie 40+.',need:mastery('ward',40),result:'Osłona wytrzymała trzy uderzenia. Za nią stał pierwszoroczniak, który nawet nie mrugnął.'},{title:'Wybór pola',desc:'Rozwiąż jedno niebezpieczne spotkanie, walką lub bez niej.',need:flagged(['boggart','books','snare','acromantula','echo','sentinel'].flatMap(x=>['enc:'+x+':won','enc:'+x+':peace']),'jedno rozwiązane spotkanie w zamku'),result:'Lupin wysłuchał raportu do końca. „Dobrze. Dokładnie tyle siły, ile trzeba”.'}]},
 marrin:{name:'prof. Filius Flitwick',subject:'charms',specs:['duelist','scholar'],likes:'loyalty',dislikes:'power',attr:'control',spells:['levitate','accio','tickle','silence','diffindo'],desc:'Drobny mistrz pojedynków i precyzji. Wykłada ze stosu książek i cieszy się z każdego udanego czaru.',prefers:'Ceni lojalność i cierpliwość. Nie ufa tym, którzy pragną władzy.',
  talk:['„Zaklęcie jest jak nuta. Można je krzyknąć, ale po co?”','Flitwick gasi i zapala świecę skinieniem palca. „Trzydzieści lat ćwiczeń. Nudne, prawda?”','„Najtrudniejszy czar, jaki znam, to powiedzieć uczniowi, że miał rację”.'],refuse:'„Twoje nadgarstki są gotowe. Reszta jeszcze nie”.',welcome:'„Dobrze. Zaczniemy od rzeczy, które już umiesz, bo umiesz je źle”.',
  tasks:[{title:'Dwanaście piór',desc:'Praktyka z Zaklęć 50+.',need:learned('charms','practice',50),result:'Dwanaście piór zawisło w idealnym kręgu. Trzynaste, przemycone przez Flitwicka, też.'},{title:'Cisza na zawołanie',desc:'Opanowanie Silencio 40+.',need:mastery('silence',40),result:'Przez całą minutę w zamku nie zabrzmiał żaden dzwon. Flitwick z zachwytu omal nie spadł ze swoich książek.'}]},
 wray:{name:'prof. Minerwa McGonagall',subject:'transfiguration',specs:['transmuter'],likes:'law',dislikes:'cruelty',attr:'power',spells:['repair','levitate','glacius','aguamenti'],desc:'Surowa, sprawiedliwa i błyskotliwa. Nie podnosi głosu, bo nigdy nie musi.',prefers:'Ceni szacunek dla zasad i ciężką pracę. Okrucieństwa nie wybacza.',
  talk:['„Powiedz mi, czym jest to krzesło. Nie. Czym mogłoby być?”','Na katedrze siedzi pręgowany kot. Mrugasz i stoi tam McGonagall. „Słucham. Proszę mówić dalej”.','„Najtrudniejsza w przemianie jest droga powrotna. Proszę o niej nigdy nie zapominać”.'],refuse:'„Talent bez pracy mnie nie interesuje. Proszę wrócić, kiedy będzie co pokazać”.',welcome:'„Dobrze. Zajęcia dodatkowe zaczynają się punktualnie. Dla mnie to znaczy: pięć minut wcześniej”.',
  tasks:[{title:'Rzecz, która pamięta',desc:'Opanowanie Reparo 40+.',need:mastery('repair',40),result:'Zegarek ruszył i wskazał godzinę, o której stanął czterdzieści lat temu. McGonagall długo milczała.'},{title:'Forma pośrednia',desc:'Praktyka z Transmutacji 60+.',need:learned('transfiguration','practice',60),result:'Zatrzymujesz przemianę dokładnie w połowie i odwracasz ją bez skazy. „Tego nie ma w podręczniku” — mówi McGonagall. — „Proszę teraz usiąść, zanim ugną się nogi”.'}]},
 brant:{name:'prof. Pomona Sprout',subject:'herbology',specs:['healer'],likes:'compassion',dislikes:'cruelty',attr:'empathy',spells:['mend','aguamenti','flame','flagrate'],desc:'Ma ziemię za paznokciami, połatany kapelusz i śmiech, który słychać na dziedzińcu. Zna każdą roślinę z imienia.',prefers:'Ceni współczucie. Kto depcze sadzonki, ten nie ma u niej czego szukać.',
  talk:['„Rośliny nie kłamią. Dlatego łatwiej się z nimi rozmawia”.','Sprout podaje Ci kubek gorącej herbaty z czegoś, o co lepiej nie pytać.','„Straciłam kiedyś pacjenta. Od tamtej pory liczę oddechy, nie zasługi”.'],refuse:'„Najpierw naucz się czekać. Potem leczyć”.',welcome:'„Podwiń rękawy. Będzie brudno i pięknie”.',
  tasks:[{title:'Pierwsza pomoc',desc:'Opanowanie Episkey 30+.',need:mastery('mend',30),result:'Skaleczony skrzat domowy nie chciał podziękowań przyjąć, więc podziękował Tobie.'},{title:'Oddział pod szkłem',desc:'Praktyka z Zielarstwa 55+.',need:learned('herbology','practice',55),result:'Wszystkie rośliny przetrwały noc. Sprout oddała Ci własne nożyce ogrodnicze.'}]},
 crewe:{name:'prof. Severus Snape',subject:'potions',specs:['healer','dark'],likes:'ambition',dislikes:'honesty',attr:'perception',spells:['confundo','silence','bind','mend'],desc:'Chłodny i dowcipny. Wie o truciznach więcej, niż wypada, i nie udaje, że jest inaczej.',prefers:'Ceni ambicję i dyskrecję. Nadmierna szczerość go nudzi.',
  talk:['„Każdy eliksir jest trucizną. Różnica to łyżeczka”.','Snape odstawia fiolkę bez etykiety na najwyższą półkę. „Nie pytaj. Dobrze, że nie pytasz”.','„W Twoim wieku chciałem wiedzieć wszystko. Teraz wiem, czego żałuję”.'],refuse:'„Utalentowanych mam pod dostatkiem. Potrzebuję kogoś, kto umie milczeć”.',welcome:'„Zamknij drzwi. Nie, od środka”.',
  tasks:[{title:'Kolor bez nazwy',desc:'Praktyka z Eliksirów 50+.',need:learned('potions','practice',50),result:'Para przybrała barwę, której nie ma na żadnej tablicy. Snape zapisał recepturę i podpisał ją Twoimi inicjałami.'},{title:'Odtrutka',desc:'Wiedza z Eliksirów 70+.',need:learned('potions','knowledge',70),result:'Snape wypił truciznę, zanim podano mu Twoją odtrutkę. „Zaufanie” — wyjaśnił później — „też trzeba ważyć”.'}]},
 quill:{name:'prof. Cuthbert Binns',subject:'history',specs:['scholar'],likes:'honesty',dislikes:'ambition',attr:'mind',spells:['light','confundo','flagrate','silence'],desc:'Duch, który nie zauważył własnej śmierci i nadal prowadzi zajęcia. Myli nazwiska, ale nigdy przypisy.',prefers:'Ceni uczciwość wobec źródeł. Karierowicze go smucą.',
  talk:['„Historia to plotka, którą ktoś sprawdził”.','Binns przechodzi przez regał, nie przerywając zdania. Nikt mu tego nie mówi.','„Napisałem kiedyś książkę. Przeczytały ją cztery osoby. Jedna zmieniła dzięki niej życie”.'],refuse:'„Hm? Ach, pan… panna… nieważne. Przyjdź, kiedy będziesz mieć wątpliwości. To najlepszy początek”.',welcome:'„Wspaniale! Pilnuj, żebym nie zapomniał, że się zgodziłem”.',
  tasks:[{title:'Trzecie źródło',desc:'Wiedza z Historii Magii 60+.',need:learned('history','knowledge',60),result:'Znajdujesz list, który rozstrzyga spór stary jak ta biblioteka. Binns odczytał przypis trzy razy, za każdym razem odrobinę mniej przezroczysty.'},{title:'Światło w archiwum',desc:'Opanowanie Lumos 50+.',need:mastery('light',50),result:'W świetle Twojej różdżki pusta strona pokazała mapę. Binns zamilkł w pół zdania, pierwszy raz od stu lat.'}]}
};
const today=(p:Player)=>Math.floor(p.time/DAY)+1;
export const mentorOf=(p:Player,id:MentorId):MentorRecord=>p.mentors?.[id]??{trust:0,tasks:0,pupil:false,talked:0,trained:0};
/** Zaufanie zdobyte poza rozmowami, np. w wydarzeniach i questach. */
export function addTrust(q:Player,id:MentorId,v:number){((q.mentors??={})[id]??={trust:0,tasks:0,pupil:false,talked:0,trained:0}).trust+=v}
export const pupilOf=(p:Player)=>MENTOR_IDS.filter(id=>mentorOf(p,id).pupil);
export const mentorPlace=(id:MentorId):Location=>SUBJECTS[MENTORS[id].subject].location;
/** Zaufanie: obecność na lekcjach, charakter, podejrzenia i wspólna historia. Dom nie ma znaczenia. */
export function mentorTrust(p:Player,id:MentorId){
 const m=MENTORS[id],side=(k:Moral)=>clamp(Math.floor(p.morals[k]/3),0,4);
 return clamp(progress(p,m.subject).lessons+side(m.likes)-side(m.dislikes)-(darkOf(p).suspicion>=6?3:0)+(id==='rook'?clamp(Math.floor(p.rels.warden.trust/2),-6,5):0)+mentorOf(p,id).trust,-10,20);
}
export const competent=(p:Player,id:MentorId)=>MENTORS[id].specs.some(s=>affinity(p,s)>=25)||progress(p,MENTORS[id].subject).knowledge>=60;
export function mentorBlocked(p:Player,action:string):string|null{
 const [,id,verb]=action.split(':') as [string,MentorId,string];if(!MENTOR_IDS.includes(id))return 'Nieznany nauczyciel.';
 if(busy(p))return 'Najpierw dokończ bieżącą czynność.';if(p.stage<1)return 'Najpierw porozmawiaj z profesorem Lupinem.';
 const m=MENTORS[id],r=mentorOf(p,id),here=p.location===mentorPlace(id)?null:'Udaj się: '+LOCATIONS[mentorPlace(id)].name+'.';
 if(inquiryOpen(p))return 'Nauczyciele czekają na wynik rozmowy z Lupinem.';
 switch(verb){
 case 'talk':return mentorTrust(p,id)>=TALK_LIMIT?'Rozmowy to już za mało. Liczą się czyny.':r.talked===today(p)?'Na dziś wystarczy rozmów.':here;
 case 'ask':return r.pupil?'To już Twój mentor.':pupilOf(p).length>=MAX_MENTORS?'Możesz mieć najwyżej dwoje mentorów.':mentorTrust(p,id)<ACCEPT_AT?m.refuse+' Zaufanie '+mentorTrust(p,id)+'/'+ACCEPT_AT+'.':!competent(p,id)?'Wymaga biegłości 25 ('+m.specs.map(s=>SPECIALIZATIONS[s].name).join(' lub ')+') albo wiedzy 60 z przedmiotu.':here;
 case 'leave':return r.pupil?here:'To nie jest Twój mentor.';
 case 'task':return !r.pupil?'Najpierw poproś o opiekę.':r.tasks>=2?'Wykonano wszystkie zadania.':m.tasks[r.tasks].need(p)??here;
 case 'train':return !r.pupil?'Najpierw poproś o opiekę.':r.tasks<1?'Najpierw wykonaj pierwsze zadanie.':!weakest(p,id)?'Znane Ci zaklęcia mentora są w pełni opanowane.':r.trained===today(p)?'Kolejny trening jutro.':here;
 default:return 'Nieznana czynność.';
 }
}
/** Trening rozwija najsłabsze znane zaklęcie z listy mentora. */
export const weakest=(p:Player,id:MentorId)=>MENTORS[id].spells.filter(k=>p.spells[k]!==undefined&&p.spells[k]!<100).sort((a,b)=>p.spells[a]!-p.spells[b]!)[0];
export function mentorAct(q:Player,action:string):boolean{
 if(mentorBlocked(q,action)!==null)return false;const [,id,verb]=action.split(':') as [string,MentorId,string],m=MENTORS[id];
 const r=(q.mentors??={})[id]??={trust:0,tasks:0,pupil:false,talked:0,trained:0},report=(title:string,...lines:string[])=>{ensureSchool(q).report={title,lines}};
 switch(verb){
 case 'talk':{const line=m.talk[Math.min(2,Math.max(0,r.trust))];r.trust++;r.talked=today(q);report(m.name,line,'Zaufanie +1.');step(q);break;}
 case 'ask':r.pupil=true;report(m.name,m.welcome);note(q,'Nowy mentor: '+m.name+'.');step(q);break;
 case 'leave':r.pupil=false;r.trust-=2;note(q,'Koniec nauki u mentora: '+m.name+'.');step(q);break;
 case 'task':{
  const t=m.tasks[r.tasks];r.tasks++;r.trust+=2;xp(q,14);const lines=[t.result,'Zaufanie +2 · 14 doświadczenia.'];
  if(r.tasks===2){q.attrs[m.attr]++;flag(q,'mentor-graduate');lines.push('Nauka ukończona: cecha kluczowa mentora rośnie o 1.')}
  report(t.title,...lines);note(q,m.name+', zadanie „'+t.title+'”: ukończone.');step(q);break;}
 case 'train':{const k=weakest(q,id);q.spells[k]=clamp(q.spells[k]!+TRAIN_GAIN,0,100);r.trained=today(q);report('Trening: '+m.name,SPELLS[k].name+': opanowanie +'+TRAIN_GAIN+'.');step(q);break;}
 }
 return true;
}
export function validateMentors(x:unknown):x is MentorRecords{
 const int=(v:unknown,a:number,b:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=a&&v<=b;
 return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.entries(x).every(([k,r])=>(MENTOR_IDS as readonly string[]).includes(k)&&!!r&&typeof r==='object'&&int(r.trust,-1000,1000)&&int(r.tasks,0,2)&&typeof r.pupil==='boolean'&&int(r.talked,0,1e9)&&int(r.trained,0,1e9));
}
