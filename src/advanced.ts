import type {Lesson,SubjectId} from './curriculum';
/** Zajęcia zaawansowane drugiego semestru: czwarta i piąta lekcja każdego przedmiotu. Kolejność trafia do zapisów. */
export const ADVANCED:Record<SubjectId,readonly [Lesson,Lesson]>={
 charms:[
  {title:'Czar w ruchu',intro:'Ławki znikły. Profesor Flitwick każe klasie chodzić w kole i rzucać zaklęcia bez zatrzymywania się.',
   question:{text:'Idziesz i rzucasz Wingardium Leviosa, a pióro ucieka w bok. Dlaczego?',answers:['Pióro samo ucieka od poruszonego powietrza','Ruch ciała zniekształca ruch nadgarstka','Zaklęcie działa tylko na siedząco'],correct:1,explain:'Nadgarstek musi wykonać ten sam ruch niezależnie od kroku. Dlatego pojedynkowicze ćwiczą w marszu.'},task:'Przeprowadź pióro przez trzy obręcze, nie zwalniając kroku.',partner:'dorian'},
  {title:'Zaklęcia na dwa głosy',intro:'Na katedrze stoi dzwon, którego nikt nie potrafi uciszyć w pojedynkę. Flitwick dzieli klasę na pary.',
   question:{text:'Dwoje uczniów rzuca Silencio na jeden dzwon. Co decyduje o powodzeniu?',answers:['Ta sama chwila i ten sam zamiar','Dłuższa różdżka','Głośniejszy z dwóch głosów'],correct:0,explain:'Wspólne zaklęcie sumuje się tylko wtedy, gdy oba zamiary spotkają się w jednej chwili.'},task:'Ucisz dzwon razem z drugą osobą.',partner:'mira',session:'silence'}],
 defence:[
  {title:'Kontrzaklęcie',intro:'Lupin staje naprzeciw klasy z opuszczoną różdżką. „Atakujcie. Kiedy przestaniecie, porozmawiamy o tym, dlaczego”.',
   question:{text:'Przeciwnik czeka z kontrzaklęciem. Co zrobisz?',answers:['Rzucę najsilniejsze zaklęcie, żeby je przebić','Powtórzę poprzedni atak','Odzyskam siły albo zmienię pozycję'],correct:2,explain:'Kontrzaklęcie odbija atak. Gdy nie ma czego odbić, przeciwnik marnuje turę.'},task:'Wytrzymaj minutę, nie dając się sprowokować.',partner:'dorian'},
  {title:'Dementor na papierze',intro:'Lupin gasi lampy i kładzie na katedrze szkic zakapturzonej postaci. W sali robi się wyraźnie chłodniej.',
   question:{text:'Co odbiera ofierze dementor?',answers:['Szczęśliwe wspomnienia','Wzrok','Umiejętność czytania'],correct:0,explain:'Dementorzy żywią się radością. Zostawiają człowieka sam na sam z najgorszymi wspomnieniami.'},task:'Przywołaj szczęśliwe wspomnienie i utrzymaj je mimo chłodu.',partner:'mira'}],
 transfiguration:[
  {title:'Z żywego w martwe',intro:'Na każdej ławce siedzi żuk. Profesor McGonagall prosi, żeby nikt nie nadawał im imion.',
   question:{text:'Dlaczego przemiana żuka w guzik jest trudniejsza niż zapałki w igłę?',answers:['Guzik ma więcej dziurek','Żuk ma własną wolę ruchu','Żuki są odporne na magię'],correct:1,explain:'Istota żywa opiera się zmianie. Trzeba utrzymać skupienie dłużej niż ona swój ruch.'},task:'Zamień żuka w guzik, a potem przywróć mu życie i godność.',partner:'mira'},
  {title:'Przestrzeń w ruchu',intro:'Kamienne płyty posadzki leżą luzem. „Zbudujcie schronienie” — mówi McGonagall i odwraca klepsydrę.',
   question:{text:'Masz chwilę, by osłonić się przed kamieniem. Co przemienisz?',answers:['Powietrze przed sobą','Lecący kamień w coś lżejszego i miękkiego','To, co leży najbliżej i ma podobną masę'],correct:2,explain:'Najszybsza przemiana to najmniejsza przemiana. Materiał podobny do celu wymaga najmniej siły.'},task:'Podnieś i złącz trzy płyty w osłonę.',partner:'dorian'}],
 herbology:[
  {title:'Wierzba bijąca',intro:'Profesor Sprout prowadzi klasę w deszcz i zatrzymuje ją piętnaście kroków od drzewa. Drzewo wyraźnie o tym wie.',
   question:{text:'Jak uspokoić wierzbę bijącą?',answers:['Nacisnąć węzeł u podstawy pnia','Podlać ją ciepłą wodą','Zaśpiewać jej kołysankę'],correct:0,explain:'Wciśnięcie węzła na korzeniach unieruchamia drzewo na krótką chwilę.'},task:'Dotknij węzła długą gałęzią i zdejmij z pnia zgubioną rękawicę.',partner:'dorian'},
  {title:'Szpital pod szkłem',intro:'Po gradobiciu połowa szklarni wygląda jak pole bitwy. Sprout rozdaje bandaże i listę pacjentów.',
   question:{text:'Od której rośliny zaczniesz?',answers:['Od najładniejszej','Od tej, która najszybciej umiera','Od tej, która najgłośniej piszczy z bólu'],correct:1,explain:'Najpierw to, co nie może czekać. Mandragory piszczą zawsze.'},task:'Opatrz trzy rośliny, zanim pogoda się pogorszy.',partner:'mira',tonic:true}],
 potions:[
  {title:'Eliksir Słodkiego Snu',intro:'Snape stawia przed klasą fiolkę z fioletowym płynem i mówi szeptem. Nie wiadomo, czy z troski, czy dla efektu.',
   question:{text:'Co się stanie, jeśli dodasz do niego za dużo lawendy?',answers:['Zmieni kolor na złoty i szybko straci moc','Sen będzie głębszy, niż planowano','Przestanie działać'],correct:1,explain:'W eliksirach nasennych dawka jest wszystkim. Nadmiar zamienia odpoczynek w zagrożenie.'},task:'Odmierz lawendę z dokładnością do jednego kwiatu.',partner:'mira',tonic:true},
  {title:'Własna receptura',intro:'„Każda receptura była kiedyś czyimś błędem” — mówi Snape i po raz pierwszy w tym roku się uśmiecha.',
   question:{text:'Zmieniasz znaną recepturę. Ile zmian wprowadzisz naraz?',answers:['Jedną','Wszystkie, które przyjdą do głowy','Żadnej, tylko większy ogień'],correct:0,explain:'Przy jednej zmianie wiesz, co zadziałało. Przy trzech wiesz tylko, że kociołek wybuchł.'},task:'Popraw napój regeneracyjny jedną świadomą zmianą.',partner:'dorian',tonic:true}],
 history:[
  {title:'Bunty goblinów',intro:'Na stole czekają dwie relacje z 1612 roku, a Binns unosi się tuż nad nimi. Jedna jest dziełem czarodzieja, druga goblina.',
   question:{text:'Obie relacje opisują tę samą noc, ale innych winnych. Co z tego wynika?',answers:['Jedna strona kłamie i wystarczy tylko ustalić która','Noc była zbyt ciemna','Każdy autor pokazuje to, co było ważne dla niego'],correct:2,explain:'Źródło mówi nie tylko o zdarzeniu, ale też o tym, kto je zapisał i po co.'},task:'Napisz trzecią relację, z którą zgodziłyby się obie strony.',partner:'dorian'},
  {title:'Strażnicy i imiona',intro:'Binns długo waha się, zanim wskaże ostatnią księgę. „To nie jest w programie. Może powinno”.',
   question:{text:'Po co dawni czarodzieje nadawali imiona strażnikom pieczęci?',answers:['Aby strażnik miał kogo słuchać','Aby łatwiej ich policzyć','Dla ozdoby'],correct:0,explain:'Strażnik bez imienia zna tylko rozkaz. Strażnik z imieniem może wysłuchać.'},task:'Odszukaj w spisie imię, którego nie zapisano atramentem.',partner:'mira'}]
};
