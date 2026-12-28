import type {SpellId} from './data';
import type {IngredientId} from './craft';
import type {Acquaintance} from './social';
/** Bez `gain` wieczór niczego nie daje i gra mówi o tym przed wyborem. `hint` przypomina krok otwartego questa. */
export type Gain='trust'|'hint'|{spell:SpellId}|{item:IngredientId};
export type Evening={title:string;text:string;gain?:Gain};
export type Host={name:string;who:Acquaintance|null;desc:string;scenes:readonly [Evening,Evening,Evening,Evening]};
export const HOST_IDS=['ron','mira','hermione','harry','dorian','hagrid','luna','ginny','house'] as const;
export type HostId=typeof HOST_IDS[number];
/** Kolejność miejsc i scen jest stała: zapis pamięta tylko, ile wieczorów z daną osobą już było. */
export const EVENINGS:Record<HostId,Host>={
 ron:{name:'Ron',who:'ron',desc:'Szachy i resztki z kolacji',scenes:[
  {title:'Skoczek ma katar',text:'Skoczek Rona kicha przed każdym ruchem i zdradza, dokąd pójdzie. Ron udaje, że tego nie słyszy. Przegrywa w dwudziestu ruchach i stawia Ci kanapkę. „Na zdrowie”, mówi do figury.',gain:'trust'},
  {title:'Partia bez hetmanów',text:'Hetmany się pokłóciły i siedzą na parapecie, każdy na swoim końcu. Bez nich pionki nagle są ważne. „Tak powinno być zawsze”, stwierdza Ron, a potem patrzy na swój sweter po bracie i milknie. „No, prawie zawsze”.'},
  {title:'Najgorszy ruch świata',text:'Ron pokazuje Ci partię, którą przegrał jako siedmiolatek z Percym. Zapisał ją co do ruchu. Szukacie razem błędu i znajdujecie go w ruchu trzecim. „Tyle lat myślałem, że w ostatnim”, mówi.',gain:'hint'},
  {title:'Remis',text:'Gracie do pierwszej w nocy. Na planszy zostają dwa króle. Figury proszą o ławeczkę i Ron robi ją z pudełka po fasolkach. Siedzą obok siebie i patrzą w kominek. Wy też.'}]},
 mira:{name:'Neville',who:'mira',desc:'Doniczki na parapecie',scenes:[
  {title:'Przesadzanie po cichu',text:'Najpierw trzeba przeprosić, potem podważyć, na końcu pochwalić. Neville szepcze to tak samo do każdej doniczki. Przy ostatniej jest już trochę zachrypnięty, więc chwalisz ją za niego.',gain:'trust'},
  {title:'Doniczka bez podpisu',text:'Od miesiąca coś w niej rośnie i Neville nie wie co. „Mógłbym sprawdzić w atlasie”, mówi. „Ale ona jeszcze nie zdecydowała, czym chce być”. Siedzicie i nie sprawdzacie.'},
  {title:'Listki na zapas',text:'Obrywacie zeschłe liście i odkładacie dobre do papierowych torebek. Neville podpisuje je datą i pogodą. Jedną wsuwa Ci do kieszeni. „Pochmurno, ale z przejaśnieniem”, czytasz.',gain:{item:'dittany'}},
  {title:'Zdjęcie na dnie skrzynki',text:'Pod cebulkami leży stara fotografia dwojga młodych ludzi. Neville nic nie mówi, a Ty nie pytasz. Po chwili przysuwa ją do światła, żeby było ich lepiej widać. „Lubili pelargonie”, mówi.'}]},
 hermione:{name:'Hermiona',who:'hermione',desc:'Biblioteka pokoju wspólnego',scenes:[
  {title:'Książka czytana dla przyjemności',text:'Hermiona pokazuje Ci ją dopiero, kiedy wszyscy wyjdą. Romans z wampirem, czwarty tom. „Ma bardzo rzetelne przypisy”, broni się. Czytacie na głos, z podziałem na role. Wampir ma chrypkę.',gain:'trust'},
  {title:'Lista rzeczy na później',text:'Na liście jest osiemdziesiąt punktów. Hermiona prosi, żeby skreślić jeden. Wybierasz „nauczyć się odpoczywać”. „Przecież to najważniejszy!”, protestuje. „Właśnie”, odpowiadasz. „Nie da się go zrobić z listy”.'},
  {title:'Porządek w notatkach',text:'Rozkładacie na dywanie wszystkie Twoje kartki i układacie je od nowa. Hermiona nie poprawia ani jednego słowa, chociaż widać, ile ją to kosztuje. Na koniec stuka w jedną z nich palcem. „Tu jest coś niedokończonego”.',gain:'hint'},
  {title:'Co powiedziała tiara',text:'„Rozważała Ravenclaw”, mówi Hermiona w ciemnym pokoju. „Zapytałam, czy tam trzeba być miłą”. Milczy chwilę. „Nie wiem, czemu o to zapytałam. Miałam jedenaście lat i nikogo tu nie znałam”.'}]},
 harry:{name:'Harry',who:'harry',desc:'Trening po zmroku',scenes:[
  {title:'Rozbrajanie poduszek',text:'Ustawiacie cztery poduszki i rozbrajacie je na zmianę. Trzecia jest uparta. Harry pokazuje Ci, jak nie patrzeć na różdżkę, tylko na to, co za nią. Pióra zbieracie do północy.',gain:{spell:'bind'}},
  {title:'Schowek pod schodami',text:'Harry pomaga skrzatom przestawić miotły i zatrzymuje się w progu schowka. „Nie jest taki mały, jak pamiętałem”, mówi. „Albo pamiętam inny”. Zamyka drzwi bardzo delikatnie.'},
  {title:'Trzy okrążenia wokół wieży',text:'Biegniecie, bo Harry nie umie dziś siedzieć. Przy trzecim okrążeniu zaczyna mówić, urywanymi zdaniami, w rytmie kroków. Przy czwartym, którego miało nie być, już tylko się śmieje.',gain:'trust'},
  {title:'Lista gości',text:'Harry prosi, żeby wymienić po kolei wszystkich, którzy przyszliby na jego urodziny. Wychodzi trzydzieści jeden osób i hipogryf. „Kiedyś wychodziło zero”, mówi. Liczy jeszcze raz, dla przyjemności.'}]},
 dorian:{name:'Draco',who:'dorian',desc:'Wysepka i dwa krzesła',scenes:[
  {title:'Zasady dobrego wychowania',text:'Draco uczy Cię, którym widelcem je się ślimaki. Nie macie ślimaków, więc ćwiczycie na żelkach. „Mój ojciec zemdlałby”, stwierdza z satysfakcją i je żelka widelcem do deserów.',gain:'trust'},
  {title:'Fałszywa nuta',text:'W pustej sali stoi pianino. Draco gra coś trudnego i zatrzymuje się zawsze w tym samym takcie. „Tu matka mówiła: jeszcze raz”, wyjaśnia. Gra dalej z błędem. Brzmi lepiej.'},
  {title:'Pojedynek na wykałaczki',text:'Parada, wypad, parada. Draco udziela Ci lekcji z miną arcymistrza i wykałaczką w dwóch palcach. Zasłona, którą pokazuje, jest prawdziwa. Wykałaczka mniej.',gain:{spell:'ward'}},
  {title:'Herbata bez cukru',text:'„Zawsze piłem ze śmietanką”, mówi Draco. „Bo tak się u nas pije. W zeszłym tygodniu przyszło mi do głowy, że jej nie lubię”. Pije gorącą, gorzką, i krzywi się. Po chwili dolewa sobie drugą.'}]},
 hagrid:{name:'Hagrid',who:null,desc:'Chatka, kocioł i pies',scenes:[
  {title:'Kieł pilnuje ciasta',text:'Ciasto stoi na stole, Kieł przed ciastem, a przed Kłem Ty. Hagrid wyszedł „na minutę”. Po godzinie macie z psem umowę: nikt nic nie widział. Hagrid wraca i kroi po równo na trzy.'},
  {title:'Kolce do szczotki',text:'Hagrid czesze coś kolczastego za przepierzeniem i podaje Ci garść po garści. „Nie pytaj co”, prosi. „Bo musiałbym powiedzieć, a obiecałem Dumbledore’owi”. Zza przepierzenia dobiega mruczenie.',gain:{item:'quills'}},
  {title:'Różowa parasolka',text:'Hagrid pokazuje Ci, jak z kominka robi się bezpieczny ogień: mały, okrągły, taki, przy którym można spać. Sam nie powinien, więc robisz to Ty. „O właśnie tak”, szepcze. „Mój ojciec też tak umiał”.',gain:{spell:'flame'}},
  {title:'Album',text:'W albumie są smoki, pająki, trzygłowy szczeniak i Twoja grupa z pierwszego dnia, mokra po przeprawie przez jezioro. Ktoś na zdjęciu kicha. „Najlepszy rocznik”, mówi Hagrid. Podobno mówi tak o każdym, ale dziś nie sprawdzacie.'}]},
 luna:{name:'Luna',who:'luna',desc:'Dach, koc i rzeczy niewidoczne',scenes:[
  {title:'Liczenie tego, czego nie ma',text:'Luna liczy przerwy między gwiazdami. „Wszyscy liczą gwiazdy”, tłumaczy. „A im jest przykro, że nikt nie zauważa miejsca”. Dochodzicie do dwustu. Miejsca naprawdę jest bardzo dużo.'},
  {title:'Buty na sznurku',text:'Ktoś znowu schował Lunie buty. Szukacie ich jak skarbu, z mapą i światłem na końcu różdżki. Wiszą pod sufitem na trzecim piętrze. „Zobacz, jak daleko zaszły beze mnie”, mówi Luna.',gain:{spell:'light'}},
  {title:'Sufit w dormitorium',text:'Luna maluje portrety przyjaciół i nie umie skończyć ostatniego. Prosi, żeby usiąść bokiem. Po godzinie odkłada pędzel. „Teraz dobrze”, mówi. „Wyglądasz jak ktoś, kto zaraz coś powie”.',gain:'trust'},
  {title:'Pytanie, którego nikt nie zadał',text:'„Jaki był Twój najlepszy zwykły dzień?”, pyta Luna. Trzeba długo myśleć. Najlepszy zwykły dzień to wcale nie jest łatwa sprawa. Kiedy wreszcie odpowiadasz, kiwa głową, jakby go pamiętała.'}]},
 ginny:{name:'Ginny',who:'ginny',desc:'Głośno i bez litości',scenes:[
  {title:'Upiorogacek dla początkujących',text:'Ginny ćwiczy klątwę na dyni. Dynia ma już skrzydła z nosa, chociaż nie miała nosa. „To jest precyzja”, wyjaśnia Ginny. Uczysz się głównie tego, żeby stać za nią, a nie przed nią.',gain:'trust'},
  {title:'Sześciu braci',text:'„Pierwszy zabrał mi miotłę, drugi nauczył, jak ją odebrać”, wylicza Ginny. Przy szóstym zaczyna się śmiać i nie może skończyć. Potem długo skubie nitkę z rękawa. „Cicho tu bez nich”, mówi.'},
  {title:'Kto pierwszy na schodach',text:'Ścigacie się po ruchomych schodach. Ginny zna je na pamięć, a schody znają Ginny. Wygrywa o jedno piętro i podaje Ci rękę przy ostatnim stopniu, bo ten znika. „Tego Ci nie powiem”, mówi. „To znaczy, już powiedziałam”.',gain:'hint'},
  {title:'Zeszyt',text:'Ginny spala w kominku stary, pusty zeszyt. „Kiedyś pisałam do kogoś, kto za dobrze odpisywał”, mówi. Patrzycie, aż zostanie popiół. „Teraz mówię na głos. Gorzej z kompozycją, ale wiadomo, kto słucha”.'}]},
 house:{name:'Pokój wspólny',who:null,desc:'Bez planu i bez zaproszenia',scenes:[
  {title:'Konkurs na najgorszy żart',text:'Wygrywa pierwszoroczny z żartem o kociołku, który trwa jedenaście minut i nie ma puenty. Nagrodą jest milczenie całego pokoju przez pełną minutę. Chłopiec promienieje.'},
  {title:'Wieczór listów',text:'Wszyscy piszą do domu. Ktoś pyta, jak się pisze „tęsknię”, żeby nie wyszło, że tęskni. Wspólnie ustalacie: „Jedzenie jest dobre, ale nie takie”. Tego wieczoru sowy niosą dwadzieścia listów z tym samym zdaniem.'},
  {title:'Korepetycje na dywanie',text:'Trzecioroczna nie rozumie, jak otworzyć zamek bez szarpania. Tłumaczysz raz, drugi, a za trzecim samo robi się jaśniejsze, o co w tym chodzi. Jej zamek puszcza. Twoje zrozumienie też.',gain:{spell:'unlock'}},
  {title:'Ostatni przy kominku',text:'Pokój pustoszeje. Zostaje ogień, pięć kubków i czyjś szalik. Zbierasz kubki, składasz szalik, siadasz. Nikt niczego od Ciebie nie chce. Trwa to dokładnie tyle, ile trzeba.'}]}
};
