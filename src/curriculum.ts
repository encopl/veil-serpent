import type {Attribute,Location,Npc,SpellId} from './data';
import {ADVANCED} from './advanced';
import {PRACTICAL_TWO,SECOND_YEAR,THEORY_TWO} from './secondYear';
import {PRACTICAL_THREE,THEORY_THREE,THIRD_YEAR} from './thirdYear';
import {FIFTH_YEAR,PRACTICAL_FIVE,THEORY_FIVE} from './fifthYear';
import {PRACTICAL_SIX,SIXTH_YEAR,THEORY_SIX} from './sixthYear';
import {PRACTICAL_SEVEN,SEVENTH_YEAR,THEORY_SEVEN} from './seventhYear';
import {FOURTH_YEAR,PRACTICAL_FOUR,THEORY_FOUR} from './fourthYear';
import type {SchoolYear} from './year';
export const SUBJECT_IDS=['charms','defence','transfiguration','herbology','potions','history'] as const;
export type SubjectId=typeof SUBJECT_IDS[number];
export type Question={text:string;answers:readonly [string,string,string];correct:0|1|2;explain:string};
export type Lesson={title:string;intro:string;question:Question;task:string;partner:Npc;spell?:SpellId;/** Eksperyment z 0.7.0, domyślnie wyłączony: czar, który klasa naprawdę ćwiczy na tej lekcji. */session?:SpellId;tonic?:boolean;/** Od drugiego roku: znany czar otwiera czwarty sposób pracy. */trick?:{spell:SpellId;title:string;result:string}};
export type Subject={name:string;icon:string;teacher:string;location:Location;attr:Attribute;practical:boolean;lessons:readonly Lesson[]};

/** Identyfikatory przedmiotów i kolejność lekcji trafiają do zapisów: nie zmieniaj ich i nie przestawiaj. */
const FIRST_TERM:Record<SubjectId,Subject>={
 charms:{name:'Zaklęcia',icon:'✦',teacher:'prof. Filius Flitwick',location:'classroom',attr:'control',practical:true,lessons:[
  {title:'Ruch i intencja',intro:'Na każdej ławce leży białe pióro. Profesor Flitwick zabrania dotykać różdżek, dopóki cała klasa nie powtórzy samego ruchu nadgarstka.',
   question:{text:'Pióro drży, ale się nie unosi. Co poprawisz najpierw?',answers:['Siłę, z jaką ściskasz różdżkę w palcach','Dokładność ruchu i akcent w formule','Głośność zaklęcia'],correct:1,explain:'Zaklęcia zawodzą zwykle przez niedokładny ruch lub akcent, a nie przez brak siły.'},task:'Unieś pióro i utrzymaj je nad płomieniem świecy.',partner:'mira',session:'levitate'},
  {title:'Światło na zawołanie',intro:'Okiennice zatrzaskują się jedna po drugiej. W ciemności słychać tylko spokojny głos profesora Flitwicka.',
   question:{text:'Która formuła gasi światło wywołane przez Lumos?',answers:['Nox','Silencio','Reparo'],correct:0,explain:'Nox jest przeciwzaklęciem Lumos. Dobry czarodziej zna drogę powrotną z każdego czaru.'},task:'Zapal i zgaś światło w rytmie podawanym przez klasę.',partner:'dorian'},
  {title:'Zamki i granice',intro:'Na katedrze stoją trzy szkatułki. Dwie otworzy każdy uczeń. Trzecia pochodzi z gabinetu dyrektora.',
   question:{text:'Dlaczego Alohomora nie otwiera trzeciej szkatułki?',answers:['Bo zamek jest zbyt stary na nowe formuły','Bo drewno tłumi magię','Bo zabezpieczono ją przed tym zaklęciem'],correct:2,explain:'Alohomora działa na zwyczajne zamki. Silne zabezpieczenia i pieczęcie są na nią odporne.'},task:'Rozpoznaj, który zamek jest zwyczajny, i otwórz go bez uszkodzeń.',partner:'mira',session:'unlock'}]},
 defence:{name:'Obrona przed Czarną Magią',icon:'◇',teacher:'prof. Remus Lupin',location:'court',attr:'resolve',practical:true,lessons:[
  {title:'Postawa obronna',intro:'Lupin ustawia uczniów w deszczu, na mokrym bruku. „Przeciwnik nie poczeka, aż będzie Wam wygodnie”.',
   question:{text:'Przeciwnik zbiera moc do potężnego impulsu. Co chroni najpewniej?',answers:['Osłona Protego albo przerwanie ataku Expelliarmusem','Lumos skierowane prosto w oczy','Własny atak rzucony w tej samej chwili, zanim impuls ruszy'],correct:0,explain:'Zapowiedziany atak można osłabić osłoną albo przerwać rozbrojeniem. Wymiana ciosów to hazard.'},task:'Utrzymaj osłonę przed trzema kolejnymi impulsami.',partner:'dorian'},
  {title:'Rozpraszanie czarów',intro:'Manekin ćwiczebny otacza się srebrną osłoną. Kolejne Stupefy rozpryskuje się na niej jak deszcz.',
   question:{text:'Kiedy Finite Incantatem daje najwięcej?',answers:['Gdy przeciwnik właśnie uderza','Gdy przeciwnik podtrzymuje osłonę','Gdy brakuje Ci zdrowia'],correct:1,explain:'Finite Incantatem kończy działające zaklęcia. Przeciw osłonie jest bezcenne, przeciw zwykłemu atakowi słabe.'},task:'Rozprosz osłonę manekina, zanim ten odzyska równowagę.',partner:'mira',spell:'dispel'},
  {title:'Zaklęcia niewybaczalne',intro:'Tego dnia nikt nie wyciąga różdżek. Lupin zapisuje na tablicy trzy słowa i długo milczy.',
   question:{text:'Co odróżnia zaklęcia niewybaczalne od innych groźnych czarów?',answers:['Można je rzucić tylko nocą','Są tak trudne, że poza garstką aurorów nikt nie umie ich rzucić poprawnie','Wymagają woli skrzywdzenia, a ich użycie na człowieku jest zbrodnią'],correct:2,explain:'Trzeba naprawdę chcieć krzywdy. Dlatego prawo karze za nie dożywotnim pobytem w Azkabanie.'},task:'Zachowaj opanowanie, gdy Lupin opisuje skutki klątw.',partner:'mira'}]},
 transfiguration:{name:'Transmutacja',icon:'◬',teacher:'prof. Minerwa McGonagall',location:'classroom',attr:'power',practical:true,lessons:[
  {title:'Zapałka i igła',intro:'Profesor McGonagall kładzie przed Tobą jedną zapałkę. „To najtrudniejsza igła, jaką kiedykolwiek zobaczysz”.',
   question:{text:'Igła jest srebrna, ale jej połowa pozostała drewniana. Co zawiodło?',answers:['Obraz celu nie był pełny w Twoich myślach','Zapałka była zbyt krótka na całą długą igłę','Zabrakło drugiej różdżki'],correct:0,explain:'Transmutacja wymaga pełnego obrazu celu. To, czego sobie nie wyobrazisz, pozostanie niezmienione.'},task:'Zamień zapałkę w igłę z ostrym końcem i uchem.',partner:'dorian'},
  {title:'Prawo Gampa',intro:'Na pustym talerzu nie pojawia się nic, choć trzech uczniów próbowało już wszystkiego.',
   question:{text:'Czego według prawa Gampa nie da się wyczarować z niczego?',answers:['Ptaków','Jedzenia','Wody'],correct:1,explain:'Jedzenie jest jednym z wyjątków od prawa Gampa: można je przywołać lub pomnożyć, ale nie stworzyć z niczego.'},task:'Pomnóż jedno jabłko tak, by oba smakowały jednakowo.',partner:'mira'},
  {title:'Droga powrotna',intro:'Kubek na sąsiedniej ławce ma cztery łapy i zdezorientowane spojrzenie.',
   question:{text:'Przemiana kolegi zatrzymała się w połowie. Co robisz?',answers:['Dokańczasz ją z całej siły','Rzucasz na nią drugą przemianę','Odwracasz ją spokojnie, krok po kroku'],correct:2,explain:'Niepełną przemianę się odwraca. Dokładanie kolejnych czarów tylko utrwala błąd.'},task:'Przywróć kubkowi jego pierwotny kształt.',partner:'dorian'}]},
 herbology:{name:'Zielarstwo',icon:'❦',teacher:'prof. Pomona Sprout',location:'greenhouse',attr:'empathy',practical:true,lessons:[
  {title:'Sadzonki mandragory',intro:'W szklarni pachnie mokrą ziemią. Doniczki na środkowym stole poruszają się, choć nie ma przeciągu.',
   question:{text:'Co musisz założyć, zanim wyciągniesz mandragorę z ziemi?',answers:['Rękawice ze smoczej skóry','Płaszcz przeciwdeszczowy','Nauszniki'],correct:2,explain:'Krzyk sadzonki mandragory ogłusza na wiele godzin, a dorosłej rośliny zabija. Chroń słuch.'},task:'Przesadź mandragorę, zanim zacznie się wyrywać.',partner:'mira'},
  {title:'Diabelskie Sidła',intro:'Profesor Sprout gasi lampy w ostatniej części szklarni. Pnącza w kącie powoli się prostują.',
   question:{text:'Pnącza oplatają Ci nogi. Co robisz?',answers:['Rozluźniasz się i sięgasz po światło lub ogień','Szarpiesz się z całych sił, zanim zacisną się mocniej','Czekasz, aż roślina zaśnie'],correct:0,explain:'Diabelskie Sidła kochają mrok i wilgoć, a zaciskają się na tych, którzy walczą. Cofają się przed światłem i ogniem.'},task:'Odsuń pnącza kontrolowanym płomieniem, nie raniąc rośliny.',partner:'dorian',spell:'flame',session:'flame'},
  {title:'Dyptam i opatrunki',intro:'Jeden z uczniów rozciął dłoń o doniczkę. Profesor Sprout uznaje to za doskonałą okazję.',
   question:{text:'Która roślina przyspiesza gojenie świeżej rany?',answers:['Tojad','Dyptam','Wierzba bijąca'],correct:1,explain:'Wyciąg z dyptamu zasklepia świeże rany. Tojad jest trujący.'},task:'Opatrz ranę i zabezpiecz ją zaklęciem Episkey.',partner:'mira',spell:'mend',session:'mend'}]},
 potions:{name:'Eliksiry',icon:'⚗',teacher:'prof. Severus Snape',location:'dungeon',attr:'perception',practical:true,lessons:[
  {title:'Kolejność składników',intro:'Nad kociołkami unosi się para. Profesor Snape chodzi między stołami i bez słowa zakręca palniki.',
   question:{text:'Kiedy dodasz kolce jeżozwierza do eliksiru na czyraki?',answers:['Zanim zapalisz ogień','W chwili najmocniejszego wrzenia','Po zdjęciu kociołka z ognia'],correct:2,explain:'Kolce dodane nad ogniem roztapiają kociołek. W eliksirach kolejność jest równie ważna jak składniki.'},task:'Uwarz prosty napój regeneracyjny.',partner:'dorian',tonic:true},
  {title:'Kamień z żołądka kozy',intro:'Snape podaje klasie niepozorny, brunatny kamyk. Nikt nie chce go wziąć do ręki.',
   question:{text:'Do czego służy bezoar?',answers:['Chroni przed większością trucizn','Przywraca młodość','Zwiększa siłę zaklęć'],correct:0,explain:'Bezoar jest odtrutką na większość trucizn, choć nie na wszystkie.'},task:'Odróżnij prawdziwy bezoar od trzech falsyfikatów.',partner:'mira'},
  {title:'Kolor pary',intro:'Dziś na tablicy nie ma receptury. Jest tylko jedno zdanie: „Patrz na kociołek, nie na sąsiada”.',
   question:{text:'Para zmienia kolor wcześniej, niż powinna. Co robisz?',answers:['Dolewasz trochę wody i mieszasz szybciej niż dotąd','Zmniejszasz ogień i sprawdzasz ostatni krok','Mieszasz szybciej'],correct:1,explain:'Zbyt wczesna zmiana barwy oznacza przegrzanie albo pominięty krok. Najpierw zwolnij proces, potem szukaj błędu.'},task:'Doprowadź napój do srebrzystej pary bez pomocy receptury.',partner:'dorian',tonic:true}]},
 history:{name:'Historia Magii',icon:'▤',teacher:'prof. Cuthbert Binns',location:'library',attr:'mind',practical:false,lessons:[
  {title:'Czworo założycieli',intro:'Profesor Binns prowadzi zajęcia w czytelni, szeptem, wśród ksiąg starszych od większości portretów.',
   question:{text:'Który z założycieli opuścił Hogwart po sporze o to, kogo przyjmować do szkoły?',answers:['Godryk Gryffindor','Salazar Slytherin','Helga Hufflepuff'],correct:1,explain:'Salazar Slytherin chciał przyjmować tylko uczniów z rodzin czarodziejów. Pozostali założyciele się nie zgodzili.'},task:'Ułóż oś czasu z rozsypanych kart kroniki.',partner:'mira'},
  {title:'Kodeks Tajności',intro:'Na pulpicie leży kopia dokumentu z 1689 roku. Atrament wciąż lekko połyskuje.',
   question:{text:'Po co uchwalono Międzynarodowy Kodeks Tajności?',answers:['Aby ukryć świat czarodziejów przed mugolami','Aby ujednolicić ceny różdżek','Aby zakazać pojedynków między krajami Europy'],correct:0,explain:'Kodeks podpisano w 1689 roku po latach prześladowań. Od tej pory czarodzieje żyją w ukryciu.'},task:'Streść trzy artykuły kodeksu własnymi słowami.',partner:'dorian'},
  {title:'Źródło i plotka',intro:'Na pulpitach leżą dwa odpisy tej samej kroniki. Binns wpłynął do sali przez tablicę. W jednym wieża runęła, w drugim nigdy jej nie było.',
   question:{text:'Dwa rejestry podają różne daty tego samego wydarzenia. Co robisz?',answers:['Wybierasz datę z tego rejestru, który jest starszy','Wyciągasz średnią z obu dat','Porównujesz je z trzecim, niezależnym źródłem'],correct:2,explain:'Sprzeczność rozstrzyga niezależne źródło, a nie autorytet ani wygląd dokumentu.'},task:'Wskaż w odpisie zdanie dodane przez późniejszego kopistę.',partner:'mira'}]}
};

export const SUBJECTS=Object.fromEntries(SUBJECT_IDS.map(id=>[id,{...FIRST_TERM[id],lessons:[...FIRST_TERM[id].lessons,...ADVANCED[id]]}])) as unknown as Record<SubjectId,Subject>;

/** Plan tygodnia: [dzień, pora]. Każdy przedmiot ma dwa stałe terminy, wieczory i weekendy są wolne. */
export const TIMETABLE:Record<SubjectId,readonly (readonly [number,number])[]>={
 charms:[[0,0],[2,1]],history:[[0,1],[2,2]],herbology:[[0,2],[3,0]],defence:[[1,0],[3,1]],potions:[[1,1],[4,0]],transfiguration:[[2,0],[4,1]]
};
/** Sesje egzaminacyjne i poprawkowe: środa wieczorem oraz sobota do popołudnia. */
export const EXAM_SLOTS:readonly (readonly [number,number])[]=[[2,3],[5,0],[5,1],[5,2]];

export const EXAM_IDS=['theory','practical'] as const;
export type ExamId=typeof EXAM_IDS[number];
export type TheoryQuestion=Question&{subject:SubjectId};
/** Każdy zestaw sprawdza materiał omówiony na lekcjach. Kolejne podejścia używają zestawów na zmianę: A, B, A… */
export const THEORY_SETS:readonly (readonly TheoryQuestion[])[]=[[
 {subject:'charms',text:'Co najczęściej psuje poprawnie znane zaklęcie?',answers:['Niedokładny ruch lub akcent','Zbyt jasna sala i zmęczony wzrok','Zbyt krótka szata'],correct:0,explain:'Ruch i akcent decydują o powodzeniu zaklęcia.'},
 {subject:'defence',text:'Co zakończy działanie osłony podtrzymywanej przez przeciwnika?',answers:['Lumos','Wingardium Leviosa','Finite Incantatem'],correct:2,explain:'Finite Incantatem kończy działające czary.'},
 {subject:'transfiguration',text:'Który z tych przykładów łamie prawo Gampa?',answers:['Pomnożenie istniejącego chleba','Stworzenie chleba z niczego','Przywołanie chleba z kuchni'],correct:1,explain:'Jedzenia nie da się stworzyć z niczego.'},
 {subject:'herbology',text:'Czego nie znoszą Diabelskie Sidła?',answers:['Ciszy i chłodu','Światła i ognia','Cienia i wilgoci'],correct:1,explain:'Ta roślina lubi mrok i wilgoć, a cofa się przed światłem i ogniem.'},
 {subject:'potions',text:'Podano nieznaną truciznę. Po co sięgniesz najpierw?',answers:['Po bezoar','Po kolce jeżozwierza','Po dyptam'],correct:0,explain:'Bezoar chroni przed większością trucizn.'},
 {subject:'history',text:'W którym roku podpisano Międzynarodowy Kodeks Tajności?',answers:['1492','1945','1689'],correct:2,explain:'Kodeks podpisano w 1689 roku.'}
],[
 {subject:'charms',text:'Na co nie działa Alohomora?',answers:['Na stare kłódki, do których zgubiono klucz','Na drzwi zabezpieczone przed tym zaklęciem','Na szkolne szafki'],correct:1,explain:'Silniejsze zabezpieczenia są odporne na Alohomorę.'},
 {subject:'defence',text:'Dlaczego zaklęcia niewybaczalne tak nazwano?',answers:['Bo nie ma na nie formuły','Bo wyczerpują różdżkę tak, że trzeba ją wymienić','Bo ich użycie na człowieku karane jest Azkabanem'],correct:2,explain:'Użycie ich na człowieku jest zbrodnią karaną dożywociem w Azkabanie.'},
 {subject:'transfiguration',text:'Od czego zaczyna się udana przemiana?',answers:['Od pełnego obrazu celu','Od głośnej formuły','Od rozgrzania przedmiotu'],correct:0,explain:'Pełny obraz celu poprzedza ruch różdżki.'},
 {subject:'herbology',text:'Co jest najgroźniejsze w dorosłej mandragorze?',answers:['Kolce','Krzyk','Sok'],correct:1,explain:'Krzyk dorosłej mandragory zabija.'},
 {subject:'potions',text:'Co zrobisz przed dodaniem kolców jeżozwierza?',answers:['Zdejmiesz kociołek z ognia','Podwoisz ogień','Przykryjesz kociołek'],correct:0,explain:'Kolce dodane nad ogniem roztapiają kociołek.'},
 {subject:'history',text:'Co rozstrzyga spór dwóch sprzecznych kronik?',answers:['Wiek kronikarza','Data wpisana na samej okładce','Niezależne trzecie źródło'],correct:2,explain:'Potrzebne jest niezależne potwierdzenie.'}
]];
/** Podejście do stacji sprawdza opanowanie znanego zaklęcia albo atrybut. `base` to trafność pomysłu (0–15). */
export type StationOption={text:string;base:number;spell?:SpellId;attr?:Attribute;result:string};
export type Station={subject:SubjectId;title:string;text:string;options:readonly StationOption[]};
export const PRACTICAL_SETS:readonly (readonly Station[])[]=[[
 {subject:'charms',title:'Rozbity kałamarz',text:'Na ławce leżą odłamki kałamarza i rozlany atrament. Komisja chce zobaczyć przedmiot nadający się do użytku.',options:[
  {text:'Napraw go zaklęciem Reparo',spell:'repair',base:15,result:'Reparo złożyło szkło bez jednej rysy.'},
  {text:'Dopasuj odłamki powoli, lekkim ruchem różdżki',attr:'control',base:11,result:'Precyzja zastąpiła znajomość formuły.'},
  {text:'Zlep szkło jednym silnym impulsem',attr:'power',base:4,result:'Szkło się trzyma, ale atrament przecieka.'}]},
 {subject:'defence',title:'Ładujący się manekin',text:'Manekin zbiera moc do potężnego uderzenia. Masz jedną chwilę.',options:[
  {text:'Zaatakuj szybciej: Stupefy',spell:'spark',base:6,result:'Trafienie nie zatrzymało impulsu.'},
  {text:'Osłoń się: Protego',spell:'ward',base:15,result:'Osłona wytrzymała pełny impuls.'},
  {text:'Rozbrój go: Expelliarmus',spell:'bind',base:15,result:'Manekin stracił różdżkę, zanim uderzył.'}]},
 {subject:'herbology',title:'Zarośnięta skrzynia',text:'Skrzynię z zadaniem oplotły Diabelskie Sidła. Roślina ma przeżyć egzamin.',options:[
  {text:'Rozerwij pnącza siłą',attr:'power',base:3,result:'Pnącza zacisnęły się mocniej.'},
  {text:'Odsuń je światłem Lumos',spell:'light',base:12,result:'Pnącza niechętnie cofnęły się przed światłem.'},
  {text:'Odstrasz je krótkim Incendio',spell:'flame',base:15,result:'Kontrolowany płomień odsłonił skrzynię.'}]}
],[
 {subject:'transfiguration',title:'Zapałka przed komisją',text:'Profesor McGonagall kładzie na stole zapałkę i odwraca klepsydrę.',options:[
  {text:'Rozbij przemianę na etapy i sprawdzaj każdy',attr:'mind',base:12,result:'Metodyczna praca dała równą igłę.'},
  {text:'Utrzymaj w myślach pełny obraz igły',attr:'power',base:15,result:'Igła jest ostra, srebrna i ma ucho.'},
  {text:'Pospiesz się, zanim przesypie się piasek',attr:'resolve',base:4,result:'Połowa igły pozostała drewniana.'}]},
 {subject:'potions',title:'Ciemniejąca para',text:'Para nad kociołkiem ciemnieje o dwie minuty za wcześnie.',options:[
  {text:'Zmniejsz ogień i odszukaj pominięty krok',attr:'perception',base:15,result:'Eliksir odzyskał srebrzysty połysk.'},
  {text:'Trzymaj się receptury mimo wszystko',attr:'resolve',base:7,result:'Napój działa, ale słabiej, niż powinien.'},
  {text:'Mieszaj szybciej',attr:'power',base:3,result:'Kociołek zaczął niebezpiecznie dygotać.'}]},
 {subject:'defence',title:'Srebrna osłona',text:'Tym razem manekin nie atakuje. Chowa się za osłoną i czeka na Twój błąd.',options:[
  {text:'Rozprosz osłonę: Finite Incantatem',spell:'dispel',base:15,result:'Osłona zgasła jak zdmuchnięta świeca.'},
  {text:'Poczekaj na szczelinę w osłonie',attr:'perception',base:11,result:'Cierpliwość się opłaciła.'},
  {text:'Uderzaj Stupefy do skutku',spell:'spark',base:5,result:'Większość czarów rozprysła się na osłonie.'}]}
]];
/** Program, egzaminy i lekcje zależą od roku, a przedmioty, sale i plan tygodnia pozostają te same. */
export const lessonsIn=(year:SchoolYear,s:SubjectId):readonly Lesson[]=>year===7?SEVENTH_YEAR[s]:year===6?SIXTH_YEAR[s]:year===5?FIFTH_YEAR[s]:year===4?FOURTH_YEAR[s]:year===3?THIRD_YEAR[s]:year===2?SECOND_YEAR[s]:SUBJECTS[s].lessons;
export const theorySets=(year:SchoolYear)=>year===7?THEORY_SEVEN:year===6?THEORY_SIX:year===5?THEORY_FIVE:year===4?THEORY_FOUR:year===3?THEORY_THREE:year===2?THEORY_TWO:THEORY_SETS;
export const practicalSets=(year:SchoolYear)=>year===7?PRACTICAL_SEVEN:year===6?PRACTICAL_SIX:year===5?PRACTICAL_FIVE:year===4?PRACTICAL_FOUR:year===3?PRACTICAL_THREE:year===2?PRACTICAL_TWO:PRACTICAL_SETS;
