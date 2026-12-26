/** Zamówienia na eliksiry. Każde płaci raz i czeka bez terminu. Za darmo zyskujesz relację, a za sykle uczciwą cenę. */
import type {Moral} from './data';
import type {Relation} from './engine';
import type {PotionId} from './craft';
import type {Acquaintance} from './social';
export type OrderEffects={rel?:readonly (readonly [Acquaintance,keyof Relation,number])[];moral?:readonly (readonly [Moral,number])[]};
export type Order={id:string;who:Acquaintance;title:string;text:string;potion:PotionId;n:number;pay:number;monthFrom:number;paid:OrderEffects&{result:string};gift:OrderEffects&{label:string;result:string}};
export const ORDERS=[
 {id:'ron-tonic',who:'ron',title:'Trening bez śniadania',monthFrom:0,potion:'tonic',n:1,pay:7,
  text:'Ron zaspał na śniadanie, a za godzinę ma latać. „Mam siedem sykli i pół kanapki. Kanapki nie oddam”.',
  paid:{result:'Ron odlicza monety dwa razy, bo jedna jest z czekolady. Dokłada prawdziwą i wypija napój jednym haustem.',rel:[['ron','respect',1]]},
  gift:{label:'Zatrzymaj sykle, Ron',result:'„Na pewno?” Ron chowa monety tak szybko, jakby mogły się rozmyślić. Wieczorem na Twoim krześle leży pół kanapki.',rel:[['ron','trust',2]]}},
 {id:'neville-boils',who:'mira',title:'Pokrzywa odwetu',monthFrom:1,potion:'boils',n:1,pay:9,
  text:'Neville ma ręce w czerwonych bąblach. Mówi, że to pokrzywa. Potem mówi, że pokrzywę ktoś wsunął mu do rękawic.',
  paid:{result:'Neville płaci bez słowa i od razu smaruje dłonie. „Dobry”, mówi zaskoczony. „Snape by się przyczepił do koloru”.',rel:[['mira','respect',1]]},
  gift:{label:'Podaruj i zapytaj, kto to zrobił',result:'Neville długo zakręca słoik. „Wiem kto. Jeszcze nie wiem, czy chcę, żeby ktoś jeszcze wiedział”. Zostaje z Tobą do końca przerwy.',rel:[['mira','trust',2]],moral:[['compassion',1]]}},
 {id:'fred-boils',who:'fred',title:'Towar testowy',monthFrom:2,potion:'boils',n:2,pay:16,
  text:'Fred i George otwierają kram z żartami w schowku na miotły. „Potrzebujemy leku. Najpierw leku, potem choroby. Widzisz? Jesteśmy odpowiedzialni”.',
  paid:{result:'Fred płaci z puszki z napisem „Fundusz przeprosin”. Puszka jest zaskakująco ciężka.',rel:[['fred','respect',2]]},
  gift:{label:'Za darmo, ale lek leży na wierzchu',result:'Fred stawia słoiki na samym środku lady i dopisuje na szyldzie: „Najpierw przeczytaj”. George twierdzi, że to psuje zabawę, ale nie zdejmuje napisu.',rel:[['fred','trust',2]],moral:[['compassion',1]]}},
 {id:'cedric-wiggen',who:'cedric',title:'Upadek z ośmiu metrów',monthFrom:2,potion:'wiggen',n:1,pay:13,
  text:'Szukający Hufflepuffu spadł z miotły. Pani Pomfrey ma pełne ręce, więc Cedrik pyta po kolei wszystkich, którzy umieją coś uwarzyć.',
  paid:{result:'Cedrik płaci od razu i prosi o etykietę z datą. „Żeby pani Pomfrey nie pomyślała, że coś przed nią ukrywamy”.',rel:[['cedric','respect',2]]},
  gift:{label:'Oddaj, to nie jest zakup',result:'Cedrik zapisuje Twoje imię na kartce. Tydzień później szukający stoi przed Tobą z tą kartką, na obu nogach.',rel:[['cedric','trust',2]],moral:[['compassion',1]]}},
 {id:'hermione-wit',who:'hermione',title:'Trzynaście zwojów',monthFrom:3,potion:'wit',n:1,pay:13,
  text:'Hermiona ma do napisania trzynaście zwojów i podkrążone oczy. „To nie jest oszustwo. Sprawdziłam regulamin. Dwa razy”.',
  paid:{result:'Hermiona płaci i prosi o listę składników. Oddaje ją po godzinie z jedną poprawką. Poprawka jest słuszna.',rel:[['hermione','respect',2]]},
  gift:{label:'W zamian dziś wcześniej się położy',result:'Negocjuje przez kwadrans. Staje na jedenastej. O jedenastej w pokoju wspólnym Gryffindoru gaśnie jedna świeca i Ron nie może w to uwierzyć.',rel:[['hermione','trust',2]],moral:[['compassion',1]]}},
 {id:'draco-wit',who:'dorian',title:'Dyskretna dostawa',monthFrom:3,potion:'wit',n:2,pay:30,
  text:'Draco kładzie na stole dwa razy więcej, niż trzeba. „Połowa jest za eliksir. Druga połowa za to, że nikt się nie dowie, po co mi”.',
  paid:{result:'Bierzesz całość. Draco kiwa głową, jakby właśnie sprawdził coś, co i tak wiedział. Milczenie ma u Ciebie cenę i on ją teraz zna.',rel:[['dorian','respect',2]],moral:[['ambition',1]]},
  gift:{label:'Oddaj obie połowy. Milczysz za darmo',result:'Draco patrzy na monety, potem na Ciebie. „Nikt nie robi niczego za darmo”. Zostawia je na stole i wraca po nie dopiero, gdy nikogo nie ma.',rel:[['dorian','trust',3]],moral:[['honesty',1]]}},
 {id:'luna-calm',who:'luna',title:'Coś dla lunatyków',monthFrom:4,potion:'calm',n:1,pay:16,
  text:'Luna prosi o Eliksir Spokoju. Nie dla siebie. „Portret na trzecim piętrze krzyczy przez sen. Myślałam, że można by mu pomalować filiżankę”.',
  paid:{result:'Luna płaci szesnastoma syklami i guzikiem. Guzik jest za to, że nie było śmiechu.',rel:[['luna','respect',1],['luna','trust',1]]},
  gift:{label:'Pójdź z Luną malować filiżankę',result:'Farba zmieszana z eliksirem schnie na srebrno. Portret podnosi nową filiżankę, wącha i po raz pierwszy od lat zasypia bez dźwięku.',rel:[['luna','trust',3]]}},
 {id:'harry-calm',who:'harry',title:'Zanim zrobi się zimno',monthFrom:4,potion:'calm',n:1,pay:16,
  text:'Harry pyta, czy Eliksir Spokoju działa na zimno. Na takie, które przychodzi od środka. Potem mówi, że pyta dla kolegi.',
  paid:{result:'„Kolega dziękuje”, mówi Harry i płaci odliczoną kwotą. Przy drzwiach odwraca się jeszcze, ale niczego nie dodaje.',rel:[['harry','respect',1]]},
  gift:{label:'Powiedz, że kolega może przyjść',result:'Harry obraca fiolkę w palcach. „Powiem mu”. Siada obok i milczy razem z Tobą. Kolega nie przychodzi i nikogo to nie dziwi.',rel:[['harry','trust',3]],moral:[['compassion',1]]}},
 {id:'cho-vigor',who:'cho',title:'Ostatni mecz sezonu',monthFrom:5,potion:'vigor',n:2,pay:32,
  text:'Cho chce dwóch porcji Eliksiru Wzmacniającego przed meczem z Gryffindorem. „Regulamin zabrania w trakcie. O przed nie mówi nic”.',
  paid:{result:'Krukoni wygrywają o włos. Cho płaci i nie patrzy Ci w oczy tak długo, jak zwykle.',rel:[['cho','respect',2]],moral:[['law',-1]]},
  gift:{label:'Oddaj po meczu, na siniaki',result:'Cho milczy, a potem się śmieje. Krukoni przegrywają o włos. Po meczu obie porcje trafiają do obrońców, po jednej na drużynę.',rel:[['cho','trust',2],['cho','respect',1]],moral:[['honesty',1]]}},
 {id:'ginny-vigor',who:'ginny',title:'Miotła starsza od Billa',monthFrom:5,potion:'vigor',n:1,pay:15,
  text:'Ginny ćwiczy nocami na miotle, która skręca tylko w lewo. „Nie mów Ronowi. Powie mamie, że się przepracowuję, a potem sam weźmie miotłę”.',
  paid:{result:'Ginny płaci oszczędnościami z trzech urodzin. Liczy na głos, z dumą. To pierwsza rzecz, którą kupuje sobie sama.',rel:[['ginny','respect',2]]},
  gift:{label:'Podaruj i popilnuj drzwi',result:'Stoisz na czatach przez godzinę. Miotła skręca w lewo czterdzieści razy. Za czterdziestym pierwszym razem skręca w prawo i słychać to w całym zamku.',rel:[['ginny','trust',3]]}},
 {id:'fred-sleep',who:'fred',title:'Noc bez Filcha',monthFrom:6,potion:'sleep',n:1,pay:26,
  text:'Fred nie owija w bawełnę. Jedna porcja w herbacie Filcha i korytarze są puste do rana. „Wyśpi się. Właściwie to dobry uczynek”.',
  paid:{result:'Filch budzi się o dziesiątej, wypoczęty i przerażony. Pani Norris przez cały dzień nie odchodzi od jego nogi. Fred przynosi pieniądze i nie żartuje.',rel:[['fred','respect',2]],moral:[['law',-2],['honesty',-1]]},
  gift:{label:'Daj porcję Filchowi. Otwarcie',result:'Filch wącha fiolkę, wietrzy podstęp i chowa ją do szuflady. Następnego dnia szuflada jest pusta, a on pierwszy raz mówi komuś „dzień dobry”. Fred nazywa to najlepszym żartem roku.',rel:[['fred','trust',1]],moral:[['compassion',2]]}},
 {id:'dumbledore-sleep',who:'dumbledore',title:'Sen bez pukania',monthFrom:7,potion:'sleep',n:1,pay:24,
  text:'Dyrektor staje przy kramie jak każdy klient. „Podobno ostatnio źle sypiam. Podobno słychać wtedy pukanie. Słyszysz je czasem i Ty?”',
  paid:{result:'Dumbledore płaci odliczonymi syklami i dokłada dropsa. „Za milczenie nie dopłacam. Mam nadzieję, że nigdy nie będzie na sprzedaż”.',rel:[['dumbledore','respect',2]]},
  gift:{label:'Powiedz prawdę o tym, co słyszysz',result:'Dyrektor słucha do końca i o nic nie dopytuje. Fiolkę odsuwa w Twoją stronę. „Myślę, że dziś przyda się bardziej Tobie. Ja już wiem, że nie śnię”.',rel:[['dumbledore','trust',3]],moral:[['honesty',1]]}}
] as const satisfies readonly Order[];
export type OrderId=typeof ORDERS[number]['id'];
