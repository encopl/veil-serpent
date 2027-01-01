/**
 * Kluby od 1.8.0: trzy spotkania rocznie, najwyżej dwa kluby naraz. Każde spotkanie nagradza raz, nieobecność niczego nie odbiera,
 * a zagadkę można pominąć. Kto dołączy w piątym roku, zaczyna od historii piątego roku i niczego nie nadrabia.
 */
import {hasPerk} from './way';
import {LOCATIONS,MORALS,SPELLS,type Location,type SpellId} from './data';
import {WEEK} from './calendar';
import {addStock,INGREDIENTS,type IngredientId} from './craft';
import {ensureSchool} from './education';
import {busy,clamp,moral,note,step,xp,type Player} from './engine';
import {CLUB_IDS,beastStart,beastStep,brewRun,brewSolutions,codeMatch,duelSolutions,duelStart,duelStep,herbAnswer,beastSolutions,legal,played,isMate,type BeastState,type ClubId,type DuelState} from './clubPuzzles';
import {PUZZLES} from './clubPuzzleData';
import {CLUB_TEXTS,PLANT_LATER,type ClubYear} from './clubTexts';
import {placeShut} from './travel';
import {changeRelation,nameOf,relationOf,type Acquaintance} from './social';
import {ROMAN,yearOf,yearTime,type SchoolYear} from './year';
export {CLUB_IDS,type ClubId};
/** s: rozwiązana samodzielnie, h: z podpowiedzią, k: pominięta. Wydarzenie zapisuje numer wyboru. */
export type Mark='s'|'h'|'k'|'0'|'1'|'2';
export type ClubNow={club:ClubId;n:0|1;picks:number[];/** Nieudane próby. */tries:number;/** Zdanie po ostatniej próbie. */line:string};
export type ClubRecord={v:1;member:ClubId[];/** Klucz: `klub:rok:spotkanie`. */done:Record<string,Mark>;now:ClubNow|null};
type Info={name:string;keeper:string;/** Rok, od którego pomaga kto inny. */people:(year:SchoolYear)=>readonly [Acquaintance,Acquaintance];place:Location;desc:string;task:string;spells:readonly SpellId[];gift?:IngredientId};
export const CLUBS:Record<ClubId,Info>={
 duel:{name:'Klub Pojedynkowiczów',keeper:'Flitwick',people:y=>y<5?['cedric','ginny']:['ginny','cedric'],place:'classroom',desc:'Ustawione pozycje i pytanie, czy słabszych uczyć wygrywać, czy wychodzić z walki.',task:'Znajdź jedyną kolejność ruchów, która wygrywa.',spells:['ward','spark','bind','dispel','mend']},
 brew:{name:'Klub Eliksirów',keeper:'Snape',people:()=>['hermione','dorian'],place:'dungeon',desc:'Przypadkowe składniki z dna szuflady i odkrycie, pod którym podpisał się ktoś inny.',task:'Ułóż składniki w kolejności, która daje zamówioną moc.',spells:['aguamenti','mend'],gift:'lavender'},
 herb:{name:'Koło Zielarstwa',keeper:'Sprout',people:()=>['mira','luna'],place:'greenhouse',desc:'Skutek opieki widać dopiero na następnym spotkaniu. W rogu stoi ostatnia taka roślina na świecie.',task:'Odczytaj trzy objawy i ustaw doniczkę.',spells:['aguamenti','light'],gift:'dittany'},
 chess:{name:'Szachy Czarodziejów',keeper:'McGonagall',people:()=>['ron','harry'],place:'hall',desc:'Plansza pięć na pięć, figury z charakterem i pionek, który ma dosyć poświęceń.',task:'Daj mata w jednym ruchu.',spells:['repair','levitate']},
 code:{name:'Klub Badaczy Magii',keeper:'Binns',people:()=>['luna','cho'],place:'library',desc:'Szyfry i notatnik bez okładki, którego autorka wciąż żyje.',task:'Odczytaj słowo z cudzych prób.',spells:['revelio','light','unlock']},
 beast:{name:'Klub Magicznych Stworzeń',keeper:'Hagrid',people:()=>['harry','ginny'],place:'court',desc:'Czytanie zachowania zwierząt i pacjent, który powinien kiedyś wrócić do lasu.',task:'Podejdź na wyciągnięcie ręki. Zdenerwowane zwierzę ucieka.',spells:['mend','light'],gift:'mallow'}};
export const MAX_CLUBS=2,MEETING_MONTHS=[1,4,7] as const,MAX_TRIES=3,TRUST_FOR_THIRD=6,CLUB_XP={s:12,h:8,k:8,special:14} as const,SPECIAL_POINTS=2,MASTERY=5;
/** Stworzenia mieszkają na skraju Lasu, a gdy jest on dla postaci zamknięty, Hagrid przychodzi na Dziedziniec. */
export const clubPlace=(p:Player,id:ClubId):Location=>id==='beast'&&placeShut(p,'forest')===null?'forest':CLUBS[id].place;
export const clubsOf=(p:Player):ClubRecord=>p.clubs??{v:1,member:[],done:{},now:null};
export const clubNow=(p:Player)=>clubsOf(p).now;
const key=(id:ClubId,year:number,n:number)=>id+':'+year+':'+n;
export const markOf=(p:Player,id:ClubId,year:number,n:number):Mark|undefined=>clubsOf(p).done[key(id,year,n)];
export const storyOf=(p:Player,id:ClubId):ClubYear=>CLUB_TEXTS[id][clamp(yearOf(p),2,7)-2];
/** Numer najbliższego spotkania w tym roku albo null, gdy wszystkie są za nami. */
export const nextMeeting=(p:Player,id:ClubId):0|1|2|null=>{for(const n of [0,1,2] as const)if(markOf(p,id,yearOf(p),n)===undefined)return n;return null};
export const meetingOpen=(p:Player,id:ClubId)=>{const n=nextMeeting(p,id);return n!==null&&yearTime(p)>=MEETING_MONTHS[n]*WEEK};
export const puzzleNumber=(year:number,n:number)=>(year-2)*2+n;
const now=(p:Player)=>clubNow(p)!;
export const puzzleOf=<K extends ClubId>(p:Player,id:K,n:number)=>PUZZLES[id][puzzleNumber(yearOf(p),n)] as (typeof PUZZLES)[K][number];

export type Verdict={end:'solved'|'failed'|null;/** Dlaczego się nie udało. */line:string};
const open:Verdict={end:null,line:''};
/** Stan pozycji po dotychczasowych ruchach. Ekran pokazuje to samo, co liczy ocena. */
export const duelState=(p:Player):DuelState=>{const z=puzzleOf(p,'duel',now(p).n);return now(p).picks.reduce((s,n)=>duelStep(z,s,n)??s,duelStart(z))};
export const beastState=(p:Player):BeastState=>{const z=puzzleOf(p,'beast',now(p).n);return now(p).picks.reduce((s,n)=>beastStep(z,s,n)??s,beastStart(z))};
/** Cyfry odpowiedzi podanej jedną liczbą: szyfr i ustawienia doniczki. */
const digits=(v:number,base:number,length:number)=>{const out:number[]=[];for(let i=0;i<length;i++){out.push(v%base);v=Math.floor(v/base)}return out};
export const encode=(x:readonly number[],base:number)=>x.reduceRight((v,d)=>v*base+d,0);
/** Ocenia próbę: null, gdy taki ruch jest w tej chwili niemożliwy. */
export function judge(p:Player,pick:number):Verdict|null{
 const a=now(p),{club,n,picks}=a;
 if(club==='duel'){const z=puzzleOf(p,'duel',n),s=duelStep(z,duelState(p),pick);return !s?null:s.end==='won'?{end:'solved',line:''}:s.end?{end:'failed',line:s.hp<=0?'Drewniana figurka przewraca się z teatralnym jękiem. Zabrakło życia.':'Tury się skończyły, a rywal wciąż stoi.'}:open}
 if(club==='brew'){const z=puzzleOf(p,'brew',n);if(!z.items[pick]||picks.includes(pick))return null;const r=brewRun(z,[...picks,pick]);if(r.boiled)return {end:'failed',line:r.v<0?'Wywar gaśnie i zamienia się w wodę. Moc spadła poniżej zera.':'Wywar kipi. Moc przekroczyła '+z.max+'.'};return picks.length+1<z.items.length?open:r.v===z.goal?{end:'solved',line:''}:{end:'failed',line:'Moc wyszła '+r.v+', a miała być '+z.goal+'.'}}
 if(club==='herb')return pick>=0&&pick<27?{end:digits(pick,3,3).join()===herbAnswer(puzzleOf(p,'herb',n)).join()?'solved':'failed',line:''}:null;
 if(club==='chess'){const z=puzzleOf(p,'chess',n),from=Math.floor(pick/25),to=pick%25;if(from<0||from>24||from===z.refuses||!/[A-Z]/.test(z.board[from])||!legal(z.board,from).includes(to))return null;return isMate(played(z.board,from,to))?{end:'solved',line:''}:{end:'failed',line:'Czarny król jeszcze ma dokąd pójść i nie omieszka tego powiedzieć.'}}
 if(club==='code'){const z=puzzleOf(p,'code',n),L=z.secret.length;if(pick<0||pick>=z.runes**L)return null;const t=digits(pick,z.runes,L);if(new Set(t).size<L)return null;const r=codeMatch(z.secret,t);return r.hit===L?{end:'solved',line:''}:{end:'failed',line:'To słowo nie istnieje. Na swoim miejscu: '+r.hit+', na złym: '+r.near+'.'}}
 const s=beastStep(puzzleOf(p,'beast',n),beastState(p),pick);return !s?null:s.end==='near'?{end:'solved',line:''}:s.end?{end:'failed',line:s.end==='fled'?'Za dużo niepokoju naraz. Ucieka i patrzy na Ciebie z daleka.':'Zrobiło się późno i zwierzę odchodzi swoją drogą.'}:open;
}
/** Rozwiązanie jako ciąg prób. Pokazuje je ostatnia podpowiedź, a korzysta z niego także bot. */
export function solution(p:Player):number[]{
 const {club,n}=now(p);
 if(club==='duel')return duelSolutions(puzzleOf(p,'duel',n))[0];if(club==='brew')return brewSolutions(puzzleOf(p,'brew',n))[0];if(club==='herb')return [encode(herbAnswer(puzzleOf(p,'herb',n)),3)];
 if(club==='chess'){const m=puzzleOf(p,'chess',n).move;return [m[0]*25+m[1]]}if(club==='code'){const z=puzzleOf(p,'code',n);return [encode(z.secret,z.runes)]}
 return beastSolutions(puzzleOf(p,'beast',n)).sort((a,b)=>a.length-b.length)[0];
}
export function clubBlocked(p:Player,action:string):string|null{
 const [,verb,a,b]=action.split(':'),r=clubsOf(p),id=a as ClubId;
 if(yearOf(p)<2)return 'Kluby przyjmują od drugiego roku.';
 if(verb==='try')return !r.now?'Nie trwa żadne spotkanie.':String(r.now.picks.length+r.now.tries*100)!==a||!/^\d{1,4}$/.test(b??'')||judge(p,Number(b))===null?'Tego teraz nie da się zrobić.':null;
 if(verb==='skip')return r.now?null:'Nie trwa żadne spotkanie.';
 if(busy(p))return 'Najpierw dokończ to, co trwa.';
 if(!(CLUB_IDS as readonly string[]).includes(id))return 'Nie ma takiego klubu.';
 const member=r.member.includes(id);
 if(verb==='join')return member?'Już tu należysz.':r.member.length>=MAX_CLUBS?'Najwyżej dwa kluby naraz. Zmienić je można we wrześniu.':null;
 if(verb==='leave')return !member?'Nie należysz do tego klubu.':yearTime(p)>=WEEK?'Kluby zmienia się we wrześniu.':null;
 if(!member)return 'Najpierw zapisz się do klubu.';
 const n=nextMeeting(p,id);if(n===null)return 'Następne spotkanie w przyszłym roku.';
 if(!meetingOpen(p,id))return 'Spotkanie jeszcze się nie zaczęło.';
 if(p.location!==clubPlace(p,id))return 'Udaj się: '+LOCATIONS[clubPlace(p,id)].name+'.';
 if(verb==='go')return n===2?'Tym razem trzeba podjąć decyzję.':null;
 if(verb==='pick'){if(n!==2||!/^[0-2]$/.test(b??''))return 'Nie teraz.';const who=storyOf(p,id).c.who;return b==='2'&&relationOf(p,who).trust<TRUST_FOR_THIRD?'Wymaga: zaufanie '+TRUST_FOR_THIRD+' ('+nameOf(who)+').':null}
 return 'Nieznana czynność.';
}
/** Wstęp do spotkania: pamięta zeszłoroczną decyzję, a w Zielarstwie także ostatnią doniczkę. */
export function introOf(p:Player,id:ClubId,n:0|1|2):string{
 const y=yearOf(p),s=storyOf(p,id),last=n===0?markOf(p,id,y-1,2):undefined,plant=id==='herb'&&n>0?markOf(p,id,y,n-1):undefined;
 return (last!==undefined?CLUB_TEXTS[id][y-3].c.choices[Number(last)].echo+' ':'')+(plant==='s'?PLANT_LATER.good+' ':plant==='h'?PLANT_LATER.bad+' ':'')+(n===2?s.c.text:(n?s.b:s.a)[1]);
}
/** Najsłabszy ze znanych czarów klubu. Klub nigdy nie uczy nowego zaklęcia. */
const practised=(p:Player,id:ClubId)=>CLUBS[id].spells.filter(k=>p.spells[k]!==undefined&&p.spells[k]!<100).sort((a,b)=>p.spells[a]!-p.spells[b]!)[0];
export const triesOf=(p:Player)=>MAX_TRIES+(hasPerk(p,'retry')?2:0);
function finish(q:Player,mark:'s'|'h'|'k',extra:string[]){
 const r=q.clubs!,{club,n}=r.now!,m=n?storyOf(q,club).b:storyOf(q,club).a,who=CLUBS[club].people(yearOf(q))[n],lines=[...extra,m[2]],gains=['Doświadczenie +'+CLUB_XP[mark]];
 r.now=null;r.done[key(club,yearOf(q),n)]=mark;xp(q,CLUB_XP[mark]);{const t=hasPerk(q,'clubtrust')?2:1;changeRelation(q,who,'trust',t);gains.push(nameOf(who)+': zaufanie +'+t)}
 if(mark==='s'){const spell=practised(q,club),gift=CLUBS[club].gift;if(gift&&n===1){addStock(q,gift,1);gains.push(INGREDIENTS[gift].name+' +1')}else if(spell){q.spells[spell]=clamp(q.spells[spell]!+MASTERY,0,100);gains.push(SPELLS[spell].name+': opanowanie +'+MASTERY)}}
 ensureSchool(q).report={title:CLUBS[club].name+': '+m[0],lines:[...lines,gains.join(' · ')+'.']};note(q,CLUBS[club].name+': '+m[0].toLowerCase()+'.');step(q);
}
export function clubAct(q:Player,action:string):boolean{
 if(clubBlocked(q,action)!==null)return false;const [,verb,a,b]=action.split(':'),r=q.clubs??={v:1,member:[],done:{},now:null},id=a as ClubId;
 switch(verb){
 case 'join':r.member.push(id);note(q,'Zapis do klubu: '+CLUBS[id].name+'.');return true;
 case 'leave':r.member=r.member.filter(x=>x!==id);return true;
 case 'go':r.now={club:id,n:nextMeeting(q,id) as 0|1,picks:[],tries:0,line:''};if(q.school)q.school.report=null;return true;
 case 'skip':finish(q,'k',['Tym razem tylko patrzysz, jak robią to inni. Tak też można się uczyć.']);return true;
 case 'try':{
  const s=r.now!,v=judge(q,Number(b))!;
  if(s.club==='herb'){finish(q,v.end==='solved'?'s':'h',['Ustawienie zapisane. Czy było dobre, pokaże następne spotkanie.']);return true}
  if(v.end==='solved'){finish(q,'s',[]);return true}
  if(!v.end){s.picks.push(Number(b));s.line='';return true}
  s.tries++;s.picks=[];s.line=v.line;if(s.tries>=triesOf(q))finish(q,'h',[v.line+' '+CLUBS[s.club].keeper+' pokazuje rozwiązanie, krok po kroku. Teraz wydaje się oczywiste.']);return true}
 case 'pick':{
  const y=yearOf(q),s=storyOf(q,id).c,ch=s.choices[Number(b)],gains=['Doświadczenie +'+CLUB_XP.special,nameOf(s.who)+': zaufanie +1','dom +'+SPECIAL_POINTS];r.done[key(id,y,2)]=b as Mark;
  xp(q,CLUB_XP.special);changeRelation(q,s.who,'trust',1);ensureSchool(q).ledger['klub:'+id]=SPECIAL_POINTS;if(ch.moral){moral(q,ch.moral[0],ch.moral[1]);gains.push(MORALS[ch.moral[0]].toLowerCase()+' +'+ch.moral[1])}
  ensureSchool(q).report={title:s.title,lines:[ch.result,gains.join(' · ')+'.']};note(q,CLUBS[id].name+': '+s.title.toLowerCase()+'.');step(q);return true}
 }
 return false;
}
/** Kronika wspomina klub, w którym postać podjęła co najmniej dwie decyzje: ostatnie zdanie jego historii. */
export const clubTraces=(p:Player):string[]=>CLUB_IDS.flatMap(id=>{const years=[2,3,4,5,6,7].filter(y=>markOf(p,id,y,2)!==undefined),last=years.at(-1);return years.length<2||last===undefined?[]:[CLUBS[id].name+' (rok '+ROMAN[last as SchoolYear]+'): '+CLUB_TEXTS[id][last-2].c.choices[Number(markOf(p,id,last,2))].echo]});
const int=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const isClub=(v:unknown):v is ClubId=>(CLUB_IDS as readonly unknown[]).includes(v);
/** Trwające spotkanie sprawdza się odtwarzając próby, więc zapis nie może utknąć w pozycji, której nie ma. */
export function validateClubs(x:unknown,p:Player):x is ClubRecord{
 const year=p.years?.year??1;
 if(!obj(x)||x.v!==1||!Array.isArray(x.member)||x.member.length>MAX_CLUBS||!x.member.every(isClub)||new Set(x.member).size!==x.member.length||!obj(x.done))return false;
 if(!Object.entries(x.done).every(([k,v])=>{const [id,y,n,...rest]=k.split(':');return !rest.length&&isClub(id)&&int(Number(y),2,year)&&['0','1','2'].includes(n)&&(n==='2'?['0','1','2']:['s','h','k']).includes(v as string)}))return false;
 const a=x.now;if(a===null)return true;
 if(!obj(a)||year<2||!isClub(a.club)||!x.member.includes(a.club)||!int(a.n,0,1)||!int(a.tries,0,triesOf(p)-1)||typeof a.line!=='string'||!Array.isArray(a.picks)||a.picks.length>8||(x.done as Record<string,unknown>)[key(a.club,year,a.n as number)]!==undefined)return false;
 const shadow={years:p.years,clubs:{...x,now:{...a,picks:[] as number[]}}} as unknown as Player;
 for(const n of a.picks){if(!int(n,0,9999))return false;const v=judge(shadow,n as number);if(!v||v.end)return false;shadow.clubs!.now!.picks.push(n as number)}
 return true;
}
/** Ile zagadek postać rozwiązała sama i ile spotkań ma za sobą w każdym klubie. */
export function clubTally(p:Player){const by:Partial<Record<ClubId,number>>={};let solved=0;for(const [k,m] of Object.entries(clubsOf(p).done)){const id=k.split(':')[0] as ClubId;by[id]=(by[id]??0)+1;if(m==='s')solved++}return {solved,by}}
