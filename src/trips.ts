/** Treść wyjazdów. Każdy ma trzy odcinki, towarzysza wybranego przed drogą i zakończenie zależne od tego, jak go spędzono. */
import type {Moral} from './data';
import type {Relation} from './engine';
import type {QuestChoice} from './quests';
import type {Acquaintance} from './social';
import {TRIPS_2} from './trips2';
import {TRIPS_3} from './trips3';
import {TRIPS_4} from './trips4';
import {TRIPS_5} from './trips5';
import {TRIPS_6} from './trips6';
import {TRIPS_7} from './trips7';
/** Charakter wyjazdu. Wygrywa ten, który pojawił się najczęściej, a przy remisie ostatni. */
export type Mood='warm'|'bold'|'keen';
export type TripChoice=Pick<QuestChoice,'title'|'desc'|'need'|'spell'|'potion'>&{result:string;mood:Mood;moral?:Partial<Record<Moral,number>>;/** Zmiana relacji z towarzyszem. */bond?:Partial<Relation>;coins?:number};
export type Beat={title:string;text:string;/** Co robi albo mówi towarzysz. */asides:Record<string,string>;choices:readonly TripChoice[]};
export type TripEnding={title:string;text:string;keepsake:string;about:string};
export type Trip={id:string;title:string;place:string;art:'hearth'|'hall'|'alley'|'coast'|'forest'|'village'|'lake';/** Miesiąc, w którym można wyruszyć, od piątku do niedzieli. */month:number;year?:2|3|4|5|6|7;/** Z jednej grupy można wybrać jeden wyjazd w roku. */group?:'winter';summary:string;who:readonly Acquaintance[];cost:number;beats:readonly [Beat,Beat,Beat];endings:Record<Mood,TripEnding>};
export const TRIPS=[
 {id:'burrow',title:'Ferie u Weasleyów',place:'Nora',art:'hearth',month:3,group:'winter',cost:0,who:['ron','ginny','fred'],
  summary:'Dom, który trzyma się na słowo honoru, i więcej ludzi niż krzeseł.',
  beats:[
   {title:'Za dużo rąk',text:'Kuchnia w Norze ma jeden stół i siedem osób, które wiedzą lepiej, jak lepić pierożki. Mąka wisi w powietrzu. Zegar na ścianie pokazuje, że wszyscy są w domu, i pani Weasley zerka na niego częściej niż na garnek.',
    asides:{ron:'Ron liczy pierożki. Jego zdaniem ktoś już podjada. Ma sos na brodzie.',ginny:'Ginny lepi najszybciej i najkrzywiej. „Smak jest w środku”, mówi do Percy’ego.',fred:'Fred wsuwa do jednego pierożka coś, co cicho cyka. Kładzie palec na ustach.'},
    choices:[
     {title:'Stań przy pani Weasley',desc:'Zapytaj, na kogo czeka zegar',mood:'warm',bond:{trust:1},moral:{compassion:1},result:'„Na nikogo”, mówi pani Weasley. „Lubię tylko patrzeć, jak nic nie wskazuje”. Podaje Ci wałek, a po chwili opowiada o świętach, kiedy trzy wskazówki naraz stały na słowie „w drodze”.'},
     {title:'Ogłoś zawody w lepieniu',desc:'Przegrani zmywają',mood:'bold',bond:{respect:1},result:'Zasady zmieniają się cztery razy w ciągu minuty. Wygrywa pan Weasley, którego nikt nie zauważył. Zmywają wszyscy, bo wszyscy oszukiwali.'},
     {title:'Obejrzyj zegar z bliska',desc:'Jak on właściwie działa?',mood:'keen',result:'Pod dziewięcioma wskazówkami jest wydrapany ślad po dziesiątej, krótszej. Pan Weasley mówi, że zegar należał do jego ciotki i że niektórych rzeczy nie wypada pytać przed kolacją. Po kolacji opowiada sam.'}]},
   {title:'Śnieg do pasa',text:'W nocy zasypało drzwi. Trzeba dostać się do kurnika, zanim kury uznają, że zostały porzucone. Ogród zniknął, zostały po nim tylko trzy czubki tyczek i coś, co pod śniegiem powoli się przesuwa.',
    asides:{ron:'Ron stoi za Tobą. „To gnom. Na pewno gnom. Niech idzie ktoś, kto nie jest mną”.',ginny:'Ginny już wyskoczyła przez okno i zapadła się po pachy. Uważa, że to był dobry plan.',fred:'Fred proponuje tunel. Ma nawet nazwę dla tunelu. Nie ma łopaty.'},
    choices:[
     {title:'Wytop ścieżkę',desc:'Ostrożnie, wzdłuż tyczek',spell:'flame',mood:'bold',bond:{respect:2},result:'Śnieg cofa się z sykiem i odsłania cegły. Gnom, który pod nim siedział, otrzepuje się, patrzy z urazą i pierwszy wchodzi do ciepłego kurnika.'},
     {title:'Kopcie na zmianę',desc:'Po dwadzieścia łopat na osobę',mood:'warm',bond:{trust:2},result:'Przy sześćdziesiątej łopacie przestajecie liczyć, a przy setnej rozmawiać. Do kurnika dociera się w milczeniu, które wcale nie jest niezręczne. Kury udają, że nie czekały.'},
     {title:'Idź śladem gnoma',desc:'On jakoś się tam porusza',mood:'keen',result:'Pod śniegiem jest cały system korytarzy, z półkami. Na jednej leży łyżka pani Weasley, na drugiej lewa skarpeta. Gnom prowadzi Cię do kurnika i pobiera opłatę w guzikach.'}]},
   {title:'Ostatni wieczór',text:'Ktoś gra na pianinie, w którym brakuje jednego dźwięku. Pani Weasley rozdaje swetry. Twój ma na przodzie literę, która mogłaby być Twoim inicjałem, gdyby ktoś trochę mniej się spieszył. Jutro wraca się do zamku.',
    asides:{ron:'Ron kładzie nogi na stole i mówi, że zawsze jest tak głośno. Brzmi, jakby się chwalił.',ginny:'Ginny siedzi na schodach i słucha. „Jak wyjedziecie, będzie słychać rury”, mówi.',fred:'Fred nic dziś nie wysadził. Sprawdza, czy ktoś to doceni.'},
    choices:[
     {title:'Zostań na schodach do końca',desc:'Nic nie trzeba mówić',mood:'warm',bond:{trust:2},moral:{loyalty:1},result:'Dom cichnie piętro po piętrze. Ostatni gaśnie pan Weasley, który wraca jeszcze po szklankę wody i przykrywa Wam kolana kocem, jakby siedzenie na schodach było tu zwyczajem.'},
     {title:'Zagraj brakujący dźwięk',desc:'Szklanką i łyżką',mood:'bold',bond:{respect:1},result:'Trafiasz za trzecim razem. Od tej chwili cały pokój czeka na to jedno miejsce w melodii i wszyscy patrzą na Ciebie, kiedy nadchodzi. Pianino nigdy nie brzmiało tak dobrze.'},
     {title:'Rozpruj i popraw literę',desc:'Pani Weasley pokaże jak',mood:'keen',moral:{honesty:1},result:'Pani Weasley siada obok z drugą parą drutów. Nie jest urażona. „Nareszcie ktoś mówi od razu”, stwierdza i uczy Cię oczka, którego nie zna nikt z jej dzieci.'}]}],
  endings:{
   warm:{title:'Miejsce przy stole',text:'Przy pożegnaniu pani Weasley odlicza głowy i zatrzymuje się dopiero, gdy doliczy Ciebie. W pociągu znajdujesz w kieszeni klucz bez karteczki. Nie pasuje do żadnych drzwi w zamku i nie musi.',keepsake:'Klucz od kuchni',about:'Z Nory. Podobno i tak nigdy nie zamykają.'},
   bold:{title:'Najgłośniejsze ferie',text:'Przez kilka następnych dni w uszach dźwięczy Ci cisza. Nora wysyła Wam za pociągiem sowę z listą strat: jedna szyba, dwa garnki, zero żalu. Podpisali się wszyscy, a jeden podpis cyka.',keepsake:'Guzik, który cyka',about:'Pamiątka od Freda. Lepiej nie pytać, do czego odlicza.'},
   keen:{title:'Dziesiąta wskazówka',text:'Na peronie pan Weasley wsuwa Ci do ręki coś małego. To krótka wskazówka, ta, po której na zegarze został ślad. „Ktoś kiedyś przestał być w drodze”, mówi. „Pomyślałem, że zadbasz o nią lepiej niż szuflada”.',keepsake:'Dziesiąta wskazówka',about:'Z rodzinnego zegara. W zamku zawsze wskazuje dół.'}}},
 {id:'home',title:'Ferie w domu',place:'Dom',art:'hearth',month:3,group:'winter',cost:0,who:['mira','hermione'],
  summary:'Własne łóżko, własne pytania i ktoś, kto wpadnie z wizytą.',
  beats:[
   {title:'Mniejsze drzwi',text:'Dom jest dokładnie taki, jaki był, i przez to wygląda na mniejszy. W przedpokoju pachnie pastą do podłogi. Ktoś z rodziny pyta, jak w szkole, i widać, że naprawdę chce wiedzieć, choć nie wie, o co zapytać dalej.',
    asides:{mira:'Neville przyjechał z doniczką dla gospodarzy. Wyciera buty tak długo, że robi się od tego cieplej.',hermione:'Hermiona wpada z sąsiedniego miasta i od progu pomaga tłumaczyć. Trochę za dobrze.'},
    choices:[
     {title:'Opowiedz o tym, co się udało',desc:'Resztę zostaw na później',mood:'warm',bond:{trust:1},result:'Opowieść rozkręca się sama. Przy schodach, które zmieniają kierunek, wszyscy się śmieją. Dopiero wieczorem ktoś mówi cicho: „A reszta?”. Mówi to jednak bez nacisku i zostawia uchylone drzwi.'},
     {title:'Powiedz też, czego się boisz',desc:'Oni zauważą i tak',mood:'bold',moral:{honesty:2},bond:{respect:1},result:'Nikt nie podnosi głosu. Ktoś dolewa herbaty do pełnej filiżanki. „Dobrze, że mówisz”, słyszysz w końcu. Tej nocy światło w kuchni pali się do późna, a rano nikt nie proponuje, żeby nie wracać.'},
     {title:'Zapytaj, co tu się zmieniło',desc:'Nie tylko u Ciebie mija rok',mood:'keen',moral:{compassion:1},result:'Zmieniło się więcej, niż pisano w listach. Sąsiad wyjechał, kot jest starszy, a jedno krzesło stoi teraz w piwnicy. W listach nikt o tym nie wspomniał, żeby nie robić Ci kłopotu.'}]},
   {title:'Pudło ze strychu',text:'Na strychu stoi pudło z Twoim imieniem. W środku są rzeczy sprzed listu z Hogwartu: rysunki, kamyk, zepsuta pozytywka i zeszyt, w którym ktoś małą ręką zapisał listę „Kim będę”. Pozycja czwarta jest zamazana.',
    asides:{mira:'Neville znajduje własną listę w pamięci. „U mnie na pierwszym miejscu był ogrodnik. Babcia kazała przepisać”.',hermione:'Hermiona nie czyta przez ramię. Kosztuje ją to widoczny wysiłek.'},
    choices:[
     {title:'Napraw pozytywkę',desc:'Najpierw znajdź wszystkie części',spell:'repair',mood:'keen',bond:{respect:1},result:'Dwie części leżą na dnie pudła, trzecia w kieszeni starego płaszcza. Reparo składa je w całość. Melodia jest krótsza, niż pamiętasz, i w połowie robi przerwę, jakby brała oddech.'},
     {title:'Pokażcie sobie swoje listy',desc:'Bez śmiania się',mood:'warm',bond:{trust:2},result:'Śmiejecie się oczywiście oboje, ale we właściwych miejscach. Przy pozycji czwartej milkniecie. Nie pamiętasz, co tam było. „To dobrze”, słyszysz. „Znaczy, że można wpisać coś nowego”.'},
     {title:'Dopisz pozycję czwartą',desc:'Atramentem, nie ołówkiem',mood:'bold',moral:{ambition:1},result:'Piszesz jedno zdanie i zamykasz zeszyt, zanim wyschnie. Odbija się na sąsiedniej stronie, na odwrót. W lustrze na strychu da się je przeczytać i nadal brzmi dobrze.'}]},
   {title:'Pytanie przy walizce',text:'Walizka stoi przy drzwiach. Ktoś z domu trzyma Twój szalik i jeszcze go nie oddaje. „Powiedz tylko jedno”, słyszysz. „Czy tam jest bezpiecznie?”. Za oknem zaczyna padać śnieg i nikomu się nie spieszy.',
    asides:{mira:'Neville otwiera usta, żeby pomóc, i zamyka je. To nie jest pytanie do niego.',hermione:'Hermiona nagle bardzo interesuje się rozkładem jazdy.'},
    choices:[
     {title:'„Nie zawsze. Ale nie jestem tam w pojedynkę”',desc:'Prawda, cała',mood:'bold',moral:{honesty:2},result:'Szalik ląduje na Twojej szyi, zawiązany dwa razy. „To mi wystarczy”, słyszysz. Nie wystarcza, to widać. Ale nikt nie zatrzymuje walizki i w tym jest więcej odwagi niż w niejednym pojedynku.'},
     {title:'Zostaw adres Lupina',desc:'Niech mają do kogo napisać',mood:'keen',moral:{law:1},result:'Kartka trafia na lodówkę, pod magnes w kształcie truskawki. Tydzień później Lupin wspomina, że dostał list z ośmioma pytaniami, i że na siedem umiał odpowiedzieć.'},
     {title:'Po prostu przytul',desc:'Na niektóre pytania to jedyna odpowiedź',mood:'warm',moral:{compassion:1},bond:{trust:1},result:'Trwa to dłużej niż pakowanie. Szalik pachnie pastą do podłogi i zostaje z Tobą aż do końca zimy. Pytanie zostaje także, ale odłożone na półkę, razem z kluczami.'}]}],
  endings:{
   warm:{title:'Zapalone okno',text:'Z drogi widać dom jeszcze przez trzy zakręty. W oknie na strychu ktoś zostawił światło. Listy, które przychodzą potem, są dłuższe i pisane przez więcej niż jedną osobę.',keepsake:'Kamyk ze strychu',about:'Zwyczajny. Zawsze cieplejszy, niż powinien.'},
   bold:{title:'Bez niedomówień',text:'Wracasz z lżejszą walizką, choć nic z niej nie wyjęto. W pierwszym liście z domu zamiast „czy wszystko dobrze” stoi: „napisz, co było trudne”. To najlepsze pytanie, jakie Ci dotąd zadano.',keepsake:'Kartka z lodówki',about:'Osiem pytań z domu. Przy siedmiu jest odpowiedź.'},
   keen:{title:'Melodia z przerwą',text:'Pozytywka jedzie z Tobą w skarpecie. W zamku gra czasem sama z siebie, zawsze o tej godzinie, o której w domu zamyka się drzwi na noc. Przerwa w środku trwa dokładnie jeden oddech.',keepsake:'Pozytywka',about:'Krótka melodia z przerwą na oddech.'}}},
 {id:'castle',title:'Ferie w pustym zamku',place:'Hogwart zimą',art:'hall',month:3,group:'winter',cost:0,who:['harry','luna','dorian'],
  summary:'Dwanaście choinek, garstka ludzi i korytarze, które mówią głośniej.',
  beats:[
   {title:'Jeden stół',text:'W Wielkiej Sali zostawiono jeden stół, bo pozostałe wyglądały smutno. Siadają przy nim wszyscy, którzy nie wyjechali: siedmioro uczniów i pięcioro nauczycieli. Nikt nie wie, gdzie jest czyje miejsce, i nikt nie chce zapytać pierwszy.',
    asides:{harry:'Harry nalewa sok temu, kto siedzi obok. Obok siedzi Snape. Obaj udają, że to normalne.',luna:'Luna kładzie na pustym krześle serwetkę. „Dla tego, kto jeszcze się zastanawia”.',dorian:'Draco siada na samym końcu. Po chwili jednak przesuwa krzesło o pół metra.'},
    choices:[
     {title:'Usiądź między nauczycielami',desc:'Ktoś musi zacząć',mood:'bold',bond:{respect:1},result:'McGonagall podaje Ci ziemniaki tak, jakby siedziało się tu od lat. Po minucie reszta miesza się jak źle potasowana talia. Snape dostaje papierową koronę i zdejmuje ją dopiero po deserze.'},
     {title:'Zapytaj, dlaczego kto został',desc:'Szczerze i bez litości',mood:'keen',moral:{compassion:1},result:'Powodów jest dwanaście i żaden nie brzmi smutno, dopóki się go nie powtórzy. Flitwick został, bo lubi, jak skrzypią puste schody. Hagrid mówi, że ktoś musi karmić to, czego nie wymienia z nazwy.'},
     {title:'Zaproponuj wspólny deser',desc:'Jedna misa, dwanaście łyżek',mood:'warm',bond:{trust:1},result:'Negocjacje o wiśnię na środku trwają dłużej niż cały posiłek. Wygrywa Binns, który nie może jej zjeść, ale prosi, żeby została na talerzu. Zostaje. Nikt nie waży się jej tknąć.'}]},
   {title:'Korytarz bez portretów',text:'Portrety wyjechały w odwiedziny do innych ram. Na trzecim piętrze zostały same tła: puste ogrody, puste gabinety. W jednym z nich, zwykle zasłoniętym przez grubego opata, widać małe drzwi z kołatką.',
    asides:{harry:'Harry ma już rękę na ramie. Przypomina sobie, że miał być ostrożny, i cofa ją o centymetr.',luna:'Luna mówi drzwiom „dzień dobry”. Uważa, że od tego należy zacząć.',dorian:'Draco twierdzi, że w ich dworze są takie trzy. Nie mówi, dokąd prowadzą. Pyta za to, czy prowadzisz, czy zamykasz pochód.'},
    choices:[
     {title:'Oświetl tło od środka',desc:'Różdżką tuż przy płótnie',spell:'light',mood:'keen',bond:{respect:1},result:'Za namalowanymi drzwiami rozbłyska namalowane światło. Widać półkę, a na niej dwanaście pędzli i list opata do samego siebie: „Nie zapomnij wrócić przed końcem ferii. Znowu”.'},
     {title:'Zapukajcie w ramę',desc:'Dwa razy, grzecznie',mood:'bold',moral:{law:-1},result:'Ktoś otwiera. To opat, w kapciach i bez peruki. Przez chwilę patrzycie na siebie z jednakowym zakłopotaniem. Za milczenie o kapciach zdradza Wam, które stopnie w zamku nie skrzypią.'},
     {title:'Popilnujcie obrazu do wieczora',desc:'Z kocem i herbatnikami',mood:'warm',bond:{trust:2},result:'Nic się nie wydarza i jest to bardzo dobre popołudnie. O zmierzchu opat wraca, zastaje straż przy własnej ramie i wzrusza się tak, że musi na chwilę wyjść z obrazu.'}]},
   {title:'Noc po ostatniej świecy',text:'O północy świece w sali gasną same, jedna po drugiej. Zamek osiada z westchnieniem. Gdzieś daleko pod podłogą odzywa się stukot, trzy razy, jak ktoś, kto sprawdza, czy naprawdę wszyscy wyjechali.',
    asides:{harry:'Harry patrzy na Ciebie, nie na podłogę. „Też to słyszysz. Dobrze. To znaczy, niedobrze”.',luna:'„On też nie ma dokąd wyjechać”, mówi Luna. Nie wyjaśnia, dlaczego „on”.',dorian:'Draco bardzo spokojnie mówi, że to rury. Mówi to dwa razy.'},
    choices:[
     {title:'Odpukaj raz',desc:'Żeby wiedział, że ktoś został',mood:'bold',moral:{sacrifice:1},result:'Cisza po Twoim stuknięciu jest inna niż przedtem, jakby ktoś w niej usiadł. Drugi stukot nie nadchodzi. Nie wiesz, czy to była dobra odpowiedź, tylko że jakaś.'},
     {title:'Zapisz godzinę i miejsce',desc:'Rano wszystko będzie wyglądać inaczej',mood:'keen',result:'Trzy stuknięcia, dwie minuty po północy, pod czwartym oknem. Rano kartka leży na miejscu, tylko atrament przy cyfrze „dwie” jest rozmazany, choć nikt jej nie dotykał.'},
     {title:'Obudźcie resztę na kakao',desc:'Nikt nie powinien tego słuchać w pojedynkę',mood:'warm',moral:{loyalty:1},bond:{trust:1},result:'Po kwadransie w kuchni siedzi dwanaście osób w szlafrokach. Lupin podnosi kubek i mówi, że to najlepsza rada pedagogiczna od lat. Stukotu nikt nie wspomina, ale każdy siada trochę bliżej.'}]}],
  endings:{
   warm:{title:'Dwanaście kubków',text:'Kiedy pozostali wracają z ferii, Wielka Sala znów ma cztery stoły. Czasem jednak ktoś z tamtej dwunastki łapie Twoje spojrzenie nad ziemniakami i unosi kubek. Nawet Snape. O pół centymetra.',keepsake:'Papierowa korona',about:'Zielona. Od wewnątrz podpisana: „Oddać. S.S.”'},
   bold:{title:'Stopnie, które nie skrzypią',text:'Znasz teraz zamek takim, jakim jest, gdy nikt nie patrzy. To trochę jak znać czyjeś drugie imię. Opat z trzeciego piętra kłania Ci się przy ludziach, a o kapciach nie padło ani jedno słowo.',keepsake:'Kapeć opata',about:'Namalowany. Mieści się w kieszeni, jeśli nie patrzeć.'},
   keen:{title:'Zapiski z pustego zamku',text:'Notes z ferii ma dziewięć stron i ani jednego wniosku. Są za to godziny, miejsca i dwanaście powodów, dla których ktoś został. Hermiona pożycza go na wieczór i oddaje z zakładką przy północy.',keepsake:'Notes z rozmazaną cyfrą',about:'Trzy stuknięcia pod czwartym oknem. Godzina niepewna.'}}},
 {id:'alley',title:'Dzień na Pokątnej',place:'Ulica Pokątna',art:'alley',month:7,cost:10,who:['hermione','mira','dorian'],
  summary:'Wiosenne zakupy, krzywe szyldy i dziesięć sykli na świstoklik.',
  beats:[
   {title:'Lista i tłum',text:'Pokątna pachnie deszczem, pergaminem i smażoną cebulą. Tłum niesie Was od witryny do witryny. Pod szyldem z kociołkami stoi mały chłopiec z listą zakupów dłuższą niż on sam i bardzo stara się nie płakać.',
    asides:{hermione:'Hermiona ma plan z podziałem na kwadranse. Pierwszy kwadrans właśnie się skończył.',mira:'Neville trzyma sakiewkę obiema rękami. Jeszcze niczego nie zgubił i boi się tego powiedzieć na głos.',dorian:'Draco idzie środkiem ulicy. Tłum rozstępuje się przed płaszczem, nie przed nim, i on to wie.'},
    choices:[
     {title:'Zajmijcie się chłopcem',desc:'Zakupy poczekają',mood:'warm',bond:{trust:2},moral:{compassion:1},result:'Ma na imię Tobias i w przyszłym roku idzie do Hogwartu. Przez godzinę odpowiadacie na pytania, od których samemu robi się lżej. Mamę znajdujecie w księgarni, przy dziale „Dzieci, zgubione”.'},
     {title:'Wejdź na beczkę i zawołaj',desc:'Głośno, na całą ulicę',mood:'bold',bond:{respect:1},result:'„Czyj to chłopiec?” Cała Pokątna milknie na sekundę, co podobno nie zdarzyło się od wojny. Z trzech sklepów naraz wybiegają trzy matki. Jedna z nich jest właściwa, dwie pozostałe i tak go przytulają.'},
     {title:'Przeczytaj jego listę',desc:'Lista powie, skąd przyszedł',mood:'keen',result:'Pierwsze cztery rzeczy są skreślone, a piąta to maść od aptekarza na rogu. Chłopiec zgubił się dokładnie między czwórką a piątką. Aptekarz trzyma jego mamę za łokieć i oboje wyglądają przez szybę.'}]},
   {title:'Sklep bez szyldu',text:'Boczna uliczka kończy się sklepikiem, w którym sprzedaje się rzeczy znalezione. Na ladzie leży szkolna odznaka z wydrapanym nazwiskiem. Sprzedawca mówi, że kosztuje sykla, a wiedza o tym, kto ją przyniósł, dwanaście.',
    asides:{hermione:'„To wbrew co najmniej trzem przepisom”, szepcze Hermiona. Nie ruszyła się jednak w stronę drzwi.',mira:'Neville ogląda odznakę pod światło. „Ktoś ją długo nosił. Agrafka jest wytarta z jednej strony”.',dorian:'Draco zna ten sklep. Mówi, że nie, i od razu wie, gdzie jest dzwonek.'},
    choices:[
     {title:'Zapłać za odznakę, nie za plotkę',desc:'Niech ktoś ją dostanie z powrotem',mood:'warm',moral:{honesty:1},coins:-1,result:'Sprzedawca owija odznakę w gazetę sprzed dziewięciu lat. Na zgięciu widać połowę zdjęcia: uczniowie przy jeziorze, wszyscy się śmieją, jedna osoba jest odwrócona. Nie wiesz jeszcze, czyja to odznaka. Wiesz, że nie jest na sprzedaż.'},
     {title:'Targuj się o obie rzeczy',desc:'On chce sprzedać bardziej, niż mówi',mood:'bold',need:{attr:{perception:4}},bond:{respect:2},result:'Zauważasz, że zerka na drzwi, a nie na Was. Cena spada do uśmiechu. Odznakę przyniosła staruszka, która powiedziała tylko, że siostra i tak jej już nie założy. Sprzedawca dodaje, że od miesiąca chciał to komuś powiedzieć.'},
     {title:'Odczytaj wydrapane nazwisko',desc:'Pod kątem widać więcej',mood:'keen',result:'Litery wydrapano od środka, spokojną ręką, żeby można było zacząć od nowa. Zostało „R” i data. Sprzedawca patrzy na Ciebie z szacunkiem i chowa odznakę pod ladę. „To jednak nie na handel”, mruczy.'}]},
   {title:'Ostatnie sykle',text:'Do świstoklika zostało pół godziny. Przy lodziarni gra orkiestra złożona z jednej osoby i pięciu instrumentów. Macie akurat tyle drobnych, żeby kupić jedną rzecz razem albo po jednej, ale gorszej.',
    asides:{hermione:'Hermiona ma w torbie cztery książki i minę kogoś, kto o piątej nie powie.',mira:'Neville zatrzymuje się przy sadzonkach. Jedna wyraźnie macha do niego listkiem.',dorian:'Draco mógłby zapłacić za wszystko. Trzyma rękę w kieszeni i pierwszy raz pyta, czy powinien.'},
    choices:[
     {title:'Jedne lody, dwie łyżki',desc:'I miejsce na krawężniku',mood:'warm',bond:{trust:2},result:'Lody zmieniają smak co trzy kęsy. Przy cebulowym oboje udajecie, że nic się nie stało. Orkiestra gra coś tylko dla krawężnika i dostaje za to ostatnią wafelkową końcówkę.'},
     {title:'Zagraj z orkiestrą',desc:'Szósty instrument leży w futerale',mood:'bold',bond:{respect:1},coins:4,result:'To talerze, więc trudno się pomylić i trudno tego nie zauważyć. Do kapelusza wpada tyle, że muzyk odlicza Wam połowę. „Wróćcie we wtorek”, prosi. „We wtorki nikt nie słucha”.'},
     {title:'Kup starą mapę ulic',desc:'Z ulicą, której już nie ma',mood:'keen',result:'Na mapie między apteką a bankiem jest zaułek, którego przed chwilą tam nie było. Sprawdzacie. Jest mur, a w murze jedna cegła cieplejsza od reszty. Świstoklik nie poczeka, więc zostaje na następny raz.'}]}],
  endings:{
   warm:{title:'Pół godziny za krótko',text:'Świstoklik szarpie Was z powrotem na dziedziniec, jeszcze z łyżką w ręku. Przez resztę tygodnia oboje znajdujecie w kieszeniach serwetki z lodziarni. Na jednej ktoś dopisał: „Do zobaczenia. Tobias”.',keepsake:'Srebrna łyżeczka',about:'Z lodziarni. Czasem smakuje cebulą.'},
   bold:{title:'Znani na Pokątnej',text:'Prorok Codzienny zamieszcza na dziewiątej stronie zdjęcie beczki. Na niej widać Ciebie, a obok pół twarzy z wyrazem głębokiego zażenowania. Ktoś wycina je z czterech egzemplarzy i rozwiesza na korytarzach.',keepsake:'Wycinek z Proroka',about:'Strona dziewiąta. Beczka wyszła bardzo dobrze.'},
   keen:{title:'Zaułek, którego nie ma',text:'Mapa wraca z Tobą do zamku. Wieczorami linie na niej przesuwają się o włos, jakby ulica przewracała się na drugi bok. Zaułek pojawia się tylko wtedy, gdy nikt go nie szuka.',keepsake:'Mapa ze zbędnym zaułkiem',about:'Cegła jest dwunasta od lewej. Dziś.'}}},
 {id:'coast',title:'Latarnia w Skerry',place:'Wybrzeże Skerry',art:'coast',month:8,cost:6,who:['cedric','luna','cho'],
  summary:'Weekend z Astronomią na wyspie, gdzie nocą nie wolno zgasnąć światłu.',
  beats:[
   {title:'Przypływ o siódmej',text:'Profesor Sinistra prowadzi grupę po kamieniach, które za godzinę znikną pod wodą. Latarnik wita Was na schodach, z ręką na temblaku. Mówi, że nocą trzeba będzie nakręcać mechanizm co dwie godziny i że nie zdoła zrobić tego jedną ręką.',
    asides:{cedric:'Cedrik już liczy ludzi i godziny. Siebie wpisał dwa razy i ma nadzieję, że nikt nie zauważy.',luna:'Luna zdejmuje buty. „Kamienie lubią wiedzieć, kto idzie”.',cho:'Cho patrzy na fale tak, jak patrzy się na drużynę przeciwną.'},
    choices:[
     {title:'Ułóż dyżury po równo',desc:'Bez bohaterów',mood:'warm',bond:{trust:2},moral:{law:1},result:'Nikt nie dostaje dwóch dyżurów, choć jedna osoba próbuje. Latarnik wiesza listę obok barometru. Zostaje tam potem na całe lato, bo, jak pisze w liście, „ładnie się na nią patrzy”.'},
     {title:'Weź dyżur o czwartej',desc:'Najgorszy ze wszystkich',mood:'bold',moral:{sacrifice:1},bond:{respect:2},result:'O tej godzinie morze i niebo mają ten sam kolor i trudno powiedzieć, gdzie się stoi. Korba jest zimna. Światło obchodzi wyspę i za każdym razem wraca, a Ty orientujesz się, że na to czekasz.'},
     {title:'Obejrzyj mechanizm',desc:'Może da się go nakręcić na dłużej',mood:'keen',result:'Jedno z kół ma wyłamany ząb i przez to traci minutę na każdym obrocie. Latarnik wie. „Mój ojciec też wiedział. Ta minuta jest po to, żeby ktoś tu przychodził”.'}]},
   {title:'Mgła',text:'Po północy mgła kładzie się na wodzie jak kołdra. Światło latarni odbija się od niej i wraca, nikomu niepotrzebne. Ze strony morza słychać dzwonek łodzi, raz z lewej, raz z prawej. Ktoś tam zgubił brzeg.',
    asides:{cedric:'Cedrik ma już w ręku linę. „Powiedz tylko, z której strony”.',luna:'Luna zamyka oczy i pokazuje palcem. Dzwonek odzywa się dokładnie tam.',cho:'Cho słucha z głową przechyloną na bok. „Oni kręcą się w kółko. Zawsze w lewo”.'},
    choices:[
     {title:'Nakreśl na skale znak',desc:'Ogniem, którego mgła nie zje',spell:'flagrate',mood:'bold',bond:{respect:2},result:'Linie płoną tuż nad wodą, niżej niż mgła. Dzwonek milknie, po czym rusza prosto na Was. Rybak wysiada, ogląda płomienny znak i pyta, czy mógłby mieć taki przy domu.'},
     {title:'Odpowiadajcie dzwonkiem',desc:'Na zmianę, równo, bez przerwy',mood:'warm',bond:{trust:2},result:'Dzwonicie czterdzieści minut. Ręce drętwieją, rytm nie. Łódź przybija po omacku, a rybak mówi, że płynął nie na dźwięk, tylko na to, że ktoś nie przestaje.'},
     {title:'Policz odstępy między dzwonkami',desc:'Prąd musi ich znosić stale tak samo',need:{attr:{mind:4}},mood:'keen',bond:{respect:1},result:'Co dziewięć uderzeń serca, zawsze w lewo. Krzyczysz do mgły jedno zdanie: „Trzymajcie w prawo, aż zacznie śmierdzieć wodorostami!”. Chwilę później łódź szura o piach.'}]},
   {title:'Pokój na górze',text:'Nad lampą jest pokoik z ławką i księgą, do której każdy latarnik wpisuje jedno zdanie o nocy. Ostatni wpis jest sprzed trzech dni. Latarnik podaje Wam pióro. „Kto trzymał światło, ten pisze”, mówi. „Taka zasada”.',
    asides:{cedric:'Cedrik mówi, że napisze po Tobie. Potem przyznaje, że nie wie, co się pisze, kiedy nikt nie wygrał.',luna:'Luna czyta stare wpisy na głos. Większość jest o fokach.',cho:'Cho siada na parapecie. „Mój ojciec zawsze pytał, jaki był wynik. Tu nie ma wyniku, prawda?”'},
    choices:[
     {title:'Napiszcie jedno zdanie razem',desc:'Po jednym słowie na zmianę',mood:'warm',bond:{trust:2},result:'„Tej nocy mgła zapukała i nikt nie udawał, że śpi”. Nie jest pewne, kto dodał „zapukała”. Latarnik czyta, kiwa głową i zdmuchuje atrament.'},
     {title:'Przeczytaj najstarszy wpis',desc:'Pierwsza strona ledwo się trzyma',mood:'keen',result:'„Noc spokojna. Od strony lądu, spod ziemi, ktoś puka. Żona mówi, że to foki”. Data ma prawie dwieście lat, a od Hogwartu dzieli wyspę całe morze. Wpisujesz pod spodem dzisiejszą datę i jedno: „Przeczytane”.'},
     {title:'Napisz, czego się nie udało',desc:'Księga ma wystarczająco dużo spokojnych nocy',mood:'bold',moral:{honesty:2},result:'Piszesz, że o czwartej przyszedł sen i światło stanęło na pół minuty. Latarnik długo milczy. Potem kartkuje wstecz i pokazuje palcem własny wpis, bardzo podobny, sprzed trzydziestu lat.'}]}],
  endings:{
   warm:{title:'Kto trzymał światło',text:'Rano morze oddaje kamienie i można wracać. Na pożegnanie latarnik nakręca mechanizm zdrową ręką i mówi, że dziś sobie poradzi. Światło wciąż widać z pociągu, choć jest środek dnia.',keepsake:'Rączka od korby',about:'Stara, zapasowa. Pasuje do dłoni, jakby na nią czekała.'},
   bold:{title:'Znak nad wodą',text:'Rybak przysyła do zamku kosz makreli z podziękowaniem. Kuchnia pachnie morzem przez trzy dni, a Snape przez trzy dni nie schodzi na obiad. Sinistra wystawia Ci z tego weekendu ocenę i dopisuje obok uśmiech.',keepsake:'Dzwonek z łodzi',about:'Odzywa się przed mgłą. Czasem także przed Snape’em.'},
   keen:{title:'Zgubiona minuta',text:'W drodze powrotnej sprawdzasz zegarek z zegarem na stacji. Spóźnia się o minutę. Nie poprawiasz go. Gdzieś na wyspie ktoś właśnie wchodzi po schodach, bo koło bez zęba znowu na niego zaczekało.',keepsake:'Ząb od koła',about:'Mosiężny, prawie nowy. Leżał w szufladzie od trzech pokoleń.'}}},
 ...TRIPS_2,
 ...TRIPS_3,
 ...TRIPS_4,...TRIPS_5,
 ...TRIPS_6,
 ...TRIPS_7
] as const satisfies readonly Trip[];
export type TripId=typeof TRIPS[number]['id'];
/** Herbata w Hogsmeade: raz w każdy weekend, z każdą osobą raz w roku. */
export const TEA:Record<Acquaintance,string>={
 mira:'Neville zamawia herbatę z melisy i pyta kelnerkę, skąd mają melisę. Pół godziny później macie w kieszeniach sadzonki, a w Trzech Miotłach nikt nie pije już niczego innego.',
 dorian:'Draco krytykuje obrus, filiżanki i sufit. Potem milknie i dolewa Ci, nie pytając. Przy wyjściu mówi, że następnym razem usiądziecie przy oknie. Następnym razem.',
 warden:'Lupin wygrzewa dłonie na kubku i pyta o rzeczy, które nie są w programie. O to, co czytasz przed snem. Kiedy wychodzi, zostawia na stole połówkę czekolady.',
 harry:'Harry wybiera stolik w kącie, skąd widać drzwi. Po drugiej herbacie przestaje na nie patrzeć i opowiada o najgorszej kolacji w swoim życiu tak, że boli Cię brzuch ze śmiechu.',
 hermione:'Hermiona obiecuje, że nie będzie mówić o lekcjach. Wytrzymuje jedenaście minut. Umawiacie się, że to nowy rekord i że trzeba go będzie pobić.',
 ron:'Ron zamawia wszystko, co ma w nazwie „podwójne”. Liczy drobne, czerwienieje i odkrywa, że już zapłacone. „Oddam”, mówi. „W żabach albo w przysługach”.',
 ginny:'Ginny opowiada o Norze tak, że słychać schody. W zamian chce jednej historii, której nikt jeszcze nie zna. Dostaje ją i zamyka na klucz, jak mówi, „razem z miotłą”.',
 fred:'Fred przez całą herbatę niczego nie wysadza. Siedzi, miesza łyżeczką i pyta, czy ludzie śmialiby się z niego także wtedy, gdyby nie był zabawny. Potem cukiernica jednak wybucha.',
 luna:'Luna pije ze spodka, bo filiżanka była zajęta. W środku siedzi biedronka. Rozmawiacie szeptem, żeby jej nie obudzić, i okazuje się, że szeptem mówi się ciekawsze rzeczy.',
 cedric:'Co chwilę ktoś podchodzi pogratulować Cedrikowi. Za piątym razem prosi Cię, żeby zamienić się miejscami. Z Twojego krzesła, mówi, lepiej widać ulicę. I gorzej jego.',
 cho:'Cho układa z cukierniczek szyk Krukonów i pyta, gdzie jest dziura. Pokazujesz. Patrzy na stół, potem na Ciebie i chowa jedną cukierniczkę do kieszeni. Dziury już nie ma.',
 dumbledore:'Dyrektor zamawia gorącą czekoladę z trzema piankami i jedną oddaje Tobie. Przez kwadrans rozmawiacie wyłącznie o skarpetkach. Masz wrażenie, że chodziło o coś jeszcze.'
};
