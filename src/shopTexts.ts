/** Teksty sklepów w Hogsmeade (2.7.0). Czas teraźniejszy, bo gracz nie ma płci. Identyfikatory trafiają do zapisów. */
import type {Acquaintance} from './social';
/** Towary na prezent. Sklep: miodowy albo żartów. */
export const GOODS={
 quill:{shop:'honey',name:'Cukrowe pióro',price:4,desc:'Wygląda jak do pisania. Można je ssać na lekcji i udawać, że się myśli.'},
 beans:{shop:'honey',name:'Fasolki wszystkich smaków',price:4,desc:'Naprawdę wszystkich. Sprzedawca radzi omijać szare.'},
 choco:{shop:'honey',name:'Tabliczka czekolady',price:5,desc:'Gruba, gorzka, zawinięta w zwykły papier. Pomaga na więcej, niż mówi etykieta.'},
 lemon:{shop:'honey',name:'Cytrynowe dropsy',price:4,desc:'Mugolska receptura, blaszane pudełko. Kwaśne dokładnie przez trzy sekundy.'},
 soap:{shop:'joke',name:'Mydło z żabim skrzekiem',price:6,desc:'Pachnie świeżością. Potem zaczyna się ruszać.'},
 cup:{shop:'joke',name:'Gryząca filiżanka',price:7,desc:'Porcelana w róże. Zęby ma drobne, ale zdecydowane.'},
 yoyo:{shop:'joke',name:'Wrzeszczące jo-jo',price:5,desc:'W zamku zakazane. Im lepsza sztuczka, tym głośniej.'}
} as const;
export type GoodId=keyof typeof GOODS;
export const BOMB_TEXT={name:'Łajnobomba',desc:'Na nocny spacer: Filch biegnie do zapachu, a korytarz na chwilę pustoszeje. Jedna na noc.',used:'Filch już biegnie. Lepiej nie stać w tym miejscu.'};
/** Karty z Czekoladowych Żab, w stałej kolejności. */
export const CARDS=[
 {id:'dumbledore',name:'Albus Dumbledore',text:'Dyrektor Hogwartu. Lubi muzykę kameralną i kręgle. Mruga z karty i wychodzi z ramki, bo ma dużo zajęć.'},
 {id:'merlin',name:'Merlin',text:'Najsłynniejszy czarodziej wszech czasów. Portret poprawia brodę za każdym razem, gdy ktoś na niego patrzy.'},
 {id:'hengist',name:'Hengist z Woodcroft',text:'Uciekał przed mugolami i założył Hogsmeade. Podobno dzisiejsze Trzy Miotły to jego dawny dom.'},
 {id:'grunnion',name:'Alberyk Grunnion',text:'Wynalazca łajnobomby. Na karcie stoi sam, a tło jest lekko zielone.'},
 {id:'circe',name:'Kirke',text:'Mieszkała na wyspie i zamieniała zbłąkanych żeglarzy w świnie. Spogląda na Ciebie, jakby coś rozważała.'},
 {id:'morgana',name:'Morgana',text:'Królowa, uzdrowicielka i nieprzyjaciółka Merlina. Lepiej nie trzymać tych dwóch kart obok siebie.'},
 {id:'paracelsus',name:'Paracelsus',text:'Lekarz i alchemik. Jego popiersie stoi w Hogwarcie i bywa używane do straszenia pierwszorocznych.'},
 {id:'wendelin',name:'Wendelina Dziwaczna',text:'Tak lubiła łaskotanie płomieni, że dała się spalić na stosie czterdzieści siedem razy. Zawsze w innym przebraniu.'},
 {id:'ptolemy',name:'Ptolemeusz',text:'Rysował mapy nieba, gdy inni jeszcze liczyli palce. Gwiazdy na karcie przesuwają się naprawdę.'},
 {id:'cliodna',name:'Kliodna',text:'Druidka, która umiała zmieniać się w ptaka. Ramka bywa pusta, a w środku zostaje jedno piórko.'},
 {id:'agrippa',name:'Agrypa',text:'Pisał o magii tak wyraźnie, że mugole wsadzili go do więzienia. Ta karta długo uchodziła za najrzadszą.'},
 {id:'bott',name:'Bertie Bott',text:'Chciał zrobić zwykłe cukierki. Ktoś wrzucił do kotła brudną skarpetkę i tak powstało wszystko inne.'}
] as const;
export const ALL_CARDS='To ostatnia brakująca karta. Cały komplet kłania się jednocześnie, tylko Morgana odwraca wzrok od Merlina.';
/** Do kogo można wysłać paczkę. `hint` podpowiada ulubioną rzecz, `best` i `fine` to odpowiedzi. */
export const PARCELS:Record<Acquaintance,{like:GoodId;hint:string;best:string;fine:string}>={
 mira:{like:'choco',hint:'Po każdej lekcji eliksirów potrzebuje czegoś prostego i ciepłego w smaku.',best:'„Zjadłem połowę, a druga połowa czeka na dzień po eliksirach. Dziękuję, że pamiętasz”.',fine:'„Dziękuję! Ropucha też się ucieszyła. Chyba. Trudno powiedzieć”.'},
 dorian:{like:'cup',hint:'Słodycze dostaje z domu co tydzień. Brakuje mu czegoś, co można podsunąć wrogowi.',best:'„Goyle pije z niej od rana i jeszcze nie zauważył. Niech będzie, to udany prezent”.',fine:'„Matka przysyła lepsze. Ale ta doszła bez liściku z pouczeniem”.'},
 warden:{like:'choco',hint:'Wierzy, że na większość złych dni jest jedno lekarstwo i że łamie się je na kostki.',best:'„Trafny wybór lekarstwa. Jedną kostkę odkładam dla następnej osoby, która będzie jej potrzebować”.',fine:'„Dziękuję za pamięć. Takie przesyłki to w pokoju nauczycielskim rzadkość”.'},
 harry:{like:'yoyo',hint:'Od rana wszyscy mówią przy nim szeptem. Ma już dość ciszy.',best:'„Cała wieża wie, że je dostałem. Percy też. Najlepszy hałas od tygodnia”.',fine:'„Dzięki! Hedwiga dziobnęła pierwsza, więc uznaję, że jest bezpieczne”.'},
 hermione:{like:'quill',hint:'Rodzice są dentystami, ale na długiej lekcji liczy się coś, czego nauczyciel nie zauważy.',best:'„To nieuczciwe wobec zasad i bardzo praktyczne. Starczyło na całą Historię Magii”.',fine:'„Miło z Twojej strony. Sprawdziłam skład, prawie wszystko jest jadalne”.'},
 ron:{like:'beans',hint:'Lubi prezenty, przy których można się założyć, kto pierwszy trafi źle.',best:'„Trafiłem tost, truskawkę i coś, o czym nie będę pisał. Fred przegrał dwa sykle”.',fine:'„O, dla mnie? Sam? Bez dzielenia na siedmioro? Dzięki!”'},
 ginny:{like:'yoyo',hint:'Ma sześciu starszych braci i postanawia być od nich głośniejsza.',best:'„Trzy sztuczki w jeden wieczór, a Ron śpi z poduszką na głowie. Cudo”.',fine:'„Dziękuję! Schowałam przed bliźniakami, czyli mam jakieś dwie godziny”.'},
 fred:{like:'soap',hint:'Szuka czegoś do łazienki prefektów. Czysto naukowo.',best:'„Percy mył ręce cztery razy. Za każdym razem było gorzej. Jesteś w rodzinie”.',fine:'„Zjemy, rozłożymy na części albo odsprzedamy. W tej kolejności. Dzięki!”'},
 luna:{like:'beans',hint:'Uważa, że smak powinien być niespodzianką, także dla siebie samego.',best:'„Jedna smakowała jak wtorek. Zachowałam drugą taką samą, na środę”.',fine:'„Ładnie, że sowa wybrała właśnie mnie. To na pewno był też trochę jej pomysł”.'},
 cedric:{like:'quill',hint:'Siedzi nad esejami do późna i nie wypada mu jeść w bibliotece.',best:'„Pani Pince pochwaliła mnie za skupienie. Nie miałem serca wyprowadzać jej z błędu”.',fine:'„Dzięki, podzieliłem się z drużyną. Pytali, kto ma taki gest”.'},
 cho:{like:'lemon',hint:'Przed lotem nie je nic ciężkiego. Najlepiej coś małego, kwaśnego i w pudełku, które nie otworzy się w powietrzu.',best:'„Pudełko przeżyło dwa nurkowania, a mnie przeszły nerwy. Trafione”.',fine:'„Jaki miły początek dnia! Zostawiam na po meczu”.'},
 dumbledore:{like:'lemon',hint:'Ma słabość do pewnego mugolskiego przysmaku i nazywa nim nawet hasła.',best:'„Od lat dostaję książki, a nikt nie pyta, co naprawdę lubię. Serdecznie dziękuję”.',fine:'„Zawsze powtarzam, że niespodzianka jest częścią smaku. Serdecznie dziękuję”.'}
};
