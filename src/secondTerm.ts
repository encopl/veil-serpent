/** Drugi semestr: wydarzenia, zajęcia specjalizacyjne, wyzwania i misja „Druga pieczęć”. Czyste dane i jedna funkcja wykonująca. */
import {LOCATIONS,SPELLS,type House,type Location,type Moral,type Npc,type SpellId} from './data';
import {addTrace,darkOf} from './darkArts';
import {ensureSchool,progress,inSecondTerm} from './education';
import {busy,clamp,flag,moral,note,rel,step,xp,type Player,type Relation} from './engine';
import {MENTORS,addTrust,type MentorId} from './mentors';
import {schoolStatus} from './school';
import {monthOpen,yearOf} from './year';
import {offend,type Risk} from './regulations';
import {TEMPTATIONS} from './temptations';
import {LIFE_SCENES} from './lifeTerm';
import {changeRelation,type Acquaintance} from './social';
import {THIRD_SCENES} from './thirdTerm';
import {FIFTH_SCENES} from './fifthTerm';
import {SIXTH_SCENES} from './sixthTerm';
import {SEVENTH_SCENES} from './seventhTerm';
import {HOUSE_SCENES} from './houseTerm';
import {WAY_SCENES} from './wayTerm';
import {FOURTH_SCENES} from './fourthTerm';
import {SPECIALIZATIONS,affinity,type SpecId} from './specializations';
type Effect={xp:number;/** Punkty domu, zapisywane raz pod stałym kluczem. */points?:number;coins?:number;tonic?:number;moral?:readonly [Moral,number][];rel?:readonly [Acquaintance,keyof Relation,number][];mentor?:readonly [MentorId,number][];mastery?:readonly SpellId[];trace?:readonly [number,number];flags?:readonly string[]};
type Need=(p:Player)=>string|null;
export type TermChoice={title:string;desc:string;need?:Need;/** Zużywa energię i wymaga znajomości. */spell?:SpellId;result:string;effect:Effect;/** Od 1.8.0: złamanie regulaminu, zawsze z widocznym ryzykiem. */risk?:Risk};
export type TermScene={kind:'event'|'class'|'challenge'|'mission';title:string;/** Brak oznacza pierwszy rok. */year?:2|3|4|5|6|7;text:string|((p:Player)=>string);location:Location;when:(p:Player)=>boolean;periods?:number;choices:readonly TermChoice[]};
const has=(...f:string[])=>(p:Player)=>f.some(x=>p.flags.includes(x));
const need=(ok:(p:Player)=>boolean,text:string):Need=>p=>ok(p)?null:'Wymaga: '+text+'.';
const attr=(k:keyof Player['attrs'],n:number,name:string)=>need(p=>p.attrs[k]>=n,name+' '+n);
const know=(s:Parameters<typeof progress>[1],f:'knowledge'|'practice',n:number,name:string)=>need(p=>progress(p,s)[f]>=n,(f==='knowledge'?'wiedza':'praktyka')+' '+n+' ('+name+')');
const monthFrom=(m:number)=>(p:Player)=>monthOpen(p,m);
/** Osiągnięte 25 biegłości i drugi semestr. Dom nigdy nie jest warunkiem. */
const path=(s:SpecId)=>(p:Player)=>(yearOf(p)>1||inSecondTerm(p))&&affinity(p,s)>=25;
/** Druga klasa każdej ścieżki, w drugim semestrze drugiego roku. */
const master=(s:SpecId)=>(p:Player)=>yearOf(p)>1&&inSecondTerm(p)&&affinity(p,s)>=40;
const houseScene=(house:House,scene:Omit<TermScene,'kind'|'location'|'when'>):TermScene=>({...scene,kind:'event',location:'dorm',when:p=>p.house===house&&inSecondTerm(p)});
/** Identyfikatory i kolejność wyborów trafiają do zapisów jako flagi `sc:<id>:<numer>`. */
export const TERM_SCENES={
 // Wydarzenia dostępne dla każdego.
 rafters:{kind:'event',location:'classroom',title:'Coś na belkach',when:p=>inSecondTerm(p),text:'Pod sklepieniem Sali Zaklęć ktoś ukrył cudzy pamiętnik. Właściciel stoi na środku i udaje, że nic się nie stało.',choices:[
  {title:'Przywołaj go zaklęciem Accio',desc:'Szybko i bez świadków',spell:'accio',result:'Pamiętnik wpadł Ci w dłonie zamknięty. Oddajesz go bez jednego pytania.',effect:{xp:12,points:3,mastery:['accio'],moral:[['honesty',1]]}},
  {title:'Unieś się po niego',desc:'Wingardium Leviosa na ławce',spell:'levitate',result:'Ławka zachybotała się nad salą. Rozległy się brawa, a pamiętnik wrócił do właściciela.',effect:{xp:12,points:3,mastery:['levitate']}},
  {title:'Dowiedz się, kto to zrobił',desc:'Rozmowa zamiast magii',result:'Winowajca sam wszedł na belki i sam oddał zgubę. Nie musiał znać Twojego nazwiska, żeby Ci uwierzyć.',effect:{xp:10,points:2,moral:[['law',2]]}}]},
 owl:{kind:'event',location:'court',title:'Sowa w śniegu',when:p=>inSecondTerm(p),text:'Pod arkadami leży szkolna sowa z listem przywiązanym do złamanego skrzydła. List jest zaadresowany do Draco.',choices:[
  {title:'Ulecz skrzydło',desc:'Episkey',spell:'mend',result:'Sowa dziobnęła Cię w palec, co podobno oznacza wdzięczność. List dotarł nieotwarty.',effect:{xp:12,points:3,mastery:['mend'],moral:[['compassion',2]],rel:[['dorian','trust',2]]}},
  {title:'Zanieś ją profesor Sprout',desc:'Bez wymagań',result:'Sprout przyjęła pacjentkę bez słowa i dała Ci kubek herbaty.',effect:{xp:10,mentor:[['brant',2]],moral:[['compassion',1]]}},
  {title:'Najpierw przeczytaj list',desc:'Wiedza kosztem zaufania',result:'„Nie pokazuj nikomu drugiego znaku”. Sowa patrzyła na Ciebie przez cały czas.',effect:{xp:10,coins:5,moral:[['honesty',-3],['ambition',2]],rel:[['dorian','respect',-1]],flags:['dorian-letter']}}]},
 evening:{kind:'event',location:'hall',title:'Wiosenny wieczór',when:monthFrom(6),text:'Stoły w Wielkiej Sali zniknęły, a pod zaczarowanym sklepieniem wirują płatki. Muzyka gra. Z kim spędzisz ten wieczór?',choices:[
  {title:'Z Neville’em, z dala od tłumu',desc:'Relacja z Neville’em',need:need(p=>p.rels.mira.fear<4,'Neville się Ciebie nie boi'),result:'Neville opowiedział, dlaczego łatwiej mu z roślinami niż z ludźmi. Pod koniec wieczoru przyznał, że chyba zmienia zdanie.',effect:{xp:10,rel:[['mira','trust',3]],moral:[['compassion',1]]}},
  {title:'Z Draco, przy szachach',desc:'Relacja z Draco',result:'Przegrywasz trzy razy. Za czwartym Draco popełnia błąd, którego nigdy by nie popełnił.',effect:{xp:10,rel:[['dorian','trust',3]],moral:[['ambition',1]]}},
  {title:'Z kimś, kto stoi pod ścianą',desc:'Reputacja wśród uczniów i punkty domu',result:'Ma na imię Edda, jest z innego domu i świetnie tańczy. Nikt wcześniej jej o to nie zapytał.',effect:{xp:10,points:4,rel:[['mira','respect',1],['dorian','respect',1]],moral:[['loyalty',1]]}}]},
 volunteers:{kind:'event',location:'court',title:'Namiot przy arenie',when:p=>inSecondTerm(p),text:'Turniej pojedynków potrzebuje nie tylko zawodników. Przy arenie brakuje kogoś, kto zadba o bezpieczeństwo.',choices:[
  {title:'Opatruj zawodników',desc:'Episkey',spell:'mend',result:'Siedem stłuczeń, jeden złamany nos i jedno złamane serce. Na to ostatnie nie było zaklęcia.',effect:{xp:12,points:6,mastery:['mend'],moral:[['compassion',1]]}},
  {title:'Utrzymuj osłony wokół widowni',desc:'Protego',spell:'ward',result:'Zabłąkane zaklęcie rozbiło się o Twoją osłonę metr przed pierwszym rzędem.',effect:{xp:12,points:6,mastery:['ward'],moral:[['sacrifice',1]]}},
  {title:'Prowadź tabelę wyników',desc:'Bez wymagań',result:'Trzy razy próbowano Cię przekupić. Tabela pozostała uczciwa.',effect:{xp:10,points:5,moral:[['law',2]]}}]},
 // Wydarzenia zależne od wcześniejszych decyzji, reputacji, wiedzy i zaklęć.
 patrol:{kind:'event',location:'hall',title:'Nocny obchód',when:p=>inSecondTerm(p)&&has('reported','council-truth','chapter2-truth')(p),text:'Lupin pamięta, że usłyszał od Ciebie prawdę, kiedy łatwiej było milczeć. Wręcza Ci latarnię. „Dziś idziesz ze mną”.',choices:[
  {title:'Idź przodem',desc:'Odwaga i szacunek Lupina',result:'Za gobelinem zamiast intruza siedział zagubiony pierwszoroczniak. Lupin pozwolił Ci odprowadzić go samodzielnie.',effect:{xp:14,points:5,rel:[['warden','trust',2]],moral:[['sacrifice',1]]}},
  {title:'Zapytaj o pieczęcie',desc:'Wiedza potrzebna w misji',result:'„Strażnicy mają imiona” — powiedział w końcu. — „Binns wie więcej. Zapytaj go, zanim zejdziesz”.',effect:{xp:14,mentor:[['quill',2]],moral:[['ambition',1]],flags:['rook-hint']}}]},
 deal:{kind:'event',location:'library',title:'Drugi znak Draco',when:p=>inSecondTerm(p)&&(has('council-secret','chapter2-secret','dorian-letter')(p)||p.rels.dorian.trust>=4),text:p=>p.flags.includes('dorian-letter')?'Draco kładzie na stole otwarty list. „Ktoś to czytał. Pytam tylko raz: Ty?”':'Draco odsuwa stos książek i odsłania rysunek drugiego znaku. „Tobie mogę to pokazać. Tylko Tobie”.',choices:[
  {title:'Powiedz mu prawdę i pracujcie razem',desc:'Zaufanie Draco',result:'Do północy odtwarzacie pół znaku. Drugiej połowy nie odtworzy nikt, kto pracuje w pojedynkę.',effect:{xp:14,rel:[['dorian','trust',3]],moral:[['honesty',2]],flags:['second-sign']}},
  {title:'Skopiuj znak, gdy odejdzie',desc:'Przewaga i ryzyko',result:'Masz znak. Masz też wrażenie, że Draco zostawił Cię samego celowo.',effect:{xp:14,coins:6,rel:[['dorian','respect',1],['dorian','trust',-3]],moral:[['ambition',2],['honesty',-2]],flags:['second-sign']}}]},
 rumours:{kind:'event',location:'hall',title:'Cisza przy stole',when:p=>inSecondTerm(p)&&(has('dark-exposed')(p)||schoolStatus(p).students<0||darkOf(p).suspicion>=6),text:'Kiedy siadasz do śniadania, rozmowy milkną. Ktoś przesuwa talerz o jedno miejsce dalej. Plotka zdążyła przed Tobą.',choices:[
  {title:'Usiądź mimo to i mów spokojnie',desc:'Empatia 5',need:attr('empathy',5,'empatia'),result:'Przy deserze ktoś zapytał Cię o zadanie z Eliksirów. Od tego się zaczyna.',effect:{xp:12,rel:[['mira','fear',-3],['dorian','fear',-2]],moral:[['honesty',1]]}},
  {title:'Zrób coś pożytecznego, bez słów',desc:'Naprawiasz rozbity dzban',result:'Nikt nie podziękował. Wszyscy zauważyli.',effect:{xp:10,points:3,rel:[['mira','fear',-2]]}},
  {title:'Niech się boją',desc:'Strach bywa użyteczny',result:'Obok Ciebie zawsze jest teraz wolne miejsce.',effect:{xp:10,rel:[['mira','fear',2],['dorian','respect',2]],moral:[['power',2]]}}]},
 younger:{kind:'event',location:'greenhouse',title:'Ktoś prosi o radę',when:p=>inSecondTerm(p)&&schoolStatus(p).students>=5,text:'Pierwszoroczniak czeka na Ciebie między donicami. Słyszał, że Ciebie warto zapytać. Jutro ma pierwszy pojedynek w życiu.',choices:[
  {title:'Naucz go jednej rzeczy: osłony',desc:'Protego',spell:'ward',result:'Przegrał, ale ani razu nie upadł. Opowiada o tym, jakby wygrał.',effect:{xp:12,points:4,mastery:['ward'],moral:[['loyalty',2]]}},
  {title:'Powiedz mu, że może odmówić',desc:'Bez wymagań',result:'Długo milczał, a potem odetchnął. Odwaga miała tego dnia inny kształt.',effect:{xp:12,points:2,moral:[['compassion',2]]}}]},
 fire:{kind:'event',location:'library',title:'Dym między regałami',when:p=>inSecondTerm(p)&&p.level>=4,text:'Mały płomień pełznie po grzbietach dziewiętnastowiecznych herbarzy. Bibliotekarka jest na drugim końcu sali.',choices:[
  {title:'Ugaś ogień wodą',desc:'Aguamenti',spell:'aguamenti',result:'Dwie księgi zamokły, dwieście ocalało. Bibliotekarka policzyła obie liczby.',effect:{xp:14,points:4,mastery:['aguamenti']}},
  {title:'Zakończ zaklęty płomień',desc:'Finite Incantatem',spell:'dispel',result:'Ogień zgasł w pół ruchu. Był zaklęty, więc ktoś go tu zostawił.',effect:{xp:14,points:4,mastery:['dispel'],flags:['library-arson']}},
  {title:'Wynieś, co zdołasz',desc:'Bez wymagań',result:'Trzy naręcza tomów i osmalony rękaw. Binns wyrecytował tytuł każdej ocalonej książki.',effect:{xp:12,points:2,mentor:[['quill',2]],moral:[['sacrifice',2]]}}]},
 poison:{kind:'event',location:'dungeon',title:'Kubek, którego nikt nie podał',when:p=>inSecondTerm(p)&&progress(p,'potions').knowledge>=40,text:'Uczeń siedzący dwa stoły dalej blednie i upuszcza kubek. Snape jest w gabinecie. Ty wiesz, czego trzeba.',choices:[
  {title:'Bezoar, natychmiast',desc:'Wiedza z Eliksirów, którą już masz',result:'Kamyk zadziałał. Snape zjawił się minutę później i po raz pierwszy zapomniał, co chciał powiedzieć.',effect:{xp:14,points:6,mentor:[['crewe',2]]}},
  {title:'Rozpoznaj truciznę i jej autora',desc:'Percepcja 5',need:attr('perception',5,'percepcja'),result:'Migdał, szałwia i zły żart. Sprawca przyznał się, zanim kubek przestał dymić.',effect:{xp:14,points:4,mentor:[['crewe',3]],moral:[['law',1]]}}]},
 portrait:{kind:'event',location:'library',title:'Portret bez podpisu',when:p=>inSecondTerm(p)&&progress(p,'history').knowledge>=45,text:'Kobieta z portretu w czytelni od stu lat nie odezwała się do nikogo. Rozpoznajesz jej naszyjnik z kroniki, którą omawiał Binns.',choices:[
  {title:'Zwróć się do niej po imieniu',desc:'Wiedza z Historii Magii',result:'„Wreszcie” — powiedziała. Opowiedziała Ci o strażnikach pieczęci i o tym, że każdy z nich miał kiedyś matkę.',effect:{xp:14,mentor:[['quill',2]],flags:['sentinel-name']}},
  {title:'Przekaż odkrycie Binnsowi',desc:'Wspólna zasługa',result:'Binns podyktował do katalogu dwa nazwiska: jej i Twoje.',effect:{xp:14,points:5,mentor:[['quill',4]],moral:[['honesty',1]]}}]},
 dreams:{kind:'event',location:'dorm',title:'Sen o drzwiach',when:p=>inSecondTerm(p)&&p.stage>=10,text:p=>p.route==='shadow'?'Głos, który kiedyś dał Ci wiedzę, wraca we śnie. „Druga pieczęć pęka. Ty wiesz, kto na tym zyska”.':'Śnisz o drzwiach pod zamkiem. Ktoś puka od środka, cicho i cierpliwie.',choices:[
  {title:'Obudź się i zapisz wszystko',desc:'Bez wymagań',result:'Rano w notatkach znajdujesz znak, którego nie pamiętasz. Pasuje do krypty.',effect:{xp:12,moral:[['honesty',1]],flags:['second-sign']}},
  {title:'Otwórz drzwi',desc:'Wiedza zakazana za cenę śladu',result:'Za drzwiami jest tylko Twoja twarz, starsza o wiele lat. Budzisz się z różdżką w dłoni.',effect:{xp:12,moral:[['power',2]],trace:[2,0],flags:['second-sign']}}]},
 // Jedno wydarzenie na dom, zależne od wcześniejszej próby.
 'house-veyr':houseScene('veyr',{title:'Sojusz przy kominku',text:p=>'Dwie grupy Ślizgonów chcą Twojego głosu w sporze o miejsce w drużynie. '+(p.flags.includes('house-virtue')?'Pamiętają, że Twoja droga była kiedyś uczciwa, i dlatego Ci ufają.':'Wiedzą, że umiesz dbać o własny interes, i dlatego Cię potrzebują.'),choices:[
  {title:'Zaproponuj próbę, którą obie strony uznają',desc:'Przebiegłość bez ofiar',result:'Wygrała lepsza osoba, a obie grupy są przekonane, że to był ich pomysł.',effect:{xp:12,points:6,moral:[['loyalty',2]]}},
  {title:'Sprzedaj swój głos drożej',desc:'12 sykli',result:'Obie strony zapłaciły. Jedna się o tym dowiedziała.',effect:{xp:12,coins:12,moral:[['ambition',2],['honesty',-2]],rel:[['dorian','respect',1]]}}]}),
 'house-aster':houseScene('aster',{title:'Zagadka kołatki',text:p=>'Kołatka w kształcie orła zadała pytanie, na które nikt nie zna odpowiedzi. Pół domu nocuje na schodach. '+(p.flags.includes('house-virtue')?'Wszyscy pamiętają, że dzielisz się tym, co wiesz.':'Ktoś szepcze, że pewnie zażądasz zapłaty.'),choices:[
  {title:'Szukajcie odpowiedzi razem',desc:'Praca wspólna',result:'Odpowiedzią było „nie wiem”. Trzydzieści osób musiało powiedzieć to jednocześnie.',effect:{xp:12,points:6,moral:[['loyalty',2]]}},
  {title:'Rozwiąż ją w pojedynkę',desc:'Intelekt 5',need:attr('mind',5,'intelekt'),result:'Drzwi otworzyły się przed Tobą. Za plecami słyszysz oklaski i jedno westchnienie.',effect:{xp:16,points:3,moral:[['ambition',2]]}}]}),
 'house-thorn':houseScene('thorn',{title:'Zakład na wieży',text:p=>'Ktoś założył się, że przejdzie po parapecie w deszczu. Tłum już skanduje. '+(p.flags.includes('house-virtue')?'Kilka osób patrzy na Ciebie: Ktoś przestraszony dostał kiedyś Twoją pomoc.':'Ktoś woła, że to zadanie w sam raz dla Ciebie.'),choices:[
  {title:'Zatrzymaj to, choć będą buczeć',desc:'Odwaga cywilna',result:'Buczeli krótko. Następnego dnia uczeń z parapetu przysiadł się do Ciebie na śniadaniu.',effect:{xp:12,points:6,moral:[['sacrifice',2]]}},
  {title:'Przejdź pierwszy, zabezpieczony',desc:'Kontrola 5',need:attr('control',5,'kontrola'),result:'Zaklęcie utrzymało Cię przy murze. Lupin, jak się okazało, też tam był.',effect:{xp:16,points:2,rel:[['dorian','respect',2],['warden','respect',-1]],moral:[['ambition',1]]}}]}),
 'house-sol':houseScene('sol',{title:'Pusta spiżarnia',text:p=>'Ktoś wynosi z kuchni jedzenie. Puchoni podejrzewają się nawzajem, a tego dom nie zna od lat. '+(p.flags.includes('house-virtue')?'Proszą Cię o pomoc, bo kiedyś nic za nią nie kosztowało.':'Nikt nie prosi Cię o pomoc wprost. Pamiętają cenę.'),choices:[
  {title:'Poczekaj w kuchni i wysłuchaj winnego',desc:'Cierpliwość',result:'Karmił bezdomnego kota i jego sześcioro kociąt. Dom przegłosował adopcję jednogłośnie.',effect:{xp:12,points:6,moral:[['compassion',2]]}},
  {title:'Zorganizuj warty',desc:'Porządek ponad domysły',result:'Kradzieże ustały pierwszej nocy. Kot nadal przychodzi, już oficjalnie.',effect:{xp:12,points:4,tonic:1,moral:[['law',2]]}}]}),
 // Zajęcia specjalizacyjne: biegłość 25, dwie pory dnia, wybór kierunku.
 'class-duelist':{kind:'class',location:'court',periods:2,title:'Klasa mistrzowska: Tempo',when:path('duelist'),text:'Lupin kreśli na bruku linię. „Po tej stronie wygrywa szybszy. Po tamtej cierpliwszy. Wybierz”.',choices:[
  {title:'Szybkość',desc:'Stupefy i Rictusempra +15',result:'Pod koniec nie słyszysz już własnych formuł, tylko ich skutki.',effect:{xp:15,mastery:['spark','tickle']}},{title:'Cierpliwość',desc:'Expelliarmus i Petrificus Totalus +15',result:'Przez pół godziny nie rzucasz nic. Jedno zaklęcie na końcu wystarcza.',effect:{xp:15,mastery:['bind','petrify']}}]},
 'class-defender':{kind:'class',location:'court',periods:2,title:'Klasa mistrzowska: Mur',when:path('defender'),text:'Sześciu uczniów rzuca zaklęcia naraz. Za Tobą stoi krzesło, które ma przetrwać lekcję.',choices:[
  {title:'Osłoń je',desc:'Protego i Finite Incantatem +15',result:'Krzesło ocalało. Dostajesz je na pamiątkę.',effect:{xp:15,mastery:['ward','dispel']}},{title:'Nie pozwól im podejść',desc:'Protego i Impedimenta +15',result:'Żadne z sześciorga nie przekroczyło linii. Jedno prosiło o korepetycje.',effect:{xp:15,mastery:['ward','impede']}}]},
 'class-healer':{kind:'class',location:'greenhouse',periods:2,title:'Klasa mistrzowska: Triaż',when:path('healer'),text:'Sprout rozkłada karty pacjentów. Jest ich pięcioro, a Ty masz siły na troje.',choices:[
  {title:'Lecz tych, którzy nie mogą czekać',desc:'Episkey +15 i napój',result:'Troje wyzdrowiało. Dwoje poczekało, trzymając się za ręce.',effect:{xp:15,mastery:['mend'],tonic:1}},{title:'Zorganizuj pomoc innych',desc:'Episkey i Aguamenti +15',result:'Pięcioro pacjentów, pięcioro pomocników. Sprout skreśliła pytanie z egzaminu, bo właśnie padła Twoja odpowiedź.',effect:{xp:15,mastery:['mend','aguamenti']}}]},
 'class-transmuter':{kind:'class',location:'classroom',periods:2,title:'Klasa mistrzowska: Materia',when:path('transmuter'),text:'McGonagall wysypuje na podłogę zawartość rozbitego zegara. „Zegar już był. Proszę mnie zaskoczyć”.',choices:[
  {title:'Zbuduj coś, co działa',desc:'Reparo i Wingardium Leviosa +15',result:'Mechaniczna ważka okrążyła salę dwa razy. McGonagall otworzyła jej okno.',effect:{xp:15,mastery:['repair','levitate']}},{title:'Zmień stan, nie kształt',desc:'Aguamenti i Glacius +15',result:'Zębatki stopiły się i zastygły w różę. McGonagall nie skomentowała, więc była zachwycona.',effect:{xp:15,mastery:['aguamenti','glacius']}}]},
 'class-scholar':{kind:'class',location:'library',periods:2,title:'Klasa mistrzowska: Ukryte pismo',when:path('scholar'),text:'Binns wskazuje Ci pustą kartę. „Została zapisana trzykrotnie. Przeczytaj choć raz”.',choices:[
  {title:'Zapytaj światła',desc:'Lumos i Flagrate +15',result:'Pierwsza warstwa to list miłosny, druga rachunek za węgiel. Trzeciej Binns każe Ci nie czytać.',effect:{xp:15,mastery:['light','flagrate']}},{title:'Zapytaj atramentu',desc:'Silencio i Confundo +15',result:'Zaklęcie strzegące karty na chwilę zapomniało, czego strzeże.',effect:{xp:15,mastery:['silence','confundo']}}]},
 'class-dark':{kind:'class',location:'dungeon',periods:2,title:'Klasa bez nazwy',when:path('dark'),text:'Snape zamyka drzwi i zdejmuje z półki fiolkę bez etykiety. „Są dwa sposoby, by poznać ciemność. Jeden z nich zostawia ślady”.',choices:[
  {title:'Zrozum ją, żeby ją rozpoznać',desc:'Finite Incantatem i Confundo +15',result:'„Rozsądnie” — mówi Snape. Brzmi to niemal jak ulga.',effect:{xp:15,mastery:['dispel','confundo'],mentor:[['crewe',1]]}},{title:'Poczuj ją',desc:'Zostawia ślad na różdżce.',result:'Przez chwilę cała sala wydaje się mniejsza od Ciebie. Potem ręka długo drży.',effect:{xp:15,mastery:['veil'],trace:[3,0],moral:[['power',2]]}}]},
 // Zajęcia mistrzowskie drugiego roku: biegłość 40 i drugi semestr.
 'master-duelist':{kind:'class',year:2,location:'court',periods:2,title:'Zajęcia mistrzowskie: Pierwszy ukłon',when:master('duelist'),text:'Flitwick, dawny mistrz pojedynków, staje na skrzynce i kłania Ci się nisko. „Większość walk rozstrzyga się w ukłonie. Proszę mi pokazać swój”.',choices:[
  {title:'Ukłon, po którym nikt nie chce walczyć',desc:'Depulso i Expelliarmus +15',result:'Flitwick opuszcza różdżkę pierwszy. „No i właśnie. A teraz to samo z kimś, kto Cię nie lubi”.',effect:{xp:18,mastery:['depulso','bind'],moral:[['compassion',1]]}},{title:'Ukłon, w którym czar jest już gotowy',desc:'Stupefy i Reducto +15',result:'Skrzynka przewraca się, a Flitwick ląduje na nogach i śmieje się w głos. „Trzydzieści lat na to czekam!”',effect:{xp:18,mastery:['spark','reducto'],moral:[['ambition',1]]}}]},
 'master-defender':{kind:'class',year:2,location:'court',periods:2,title:'Zajęcia mistrzowskie: Za plecami',when:master('defender'),text:'Lupin prosi, żeby za Tobą stanęło pięć osób z pięciu różnych lat. „Dobra tarcza nie pyta, kogo zasłania”.',choices:[
  {title:'Jedna szeroka tarcza',desc:'Protego i Impervius +15',result:'Tarcza rozciąga się jak namiot. Najmłodsza osoba z tyłu przestaje się kulić i zaczyna podpowiadać, skąd nadlatują czary.',effect:{xp:18,mastery:['ward','impervius'],moral:[['sacrifice',1]]}},{title:'Naucz ich osłaniać się nawzajem',desc:'Protego i Relashio +15',result:'Pięć krzywych tarcz zachodzi na siebie jak dachówki. Żadna z nich nie jest dobra, ale razem nic nie przepuszczają.',effect:{xp:18,mastery:['ward','relashio'],moral:[['loyalty',1]]}}]},
 'master-healer':{kind:'class',year:2,location:'greenhouse',periods:2,title:'Zajęcia mistrzowskie: Długi dyżur',when:master('healer'),text:'Pani Pomfrey pożyczyła szklarni sześć łóżek, a Sprout pożyczyła Pani Pomfrey Ciebie. Grypa nie czyta planu lekcji.',choices:[
  {title:'Zostań do ostatniej osoby',desc:'Episkey i Aguamenti +15',result:'O świcie w szklarni słychać sześć równych oddechów i jeden Twój, najcięższy. Ktoś przykrywa Cię kocem, który miał być dla mandragory.',effect:{xp:18,mastery:['mend','aguamenti'],moral:[['sacrifice',1]]}},{title:'Rozpisz dyżury i idź spać na czas',desc:'Episkey +15 i dwa napoje',result:'Kartka z dyżurami wisi do rana i nikt nie zasypia na stojąco. Pani Pomfrey prosi o jej kopię. „Wreszcie ktoś, kto dba też o lekarza”.',effect:{xp:18,mastery:['mend'],tonic:2,moral:[['law',1]]}}]},
 'master-transmuter':{kind:'class',year:2,location:'classroom',periods:2,title:'Zajęcia mistrzowskie: Skala',when:master('transmuter'),text:'McGonagall stawia na stole model zamku wielkości pudełka po butach. Brakuje mu jednej wieży. „Prawdziwej też kiedyś brakowało. Proszę zacząć od małej”.',choices:[
  {title:'Zbuduj wieżę w skali i powiększ',desc:'Engorgio i Reparo +15',result:'Wieża rośnie razem z oknami, a w jednym zapala się światło, którego nikt nie dodawał. McGonagall patrzy na nie dłużej niż na wieżę.',effect:{xp:18,mastery:['engorgio','repair'],moral:[['ambition',1]]}},{title:'Zmniejsz materiał i układaj po kamieniu',desc:'Reducio i Locomotor +15',result:'Dwieście ziarenek, z których każde jest prawdziwym kamieniem. Wieża stoi krzywo dokładnie tak jak ta za oknem.',effect:{xp:18,mastery:['reducio','locomotor'],moral:[['honesty',1]]}}]},
 'master-scholar':{kind:'class',year:2,location:'library',periods:2,title:'Zajęcia mistrzowskie: Przypis',when:master('scholar'),text:'Binns kładzie przed Tobą książkę, w której przypis jest dłuższy niż rozdział. „Ktoś bardzo chciał coś powiedzieć i bardzo się bał”.',choices:[
  {title:'Znajdź, kto pisał',desc:'Homenum Revelio i Lumos +15',result:'Czar nie znajduje człowieka, tylko ciepło dłoni na jednej ze stron, sprzed wieków. Binns kładzie na niej swoją i po raz pierwszy nie przechodzi na wylot.',effect:{xp:18,mastery:['revelio','light'],moral:[['compassion',1]]}},{title:'Znajdź, czego się bał',desc:'Confundo i Silencio +15',result:'Między wierszami powtarza się jedno słowo, za każdym razem inaczej zapisane. „Obchód”, czyta Binns. „Obhud. Opchód. On próbował to ukryć przed kimś, kto dobrze czytał”.',effect:{xp:18,mastery:['confundo','silence'],moral:[['ambition',1]]}}]},
 'master-dark':{kind:'class',year:2,location:'dungeon',periods:2,title:'Zajęcia bez wpisu w dzienniku',when:master('dark'),text:'Snape zdejmuje rękawiczkę i pokazuje bladą bliznę na nadgarstku. „Wszyscy mówią o cenie. Nikt nie mówi, komu się ją płaci”.',choices:[
  {title:'Zapytaj, czy było warto',desc:'Finite Incantatem i Relashio +15',result:'Snape długo zapina rękawiczkę. „To pierwsze rozsądne pytanie w tej sali od piętnastu lat”. Nie odpowiada, ale uczy Cię, jak wydostać się z cudzego uścisku.',effect:{xp:18,mastery:['dispel','relashio'],mentor:[['crewe',2]],moral:[['honesty',1]]}},{title:'Zapytaj, jak płacić mniej',desc:'Confundo i Petrificus Totalus +15 · ślad na różdżce',result:'„Tak samo mówił ktoś, kogo znałem”. Snape uczy Cię tego, o co prosisz, i przez cały czas patrzy na drzwi.',effect:{xp:18,mastery:['confundo','petrify'],trace:[2,0],moral:[['power',1]]}}]},
 // Praktyczne wyzwania.
 'trial-flight':{kind:'challenge',location:'classroom',title:'Wyzwanie: tor przeszkód z piór',when:p=>inSecondTerm(p)&&progress(p,'charms').lessons>=4,text:'Flitwick zawiesił w sali dwadzieścia obręczy. Rekord należy do niego i ma trzydzieści lat.',choices:[
  {title:'Pobij rekord',desc:'Praktyka z Zaklęć 70',need:know('charms','practice',70,'Zaklęcia'),result:'Rekord ma od dziś nowe nazwisko. Flitwick sam wpisał je na tablicę.',effect:{xp:18,points:8,mentor:[['marrin',3]]}},{title:'Ukończ tor czysto',desc:'Bez wymagań',result:'Bez jednego potrącenia. Flitwick klaskał tak długo, że zagłuszył dzwonek.',effect:{xp:10,points:3,mentor:[['marrin',1]]}}]},
 'trial-dark':{kind:'challenge',location:'court',title:'Wyzwanie: próba ciemności',when:p=>inSecondTerm(p)&&progress(p,'defence').lessons>=4,text:'Lupin zawiązuje Ci oczy. „Wskaż, skąd nadejdzie atak. Potem zdecyduj, co z nim zrobisz”.',choices:[
  {title:'Odbij wszystkie trzy ataki',desc:'Praktyka z Obrony 70',need:know('defence','practice',70,'Obrona'),result:'Trzy ataki, trzy osłony. Lupin sam zdjął Ci opaskę.',effect:{xp:18,points:8,rel:[['warden','respect',3]]}},{title:'Skup się na przetrwaniu',desc:'Bez wymagań',result:'Dwa z trzech. „Na wojnie to dobry wynik” — powiedział Lupin i natychmiast tego pożałował.',effect:{xp:10,points:3,rel:[['warden','respect',1]]}}]},
 'trial-brew':{kind:'challenge',location:'dungeon',title:'Wyzwanie: eliksir na czas',when:p=>inSecondTerm(p)&&progress(p,'potions').lessons>=4,text:'Klepsydra, jeden kociołek i składniki bez podpisów. Snape życzy powodzenia tonem, który nie pomaga.',choices:[
  {title:'Uwarz podwójną dawkę',desc:'Praktyka z Eliksirów 70',need:know('potions','practice',70,'Eliksiry'),result:'Srebrzysta para, dwie fiolki i ostatnie ziarnko piasku. Obie są Twoje.',effect:{xp:18,points:8,tonic:2,mentor:[['crewe',2]]}},{title:'Uwarz jedną, za to pewną',desc:'Bez wymagań',result:'Jedna fiolka, bez skazy. „Rozsądek” — zauważa Snape — „jest niedoceniany”.',effect:{xp:10,points:3,tonic:1}}]},
 'trial-shelter':{kind:'challenge',location:'greenhouse',title:'Wyzwanie: noc w szklarni',when:p=>inSecondTerm(p)&&progress(p,'herbology').lessons>=4&&progress(p,'transfiguration').lessons>=4,text:'Nadciąga wichura, a wschodnia ściana szklarni ma dziurę wielkości hipogryfa. Sprout i McGonagall po raz pierwszy od dawna zgadzają się w jakiejś sprawie: to zadanie dla Ciebie.',choices:[
  {title:'Zamień szkło w żywą ścianę',desc:'Praktyka z Transmutacji i Zielarstwa 60',need:p=>know('transfiguration','practice',60,'Transmutacja')(p)??know('herbology','practice',60,'Zielarstwo')(p),result:'Rano w ścianie kwitły powoje. Sprout i McGonagall znów się kłócą, tym razem o to, czyja to zasługa.',effect:{xp:18,points:8,mentor:[['brant',2],['wray',2]]}},{title:'Napraw, co się da',desc:'Bez wymagań',result:'Rośliny przetrwały. Dziura też, ale mniejsza.',effect:{xp:10,points:3,mentor:[['brant',1]]}}]},
 // Misja wieloetapowa. Między nimi leżą spotkania `echo` i `sentinel` z encounters.ts.
 'knot-sign':{kind:'mission',location:'hall',title:'Druga pieczęć: znak',when:p=>p.stage>=10&&!has('enc:sentinel:won','enc:sentinel:peace')(p),text:p=>'Na posadzce Wielkiej Sali o świcie pojawia się znak, taki sam jak w krypcie. Do śniadania zniknie. '+(p.flags.includes('chapter2-truth')?'Lupin już go widział i czeka na Twoje zdanie.':p.flags.includes('chapter2-friend')?'Neville stoi obok i nie udaje, że się nie boi.':'Poza Tobą nikt go nie zauważył.'),choices:[
  {title:'Zamknij salę i zawiadom Lupina',desc:'Zaufanie Lupina',result:'Lupin odwołał śniadanie pod pretekstem inwazji chochlików. Zejście należy do Ciebie. On będzie na górze.',effect:{xp:12,rel:[['warden','trust',2]],moral:[['law',1]],flags:['knot-rook']}},
  {title:'Zbadaj go z Neville’em i Draco',desc:'Zaufanie obojga 4+',need:need(p=>p.rels.mira.trust>=4&&p.rels.dorian.trust>=4,'zaufanie Neville’a 4 i Draco 4'),result:'Neville widzi w znaku korzenie, Draco zamek. Oboje mają rację.',effect:{xp:12,rel:[['mira','trust',1],['dorian','trust',1]],moral:[['loyalty',2]],flags:['knot-friends']}},
  {title:'Zetrzyj go i nic nikomu nie mów',desc:'Wiedza tylko dla Ciebie',result:'Posadzka jest czysta. Znak masz teraz na wewnętrznej stronie dłoni.',effect:{xp:12,moral:[['ambition',2],['honesty',-1]],flags:['knot-alone']}}]},
 'knot-name':{kind:'mission',location:'library',title:'Druga pieczęć: imię strażnika',when:p=>p.flags.some(f=>f.startsWith('sc:knot-sign:'))&&!has('enc:sentinel:won','enc:sentinel:peace')(p),text:'Pieczęci pilnuje ktoś, komu dawno nadano imię. Kto je zna, będzie mógł mówić, zamiast walczyć.',choices:[
  {title:'Przeszukaj spis założycieli',desc:'Wiedza z Historii Magii 50',need:know('history','knowledge',50,'Historia Magii'),result:'Imię zapisano światłem, nie atramentem. Brzmi jak pytanie.',effect:{xp:14,moral:[['honesty',1]],flags:['sentinel-name']}},
  {title:'Porównaj znak z zapiskami przyjaciół',desc:'Drugi znak albo pomoc przyjaciół',need:need(has('second-sign','knot-friends'),'poznany drugi znak albo wspólne badanie'),result:'Trzy niepełne notatki dały jedno pełne imię.',effect:{xp:14,moral:[['loyalty',1]],flags:['sentinel-name']}},
  {title:'Przygotuj się do walki',desc:'Bez imienia, za to z zapasami',result:'Dwa napoje, dobre buty i świadomość, że czasem kamień rozumie tylko kamień.',effect:{xp:12,tonic:2,moral:[['sacrifice',1]]}}]},
 'knot-end':{kind:'mission',location:'crypt',title:'Druga pieczęć: klucz z czarnego kamienia',when:has('enc:sentinel:won','enc:sentinel:peace'),text:p=>(p.flags.includes('enc:sentinel:peace')?'Strażnik czeka obok Ciebie, nie przeciw Tobie. ':'Strażnik klęczy nieruchomo. ')+'Klucz jest ciężki i ciepły. Za drzwiami ktoś przestał pukać i słucha, co zrobisz.',choices:[
  {title:'Zamknij pieczęć i oddaj klucz Lupinowi',desc:'Bezpieczeństwo zamku · 12 punktów domu',result:'Drzwi zamknęły się z westchnieniem. Lupin schował klucz i powiedział: „Nikt się nie dowie, co tu zaszło. Ja będę wiedział”.',effect:{xp:35,points:12,rel:[['warden','trust',4]],moral:[['sacrifice',3]],flags:['knot-done','knot-sealed']}},
  {title:'Podzielcie klucz na trzy części',desc:'Zaufanie Neville’a 6+',need:need(p=>p.rels.mira.trust>=6,'zaufanie Neville’a 6'),result:'Jedna część dla Neville’a, jedna dla Draco, jedna dla Ciebie. Żadne z Was nie otworzy tych drzwi w pojedynkę.',effect:{xp:35,points:8,rel:[['mira','trust',3],['dorian','trust',3]],moral:[['loyalty',3]],flags:['knot-done','knot-shared']}},
  {title:'Zatrzymaj klucz',desc:'Potęga i ślad na różdżce',result:'Klucz pasuje do Twojej dłoni, jakby na nią czekał. Zza drzwi dobiega coś, co mogłoby być śmiechem.',effect:{xp:35,coins:15,moral:[['power',4]],trace:[5,0],flags:['knot-done','knot-kept']}}]},
 ...THIRD_SCENES,
 ...FOURTH_SCENES,
 ...FIFTH_SCENES,
 ...SIXTH_SCENES,
 ...LIFE_SCENES,
 ...TEMPTATIONS,
 ...SEVENTH_SCENES,
 ...WAY_SCENES,
 ...HOUSE_SCENES
} as const satisfies Record<string,TermScene>;
export type TermSceneId=keyof typeof TERM_SCENES;
export const TERM_IDS=Object.keys(TERM_SCENES) as TermSceneId[];
export const termScene=(id:string):TermScene|undefined=>Object.hasOwn(TERM_SCENES,id)?TERM_SCENES[id as TermSceneId]:undefined;
export const sceneDone=(p:Player,id:string)=>p.flags.some(f=>f.startsWith('sc:'+id+':'));
/** Wydarzenia mijają razem z rokiem. Zajęcia specjalizacyjne zależą od biegłości, więc można je nadrobić. */
const offered=(p:Player,s:TermScene)=>(s.kind==='class'?(s.year??1)<=yearOf(p):(s.year??1)===yearOf(p))&&s.when(p);
export const openScenes=(p:Player)=>p.stage<1?[]:TERM_IDS.filter(id=>!sceneDone(p,id)&&offered(p,termScene(id)!));
/** Podpowiedź po rozdziale II: najbliższy krok misji „Druga pieczęć”. */
export function nextMission(p:Player):string|null{
 if(p.stage<10)return null;const s=openScenes(p).find(id=>termScene(id)!.kind==='mission');if(s)return termScene(s)!.title+' ('+LOCATIONS[termScene(s)!.location].name+')';
 return p.flags.includes('knot-done')?null:'zejdź do krypty pod wieżą i sprawdź, kto chodzi w ciemności';
}
export const KIND_NAMES:Record<TermScene['kind'],string>={event:'Wydarzenie',class:'Zajęcia specjalizacyjne',challenge:'Praktyczne wyzwanie',mission:'Misja'};
const MASTERY=15;
/** Akcja `sc:<id>:<numer wyboru>`. */
export function sceneBlocked(p:Player,action:string):string|null{
 const [,id,n]=action.split(':'),s=termScene(id);if(!s)return 'Nieznane wydarzenie.';if(busy(p))return 'Najpierw dokończ bieżącą czynność.';
 if(sceneDone(p,id))return 'Wydarzenie zakończone.';if(p.stage<1||!offered(p,s))return 'Jeszcze niedostępne.';
 const c=/^\d$/.test(n??'')?s.choices[Number(n)]:undefined;if(!c)return 'Nieznany wybór.';
 if(p.location!==s.location)return 'Udaj się: '+LOCATIONS[s.location].name+'.';
 if(c.spell){if(p.spells[c.spell]===undefined)return 'Nie znasz zaklęcia '+SPELLS[c.spell].name+'.';if(p.mana<SPELLS[c.spell].cost)return 'Wymaga '+SPELLS[c.spell].cost+' EM.'}
 return c.need?.(p)??null;
}
export function sceneAct(q:Player,action:string):boolean{
 if(sceneBlocked(q,action)!==null)return false;const [,id,n]=action.split(':'),s=termScene(id)!,c:TermChoice=s.choices[Number(n)],e=c.effect,lines=(c.risk&&offend(q,id,c.risk))??[c.result],gains=[e.xp+' doświadczenia'];
 flag(q,'sc:'+id+':'+n);for(const f of e.flags??[])flag(q,f);
 if(c.spell)q.mana-=SPELLS[c.spell].cost;
 if(e.points){ensureSchool(q).ledger['scene:'+id]=e.points;gains.push('punkty domu +'+e.points)}
 if(e.coins){q.coins=Math.max(0,q.coins+e.coins);gains.push((e.coins<0?'−'+-e.coins:e.coins)+' sykli')}
 if(e.tonic){q.items.tonic=(q.items.tonic??0)+e.tonic;gains.push('napój ×'+e.tonic)}
 for(const [k,v] of e.moral??[])moral(q,k,v);
 for(const [who,k,v] of e.rel??[])changeRelation(q,who,k,v);
 for(const [m,v] of e.mentor??[]){addTrust(q,m,v);gains.push('zaufanie: '+MENTORS[m].name+' +'+v)}
 for(const k of e.mastery??[])if(q.spells[k]!==undefined){q.spells[k]=clamp(q.spells[k]!+MASTERY,0,100);gains.push(SPELLS[k].name+' +'+MASTERY)}
 if(e.trace){addTrace(q,...e.trace);gains.push('ślad na różdżce')}
 xp(q,e.xp);ensureSchool(q).report={title:s.title,lines:[...lines,gains.join(' · ')+'.']};note(q,s.title+'. '+lines[0]);step(q,s.periods??1);return true;
}
