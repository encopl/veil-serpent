/**
 * Kto co o Tobie sądzi, od 1.8.0. Każda osoba patrzy na co innego: Hermiona na oceny, Draco na wygrane, Neville na to, kogo bronisz.
 * Moduł tylko czyta zapis i niczego nie przyznaje, więc nie jest drugim systemem relacji.
 */
import {clubTally} from './clubs';
import {examInYear} from './education';
import type {Player} from './engine';
import {bond,type AllyId} from './legacy';
import {breaches,repaired} from './regulations';
import {seasonOf,seasons} from './quidditch';
import {relationOf,type Acquaintance} from './social';
import {roundOf} from './tournament';
import {certificates,yearOf,type SchoolYear} from './year';
/** Ostatni mecz tego sezonu: true wygrany, false niewygrany, null bez meczu. */
const lastMatch=(p:Player)=>{const s=seasonOf(p).played,k=Object.keys(s).map(Number).sort((a,b)=>b-a)[0];return k===undefined?null:s[k].us>s[k].them};
/** Najświeższy wynik egzaminu: najpierw bieżący rok, potem poprzedni. */
export function lastExam(p:Player):number|null{
 for(const y of [yearOf(p),yearOf(p)-1])if(y>0){const s=(['theory','practical'] as const).map(e=>examInYear(p,e,y as SchoolYear)).filter(x=>x!==null);if(s.length)return Math.round(s.reduce((a,b)=>a+b,0)/s.length)}
 return null;
}
const duels=(p:Player)=>Math.max(roundOf(p),certificates(p).at(-1)?.tournament??0);
const champion=(p:Player)=>seasons(p).some(s=>s.champion);
const chose=(p:Player,...keys:string[])=>keys.some(k=>p.flags.includes('sc:'+k));
type Line=readonly [(p:Player)=>boolean,string];
const ALLY:Partial<Record<Acquaintance,AllyId>>={mira:'neville',dorian:'draco',harry:'harry',hermione:'hermione',ron:'weasleys',ginny:'weasleys',fred:'weasleys',luna:'luna',warden:'lupin'};
/** Najcięższa nienaprawiona krzywda, o której ta osoba pamięta. Bez zgrzytów. */
export const hurtOf=(p:Player,who:Acquaintance):string|null=>{const id=ALLY[who];return id?bond(p,id).open.find(h=>h.weight>=2)?.text??null:null};
/** Pierwszy spełniony wpis wygrywa, więc ważniejsze i świeższe stoją wyżej. */
const LINES:Record<Acquaintance,readonly Line[]>={
 mira:[
  [p=>chose(p,'y7-hallows:1','y5-meeting:2','y2-leavers:2'),'„Zawsze widzisz tę osobę, która siedzi z boku”, mówi Neville. „Wiem, bo to długo byłem ja”.'],
  [p=>p.rels.mira.fear>=4,'Neville zaczyna zdanie, patrzy na Twoją różdżkę i kończy je inaczej.'],
  [p=>chose(p,'y2-gifts:0','y4-post:1','y6-empty:0'),'„Od kogo były tamte prezenty, wszyscy wiedzą”, szepcze Neville. „Ale nikt nie powie, spokojnie”.'],
  [p=>p.morals.cruelty>=4,'„Nikt nie musi się bać, żeby słuchać”, mówi Neville cicho. Nie dodaje, o kim mówi.'],
  [p=>p.morals.compassion>=12,'Neville opowiada pierwszorocznym, do kogo przyjść, kiedy zgubią drogę. Podaje Twoje imię.'],
  [p=>lastMatch(p)===false,'„Ładnie przegraliście”, mówi Neville. I naprawdę tak myśli.']],
 dorian:[
  [champion,'„Mistrzostwo”, mówi Draco tonem człowieka, który tylko stwierdza pogodę. Potem pyta o szczegóły. O wszystkie.'],
  [p=>lastMatch(p)===true,'„Wygrana to wygrana”, orzeka Draco. „Styl omówimy. Mam uwagi. Jedenaście”.'],
  [p=>lastMatch(p)===false,'„Widziałem gorsze”, mówi Draco o Twoim meczu. Zastanawia się. „Nie, chyba jednak nie”.'],
  [p=>duels(p)>=3,'Draco pyta, jak poszedł półfinał, chociaż siedział w pierwszym rzędzie i ściskał kciuki w kieszeni.'],
  [p=>breaches(p)>0,'„Szkoda, że Cię złapali”, zauważa Draco. „To amatorskie”.'],
  [p=>p.coins>=80,'„Trzymasz to w skarpecie?”, dziwi się Draco na widok Twojej sakiewki. „Ludzie mają od tego gobliny”.'],
  [p=>duels(p)===0&&seasons(p).length===0,'„Nigdzie nie startujesz”, mówi Draco. „To albo mądrość, albo strach. Jeszcze zgaduję”.']],
 warden:[
  [p=>p.dark?.uses!==undefined&&p.dark.uses>0,'Lupin pyta najpierw, jak śpisz, a dopiero potem, jak idzie nauka. Nieprzypadkowo w tej kolejności.'],
  [p=>duels(p)>=3,'„Dobrze walczysz”, mówi Lupin. „Lepiej powiem, kiedy zobaczę, że umiesz nie walczyć”.'],
  [p=>p.morals.honesty>=10,'„Mówisz prawdę także wtedy, kiedy jest droga”, mówi Lupin. „To rzadsze niż Patronus”.'],
  [p=>(lastExam(p)??0)>=70,'Lupin zostawia na Twoim sprawdzianie kostkę czekolady i ani słowa komentarza. U niego to najwyższa ocena.']],
 harry:[
  [champion,'Harry potrząsa Twoją dłonią trochę za długo. „To zostaje”, mówi. „Nawet jak wszystko inne się posypie”.'],
  [p=>lastMatch(p)===true,'„Ta końcówka!”, mówi Harry i odtwarza ją rękami, strącając cukiernicę.'],
  [p=>lastMatch(p)===false,'„Śni się?”, pyta Harry o przegrany mecz. „Mnie też się śniły. Mija w środę”.'],
  [p=>breaches(p)>0&&p.morals.compassion>=6,'„McGonagall mówi, że to było głupie”, zaczyna Harry. „Też bym tak zrobił”.'],
  [p=>p.morals.loyalty>=10,'Harry nie pyta, czy przyjdziesz. Mówi, o której.'],
  [p=>p.morals.power>=10,'„Potrzebujesz tego wszystkiego?”, pyta Harry o Twoje nowe czary. Pyta naprawdę, nie po to, żeby zganić.']],
 hermione:[
  [p=>p.flags.includes('gift-books')&&yearOf(p)<=5,'„Tobiasz oddał swój przepisany rozdział bibliotece”, mówi Hermiona. „Ktoś musiał mu kupić książki. Nie pytam kto”. Pyta wzrokiem.'],
  [p=>lastExam(p)!==null&&lastExam(p)!>=85,'„Porównałam nasze wyniki”, mówi Hermiona. „To znaczy przypadkiem. Dwa razy”. Szanuje Cię teraz trochę niebezpiecznie.'],
  [p=>lastExam(p)!==null&&lastExam(p)!<50,'Hermiona zostawia na Twoim krześle plan powtórek. W trzech kolorach. „Bez presji”, głosi czwarty.'],
  [p=>clubTally(p).solved>=6,'„Ta zagadka z klubu”, mówi Hermiona. „Też mi wyszło. Tylko później. Dużo później, prawdę mówiąc”.'],
  [p=>breaches(p)>0,'„Jest dwieście siedem punktów regulaminu”, wzdycha Hermiona. „Naprawdę akurat ten?”'],
  [p=>lastExam(p)!==null&&lastExam(p)!>=60,'„Solidnie”, mówi Hermiona o Twoim egzaminie. Myśli przy tym o trzech rzeczach, które da się poprawić. Widać.'],
  [p=>Object.keys(p.spells).length>=30,'Hermiona pyta Cię o akcent w jednym zaklęciu. Nikt przy stole nie ma odwagi tego skomentować.']],
 ron:[
  [p=>lastMatch(p)===true,'„Mówiłem im!”, woła Ron o wygranym meczu. Zakładał się o budyń. Dzieli się po połowie.'],
  [p=>lastMatch(p)===false,'„Sędzia był ślepy”, oświadcza Ron. Sędzia słyszy. Ron kłania się i zmienia temat.'],
  [p=>seasonOf(p).fan.length>=2,'Ron trzyma Ci miejsce na trybunie: trzeci rząd, środek, daleko od bębna.'],
  [p=>lastExam(p)!==null&&lastExam(p)!>=85,'„Znowu tyle?”, jęczy Ron nad Twoim świadectwem. „Hermiono, jest ich więcej!”'],
  [p=>lastExam(p)!==null&&lastExam(p)!<50,'„Witaj w klubie”, mówi Ron na wieść o egzaminie i dzieli z Tobą żabę. Klub ma dobre żaby.'],
  [p=>p.morals.loyalty>=8,'Ron dosiada się bez pytania i zaczyna od środka zdania. U Weasleyów tak się traktuje swoich.']],
 ginny:[
  [champion,'„Dobra”, mówi Ginny. „Mistrzostwo się liczy. Ale solo i tak mnie nie ograsz”.'],
  [p=>lastMatch(p)!==null,'Ginny rozrysowuje Twój ostatni mecz musztardą. Wynika z niego, że w piątym kwadransie trzeba było w lewo.'],
  [p=>duels(p)>=3,'„Następnym razem ze mną”, zapowiada Ginny po Twoich pojedynkach. Rozgrzewa nadgarstek.'],
  [p=>p.morals.cruelty>=4,'„Znałam kogoś, kto też był uprzejmy i zimny”, mówi Ginny. „Uważaj na to”.'],
  [p=>p.morals.honesty>=8,'„Lubię, że nie owijasz”, mówi Ginny. „Oszczędza czas”.']],
 fred:[
  [p=>breaches(p)>1,'„Drugi raz!”, cieszy się Fred. „Są ludzie, którzy na to pracują latami”.'],
  [p=>breaches(p)>0,'„Pierwszy wpis w kartotece”, wzdycha Fred ze wzruszeniem. „Pamiętam swój. Miałem na sobie sweter”.'],
  [p=>p.morals.law>=10,'Fred salutuje Ci na korytarzu. George prostuje mu wyimaginowany krawat. To podobno szacunek.'],
  [p=>chose(p,'y4-show:2','y2-pumpkins:0'),'„Scena Cię lubi”, ocenia Fred. „A to się rzadko zdarza komuś, kto nie jest nami”.']],
 luna:[
  [p=>p.flags.includes('gift-club')&&yearOf(p)<=6,'„Wasza szafa oddała mi parasol, zanim zaczęło padać”, mówi Luna. „To bardzo dobrze wychowana szafa”.'],
  [p=>p.morals.ambition>=10&&p.morals.compassion<5,'„Idziesz bardzo szybko”, zauważa Luna. „Czy ktoś idzie z Tobą, czy tylko za Tobą?”'],
  [p=>chose(p,'y3-ghosts:0','y4-dark:1','y6-leavers:1'),'„Sufit o Tobie opowiadał”, mówi Luna. „Dobrze. Trochę za długo, ale on tak ma”.'],
  [p=>clubTally(p).solved>=3,'„Lubisz, kiedy coś się zgadza”, mówi Luna. „To ładne. Mnie najbardziej cieszy, kiedy się nie zgadza”.'],
  [p=>lastMatch(p)===false,'„Pętle były dziś smutne, więc dobrze, że nikt im nie przeszkadzał”, mówi Luna o przegranym meczu.'],
  [p=>p.morals.honesty>=8,'„Kiedy milczysz, to też jest prawda”, mówi Luna. „Zauważyłam w listopadzie”.'],
  [()=>true,'„Masz dziś inny krok niż wczoraj”, mówi Luna. „Lewa noga coś postanowiła”.']],
 cedric:[
  [p=>p.flags.includes('gift-brooms')&&yearOf(p)<=4,'„Rezerwa lata prosto”, mówi Cedrik. „Widziałem listę nad drzwiami. Trzecie imię od góry”.'],
  [p=>lastMatch(p)===true,'„Pierwsza rzecz po gwizdku: ręka dla rywala”, mówi Cedrik o Twoim meczu. „Patrzyłem. Dobrze”.'],
  [p=>lastMatch(p)===false,'Cedrik klepie Cię po ramieniu. „Umieć przegrać to też trening. Nikt go nie lubi”.'],
  [p=>p.morals.honesty>=8,'„Wiem, że grasz czysto”, mówi Cedrik. U niego to całe zdanie.'],
  [p=>p.morals.cruelty>=4,'Cedrik jest dla Ciebie uprzejmy. Dla przyjaciół bywa mniej uprzejmy i bardziej ciepły.']],
 cho:[
  [p=>lastMatch(p)===true,'„Oglądałam przez lornetkę”, mówi Cho. „Dwa razy wstrzymałam oddech. Nie powiem kiedy”.'],
  [p=>lastMatch(p)===false,'„Po porażce trzeba zjeść coś gorącego”, mówi Cho i przesuwa Ci swoją zupę.'],
  [p=>clubTally(p).solved>=3,'„Szukam kogoś, kto umie wyjaśnić trudne rzeczy krótko”, mówi Cho i patrzy na Ciebie wyczekująco.'],
  [p=>p.morals.compassion>=8,'„Umiesz słuchać do końca”, mówi Cho. „Większość słucha do przecinka”.']],
 dumbledore:[
  [p=>repaired(p)>0,'„Błąd z zadaniem naprawczym jest o wiele ciekawszy niż brak błędów”, mówi Dumbledore i częstuje Cię dropsem.'],
  [p=>p.morals.power>=12,'Dumbledore pyta, co zrobisz z tym wszystkim, co umiesz. Czeka na odpowiedź. Długo.'],
  [p=>p.morals.sacrifice>=8,'„Proszę czasem zostawić coś dla siebie”, mówi Dumbledore. „Choćby skarpetki”.'],
  [p=>p.morals.compassion>=10,'Dumbledore zna imię każdej osoby, której pomagasz. Skąd, nie mówi. Mruga.']]
};
/** Zdanie, które ta osoba powie o Tobie dzisiaj. Świeża krzywda jest ważniejsza od każdego sukcesu. */
export function remark(p:Player,who:Acquaintance):string|null{
 const r=relationOf(p,who),hurt=hurtOf(p,who);if(hurt)return hurt;
 return LINES[who].find(([ok])=>ok(p))?.[1]??(r.trust<0?'Na razie woli mówić o pogodzie.':null);
}
/** Nauczyciele patrzą na jedno: McGonagall na regulamin, a Snape na to, czy ktoś myśli. */
export function teacherRemark(p:Player,who:'wray'|'crewe'):string{
 const n=breaches(p),score=lastExam(p);
 if(who==='wray')return n===0&&p.morals.law>=8?'„W Twojej teczce nie ma nic”, mówi McGonagall. „Proszę nie traktować tego jak wyzwania”.':repaired(p)>0?'„Szkoda była duża, a naprawa większa”, mówi McGonagall. „To właśnie wpisałam”.':n>1?'McGonagall wita Cię po nazwisku, z daleka i zapobiegawczo.':n===1?'„Jedna uwaga w roku to jeszcze temperament”, mówi McGonagall. „Dwie to już plan”.':lastMatch(p)===true?'McGonagall gratuluje Ci meczu suchym skinieniem. Potem kupuje sobie w kuchni ciastko, a tego nie robi nigdy.':'McGonagall poprawia Ci kołnierz i uznaje dzień za uporządkowany.';
 return score!==null&&score>=85?'„Wynik przyzwoity”, mówi Snape o Twoim egzaminie. W lochach mówi się o tym przez tydzień.':score!==null&&score<50?'Snape podaje Ci arkusz w dwóch palcach. „Pergamin”, mówi, „zasługiwał na lepsze życie”.':clubsBrew(p)?'„Kto myśli przed kociołkiem, nie musi myśleć po wybuchu”, mówi Snape i patrzy na Ciebie bez obrzydzenia.':n>1?'„Powtarzasz się”, stwierdza Snape. „To jedyny regularny element Twojej nauki”.':'Snape nie mówi o Tobie nic. Inni mu zazdroszczą.';
}
const clubsBrew=(p:Player)=>(clubTally(p).by.brew??0)>=3;
