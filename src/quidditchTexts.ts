/** Drużyny, zagrania i zdania z meczów. Sam tekst: zasady są w quidditch.ts. Członkowie drużyn mówią w czasie teraźniejszym, a gracz nie ma płci. */
import type {House} from './data';
import type {SchoolYear} from './year';
export type Position='chaser'|'keeper'|'beater'|'seeker';
export type Member={name:string;pos:Position;/** Kim jest w drużynie, jedno zdanie. */who:string;from?:SchoolYear;to?:SchoolYear};
/** Kolejność ma znaczenie: miejsce gracza zwalnia pierwsza osoba z danej pozycji. */
export const TEAMS:Record<House,readonly Member[]>={
 thorn:[
  {name:'Alicja Spinnet',pos:'chaser',who:'Oddała miejsce i pilnuje Twojej techniki z ławki.'},{name:'Ginny Weasley',pos:'chaser',who:'Rzuca mocno, śmieje się głośno i nie znosi bandaży.'},{name:'Katie Bell',pos:'chaser',who:'Zna każdy wiraż oprócz tego jednego.'},
  {name:'Oliver Wood',pos:'keeper',to:3,who:'Osiemnaście stron wskazówek i ani jednej o odpoczynku.'},{name:'Ron Weasley',pos:'keeper',from:4,who:'Broni najlepiej, kiedy zapomni, że ktoś patrzy.'},
  {name:'George Weasley',pos:'beater',to:4,who:'Celuje w tłuczka i w dowcip, zwykle jednocześnie.'},{name:'Fred Weasley',pos:'beater',to:4,who:'Twierdzi, że to on jest tym przystojniejszym pałkarzem.'},{name:'Jack Sloper',pos:'beater',from:5,who:'Pałkę po George’u nosi także na śniadanie.'},{name:'Andrew Kirke',pos:'beater',from:5,who:'Boi się tłuczków i dlatego nigdy żadnego nie przegapił.'},
  {name:'Harry Potter',pos:'seeker',who:'Widzi znicz, zanim zobaczy śniadanie.'}],
 veyr:[
  {name:'Cassius Warrington',pos:'chaser',who:'Przeszedł do rezerwy i udaje, że to jego pomysł.'},{name:'Adrian Pucey',pos:'chaser',who:'Jako jedyny w drużynie mówi „przepraszam” po faulu.'},{name:'Marcus Flint',pos:'chaser',to:3,who:'Gra tak, jakby kafel był mu winien pieniądze.'},{name:'Tracey Davis',pos:'chaser',from:4,who:'Liczy kąty w pamięci i nigdy nie mówi, że umie.'},
  {name:'Miles Bletchley',pos:'keeper',who:'Nosi na szczęście trzy pary skarpet.'},
  {name:'Vincent Crabbe',pos:'beater',who:'Od kiedy ma pałkę, przestał tłuc filiżanki.'},{name:'Gregory Goyle',pos:'beater',who:'Bardzo ładnie pisze i bardzo krzywo odbija.'},
  {name:'Draco Malfoy',pos:'seeker',who:'Ma najlepszą miotłę i najgorszy humor przed meczem.'}],
 aster:[
  {name:'Randolph Burrow',pos:'chaser',who:'Woli teraz liczyć statystyki. Ma ich cztery zeszyty.'},{name:'Roger Davies',pos:'chaser',who:'Trzy ćwiczenia, dwa ataki i jeden refren.'},{name:'Morag Bradley',pos:'chaser',who:'Podaje tam, gdzie dopiero ktoś będzie.'},
  {name:'Grant Page',pos:'keeper',who:'Recytuje wiersze, kiedy piłka jest daleko.'},
  {name:'Jason Samuels',pos:'beater',who:'Przeprasza tłuczki.'},{name:'Duncan Inglebee',pos:'beater',who:'Rysuje tory lotu na serwetkach.'},
  {name:'Cho Chang',pos:'seeker',to:4,who:'Czeka tam, dokąd znicz dopiero poleci.'},{name:'Su Li',pos:'seeker',from:5,who:'Ma w kieszeni wszystkie strzałki, które narysowała Cho.'}],
 sol:[
  {name:'Zachariasz Smith',pos:'chaser',who:'Przeszedł na ławkę i ma o tym zdanie.'},{name:'Hana Abbott',pos:'chaser',who:'Ma w zeszycie wszystkie treningi i wszystkie nastroje.'},{name:'Malcolm Preece',pos:'chaser',who:'Nie zgubił kafla, odkąd skleił rękawice miodem.'},
  {name:'Herbert Fleet',pos:'keeper',who:'Mówi do obręczy po imieniu.'},
  {name:'Anthony Rickett',pos:'beater',who:'Najłagodniejszy człowiek z pałką w tym zamku.'},{name:'Ernie Macmillan',pos:'beater',who:'Krzyczy, zanim odbije, żeby nikt się nie przestraszył.'},
  {name:'Cedrik Diggory',pos:'seeker',to:4,who:'Przegrywa tak, że zwycięzcom jest wstyd się chwalić.'},{name:'Summerby',pos:'seeker',from:5,who:'Kicha przy każdym nurkowaniu, a i tak leci.'}]};
export const CAPTAINS:Record<House,readonly {to:SchoolYear;name:string}[]>={
 thorn:[{to:3,name:'Oliver Wood'},{to:7,name:'Ginny Weasley'}],veyr:[{to:3,name:'Marcus Flint'},{to:5,name:'Adrian Pucey'},{to:7,name:'Draco Malfoy'}],aster:[{to:5,name:'Roger Davies'},{to:7,name:'Morag Bradley'}],sol:[{to:4,name:'Cedrik Diggory'},{to:7,name:'Hana Abbott'}]};
export const POSITIONS:Record<Position,{name:string;/** „Grasz jako…” */as:string;job:string;attrs:readonly ['perception'|'control'|'empathy'|'resolve'|'power','perception'|'control'|'empathy'|'resolve'|'power']}>={
 chaser:{name:'Ścigający',as:'na pozycji ścigającego',job:'Zdobywasz bramki i otwierasz drogę szukającemu.',attrs:['control','empathy']},
 keeper:{name:'Obrońca',as:'na pozycji obrońcy',job:'Bronisz trzech obręczy i czasem ruszasz z kontrą.',attrs:['perception','resolve']},
 beater:{name:'Pałkarz',as:'na pozycji pałkarza',job:'Decydujesz, kogo osłonić, a komu przeszkodzić.',attrs:['power','perception']},
 seeker:{name:'Szukający',as:'na pozycji szukającego',job:'Szukasz znicza, zwodzisz rywala i wybierasz chwilę.',attrs:['perception','control']}};
/** Ustawienia rywali. Numer to `fit` zagrania, które działa na nie najlepiej. */
export const PLANS=[
 {name:'Napierają środkiem',tell:'Lecą ciasno, ramię w ramię. Boki i góra boiska są puste.'},
 {name:'Rozciągają się na skrzydła',tell:'Rozlatują się szeroko, prawie do trybun. W środku robi się dziura.'},
 {name:'Kryją jeden na jednego',tell:'Każde z nich wybrało sobie kogoś z Was i nie odstępuje go na długość miotły.'}] as const;
export type Play={title:string;desc:string;c:number;us:number;them:number;i:number;/** −1: spokojne zagranie, dobre zawsze. */fit:0|1|2|-1;ok:readonly [string,string];bad:readonly [string,string]};
/** {m} to ktoś z Twojej drużyny, {r} ktoś z drużyny rywali. Kolejność zagrań trafia do zapisu trwającego meczu. */
export const PLAYS:Record<Position,readonly [Play,Play,Play,Play]>={
 chaser:[
  {title:'Rzuć z dystansu, ponad nimi',desc:'Najlepsze, gdy tłoczą się w środku',c:1,us:30,them:0,i:0,fit:0,ok:['Kafel przelatuje nad całym tym tłokiem i wpada w lewą obręcz. {r} ogląda się za nim jak za ptakiem.','Rzut z połowy boiska. Obrońca rusza we właściwą stronę, tylko trochę za późno.'],bad:['{r} wyskakuje z tłumu i zbija kafel dłonią. Wysoki rzut był widoczny z daleka.','Kafel odbija się od obręczy i wraca. {r} już na niego czeka.']},
  {title:'Podaj w lukę',desc:'Najlepsze, gdy rozciągają się na skrzydła · otwiera drogę szukającemu',c:1,us:20,them:0,i:1,fit:1,ok:['{m} wpada w lukę dokładnie wtedy, kiedy kafel. Trybuny słychać aż w kuchni.','Jedno podanie i nagle {m} ma przed sobą tylko obręcz. Rywale zbiegają się za późno, a niebo nad nimi pustoszeje.'],bad:['Podanie trafia w lukę, której już nie ma. {r} zabiera kafel bez wysiłku.','{m} rusza w prawo, kafel leci w lewo. Oboje wracacie bez słowa.']},
  {title:'Leć samotnie przez całe boisko',desc:'Najlepsze, gdy każdy kryje kogoś innego · męczy',c:2,us:30,them:0,i:1,fit:2,ok:['Jeden zwód, drugi, i {r} kryje już tylko powietrze. Kafel wpada do środkowej obręczy.','Mijasz troje rywali, bo każde z nich pilnuje kogoś innego. Ktoś na trybunach siada z wrażenia.'],bad:['Pierwszy rywal zostaje z tyłu, drugi już nie. Kafel idzie w drugą stronę, a w płucach robi się ciasno.','Rajd kończy się w ciasnym tłumie. {r} oddaje Ci miotłę do ręki i zabiera kafel.']},
  {title:'Wróć do obrony i odetchnij',desc:'Pewne · odzyskujesz siły',c:-1,us:0,them:10,i:0,fit:-1,ok:['Schodzisz niżej i zamykasz {r} drogę. Nic wielkiego. Oddech wraca.','Kwadrans bez popisów. {m} kiwa głową: w obronie było Was o jedno więcej.'],bad:['Odpoczynek w złym miejscu. {r} przelatuje obok, jakby nikogo tam nie było.','Wracasz do obrony o jeden machnięty kafel za późno. Oddech przynajmniej wraca.']}],
 keeper:[
  {title:'Trzymaj środkową obręcz',desc:'Najlepsze, gdy napierają środkiem',c:1,us:0,them:30,i:0,fit:0,ok:['Trzy rzuty, trzy obrony, jedna obręcz. {r} patrzy na kafel, jakby go zdradził.','Napierają prosto na Ciebie i prosto na Ciebie trafiają. Rękawice pieką, wynik stoi.'],bad:['Środek jest bezpieczny. Boczne obręcze niestety też istnieją.','{r} czeka, aż środek będzie zamknięty, i rzuca w bok.']},
  {title:'Pilnuj bocznych obręczy',desc:'Najlepsze, gdy atakują skrzydłami · szybkie wybicie pomaga szukającemu',c:1,us:0,them:20,i:1,fit:1,ok:['Rzut z ostrego kąta ląduje w Twojej rękawicy. Wybicie leci tak daleko, że ciągnie za sobą pół drużyny rywali.','Lewa, prawa, znowu lewa. {r} przestaje próbować ze skrzydła.'],bad:['Skrzydło było zmyłką. Kafel przelatuje środkiem, spokojnie jak list.','Palce dotykają kafla, ale nie zatrzymują.']},
  {title:'Wyleć z bramki i rusz z kontrą',desc:'Najlepsze, gdy wszyscy kryją wszystkich · męczy',c:2,us:20,them:20,i:1,fit:2,ok:['Nikt nie kryje obrońcy. Oddajesz kafel dopiero pod drugą bramką, a {m} kończy sprawę.','Wychodzisz na środek i nagle macie o jedno więcej. Trybuny potrzebują chwili, żeby zrozumieć, co widzą.'],bad:['{r} przechwytuje kafel nad środkiem boiska, a za Tobą są trzy puste obręcze.','Połowa drogi, strata i długi powrót. Bardzo długi.']},
  {title:'Uspokój grę',desc:'Pewne · odzyskujesz siły',c:-1,us:0,them:10,i:0,fit:-1,ok:['Trzymasz kafel tak długo, jak pozwala pani Hooch, i jeszcze oddech dłużej.','Krótkie podania, żadnych popisów. {m} wreszcie poprawia rękawicę.'],bad:['Krótkie podanie jest odrobinę za krótkie. {r} dziękuje i rzuca.','Uspokajasz wszystkich, rywali też. Bardzo spokojnie zdobywają bramkę.']}],
 beater:[
  {title:'Poślij tłuczek w środek szyku',desc:'Najlepsze, gdy lecą ciasno',c:1,us:0,them:30,i:0,fit:0,ok:['Szyk rozpryskuje się jak stado gołębi. Kafel leci w dół i nikt go nie chce.','Tłuczek przechodzi przez środek, nikogo nie dotyka i psuje wszystko.'],bad:['W środku szyku nie ma akurat nikogo. {r} macha tłuczkowi na pożegnanie.','Rywale rozlatują się o mgnienie wcześniej. Tłuczek robi ładny łuk i wraca do Ciebie.']},
  {title:'Osłoń swoich, kiedy lecą środkiem',desc:'Najlepsze, gdy rywale są na skrzydłach',c:1,us:20,them:0,i:1,fit:1,ok:['Lecisz tuż obok, pałka w pogotowiu. {m} rzuca, jakby na boisku nie było nikogo innego.','Dwa tłuczki odbite, jedna bramka. {m} odwraca się i pokazuje Ci kciuk.'],bad:['Osłaniasz nie tę stronę. {m} robi unik i gubi kafel.','{r} podlatuje od dołu. Tam akurat nikt nie patrzył.']},
  {title:'Poślij tłuczek za ich szukającym',desc:'Najlepsze, gdy kryją jeden na jednego · męczy',c:2,us:0,them:20,i:1.5,fit:2,ok:['Ich szukający przez cały kwadrans szuka głównie schronienia.','Tłuczek nie odstępuje go na krok. Dwoje rywali rzuca się na pomoc i zostawia Was w spokoju.'],bad:['Ich szukający nurkuje pod tłuczkiem i jeszcze się kłania.','Dobre uderzenie, zły cel. {r} jest dziś w dwóch miejscach naraz.']},
  {title:'Trzymaj się blisko swoich',desc:'Pewne · odzyskujesz siły',c:-1,us:0,them:10,i:0,fit:-1,ok:['Krążysz obok drużyny. Tłuczki to rozumieją i lecą gdzie indziej.','Jedno odbicie, jeden oddech, jedno odbicie. Tak też się wygrywa.'],bad:['Jesteś blisko swoich, a tłuczek jest bliżej. {m} schodzi po nową rękawicę.','Chwila spokoju wypada dokładnie wtedy, kiedy {r} jej potrzebuje.']}],
 seeker:[
  {title:'Szukaj wysoko, nad tłokiem',desc:'Najlepsze, gdy wszyscy są w środku',c:1,us:0,them:0,i:1.5,fit:0,ok:['Z góry boisko jest małe i czytelne. Coś błysnęło przy trzeciej wieży i teraz wiesz, gdzie patrzeć.','Nikt Ci nie przeszkadza. Złoty punkt przelatuje pod trybuną i znika, ale jego rytm już znasz.'],bad:['Z góry widać wszystko oprócz znicza. I ich szukającego, który też Cię widzi.','Chmura. Potem druga chmura. Znicz nie jest żadną z nich.']},
  {title:'Zanurkuj w środek i rozbij podanie',desc:'Najlepsze, gdy środek jest pusty · pomaga drużynie',c:1,us:0,them:20,i:.5,fit:1,ok:['Przelatujesz między nimi jak przeciąg. Kafel spada, {m} go podnosi.','{r} hamuje, żeby się nie zderzyć, i podanie trafia w trawę.'],bad:['Podanie było już zakończone. Zostaje pusty środek, a {m} patrzy na Ciebie pytająco.','{r} skręca pierwszy. Lądujesz w zupełnie innym kwadransie niż cała reszta.']},
  {title:'Udaj, że go widzisz',desc:'Najlepsze, gdy rywal pilnuje tylko Ciebie · męczy',c:2,us:0,them:10,i:1.5,fit:2,ok:['Nurkujesz bez powodu. Ich szukający też, tylko że Ty zawracasz nad trawą. Długo otrzepuje potem kolana.','Zwód jest tak dobry, że wierzy w niego nawet {m}. Rywal traci kwadrans i pół humoru.'],bad:['Ich szukający nawet nie drgnął. Ziewa, i to jest najgorsze.','Nurkowanie na niby kosztuje tyle samo sił co prawdziwe. Rywal patrzy w zupełnie inną stronę.']},
  {title:'Krąż spokojnie i odpocznij',desc:'Pewne · odzyskujesz siły',c:-1,us:0,them:10,i:0,fit:-1,ok:['Krążysz na granicy boiska. Samo to wystarcza, żeby jedno z nich pilnowało Ciebie zamiast kafla.','Wiatr, cisza, oddech. Znicza nie ma, a siły wracają.'],bad:['Krążysz tak spokojnie, że wszyscy o Tobie zapominają. Rywale też grają przez to spokojniej.','Odpoczynek z wiatrem w twarz. Mało w nim odpoczynku.']}]};
export const STYLES:Record<House,{name:string;desc:string;/** Jak często które ustawienie. */weights:readonly [number,number,number]}>={
 veyr:{name:'Grają twardo',desc:'Najchętniej napierają środkiem.',weights:[.5,.2,.3]},
 aster:{name:'Grają zwodami',desc:'Najchętniej rozciągają się na skrzydła.',weights:[.2,.55,.25]},
 sol:{name:'Grają zespołowo',desc:'Najchętniej kryją jeden na jednego, wszyscy za wszystkich.',weights:[.25,.2,.55]},
 thorn:{name:'Grają ryzykownie',desc:'Nie mają ulubionego ustawienia. Dużo strzelają i dużo pudłują.',weights:[.34,.33,.33]}};
/** Kapitan przy naborze, osobno na każdy dom i dwie epoki drużyny. */
export const TRYOUT:Record<House,readonly [string,string]>={
 thorn:['Wood stoi pośrodku boiska z tabelą, wzorem i kubkiem zimnej kawy. „Powiem to raz”, mówi i mówi to dwanaście razy.','Ginny rzuca Ci kafel, zanim zdążysz się przywitać. „Złapane? To mamy połowę naboru za sobą”.'],
 veyr:['Flint pokazuje palcem najwyższą obręcz. „Kto spadnie, ten nie dzwoni po mamę”, oznajmia. Pucey podaje Ci rękawice, na wszelki wypadek dwie pary.','Na trybunie czeka lista, pióro i zasada: każdy leci tak samo długo, niezależnie od nazwiska. W tej drużynie to nowość.'],
 aster:['Davies nuci trzy ćwiczenia i jeden refren. Ktoś z zeszytem zapisuje każdy Twój wiraż, także te przypadkowe.','Morag nie patrzy na miotłę, tylko na to, gdzie patrzysz Ty. „Dobrze”, mówi po pierwszym okrążeniu. „Reszta to trening”.'],
 sol:['Cedrik pokazuje wszystko po dwa razy i ani razu nie wzdycha. Na koniec dziękuje także tym, którzy tylko trzymali miotły.','Hana notuje coś w zeszycie, zerka na Ciebie i notuje dalej. „Zapisałam: po upadku wstaje bez rozglądania się”, mówi i czerwienieje. „To dobrze”.']};
/** Ktoś z drużyny o meczu, na którym Cię nie było. */
export const MISSED:Record<House,string>={thorn:'Katie mówi, że zostawili Ci miejsce w szatni i pół dyni.',veyr:'Pucey nie pyta, gdzie Cię nie było. Pyta, czy będziesz następnym razem.',aster:'W statystykach przy Twoim nazwisku stoi myślnik. Równy i bez komentarza.',sol:'Ernie opowiada Ci cały mecz, z odgłosami.'};
export type FanWay='lee'|'kids'|'bet';
export const FAN:Record<FanWay,{title:string;desc:string;/** Lata II–VII. */texts:readonly [string,string,string,string,string,string]}>={
 lee:{title:'Komentuj razem z Lee Jordanem',desc:'Reputacja domu +1 punkt',texts:[
  'Lee oddaje Ci drugi megafon i jedną zasadę: „Mów, co widzisz, a jak nie widzisz, mów szybciej”. McGonagall siedzi obok i kaszle przy każdym przymiotniku.',
  'Tym razem Lee ma chrypkę i komentujesz głównie Ty. Po kwadransie na trybunach wiedzą już, kto jest kim, a po dwóch śmieją się w dobrych miejscach.',
  'Lee rysuje Ci na dłoni strzałkę: „Patrz tam, nie na kafel”. Pierwszy raz widzisz, że mecz dzieje się głównie obok piłki.',
  'Lee przyjeżdża teraz na mecze w soboty, razem z dostawą bliźniaków. Umawiacie się, że pochwalicie po jednym graczu z każdej drużyny, o którym nikt nie mówi. Jason Samuels czerwienieje na środku boiska.',
  'Lee sprawdza, czy umiesz milczeć przez całą akcję. Umiesz. Trybuny też milkną, a potem ryczą głośniej niż zwykle.',
  'Lee chowa megafon do futerału z Waszymi inicjałami. „Ktoś to po nas przejmie”, mówi. Pierwszoroczna z trzeciego rzędu już ćwiczy pod nosem.']},
 kids:{title:'Zajmij się młodszymi na trybunach',desc:'Współczucie +1',texts:[
  'Tłumaczysz najmłodszym, dlaczego pani Hooch gwiżdże. Po kwadransie gwiżdżą sami, zawsze o sekundę wcześniej.',
  'Ktoś mały boi się tłuczków, nawet na trybunie. Trzymacie nad głową tabliczkę z wynikiem jak dach. Działa.',
  'Dziewięcioro pierwszorocznych, jeden szalik. Zawiązujecie go wokół wszystkich i odtąd wstajecie też wszyscy naraz.',
  'Jeden z maluchów kibicuje obu drużynom i płacze przy każdej bramce. Uczysz go liczyć obrony. Od razu mu lżej.',
  'Młodsi pytają, czy też tak kiedyś polecą. Posy Tuft odpowiada za Ciebie: „Ja latam od roku i umiem zdjąć kufer”.',
  'Rozpoznajesz tę trybunę: tu ktoś kiedyś tłumaczył Tobie, gdzie patrzeć. Przesuwasz się o jedno miejsce, żeby zmieścił się jeszcze ktoś.']},
 bet:{title:'Załóż się z Fredem o landrynki',desc:'Relacja z Fredem · bez pieniędzy',texts:[
  'Fred zakłada się nie o wynik, tylko o to, ile razy Wood krzyknie. Przegrywacie oboje, bo zabrakło palców.',
  'Zakład brzmi: kto pierwszy zobaczy znicz. Fred widzi go siedem razy, z czego sześć to guziki.',
  'Fred stawia landrynkę na obie drużyny i kiedy wygrywa, oddaje Ci połowę. „Uczciwy hazard”, mówi. Landrynka zmienia Ci język na zielony.',
  'Bliźniacy zdążyli rozładować sobotnią dostawę. Tym razem zakładacie się, kto dłużej nie krzyknie. George liczy. Fred wytrzymuje cztery minuty i dostaje brawa.',
  'Stawką jest ostatnia landrynka w tym rodzaju. Fred rozłupuje ją na pół o poręcz, zanim ktokolwiek wygra.',
  'Fred wyjmuje listę wszystkich Waszych zakładów. Wynik jest remisowy i podejrzanie równy. „Pilnowałem”, przyznaje.']}};
