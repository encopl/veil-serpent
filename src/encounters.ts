import {LOCATIONS,SPELLS,type Location,type Moral,type Npc,type SpellId} from './data';
import {beginCombat} from './combat';
import {progress} from './education';
import {ENEMIES,type EnemyId} from './enemies';
import {busy,clamp,flag,maxMana,moral,note,rel,step,xp,type Player} from './engine';
import {hasTalent} from './talents';
import {questFightDone} from './quests';
import {TOURNAMENT,tournamentWon} from './tournament';
/** Rozwiązanie bez walki: `need` zwraca powód niedostępności albo null, `spell` zużywa energię i ćwiczy czar. */
export type Alternative={title:string;desc:string;need?:(p:Player)=>string|null;spell?:SpellId;result:string;moral?:[Moral,number];rel?:[Npc,number]};
export type Encounter={enemy:EnemyId;location:Location;title:string;text:string;need:(p:Player)=>string|null;alternatives:readonly Alternative[];xp:number;coins?:number;won:string};
const lessons=(s:Parameters<typeof progress>[1],n:number)=>(p:Player)=>progress(p,s).lessons>=n?null:'Wymaga lekcji: '+({defence:'Obrona przed Czarną Magią',herbology:'Zielarstwo'} as Record<string,string>)[s]+' '+n+'.';
export const doneEncounter=(p:Player,id:string)=>p.flags.includes('enc:'+id+':won')||p.flags.includes('enc:'+id+':peace');
/** Identyfikatory i kolejność rozwiązań są stabilne. Każde spotkanie nagradza raz, tak samo za walkę i za inne wyjście. */
export const ENCOUNTERS={
 boggart:{enemy:'boggart',location:'classroom',title:'Szafa na końcu sali',text:'Szafa za katedrą drży od środka. Profesor Flitwick zostawił kartkę: „Nie otwierać samemu”. Drzwi właśnie się uchylają.',need:lessons('defence',2),xp:20,won:'Bogin rozpadł się w kłąb dymu.',alternatives:[
  {title:'Riddikulus, zanim przybierze kształt',desc:'Wymaga znajomości zaklęcia',spell:'riddikulus',result:'Twój największy lęk potknął się o własne buty. Cała sala usłyszała Twój śmiech.'},
  {title:'Nazwij swój lęk na głos',desc:'Empatia 6+ albo talent Droga pokoju',need:p=>p.attrs.empathy>=6||hasTalent(p,'peacemaker')?null:'Wymaga empatii 6 albo talentu Droga pokoju.',result:'Bogin nie znalazł w Tobie niczego, czego jeszcze nie wiesz. Sam zamknął za sobą drzwi.',moral:['honesty',2]}]},
 books:{enemy:'books',location:'library',title:'Zerwane łańcuchy',text:'Z Działu Ksiąg Zakazanych dobiega szelest. Trzy tomy krążą pod sklepieniem, a czwarty właśnie Cię zauważył.',need:p=>p.stage>=5?null:'Ukończ rozdział I.',xp:20,coins:6,won:'Księgi opadły na posadzkę, zamknięte.',alternatives:[
  {title:'Ucisz je zaklęciem Silencio',desc:'Wymaga znajomości zaklęcia',spell:'silence',result:'Szelest ustał. Księgi wróciły na półki jak skarcone dzieci.'},
  {title:'Przeczytaj im katalog',desc:'Intelekt 6+ albo odczytane runy',need:p=>p.attrs.mind>=6||p.flags.includes('runes-read')?null:'Wymaga intelektu 6 albo odczytania run.',result:'Każda księga usłyszała własny tytuł i odnalazła swoje miejsce.'}]},
 snare:{enemy:'snare',location:'greenhouse',title:'Ciemny kąt szklarni',text:'Ktoś zostawił otwarte drzwi do ostatniej części szklarni. Pnącza oplotły już ławkę i sięgają po czyjąś torbę.',need:lessons('herbology',2),xp:20,won:'Pnącza cofnęły się w cień.',alternatives:[
  {title:'Odsuń je światłem Lumos',desc:'Lumos z opanowaniem 20+',need:p=>(p.spells.light??0)>=20?null:'Wymaga opanowania Lumos 20.',spell:'light',result:'Światło wystarczyło. Roślina zwinęła się i zasnęła.'},
  {title:'Rozluźnij się i wyjmij torbę',desc:'Wiedza z Zielarstwa 50+',need:p=>progress(p,'herbology').knowledge>=50?null:'Wymaga wiedzy z Zielarstwa 50.',result:'Pnącza nie wyczuły walki, więc nie zacisnęły się. Torba należała do Neville’a.',rel:['mira',2]}]},
 acromantula:{enemy:'acromantula',location:'court',title:'Coś zeszło z lasu',text:'W arkadach wisi świeża sieć. Pod nią, zupełnie nieruchomo, czeka młoda akromantula. Za sobą słyszysz głosy pierwszoroczniaków.',need:p=>p.stage<5?'Ukończ rozdział I.':p.level<4?'Wymaga poziomu 4.':null,xp:25,won:'Akromantula uciekła w stronę lasu.',alternatives:[
  {title:'Zatrzymaj ją i wyprowadź uczniów',desc:'Impedimenta',spell:'impede',result:'Masz dość czasu, by wszyscy zdążyli wejść do zamku.',moral:['sacrifice',2]},
  {title:'Przetnij sieć i otwórz jej drogę do lasu',desc:'Diffindo',spell:'diffindo',result:'Sieć opadła. Pająk odszedł tam, gdzie jego miejsce.',moral:['compassion',2]}]},
 echo:{enemy:'echo',location:'crypt',title:'Kroki za Tobą',text:'W krypcie słyszysz własne kroki, spóźnione o pół oddechu. Echo pieczęci nauczyło się Twojego głosu.',need:p=>p.stage>=10?null:'Ukończ rozdział II.',xp:30,won:'Echo umilkło. Za nim widać schody, których wcześniej nie było.',alternatives:[
  {title:'Zakończ zaklęcie, które je podtrzymuje',desc:'Finite Incantatem i wiedza z Historii Magii 40+',need:p=>progress(p,'history').knowledge>=40?null:'Wymaga wiedzy z Historii Magii 40.',spell:'dispel',result:'W murze czeka zapomniany znak. Gaśnie pod Twoją różdżką. Echo rozwiało się bez skargi.'},
  {title:'Pozwól mu mówić',desc:'Uczciwość 5+ albo talent Droga pokoju',need:p=>p.morals.honesty>=5||hasTalent(p,'peacemaker')?null:'Wymaga uczciwości 5 albo talentu Droga pokoju.',result:'Echo powtórzyło wszystko, co zostało przemilczane. Kiedy skończyło, odeszło.',moral:['honesty',2]}]},
 sentinel:{enemy:'sentinel',location:'crypt',title:'Strażnik Drugiej Pieczęci',text:'Schody kończą się w okrągłej sali. Kamienny strażnik nie broni przejścia przed Tobą. Broni tego, co za nim, przed wyjściem.',need:p=>doneEncounter(p,'echo')?null:'Najpierw odkryj źródło kroków w krypcie.',xp:45,coins:15,won:'Strażnik przyklęknął i oddał Ci klucz z czarnego kamienia.',alternatives:[
  {title:'Wypowiedz imię strażnika',desc:'Imię z misji, odczytane runy albo wiedza z Historii Magii 80+',need:p=>p.flags.includes('sentinel-name')||p.flags.includes('runes-read')||progress(p,'history').knowledge>=80?null:'Wymaga poznania imienia, odczytania run albo wiedzy z Historii Magii 80.',result:'Na dźwięk imienia kamień złagodniał. „Dawno nikt nie zapytał” — powiedział i ustąpił Ci miejsca.'},
  {title:'Poproś, zamiast żądać',desc:'Talent Droga pokoju i zaufanie Neville’a 6+',need:p=>!hasTalent(p,'peacemaker')?'Wymaga talentu Droga pokoju.':p.rels.mira.trust<6?'Wymaga zaufania Neville’a 6.':null,result:'Neville położył dłoń na kamieniu obok Twojej. Strażnik uwierzył, że nie przyszliście po władzę.',moral:['compassion',2]}]}
} as const satisfies Record<string,Encounter>;
export type EncounterId=keyof typeof ENCOUNTERS;
export const ENCOUNTER_IDS=Object.keys(ENCOUNTERS) as EncounterId[];
export const encounterOf=(id:string):Encounter|undefined=>Object.hasOwn(ENCOUNTERS,id)?ENCOUNTERS[id as EncounterId]:undefined;
export const TRAINING:readonly EnemyId[]=['duel','cato','linnea','perrin','armour'];
/** Walki dostępne bez spotkania fabularnego: trening na dziedzińcu i Cień z rozdziału I. */
export function encounterEnemy(p:Player,kind:EnemyId){return TRAINING.includes(kind)?p.location==='court':kind==='shadow'&&p.location==='crypt'&&p.stage===4}
/** Akcje: `enc:<id>:fight`, `enc:<id>:help` (nauczyciel, zawsze dostępny) oraz `enc:<id>:<numer rozwiązania>`. */
export function encounterBlocked(p:Player,action:string):string|null{
 const [,id,choice]=action.split(':'),e=encounterOf(id);if(!e)return 'Nieznane spotkanie.';
 if(busy(p))return 'Najpierw dokończ bieżącą czynność.';if(doneEncounter(p,id))return 'Spotkanie zakończone.';
 const why=e.need(p);if(why)return why;if(p.location!==e.location)return 'Udaj się: '+LOCATIONS[e.location].name+'.';
 if(choice==='help')return null;
 if(choice==='fight')return p.hp<1?'Najpierw odpocznij.':!armed(p)?'Najpierw poznaj zaklęcie, które rani.':null;
 const alt=/^\d$/.test(choice??'')?e.alternatives[Number(choice)]:undefined;if(!alt)return 'Nieznane rozwiązanie.';
 if(alt.spell){if(p.spells[alt.spell]===undefined)return 'Nie znasz zaklęcia '+SPELLS[alt.spell].name+'.';if(p.mana<SPELLS[alt.spell].cost)return 'Wymaga '+SPELLS[alt.spell].cost+' EM.'}
 return alt.need?.(p)??null;
}
/** Poza nadzorem nie ma podpowiedzi: trzeba znać czar, którym da się wygrać. */
const HARMLESS:readonly SpellId[]=['ward','light','mend','unlock','repair','levitate','flagrate','riddikulus','impervius','engorgio','reducio','locomotor','revelio','patronum','sonorus','duro','muffliato','inimicum','vulnera','totalum','maxima','ascendio','prior','anapneo','orchideus','descendo','protean','salvio','evanesco','geminio','ferula','herbivicus','aparecium','arresto','immobulus','horribilis','erecto','meteo','rennervate','tergeo','deletrius','occlumens','fidelius'];
export const armed=(p:Player)=>(Object.keys(p.spells) as SpellId[]).some(k=>!HARMLESS.includes(k));
export const HELP_XP=8,HELP_TIME=2;
function reward(q:Player,e:Encounter){xp(q,e.xp);q.coins+=e.coins??0}
export function encounterAct(q:Player,action:string):boolean{
 if(encounterBlocked(q,action)!==null)return false;const [,id,choice]=action.split(':'),e=encounterOf(id)!;
 if(choice==='fight'){beginCombat(q,e.enemy,id);return true}
 if(choice==='help'){flag(q,'enc:'+id+':peace');xp(q,HELP_XP);note(q,'Profesor Lupin zajął się tym na Twoich oczach i opisał każdy ruch: '+e.title+'.');step(q,HELP_TIME);return true}
 const alt=e.alternatives[Number(choice)];flag(q,'enc:'+id+':peace');
 if(alt.spell){q.mana=clamp(q.mana-SPELLS[alt.spell].cost,0,maxMana(q));q.spells[alt.spell]=clamp((q.spells[alt.spell]??0)+10,0,100)}
 if(alt.moral)moral(q,...alt.moral);if(alt.rel)rel(q,alt.rel[0],'trust',alt.rel[1]);reward(q,e);note(q,alt.result);step(q);return true;
}
export function encounterWon(q:Player,kind:EnemyId,id?:string){
 if(id===TOURNAMENT){tournamentWon(q);return}if(questFightDone(q,id,true))return;
 const e=id?encounterOf(id):undefined;
 if(e){if(!doneEncounter(q,id!)){flag(q,'enc:'+id+':won');reward(q,e)}note(q,e.won);return}
 if(kind==='shadow'){note(q,'Pokonano Cień pieczęci.');q.stage=5;xp(q,35);flag(q,'shadow-defeated');return}
 note(q,'Zwycięstwo w pojedynku: '+ENEMIES[kind].name+'.');
 if(kind==='duel'){if(!q.flags.includes('duel-win')){xp(q,15);flag(q,'duel-win');rel(q,'dorian','respect',3)}}
 else if(!q.flags.includes('win:'+kind)){xp(q,10);flag(q,'win:'+kind)}
}
