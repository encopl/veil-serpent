/** Cztery historie domów od 1.9.0: po dwie sceny rocznie w latach II–VII. Każda decyzja ma obrońców po obu stronach. */
import {ASTER_SCENES} from './houseAster';
import {pick,prefect} from './houseKit';
import {SOL_SCENES} from './houseSol';
import {THORN_SCENES} from './houseThorn';
import {VEYR_SCENES} from './houseVeyr';
import type {Player} from './engine';
import type {TermScene} from './secondTerm';
import {monthOpen} from './year';
const duty=(year:5|6|7,month:number,location:TermScene['location'],title:string,text:string,...choices:TermScene['choices'][number][]):TermScene=>({kind:'event',year,location,title,when:(p:Player)=>prefect(p)&&monthOpen(p,month,year),text,choices});
/** Obowiązki prefekta. Nie ma w nich wyboru „nie widzę” ani żadnej premii do walki. */
export const DUTY_SCENES={
 'pre5-night':duty(5,6,'hall','Pierwszy obchód','Pierwszy samodzielny obchód. Odznaka świeci w ciemności, czego nikt nie uprzedził. Za posągiem siedzi troje pierwszorocznych z latarnią i kociołkiem. Gotują budyń. „Nas tu nie ma”, mówi najodważniejszy. Z odznaką na piersi nie da się tego nie zobaczyć. Filch jest dwa korytarze dalej i już węszy, bo budyń się przypala.',
  pick('Odprowadź ich i odejmij po punkcie','Tak, jak mówi regulamin','Idą gęsiego. „Tylko po jednym?”, upewnia się ostatni. „Po jednym”. Rano mówią wszystkim, że masz serce. Wieczorem, że nie masz litości. Obie wersje są przekazywane z dumą.',{xp:18,moral:[['law',2]]}),
  pick('Weź winę za budyń na siebie','Punkty zejdą Tobie','„Prefekt z kociołkiem”, mówi Filch rozmarzonym głosem. Traci na tym cały dom i Ty najbardziej. Troje pierwszorocznych do końca roku myje Twój kociołek, chociaż to był ich.',{xp:18,points:-4,moral:[['sacrifice',2]]}),
  pick('Każ im to dokończyć w kuchni','Budynie gotuje się pod dachem','Skrzaty są zachwycone i natychmiast krytykują proporcje. O północy powstaje kółko budyniowe, jedyne w szkole, które ma zgodę prefekta, Zgredka i nikogo więcej.',{xp:18,moral:[['compassion',1],['loyalty',1]]})),
 'pre6-friend':duty(6,2,'dorm','Przyjaciel w szafie','Ktoś z Twojego roku, z kim dzielisz notatki od pięciu lat, ma w szafie skrzynkę zakazanych eliksirów na sen. Bierze po jednym co noc. „Nie widzisz tego”, mówi. Potem patrzy na odznakę. „No tak. Widzisz”. W jego głosie nie ma złości i to utrudnia sprawę.',
  pick('Zanieś skrzynkę pani Pomfrey','I poproś, żeby pytała jego, nie Ciebie','Przez tydzień się do Ciebie nie odzywa. W kolejny poniedziałek kładzie Ci na książce notatki, z całego tygodnia, z marginesami. „Śpię”, mówi. „Źle, ale sam”.',{xp:22,moral:[['law',1],['compassion',1]]}),
  pick('Idźcie do niej razem, dziś','Bez raportu, ale nie jutro','Trzyma Cię za rękaw przez całe schody. Pomfrey patrzy na skrzynkę, na niego i na odznakę. „Raport?”, pyta. „Nie widziałam żadnego”, odpowiada sama sobie i stawia wodę na herbatę.',{xp:22,moral:[['loyalty',2]]}),
  pick('Odpnij odznakę i dopiero rozmawiaj','Potem przypniesz ją z powrotem','Kładziesz ją na stole blaszką w dół. „Teraz pytam ja”, mówisz. Rozmawiacie do rana. Rano ją przypinasz i idziecie do skrzydła szpitalnego. „To ciężkie”, zauważa, ważąc ją w dłoni. „Tak”.',{xp:22,moral:[['honesty',1],['compassion',1]]})),
 'pre6-rule':duty(6,7,'court','Zakaz z góry','Nowe zarządzenie Rady: prefekci mają spisywać, kto po zmroku rozmawia w grupach większych niż trzy osoby. Bez nazwisk uczniów szkoła straci fundusz na opał. Na dziedzińcu stoi grupa ośmiu osób i śmieje się z czegoś. Jedna z nich macha do Ciebie. Masz formularz i ostre pióro.',
  pick('Spisz ich. I siebie na pierwszym miejscu','To też jest grupa','Lista jest pełna: Ty, McGonagall, Zgredek, dwa duchy, kałamarnica. Do piątku podpisuje się cała szkoła. Rada dostaje księgę, której nie da się użyć. Opał przychodzi, bo ktoś nie chce tego czytać dwa razy.',{xp:22,moral:[['honesty',1],['sacrifice',1]]}),
  pick('Rozdziel ich na trójki','Regulamin mówi „większych niż trzy”','Trójka, trójka i dwójka stoją metr od siebie i rozmawiają dalej, tylko głośniej. „Wszystko zgodnie z przepisem”, raportujesz. Snape czyta to i coś mu się robi z kącikiem ust.',{xp:22,moral:[['law',2]]}),
  pick('Oddaj formularz pusty, osobiście','I powiedz dlaczego','Urzędnik wzdycha. „To się kończy zdjęciem odznaki”, zaczyna. „Wiem”. Odznaka zostaje, bo podanie o jej zdjęcie wymaga trzech prefektów, a dwoje pozostałych zgubiło pióra.',{xp:22,moral:[['power',1],['honesty',1]]})),
 'pre7-last':duty(7,4,'hall','Kto ją weźmie po Tobie','Pod koniec stycznia piątoklasista zatrzymuje Cię na schodach. Dostał kopertę do owsianki i nie wie, czy ją otworzyć. „Czy to się opłaca?”, pyta. Myślisz o budyniu, o skrzynce w szafie, o formularzu. O tym, że od dwóch lat nie zdarzyło Ci się niczego nie zauważyć.',
  pick('„Nie. Weź ją”','Bez wyjaśnień','Patrzy na Ciebie, na kopertę i znowu na Ciebie. „To nie ma sensu”, mówi. „Wiem”. Otwiera. Odznaka błyszczy, a on robi dokładnie tę minę, którą zrobiło się nad tamtą miską.',{xp:24,moral:[['honesty',1],['sacrifice',1]]}),
  pick('„Zapytaj, czy umiesz widzieć i zostać”','Reszta się nauczy','„Widzieć co?”, pyta. „Wszystko”. Długo milczy. „A zostać?” „To trudniejsze”. Chowa kopertę do kieszeni i mówi, że odpowie jutro. Myślisz, że już samo to jest dobrą odpowiedzią.',{xp:24,moral:[['compassion',1],['law',1]]}),
  pick('„Możesz odmówić. Nikt Cię nie zapisze”','Też trzeba to komuś powiedzieć','Oddycha tak głęboko, że słychać. „Myślałem, że nie wolno”, mówi. Oddaje kopertę sowie. Wieczorem i tak odprowadza dwoje zagubionych pierwszorocznych do wieży, bez odznaki.',{xp:24,moral:[['loyalty',1],['compassion',1]]}))
} as const;
export const HOUSE_SCENES={...THORN_SCENES,...VEYR_SCENES,...ASTER_SCENES,...SOL_SCENES,...DUTY_SCENES} as const;
