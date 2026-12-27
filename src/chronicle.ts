/**
 * Kronika siedmiu lat: epilog złożony z tego, co naprawdę wybrano. Dla każdego rozdziału jest jedno zdanie o skutku,
 * a po ciemnym finale to samo zdanie czyta się inaczej. Niczego nie zapisuje, liczy się od nowa z postaci.
 */
import type {Moral} from './data';
import type {Player} from './engine';
import {ALLIES,ALLY_IDS,alliesOf,mightOf,shadowOf,type AllyId} from './legacy';
import {questRecord} from './quests';
/** Ton epilogu: świat ocalony, świat pod nową władzą albo świat w ukryciu. */
export type Tone='light'|'dark'|'hidden';
export type Finale='legend'|'dawn'|'mercy'|'mask'|'price'|'morning'|'serve'|'usurper'|'night';
export const TONE:Record<Finale,Tone>={legend:'light',dawn:'light',mercy:'light',mask:'light',price:'light',morning:'light',serve:'dark',usurper:'dark',night:'hidden'};
type Entry={year:number;title:string;light:string;/** To samo zdanie po finale, w którym zgasło światło. */dark:string};
const flag=(p:Player,...f:string[])=>f.some(x=>p.flags.includes(x));
/** Pierwszy rok nie był jeszcze questem, dlatego czyta się go ze śladów w postaci. */
function firstYear(p:Player):Entry[]{
 const seal=p.route==='shadow'?{light:'W krypcie padła oferta i padła odpowiedź: „tak”. Potem było siedem lat, żeby zrozumieć, komu się odpowiedziało.',dark:'Wszystko zaczęło się w krypcie, od jednego uprzejmego „tak”. Kto umie słuchać, wiedziałby już wtedy.'}
  :flag(p,'peaceful')?{light:'Pierwsza pieczęć zamknęła się bez jednego uderzenia, bo ktoś zapytał, po co ją założono.',dark:'Pierwszą pieczęć zamknięto kiedyś samym zrozumieniem. Dziś nikt nie pamięta, że tak można.'}
  :{light:'Pierwszej pieczęci trzeba było bronić przed Cieniem, z różdżką, która ledwo słuchała. Ręce trzęsły się jeszcze tydzień.',dark:'Pierwszy Cień został pokonany w krypcie. Ostatni rzucasz Ty.'};
 const out:Entry[]=[{year:1,title:'Szept pod wieżą',...seal}];
 if(flag(p,'chapter2-truth','chapter2-friend','chapter2-secret'))out.push({year:1,title:'Echa pieczęci',...(flag(p,'chapter2-truth')?{light:'Dowody trafiły na biurko Lupina. Odtąd w zamku mówiło się: „najpierw powiedz komuś”.',dark:'Dowody trafiły kiedyś na biurko Lupina. Biurko stoi. Lupin nie.'}
  :flag(p,'chapter2-friend')?{light:'Dowód dostał Neville, a nie ktoś ważny. Tak powstał pierwszy krąg zaufania, jeszcze dwuosobowy.',dark:'Neville ma wciąż tamten dowód. Trzyma go za cegłą i czeka.'}
  :{light:'Dowód został w Twojej kieszeni na długo. Dopiero po latach wyszło na jaw, ile ważył.',dark:'Już wtedy dowód został w Twojej kieszeni. Od tego dnia kieszeń robiła się tylko głębsza.'})});
 if(flag(p,'enc:sentinel:won','enc:sentinel:peace'))out.push({year:1,title:'Druga pieczęć',...(flag(p,'q-y7-guardian-ally')?{light:'Strażnik Drugiej Pieczęci dostał to, o co nikt go nie pytał: dywan, okno i prawo wyboru.',dark:'Strażnik nie ma już rozkazu. Dlatego wyszedł w noc finału i do dziś go szukasz.'}
  :flag(p,'knot-kept')?{light:'Klucz z czarnego kamienia został przy Tobie. Bywa ciepły. Lepiej nie pytać, od czego.',dark:'Klucz z czarnego kamienia wisi Ci na szyi. Pasuje teraz do każdych drzwi w kraju.'}
  :flag(p,'enc:sentinel:peace')?{light:'Strażnika nazwano po imieniu i odszedł na bok. Od tej pory kłania się nisko, aż sypie się tynk.',dark:'Strażnik pamięta, że ktoś go kiedyś nazwał po imieniu. Tobie już się nie kłania.'}
  :{light:'Strażnik rozpadł się na kamienie. Flitwick pozbierał je do pudełka i podpisał: „przepraszam”.',dark:'Strażnik rozpadł się na kamienie. To był pierwszy raz, kiedy siła wystarczyła.'})});
 return out;
}
const CHAPTERS:Record<string,{year:number;title:string;ends:Record<string,{light:string;dark:string}>}>={
 ch3:{year:2,title:'Cztery oddechy',ends:{
  friends:{light:'Kiedy ktoś puka w ciemności, w tym zamku odpukuje się natychmiast i w kilka osób.',dark:'W krypcie nikt już nie puka. Z przyzwyczajenia nasłuchujesz co cztery oddechy.'},
  teacher:{light:'W rejestrze Lupina stoi zdanie, od którego uczy się dziś młodszych: „To nie więzień. To stróż”.',dark:'Rejestr Lupina spłonął jako pierwszy. Dwa krzesła w krypcie zostawiono, bo nikt nie wie po co są.'},
  secret:{light:'O pukaniu w krypcie nikt nie wiedział poza Tobą. To była Twoja pierwsza tajemnica i pierwsza, którą dało się oddać.',dark:'Nikt się nie dowiedział, z kim pukasz sobie na dobranoc. Teraz to nikt nie śmie zapytać.'}}},
 ch4:{year:2,title:'Obchód',ends:{
  watch:{light:'Obchód trzynastu kamieni do dziś ma grafik. Najwięcej chętnych jest na trzecią nad ranem.',dark:'Obchód trzynastu kamieni prowadzi teraz straż w czarnych płaszczach. Kroki ma równe i puste.'},
  word:{light:'Osmund Wick został na służbie z wyboru: ma okno, krzesło i pocztę. Codziennie ktoś mu odpukuje.',dark:'Obiecano Osmundowi, że codziennie ktoś zejdzie i odpuka. Osmund liczy dni.'},
  seal:{light:'Osmund Wick odszedł spokojnie, w pół zdania o rynnie. Rynna została naprawiona, żeby zdanie miało koniec.',dark:'Osmund Wick zdążył odejść w dobrych czasach. Niektórzy mu zazdroszczą.'},
  open:{light:'Drzwi zostały wtedy otwarte i trzeba było wielu lat, żeby nauczyć się z tym żyć. Osmund siedział na trawie i mówił, że warto.',dark:'Drzwi zostały wtedy otwarte. Tamtej nocy ktoś w górach podniósł głowę i pierwszy raz pomyślał o Tobie.'}}},
 ch5:{year:3,title:'Izba Pożegnań',ends:{
  'open-book':{light:'Pod kartką w holu, gdzie szukano sposobu, żeby nikogo nie skrzywdzić, przybyło po latach dwa tysiące podpisów.',dark:'Kartkę z holu zdjęto. Czterdzieścioro podpisanych wezwano, każde osobno.'},
  keeper:{light:'Lupin wciąż czyta na głos przy regale. Czasem ktoś po drugiej stronie prosi o powtórzenie rozdziału.',dark:'Przy regale stoi puste krzesło. Książka leży otwarta w połowie rozdziału.'},
  threshold:{light:'Chłodny ślad na czole zszedł dopiero w siódmym roku, pewnego zwykłego wtorku, przy grzance.',dark:'Chłodny ślad na czole nigdy nie zszedł. Teraz widać go w lustrze.'}}},
 ch6:{year:3,title:'Pierwszy głos',ends:{
  hour:{light:'Raz w roku przed regałem ustawia się kolejka. Każdy ma jedną godzinę na jedno zdanie i nikt się nie spieszy.',dark:'Kolejka przed regałem ustawia się nadal. Teraz to Ty słuchasz zza ściany.'},
  rest:{light:'Głos nauczył się nie odpowiadać. Mówią, że to najtrudniejsza lekcja, jaką ten zamek kiedykolwiek dał.',dark:'Głos wrócił do milczenia. Tym razem ze strachu.'},
  farewell:{light:'Izba Pożegnań stoi na planie zamku, narysowana drobnym, wyraźnym pismem Hermiony. Każdy wie, którędy wyjść.',dark:'Izbę Pożegnań starto z planu. Hermiona narysowała ją znowu, w podziemnej gazecie.'},
  master:{light:'Trzynasta ławka jest pusta. Trzeba było wstać, żeby to zrozumieć, i to było najdłuższe wstawanie w Twoim życiu.',dark:'Trzynasta ławka stoi teraz w sali tronowej. Nadal jest niewygodna i nadal nie wiesz dlaczego.'}}},
 ch7:{year:4,title:'Dziura po imieniu',ends:{
  hers:{light:'Komu trzeba powiedzieć coś trudnego, temu daje się tu miesiąc i kogoś, kto w tym czasie czyta na głos.',dark:'Pod portretem nikt już nie czyta. Na parapecie co rano leży jedno słowo: „czekam”.'},
  register:{light:'W rejestrze, przy trzynastej ławce, stoi imię Hildy Wick. Ludzie nadal zostawiają tam chleb.',dark:'W rejestrze imię Hildy Wick ktoś co noc odnawia piórem. Nie udało się ustalić kto.'},
  locked:{light:'Karteczka z cudzym imieniem przeleżała w Twojej kieszeni za długo. Przeprosiny napisano później na całej kartce.',dark:'Karteczek z imionami masz teraz całą szufladę. Zamyka się na klucz.'}}},
 ch8:{year:4,title:'Zaraz wracam',ends:{
  returned:{light:'Czytelnia ma najgłośniejszy obraz w zamku. Bibliotekarka udaje, że o nim nie wie, i nosi mu gazety.',dark:'Portret Hildy Wick wciąż karci za zagięte rogi. Robi to szeptem.'},
  named:{light:'W spisie mieszkańców zamku stoi „Ktoś, od zawsze”. Kiedy w nocy ktoś płacze, Ktoś przychodzi.',dark:'„Ktoś” zniknął ze spisu mieszkańców. Kiedy w nocy ktoś płacze, nadal słychać kroki. To jedyna dobra wiadomość.'},
  together:{light:'Kartki „Zaraz wracam” nikt nie zdjął. Pod pustą ramą rośnie kwiat i jest podlewany codziennie.',dark:'Kwiat pod pustą ramą usechł. Kartka „Zaraz wracam” wisi dalej.'},
  owned:{light:'Kobieta z portretu odzyskała głos ostatnia. Pierwsze zdanie powiedziała do Ciebie. Było krótkie i zasłużone.',dark:'Kobieta z portretu porusza ustami przez cały dzień. Już umiesz czytać z ruchu warg. Żałujesz.'}}},
 ch9:{year:5,title:'Wypalone miejsce',ends:{
  lamp:{light:'Co jedenaście dni ktoś wstaje przed świtem i bierze krówki. Nie pyta się tu po co.',dark:'Lampa na wysepce zgasła dla bezpieczeństwa. Ktoś i tak wstaje co jedenaście dni.'},
  record:{light:'Rada wciąż dostaje od McGonagall listy tak uprzejme, że papier trzeszczy. Odpisują tego samego dnia.',dark:'Protokół, który „nie istnieje”, krąży w odpisach. Znaleziono ich już trzydzieści. Przecinki stoją na baczność.'},
  hold:{light:'Zdanie „L.M. pamięta” zostało skreślone Twoją ręką i oddane Draconowi. Bez komentarza. Z komentarzem byłoby łatwiej.',dark:'Liczenie cudzych wstydów zaczęło się od jednego zdania. Dziś potrzeba do tego trzech sekretarzy.'}}},
 ch10:{year:5,title:'Światło na wyspie',ends:{
  name:{light:'Letycja Malfoy podpisuje listy z zawijasami, a na gobelinie jej miejsce jest trochę jaśniejsze. Nikt go nie poprawia.',dark:'Gobelin Malfoyów znowu ma dziurę. Tym razem wypaliła ją sama, w środku nocy, żeby nikt nie wiedział, gdzie jest.'},
  own:{light:'Ada wybrała sobie imię, stół i dwanaście krzeseł. Kolacja jest w niedzielę i zawsze ktoś przyprowadza kogoś.',dark:'Stół na wysepce nakrywa się nadal na dwanaście osób. Nikt nie pyta głośno, gdzie to jest.'},
  stitch:{light:'Srebrna łata świeci w galerii jak małe okno. Lucjusz nadal nie mówi o przeciągu. Za to pożycza łyżwy.',dark:'Srebrna łata świeci w galerii tak mocno, że kazano ją zasłonić. Zasłona też świeci.'},
  leash:{light:'Papier na rodzinę Malfoyów leżał w Twojej szufladzie. O tym, co się z nim stało, Draco opowiada swoim dzieciom.',dark:'Papier na rodzinę Malfoyów był pierwszy. Teraz masz taki na każdą.'}}},
 ch11:{year:6,title:'O jedno krzesło za dużo',ends:{
  counted:{light:'Na każdej liście w tym zamku zostawia się dziś na dole jedną wolną linijkę. Atrament stoi obok.',dark:'Listy są teraz bardzo dokładne. Wolnych linijek nie ma.'},
  quiet:{light:'„Jaki Rhys?” mówi się do dziś, kiedy trzeba kogoś osłonić. Wszyscy wiedzą, co to znaczy.',dark:'„Jaki Rhys?” odpowiada dwieście osiemdziesiąt osób na każdym przesłuchaniu. Chórem.'},
  favour:{light:'Notatki pisane równym, znajomym pismem zostały oddane razem z zaległym „dziękuję”. Było ich sto czternaście stron.',dark:'Notatki nadal przepisują się same. Od czasu do czasu na marginesie ktoś dopisuje: „proszę”.'}}},
 ch12:{year:6,title:'Pióro i Księga',ends:{
  chair:{light:'Krzesło z nazwiskiem „R. Pike” stoi przy stole. Kto pierwszy raz siada w tej sali, siada na nim.',dark:'Krzesło z nazwiskiem „R. Pike” kazano spalić. Rano stało na miejscu. I następnego ranka.'},
  gate:{light:'Szkoła Pike’a ma dziś dziewięćdziesiąt ławek i ani jednego egzaminu wstępnego.',dark:'Szkoła Pike’a przeniosła się pod ziemię. Pytania nadal mile widziane, tylko szeptem.'},
  letters:{light:'Każde urwane zdanie w Księdze Przyjęć ma już swoje zakończenie i godzinę kolacji.',dark:'Księga Przyjęć zatrzasnęła się i nie daje się otworzyć. Podobno ktoś zna do niej bajkę.'},
  blank:{light:'Rhysowi trzeba było opowiedzieć wszystko od początku. Słucha uważnie. Prosi, żeby nie opuszczać trudnych miejsc.',dark:'Miły chłopak z sowiarni nadal kłania się wszystkim. To jedyny człowiek w kraju, który się Ciebie nie boi. Nie wie, że powinien.'}}},
 ch13:{year:7,title:'Kto gasi świece',ends:{
  council:{light:'Co piątek przy długim stole nadal siedzą cztery domy, skrzaty i sowa. Sowa ma prawo głosu i go nadużywa.',dark:'Długi stół przerąbano na pół. Obie połowy spotykają się w piątki, w różnych piwnicach.'},
  hunt:{light:'Pięć luster zostało w kawałkach. Zrobiono z nich szkiełka do kalejdoskopu i podarowano pierwszorocznym.',dark:'Pięć luster kazano skleić. W każdym widać Ciebie, trochę spóźnionego.'},
  pact:{light:'Znak zapytania na przedramieniu został. Kiedy ktoś pyta, odpowiadasz, że to było właściwe pytanie.',dark:'Znak na przedramieniu od dawna nie jest już znakiem zapytania.'}}}
};
/** Krzywdy, które można było naprawić w siódmym roku. Bez tego nawet jasny finał zostawia je otwarte. */
const UNMENDED:Record<string,{flags:string[];text:string}>={
 'ch6/master':{flags:['q-y7-voice-ally'],text:'Głos z Izby nadal czeka na Twoje polecenia. Wygrano wojnę, a on wciąż nie wie, że mu wolno odejść.'},
 'ch8/owned':{flags:['q-y7-voice-ally'],text:'Kobieta z portretu nadal porusza ustami bez dźwięku. Mijasz ją szybko. Ona się nie spieszy.'},
 'ch10/leash':{flags:['q-y7-aunt-ally','q-y7-draco-free'],text:'Papier na rodzinę Malfoyów wciąż leży w Twojej szufladzie. Nikt o niego nie pyta. Wszyscy pamiętają.'},
 'ch12/blank':{flags:['q-y7-rhys-ally'],text:'Miły chłopak z sowiarni nadal pyta: „My się znamy?”. Świat jest ocalony, a jemu nadal nikt nie odpowiedział.'}
};
type Fate={light:string;gone:string;dark:string;hidden:string};
const FATES:Record<AllyId,Fate>={
 neville:{light:'Neville uczy zielarstwa. Na pierwszej lekcji mówi: „Można się bać i iść”. Potem podlewa.',gone:'Neville uczy zielarstwa daleko stąd. Przysłał nasiona bez listu.',dark:'Neville sadzi w ruinach szklarni coś, co rośnie wyłącznie w ciemności. Dużo tego.',hidden:'Neville niesie w kieszeni nasiona całej szklarni numer osiem.'},
 draco:{light:'Draco podpisuje się samym imieniem. W zegarze jego domu o piątej słychać trzy nuty.',gone:'Draco kłania Ci się z daleka, uprzejmie i na zawsze.',dark:'Draco siedzi w pierwszym rzędzie, prosty jak struna. Na każde pytanie odpowiada: „Rozważymy”.',hidden:'Draco idzie na końcu i zaciera ślady. Robi to z wielką elegancją.'},
 harry:{light:'Harry nie jest już sam na środku niczego. Prowadzi drużynę dziesięciolatków, która przegrywa z radością.',gone:'Harry wciąż czasem budzi się w środku nocy. Nie wie, do kogo by napisać.',dark:'Harry żyje. To jedyna rzecz, której nie udało Ci się ustalić na pewno, i o niej myślisz najczęściej.',hidden:'Harry idzie pierwszy. Co kilka minut ogląda się, czy wszyscy są.'},
 hermione:{light:'Hermiona napisała „Historię siedmiu lat”. Ma trzy tomy i czwarty z przypisami. Ten czwarty jest o Tobie.',gone:'W „Historii siedmiu lat” Hermiony jest przy Twoim nazwisku odsyłacz: „źródła sprzeczne”.',dark:'Hermiona wydaje gazetę, której nie potrafisz znaleźć. W każdym numerze jest jedno puste miejsce. Twoje.',hidden:'Hermiona zabrała całą bibliotekę w jednej torebce. Mówi, że musiała wybierać. Nikt jej nie wierzy.'},
 weasleys:{light:'Zegar u Weasleyów ma dziewiątą wskazówkę. Pokazuje „w drodze” i zawsze jest do niej przygotowany talerz.',gone:'U Weasleyów przy stole jest głośno i wesoło, i jedno miejsce mniej, niż miało być.',dark:'Wszystkie wskazówki zegara Weasleyów pokazują „śmiertelne niebezpieczeństwo”. Śmieją się przy nim najgłośniej w kraju.',hidden:'Fred i George prowadzą sprzedaż wysyłkową z niewiadomego miejsca. Zwroty przyjmuje mama.'},
 luna:{light:'Luna znalazła chrapaka krętorogiego. Obiecała nikomu nie mówić gdzie. Tobie pokazała palcem.',gone:'Luna przysyła Ci co roku pocztówkę z łąki. Jest na niej łąka i nic więcej.',dark:'Luna przychodzi czasem pod same Twoje okna, macha i odchodzi. Straże zawsze patrzą wtedy w inną stronę.',hidden:'Luna wie, dokąd idziecie. Twierdzi, że zawsze to wiedziała, i że będzie zupa.'},
 lupin:{light:'Lupin ma posadę na stałe, płaszcz bez łat i szalik z szesnastu kawałków. Tylko szalika używa.',gone:'Lupin odszedł bez pożegnania. Zostawił na biurku tabliczkę czekolady i nienapisane pytanie.',dark:'Lupin zniknął w lesie z szesnastoma osobami. Las z roku na rok robi się coraz większy.',hidden:'Lupin opowiada pierwszakom bajki na noc. Wszystkie dobrze się kończą. Sprawdza to dwa razy.'},
 teachers:{light:'Nauczyciele przyznali Ci osiem do jednego prawo do pytania o wszystko. Snape do dziś jest przeciw. Do dziś też odpowiada.',gone:'Nauczyciele uczą dalej. Twój portret wisi w korytarzu, trochę za wysoko, żeby się przyjrzeć.',dark:'Rada pedagogiczna zebrała się po raz ostatni przed świtem. Głosowali jednomyślnie. Za Tobą nie był nikt.',hidden:'Lekcje odbywają się o ósmej, jak zawsze. Pod gołym niebem, ale o ósmej.'},
 voice:{light:'Osmund i jego matka kłócą się przy rynnie. Cały zamek nuci basem przy sprzątaniu.',gone:'Zamek nie odzywa się od lat. Pukasz czasem w ścianę. Raz co cztery oddechy, na wszelki wypadek.',dark:'Zamek nie wykonuje Twoich poleceń. Schody skręcają. Drzwi się zacinają. Wszystkie naraz i zawsze przypadkiem.',hidden:'Zamek został sam i pilnuje pustych łóżek. W nocy oddycha za wszystkich, co cztery oddechy.'},
 aunt:{light:'Szalik z wysepki ma już dwieście łokci. W zimę mieści się pod nim pół Hogsmeade.',gone:'Na jeziorze co jedenaście dni jest ciemno. Draco i tak patrzy.',dark:'Na środku jeziora stoi domek, którego żaden rozkaz nie potrafi odnaleźć. Co jedenaście dni ktoś tam gotuje dla uciekinierów.',hidden:'Ciotka z wysepki otworzyła drzwi domku na oścież. Okazało się, że zmieści się więcej osób, niż wygląda.'},
 rhys:{light:'Rhys Pike dostał od Ministerstwa medal w bardzo ładnym pudełku. Trzyma w nim karmę dla sów. Medal nosi jedna z nich.',gone:'Rhys nosi wiadra i nie wie, że mógłby je odstawić. Ktoś powinien mu powiedzieć. Ktoś, czyli Ty.',dark:'Rhys nosi wiadomości między piwnicami. Nikt go nigdy nie zatrzymuje. „Jaki Rhys?”, mówią straże i same nie wiedzą czemu.',hidden:'Rhys zna wszystkie skróty. Bez niego nikt by nie wyszedł. Powiedziano mu to i musiał na chwilę usiąść.'},
 guardian:{light:'Kamienny Strażnik zwiedza kraj. Przysyła widokówki, każda waży cztery kilo.',gone:'Pod zamkiem leżą kamienie. Ktoś co roku układa je w kształt dłoni.',dark:'Kamienny Strażnik stanął w bramie pierwszej nocy. Trzeba było wybudować inną bramę.',hidden:'Kamienny Strażnik idzie za Wami trzy dni drogi, żeby nie straszyć. Słychać go i wszyscy śpią spokojniej.'}
};
/** Zakończenie finału, jeżeli kronika jest już zamknięta. */
export function finaleOf(p:Player):Finale|null{const e=questRecord(p,'ch14')?.ending;return e&&Object.hasOwn(TONE,e)?e as Finale:null}
const LEAN:Partial<Record<Moral,string>>={compassion:'miłosierdzie',cruelty:'chłód',ambition:'ambicja',loyalty:'lojalność',honesty:'prawda',law:'porządek',power:'siła',sacrifice:'poświęcenie'};
const leaning=(p:Player):Moral=>(Object.keys(LEAN) as Moral[]).reduce((a,b)=>p.morals[b]>p.morals[a]?b:a);
/** Tytuł zależy od finału, a w kilku finałach także od potęgi, cienia i liczby sojuszników. */
export function titleOf(p:Player,f:Finale):string{
 const allies=alliesOf(p).length,might=mightOf(p),shadow=shadowOf(p).length;
 return {legend:might>=90?'Najpotężniejsza moc wszech czasów':'Moc większa niż założyciele',dawn:allies>=11?'Serce Hogwartu':'Głos sześciuset',mercy:shadow>=3?'Łaska kogoś, kto znał ciemność':'Łaska silniejsza od śmierci',mask:'Ostrze w rękawie Hogwartu',price:'Oddana różdżka',morning:allies?'Bohater zwykłego śniadania':'Samotny świt',serve:'Prawa ręka Czarnego Pana',usurper:might>=80?'Czarne Imię, którego nikt nie wymawia':'Władza zdjęta z trupa',night:'Strażnik ostatniej świecy'}[f];
}
const LAST:Record<Moral,Record<Tone,string>>={
 compassion:{light:'Na pytanie, jak się to udało, odpowiadasz: „Ktoś kiedyś zapytał, czy mi zimno”.',dark:'Najdziwniejsze, że nadal pytasz ludzi, czy im nie zimno. Nikt nie śmie powiedzieć „tak”.',hidden:'Każdemu, kto płacze w drodze, oddajesz szalik. W górach masz ich na sobie już tylko jeden.'},
 loyalty:{light:'Siedem lat, sto spraw i ani jedna zakończona w pojedynkę. To jest cała tajemnica.',dark:'Lojalność jest dziś w całym kraju bezwzględna. Tylko już nikt nie wybiera wobec kogo.',hidden:'„Wrócimy”, mówisz co wieczór. Nikt nie pyta, skąd to wiesz. Wierzą Ci na słowo, bo zawsze było dotrzymane.'},
 honesty:{light:'Kronika nie pomija niczego. Także tych stron, które trudno było podpisać.',dark:'Ostatnią osobą w kraju, która mówi Ci prawdę, jest lustro. O trzeciej siedem.',hidden:'Prawda idzie z Wami w plecaku. Jest ciężka i nikt nie proponuje, żeby ją zostawić.'},
 law:{light:'Regulamin szkoły ma nowy punkt pierwszy: „Kto widzi krzywdę, ten ma głos”. Punktów drugich się nie rusza.',dark:'Panuje porządek. Taki, przy którym słychać, jak rośnie trawa. I jak przestaje.',hidden:'Nawet w górach obowiązuje regulamin: kolacja o szóstej, pobudka o siódmej, nikt nie zostaje sam.'},
 sacrifice:{light:'Kiedy pytają, co to kosztowało, pokazujesz okno. Za oknem jest trawa, a na niej ludzie. „Tyle”.',dark:'Oddano wszystko, żeby to mieć. Teraz masz to i nie ma już czego oddać.',hidden:'Zostawiono zamek, żeby ocalić ludzi. Od siedmiu lat uczono tu tego każdego dnia, tylko innymi słowami.'},
 ambition:{light:'Wiesz, że można było mieć więcej. Wiesz też, kto wtedy siedziałby obok. Nikt.',dark:'Nie ma już wyższego miejsca. Sprawdzasz to co rano.',hidden:'Ta noc się skończy, a wtedy to Ty wejdziesz pierwszymi drzwiami. Plan ma już sto stron.'},
 power:{light:'Jest w Tobie siła, której wszyscy się bali. I ręka, która co dzień wybiera, żeby jej nie użyć.',dark:'Siły starczyłoby na dziesięć takich krajów. Na jedną rozmowę przy grzankach jakoś jej nie starcza.',hidden:'Moc, której nie wystarczyło dziś, będzie większa jutro. Wilf Ambrose trzyma Ci światło, kiedy ćwiczysz.'},
 cruelty:{light:'Nie każdy wie, co było możliwe tamtej nocy. Ty wiesz. Dlatego nigdy nie podnosisz głosu.',dark:'Mówią, że serce masz z kamienia. Kamienie w tym zamku mają okna, dywany i przyjaciół.',hidden:'W ciemności uczysz się rzeczy, której nie uczono: jak nie być takim jak on. Idzie wolno. Ale idzie.'}
};
export type Page={year:number;title:string;text:string};
export type Chronicle={finale:Finale;tone:Tone;title:string;pages:Page[];people:{name:string;text:string;by:boolean}[];last:string;might:number;allies:number;shadow:number};
/** Cała kronika albo null, dopóki finał się nie rozstrzygnął. */
export function chronicle(p:Player):Chronicle|null{
 const finale=finaleOf(p);if(!finale)return null;const tone=TONE[finale],said=(e:{light:string;dark:string})=>tone==='dark'?e.dark:e.light;
 const pages:Page[]=firstYear(p).map(e=>({year:e.year,title:e.title,text:said(e)}));
 for(const [id,c] of Object.entries(CHAPTERS)){const e=questRecord(p,id)?.ending;if(!e||!c.ends[e])continue;const open=UNMENDED[id+'/'+e];pages.push({year:c.year,title:c.title,text:open&&tone!=='dark'&&!flag(p,...open.flags)?open.text:said(c.ends[e])})}
 const by=alliesOf(p);
 return {finale,tone,title:titleOf(p,finale),pages,people:ALLY_IDS.map(id=>{const on=by.includes(id),f=FATES[id];return {name:ALLIES[id].name,by:on,text:tone==='light'?(on?f.light:f.gone):on||tone==='dark'?f[tone]:f.gone}}),last:LAST[leaning(p)][tone],might:mightOf(p),allies:by.length,shadow:shadowOf(p).length};
}
/** Do testów: każde zdanie kroniki. */
export const CHRONICLE_TEXTS={CHAPTERS,FATES,LAST,UNMENDED};
