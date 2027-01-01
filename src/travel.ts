/** Miejsca poza zamkiem i wyjazdy. Jedyne miejsce, które decyduje, czy lokacja jest otwarta, i zmienia pole `travel`. */
import {fieldCost,hasPerk} from './way';
import {LOCATIONS,MORALS,SPELLS,type Location,type Moral} from './data';
import {calendar,DAY,MONTHS,WEEK} from './calendar';
import {POTIONS,addPotion,potionCount} from './craft';
import {ensureSchool,progress} from './education';
import {SUBJECT_IDS} from './curriculum';
import {busy,clamp,flag,maxHP,maxMana,moral,note,step,xp,type Player,type Relation} from './engine';
import {whyNot,HIDDEN} from './quests';
import {changeRelation,nameOf,relationOf,type Acquaintance} from './social';
import {yearOf,yearTime} from './year';
import {TEA,TRIPS,type Mood,type Trip,type TripChoice,type TripId} from './trips';
export type TripDone={who:Acquaintance;picks:number[];end:Mood;day:number};
export type TravelRecord={v:1;now?:{id:TripId;who:Acquaintance;picks:number[]};done:Partial<Record<TripId,TripDone>>;/** Miesiąc, w którym wypito herbatę z daną osobą. */tea:Partial<Record<Acquaintance,number>>};
const EMPTY:TravelRecord={v:1,done:{},tea:{}};
/** Odczyt niczego nie dopisuje do zapisu. */
export const travelOf=(p:Player):TravelRecord=>p.travel??EMPTY;
const ensure=(q:Player):TravelRecord=>q.travel??=structuredClone(EMPTY);
export const tripOf=(id:string|undefined)=>(TRIPS as readonly Trip[]).find(t=>t.id===id) as (Trip&{id:TripId})|undefined;
export const OUTSIDE:readonly Location[]=['village','forest','lake'];
/** Pierwszy miesiąc i pierwszy dzień tygodnia wyjść do Hogsmeade. */
export const VILLAGE_MONTH=1,WEEKEND=5;
/** W drugim roku wsie i szlaki są już znane, więc wyjścia nie czekają do października. */
export const villageEarly=(p:Player)=>yearOf(p)===1&&p.time<VILLAGE_MONTH*WEEK;
export const PERMITS=['permit-home','permit-teacher','permit-secret'] as const;
export const permitted=(p:Player)=>PERMITS.some(f=>p.flags.includes(f));
/** Kto w szóstym roku wziął winę na siebie, zostaje w zamku do lata. */
export const banned=(p:Player)=>yearOf(p)===6&&p.flags.includes('q-y6-oath-ban');
/** Powód, dla którego miejsce jest teraz zamknięte, albo null. Wspólne źródło dla silnika, mapy i dziennika. */
export function placeShut(p:Player,l:Location):string|null{
 const c=calendar(p.time);
 switch(l){
  case 'crypt':return p.flags.includes('crypt-open')?null:'Zamknięte. Odkryj przejście.';
  case 'lake':return p.stage<1?'Najpierw porozmawiaj z profesorem Lupinem.':null;
  case 'forest':return p.stage<1?'Najpierw porozmawiaj z profesorem Lupinem.':c.period===DAY-1?'Wieczorem Hagrid zamyka furtkę. Otworzy rano.':null;
  case 'village':return banned(p)?'Zakaz wyjść do końca roku. Tak stoi w aktach.':villageEarly(p)?'Wyjścia zaczynają się w październiku.':!permitted(p)?'Potrzebujesz zgody. Zapytaj w Wielkiej Sali.':c.weekday<WEEKEND?'Otwarte w soboty i niedziele.':null;
  default:return null;
 }
}
/** Kto został w zamkniętym miejscu po upływie pory, wraca do zamku. Trwająca walka albo lekcja najpierw się kończy. */
export function comeBack(q:Player):void{
 if(busy(q)||!OUTSIDE.includes(q.location)||placeShut(q,q.location)===null)return;
 note(q,LOCATIONS[q.location].name+': pora wracać. Droga kończy się na '+(q.location==='forest'?'Dziedzińcu.':'progu Wielkiej Sali.'));q.location=q.location==='forest'?'court':'hall';
}
/** Zgoda na wyjścia. Droga przez dom jest dostępna dla każdego. */
export const PERMIT_WAYS={
 home:{title:'Napisz do domu',desc:'1 pora · zawsze się uda',result:'Odpowiedź przychodzi z tą samą sową. Podpis jest koślawy, a pod nim dopisek: „Ciepło się ubierz”. McGonagall ogląda go pod światło i wpina do segregatora.'},
 teacher:{title:'Poproś Lupina o podpis',desc:'Wymaga: zaufanie Lupina 3 albo 3 ukończone lekcje',result:'Lupin czyta formularz dwa razy. „Opiekun w razie nieobecności opiekuna”, mruczy i podpisuje. „Gdyby coś się działo, przyjdź najpierw do mnie. Nawet jeśli to będzie głupie”.'},
 secret:{title:'Kup od Freda „drogę bez formularza”',desc:'5 sykli · podstępem, bez śladu w papierach',result:'Fred rysuje na serwetce posąg, trzy kroki i strzałkę w dół. „Tego nie widać na liście obecności. Ciebie też nie będzie”. Serwetka znika, gdy tylko zapamiętasz.'}
} as const;
const lessonsDone=(p:Player)=>SUBJECT_IDS.reduce((n,s)=>n+progress(p,s).lessons,0);
export type PermitWay=keyof typeof PERMIT_WAYS;
export const TEA_COST=5;
/** Dzień tygodnia, od którego rusza wyjazd: piątek. */
const DEPART=4;
const groupDone=(p:Player,t:Trip)=>(TRIPS as readonly Trip[]).some(x=>(x.id===t.id||(!!t.group&&x.group===t.group))&&(travelOf(p).done[x.id as TripId]||travelOf(p).now?.id===x.id));
/** Wyjazdy, które można dziś zacząć. */
export const tripsNow=(p:Player)=>(TRIPS as readonly (Trip&{id:TripId})[]).filter(t=>{const c=calendar(yearTime(p));return p.stage>=1&&!banned(p)&&(t.year??1)===yearOf(p)&&!c.extended&&c.month===t.month&&c.weekday>=DEPART&&!groupDone(p,t)});
/** Najbliższe wyjazdy tego roku, żeby gracz wiedział, na co się szykować. */
export const tripsAhead=(p:Player)=>(TRIPS as readonly (Trip&{id:TripId})[]).filter(t=>(t.year??1)===yearOf(p)&&!banned(p)&&yearTime(p)<(t.month+1)*WEEK&&!groupDone(p,t)&&!tripsNow(p).includes(t));
export const beatNow=(p:Player)=>{const n=travelOf(p).now,t=tripOf(n?.id);return n&&t?{trip:t,who:n.who,index:n.picks.length,beat:t.beats[n.picks.length]}:null};
export const tripWhen=(t:Trip)=>MONTHS[t.month].toLowerCase()+', od piątku do niedzieli';
function choiceBlocked(p:Player,c:TripChoice):string|null{
 const gap=whyNot(p,c.need);if(gap)return gap===HIDDEN?'Jeszcze niedostępne.':'Wymaga: '+String(gap)+'.';
 if(c.spell){if(p.spells[c.spell]===undefined)return 'Nie znasz zaklęcia '+SPELLS[c.spell].name+'.';if(p.mana<fieldCost(p,c.spell))return 'Za mało energii: '+SPELLS[c.spell].name+' wymaga '+fieldCost(p,c.spell)+' EM, masz '+p.mana+'.'}
 if(c.potion&&!potionCount(p,c.potion))return 'Nie masz: '+POTIONS[c.potion].name+'.';
 return c.coins&&p.coins+c.coins<0?'Brakuje sykli.':null;
}
/** Akcje: `trip:permit:<sposób>`, `trip:tea:<osoba>`, `trip:go:<wyjazd>:<osoba>`, `trip:pick:<odcinek>:<numer>`. */
export function travelBlocked(p:Player,action:string):string|null{
 const [,verb,a,b]=action.split(':'),now=beatNow(p);
 if(verb==='pick'){if(!now||String(now.index)!==a)return 'Ta chwila już minęła.';const c=/^\d$/.test(b??'')?now.beat.choices[Number(b)]:undefined;return c?choiceBlocked(p,c):'Nieznany wybór.'}
 if(busy(p))return 'Najpierw dokończ bieżącą czynność.';if(p.stage<1)return 'Najpierw porozmawiaj z profesorem Lupinem.';
 const at=(l:Location)=>p.location===l?null:'Udaj się: '+LOCATIONS[l].name+'.';
 switch(verb){
  case 'permit':if(!Object.hasOwn(PERMIT_WAYS,a??''))return 'Nieznany sposób.';if(villageEarly(p))return 'Wyjścia zaczynają się w październiku.';if(permitted(p))return 'Masz już zgodę.';
   if(a==='teacher'&&p.rels.warden.trust<3&&lessonsDone(p)<3)return 'Wymaga: zaufanie Lupina 3 albo 3 ukończone lekcje.';if(a==='secret'&&p.coins<TEA_COST)return 'Wymaga 5 sykli.';return at('hall');
  case 'tea':{if(!Object.hasOwn(TEA,a??''))return 'Nieznana osoba.';const tea=travelOf(p).tea,month=Math.floor(p.time/WEEK);if(Object.values(tea).includes(month))return 'Jeden stolik na weekend. Wróć w następnym miesiącu.';
   if(tea[a as Acquaintance]!==undefined)return 'Ta rozmowa już była.';if(!teaGuests(p).includes(a as Acquaintance))return 'Najpierw zróbcie coś razem.';return p.coins<teaCost(p)?'Wymaga 5 sykli.':at('village')}
  case 'go':{const t=tripOf(a);if(!t)return 'Nieznany wyjazd.';if(!t.who.includes(b as Acquaintance))return 'Nieznany towarzysz.';if(!tripsNow(p).includes(t))return 'Ten wyjazd nie jest teraz dostępny.';return p.coins<tripCost(p,t)?'Wymaga '+tripCost(p,t)+' sykli.':at('hall')}
  default:return 'Nieznana czynność.';
 }
}
/** Na herbatę przychodzi ktoś, z kim gracza już coś łączy i kto się go nie boi. */
export const teaCost=(p:Player)=>hasPerk(p,'tea')?0:TEA_COST;
export const tripCost=(p:Player,t:Trip)=>hasPerk(p,'trip')?Math.ceil(t.cost/2):t.cost;
export const teaGuests=(p:Player)=>(Object.keys(TEA) as Acquaintance[]).filter(w=>{const r=relationOf(p,w);return r.trust+r.respect>0&&r.fear<5&&travelOf(p).tea[w]===undefined});
const signed=(n:number)=>(n>0?'+':'−')+Math.abs(n);
/** Zakończenie wynika z wyborów: najczęstszy charakter, a przy remisie ostatni. */
export function mood(t:Trip,picks:readonly number[]):Mood{const m=picks.map((n,i)=>t.beats[i].choices[n].mood),count=(x:Mood)=>m.filter(y=>y===x).length;return m.reduce((best,x)=>count(x)>=count(best)?x:best,m[0])}
export const BEAT_XP=8;
export function travelAct(q:Player,action:string):boolean{
 if(travelBlocked(q,action)!==null)return false;const [,verb,a,b]=action.split(':'),r=ensure(q),report=(title:string,lines:string[])=>{ensureSchool(q).report={title,lines}};
 switch(verb){
  case 'permit':{const way=a as PermitWay;flag(q,'permit-'+way);if(way==='secret'){q.coins-=TEA_COST;moral(q,'law',-2);changeRelation(q,'fred','respect',1)}else if(way==='teacher')changeRelation(q,'warden','trust',1);else moral(q,'law',1);
   report('Zgoda na wyjścia',[PERMIT_WAYS[way].result,'Hogsmeade jest otwarte w soboty i niedziele.']);note(q,'Od teraz możesz odwiedzać Hogsmeade w weekendy.');step(q);return true}
  case 'tea':{const who=a as Acquaintance;q.coins-=teaCost(q);r.tea[who]=Math.floor(q.time/WEEK);const near=hasPerk(q,'tea')?3:2;changeRelation(q,who,'trust',near);report('Herbata: '+nameOf(who),[TEA[who],'zaufanie: '+nameOf(who)+' +'+near+'.']);note(q,'Herbata w Hogsmeade: '+nameOf(who)+'.');step(q);return true}
  case 'go':{const t=tripOf(a)!;q.coins-=tripCost(q,t);r.now={id:t.id,who:b as Acquaintance,picks:[]};if(q.school)q.school.report=null;note(q,'Początek wyjazdu: '+t.title+'.');step(q);return true}
  default:{const {trip:t,who,beat}=beatNow(q)!,c=beat.choices[Number(b)],gains:string[]=[];
   if(c.spell){q.mana-=fieldCost(q,c.spell);q.spells[c.spell]=clamp((q.spells[c.spell]??0)+10,0,100)}if(c.potion)addPotion(q,c.potion,-1);if(c.coins){q.coins+=c.coins;gains.push('sykle '+signed(c.coins))}
   for(const [k,v] of Object.entries(c.moral??{}) as [Moral,number][]){moral(q,k,v);gains.push(MORALS[k].toLowerCase()+' '+signed(v))}
   for(const [k,v] of Object.entries(c.bond??{}) as [keyof Relation,number][]){changeRelation(q,who,k,v);gains.push(({trust:'zaufanie',respect:'respekt',fear:'strach'})[k]+': '+nameOf(who)+' '+signed(v))}
   xp(q,BEAT_XP);gains.push(BEAT_XP+' doświadczenia');r.now!.picks.push(Number(b));step(q);const lines=[c.result,gains.join(' · ')+'.'];
   if(r.now!.picks.length===t.beats.length){const picks=r.now!.picks,end=mood(t,picks),e=t.endings[end];r.done[t.id]={who,picks,end,day:Math.floor(q.time/DAY)+1};delete r.now;q.hp=maxHP(q);q.mana=maxMana(q);q.location='hall';lines.push(e.text,'Pamiątka: '+e.keepsake+'. Zdrowie i energia odnowione.');note(q,t.title+': '+e.title+'.')}
   report(beat.title,lines);return true}
 }
}
/** Pamiątki z ukończonych wyjazdów, od najstarszej. */
export const keepsakes=(p:Player)=>(Object.entries(travelOf(p).done) as [TripId,TripDone][]).sort((x,y)=>x[1].day-y[1].day).flatMap(([id,d])=>{const t=tripOf(id);return t?[{trip:t,done:d,...t.endings[d.end]}]:[]});
export function validateTravel(x:unknown):x is TravelRecord{
 const r=x as TravelRecord|null,obj=(o:unknown):o is object=>!!o&&typeof o==='object'&&!Array.isArray(o);if(!obj(r)||r.v!==1||!obj(r.done)||!obj(r.tea))return false;
 const picks=(t:Trip,v:unknown,min:number,max:number)=>Array.isArray(v)&&v.length>=min&&v.length<=max&&v.every((n,i)=>Number.isInteger(n)&&!!t.beats[i].choices[n]);
 const fits=(id:string,d:{who:Acquaintance;picks:number[]},min:number,max:number)=>{const t=tripOf(id);return !!t&&obj(d)&&t.who.includes(d.who)&&picks(t,d.picks,min,max)};
 return (r.now===undefined||(obj(r.now)&&fits(r.now.id,r.now,0,2)))&&Object.entries(r.done).every(([id,d])=>fits(id,d,3,3)&&['warm','bold','keen'].includes(d.end)&&Number.isInteger(d.day)&&d.day>=1)
  &&Object.entries(r.tea).every(([w,m])=>Object.hasOwn(TEA,w)&&Number.isInteger(m)&&m>=0);
}
