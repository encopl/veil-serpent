/** Przejście między latami: decyzja gracza, trzy sceny wakacyjne i jedyne miejsce, które zamyka rok szkolny i zaczyna następny. */
import {MORALS,type Moral,type Origin} from './data';
import {WEEK,YEAR} from './calendar';
import {ensureCup} from './cup';
import {EXAM_IDS,SUBJECT_IDS} from './curriculum';
import {PASS,TOTAL_LESSONS,current,ensureSchool,schoolOf} from './education';
import {busy,flag,maxHP,maxMana,moral,note,xp,type Player,type Relation} from './engine';
import {QUESTS,questRecord,questStatus} from './quests';
import {schoolStatus} from './school';
import {openScenes} from './secondTerm';
import {ACQUAINTANCES,changeRelation,nameOf,relationOf,type Acquaintance} from './social';
import {ROUNDS,roundOf} from './tournament';
import {HOME_TWO,KEEPSAKES,LETTERS_TWO,QUIET_TWO,type RoundFate} from './summer2';
import {HOME_THREE,LETTERS_THREE,QUIET_THREE,type VoiceFate} from './summer3';
import {HOME_FOUR,LETTERS_FOUR,QUIET_FOUR,type WordFate} from './summer4';
import {HOME_SIX,LETTERS_SIX,QUIET_SIX,type PlateFate} from './summer6';
import {HOME_FIVE,LETTERS_FIVE,QUIET_FIVE,type IsleFate} from './summer5';
import {LAST_YEAR,OF_YEAR,yearOf,yearTime,type Certificate,type YearRecord} from './year';
/** Trwające wakacje. Zapis pamięta tylko dotychczasowe wybory. */
export type SummerRecord={who:Acquaintance;picks:number[]};
export type SummerChoice={title:string;desc:string;result:string;moral?:readonly [Moral,number];rel?:readonly [keyof Relation,number];coins?:number;tonic?:number};
export type SummerScene={title:string;text:string;choices:readonly SummerChoice[]};
export const SUMMER_SCENES=3;
type Home={place:string;choices:readonly [SummerChoice,SummerChoice,SummerChoice]};
const HOME:Record<Origin,Home>={
 ordinary:{place:'W domu nic się samo nie zapala, schody prowadzą zawsze w to samo miejsce, a czajnik gwiżdże, bo jest czajnikiem. Przez pierwszy tydzień wszyscy przy stole pytają o jedno i udają, że wcale nie pytają.',choices:[
  {title:'Opowiedz wszystko, co wolno',desc:'Do kufra trafi stara latarka',result:'Opowieść trwa do północy. Kiedy dochodzisz do krypty, mówisz „piwnica” i nikt nie dopytuje. Rano w kufrze leży latarka z karteczką: „Gdyby to Wasze światło kiedyś nie działało”.',moral:['honesty',1]},
  {title:'Pomóż w domu bez różdżki',desc:'Do kufra trafi zwój mocnego sznurka',result:'Malujecie płot, a potem drugi raz ten sam płot, bo pierwszy kolor się nie spodobał. Dłonie bolą inaczej niż po ćwiczeniach. Sznurek z szopy jedzie z Tobą, bo kto wie.',moral:['loyalty',1]},
  {title:'Zapisz, czego nie umiesz wyjaśnić',desc:'Do kufra trafi zeszyt w kratkę',result:'Zeszyt miał być na rachunki. Po trzech wieczorach jest w nim plan zamku, dwadzieścia pytań i jedna odpowiedź. Odpowiedź też kończy się znakiem zapytania.',moral:['ambition',1]}]},
 ancient:{place:'Portrety w długim korytarzu milkną, kiedy przechodzisz. Przy kolacji rozmawia się o nazwiskach, a dopiero przy deserze o Tobie. Ktoś uprzejmie pyta, czy ten rok przyniósł rodzinie coś, o czym warto wspominać.',choices:[
  {title:'Powiedz, z kim Ci było po drodze',desc:'Do kufra trafi srebrna szpilka',result:'Przy jednym z nazwisk ktoś odkłada widelec. Mówisz dalej. Wieczorem najstarsza ciotka przypina Ci do szaty szpilkę bez herbu. „Nosiłam ją, kiedy chciałam być tylko sobą”.',moral:['honesty',1]},
  {title:'Wysłuchaj portretów, nie rodziny',desc:'Do kufra trafi klucz bez zamka',result:'Portrety wiedzą więcej, niż wypada. Prapradziadek w za dużej kryzie wspomina „kamienie, których trzeba było pilnować” i nagle zasypia. Pod jego ramą znajdujesz klucz, do którego nic nie pasuje.',moral:['ambition',1]},
  {title:'Poproś o wieczór bez pytań',desc:'Do kufra trafi talia kart',result:'Cisza przy stole trwa trzy oddechy. Potem ktoś się śmieje i wyjmuje karty. Przegrywasz dwanaście razy z rzędu, za każdym razem uczciwiej. Talia ląduje w Twoim kufrze.',moral:['loyalty',1]}]},
 wanderer:{place:'Na parapecie leżą obok siebie gazeta z ruchomym zdjęciem i rachunek za prąd. W tym domu od zawsze mówi się dwoma językami naraz i nikt nie pyta, który jest Twój. Pyta się za to, dlaczego tak mało jesz.',choices:[
  {title:'Zostań w kuchni do końca',desc:'Do kufra trafi przepis na zupę',result:'Obieracie ziemniaki i mówicie o wszystkim po trochu. Trudne rzeczy łatwiej przechodzą między jednym ziemniakiem a drugim. Przepis dostajesz spisany na odwrocie rozkładu jazdy.',moral:['compassion',1]},
  {title:'Pokaż, czego można się nauczyć',desc:'Do kufra trafi kieszonkowe lusterko',result:'Bez różdżki tłumaczysz ruch nadgarstka drewnianą łyżką. Po godzinie cały dom macha łyżkami i nikt nie trafia w akcent. Lusterko jest po to, żeby widzieć własny nadgarstek.',moral:['ambition',1]},
  {title:'Przejdźcie się razem po okolicy',desc:'Do kufra trafi gładki kamyk',result:'Idziecie tą samą drogą co zawsze i okazuje się, że znasz na niej każdą dziurę. Kamyk z ostatniego zakrętu jest ciepły od słońca. W kieszeni długo taki zostaje.',moral:['loyalty',1]}]}
};
const LETTERS:Record<Acquaintance,string>={
 mira:'„Babcia mówi, że ten rok mi posłużył. Nie wiem, czy to pochwała, bo powiedziała to do sokownika. Zasadziłem coś za szopą. Nie wiem jeszcze, czym jest, ale wieczorem odwraca się w stronę domu. Przywiozę Ci odnóżkę. Pamiętasz, żeby jeść? Neville”.',
 dorian:'List jest krótki i napisany na bardzo drogim papierze. „Tu jest nudno i wszyscy są uprzejmi. Przyszły trzy listy bez nadawcy. Nie otworzyłem żadnego. Nie proszę o pomoc. Piszę, bo komuś trzeba. D.M.” Słowo „trzeba” zastąpiło inne, starannie zamazane.',
 warden:'„Wakacje są od tego, żeby odpoczywać, więc napiszę krótko. Zajrzałem dwa razy tam, gdzie obiecałem zaglądać. Jest cicho. Trzeci raz pójdę w sierpniu. W kopercie znajdziesz tabliczkę czekolady, trochę połamaną. Sowa nie przyznaje się do niczego. R. Lupin”.',
 harry:'„U mnie jak zwykle, czyli zamek w drzwiach z niewłaściwej strony. Hedwiga siedzi na szafie i obraża się na wszystkich po równo. Śniły mi się schody i chodziliśmy po nich razem, tylko że w tym śnie wiedzieliśmy dokąd. Odpisz cokolwiek. Harry”.',
 hermione:'Koperta waży tyle, co mała książka. „Przeczytałam program na drugi rok. Cały. Zrobiłam spis pytań, których nie ma w programie, a powinny być, i dołączam kopię. PS Odpoczywaj. Mówię poważnie, w punkcie dwunastym jest rozkład odpoczynku. Hermiona”.',
 ron:'„Mama pyta, czy jesz. Tata pyta, do czego służy zszywacz. Bliźniacy pytają, czy przechowasz coś dla nich w kufrze, i kazali mi nie pisać, co to jest. Ja nie pytam o nic, tylko tu jest bardzo głośno i trochę za cicho naraz. Ron”.',
 ginny:'„Umiem już skręcać w obie strony! Wiemy o tym tylko my dwoje i pająk w szopie. W tym roku będę w reprezentacji albo przynajmniej w drodze do niej. Nie waż się o mnie zapomnieć przez wakacje. G.”',
 fred:'List wybucha po otwarciu, ale uprzejmie: konfetti układa się w słowa. „Badania letnie w toku. George ma niebieskie uszy i twierdzi, że mu pasują. W załączniku próbka. Nie otwierać przy ciotkach. Dziękujemy za współpracę, której jeszcze nie było”.',
 luna:'„Tata i ja szukamy nad rzeką czegoś, co widać tylko, kiedy się tego nie szuka, więc idzie nam bardzo dobrze. Myślałam o tych drzwiach. Kto puka cztery oddechy od siebie, ten chyba komuś je odlicza. Załączam rzepkę. Luna”.',
 cedric:'„Trenuję z tatą, który komentuje każdy mój lot sąsiadom. Jeżeli szukasz kogoś do ćwiczeń od września, to wciąż wisi moje imię na tablicy przy wejściu do kuchni. Mam nadzieję, że lato jest dla Ciebie łagodne. Cedrik”.',
 cho:'„Byłam na meczu i Tornada przegrały tak głupio, że aż musiałam komuś o tym napisać. Dołączam rysunek ostatniej akcji ze strzałkami. Czerwone to błędy. Wiem, że prawie wszystkie są czerwone. Do zobaczenia w pociągu! Cho”.',
 dumbledore:'Pierwsze zdanie jest przekreślone i zastąpione jednym słowem: „Dzień dobry”. „W lecie zamek chrapie. Naprawdę, proszę kiedyś posłuchać. Pomyślałem, że ktoś, kto umie słuchać, powinien o tym wiedzieć. Dropsy w kopercie są cytrynowe. A.D.”'
};
const REPLIES:readonly [SummerChoice,SummerChoice,SummerChoice]=[
 {title:'Odpisz jeszcze tego samego dnia',desc:'Szczerze i bez poprawiania · zaufanie',result:'List ma trzy strony, dwa skreślenia i plamę po herbacie. Sowa patrzy na kopertę z szacunkiem i rusza bez poganiania. Odpowiedź przychodzi szybciej, niż to możliwe.',rel:['trust',2]},
 {title:'Wyślij coś, co się przyda',desc:'Mało słów, dobry wybór · respekt',result:'Pakujesz drobiazg, o którym była mowa zimą przy zupełnie innej okazji. W odpowiedzi przychodzi jedno zdanie i dwa wykrzykniki. Ktoś nie spodziewał się, że to pamiętasz.',rel:['respect',2]},
 {title:'Odpowiedz dopiero na peronie',desc:'Niektóre rzeczy mówi się na głos · spokój',result:'List jeździ z Tobą w kieszeni całe lato, aż rogi robią się miękkie. Odpisujesz w głowie jakieś dwadzieścia razy. Każda wersja jest krótsza i ostatnia mieści się w jednym „hej”.',rel:['trust',1],moral:['honesty',1]}
];
const QUIET={
 sealed:{title:'Czyjś klucz',text:'W ostatni wieczór wakacji myślisz o kluczu, który leży w gabinecie Lupina, i o drzwiach, które zamknęły się z westchnieniem. Dom już śpi. Łapiesz się na tym, że od dłuższej chwili liczysz własne oddechy, po cztery.',choices:[
  {title:'Zaufaj, że ktoś tam zagląda',desc:'Klucz jest w dobrych rękach',result:'Liczenie samo się rozmywa, gdzieś przy trzeciej setce. Śni Ci się Lupin, który siedzi pod drzwiami z książką i co jakiś czas mówi coś w stronę zamka. Nikt mu nie odpowiada, ale wygląda na to, że to nie szkodzi.',moral:['loyalty',1]},
  {title:'Zapisz pytanie na wrzesień',desc:'Co jeszcze widział Lupin?',result:'Zapisujesz: „Kto kazał je zamknąć pierwszy raz?”. Potem patrzysz na to zdanie i dopisujesz: „I z której strony?”. Kartka trafia do kufra na sam wierzch.',moral:['ambition',1]},
  {title:'Odpukaj w ramę łóżka',desc:'Cicho, raz',result:'Głupio jest pukać w łóżko w środku nocy, setki mil od zamku. Pukasz. Oczywiście nic się nie dzieje. Zasypiasz jednak od razu, jakby ktoś właśnie tego potrzebował.',moral:['compassion',1]}]},
 shared:{title:'Jedna trzecia',text:'Twoja część klucza leży w skarpecie na dnie kufra. W ostatni wieczór wakacji wyjmujesz ją pierwszy raz od czerwca. Jest cieplejsza, niż być powinna, i w świetle lampy widać na niej rysę, której wcześniej tu nie było.',choices:[
  {title:'Zapytaj Neville’a o jego część',desc:'Sowa jeszcze zdąży',result:'Odpowiedź przychodzi przed świtem, nabazgrana na torebce po nasionach: „U mnie też jest ciepła. Trzymam ją w doniczce. Doniczka zakwitła. Co robimy?”. Słowo „robimy” jest podkreślone.',moral:['loyalty',1]},
  {title:'Obejrzyj rysę pod światło',desc:'Może to nie rysa',result:'To nie jest rysa, tylko cztery krótkie kreski, jedna przy drugiej, jak na ścianie kogoś, kto liczy dni. Piątej jeszcze nie ma. Sprawdzasz to dwa razy.',moral:['ambition',1]},
  {title:'Schowaj ją i nie dotykaj',desc:'Do września wytrzyma',result:'Owijasz ją w drugą skarpetę, a potem w sweter. Przez kufer, przez sweter i przez obie skarpety nadal wydaje Ci się, że wiesz dokładnie, gdzie leży. Tak samo jak zawsze wiadomo, gdzie jest własna ręka.',moral:['law',1]}]},
 kept:{title:'Coś w kieszeni',text:'Klucz całe lato był z Tobą, choć za każdym razem miał zostać w szufladzie. W ostatni wieczór wakacji kładziesz go na parapecie. Jest cięższy niż w czerwcu. Po chwili stuka o drewno, raz. Cztery oddechy później stuka znowu.',choices:[
  {title:'Licz razem z nim',desc:'Do świtu, jeśli trzeba',result:'Nad ranem wiesz już na pewno, że się nie myli ani o ułamek oddechu. To nie jest coś, co się dzieje samo. Tak równo potrafi pukać tylko ktoś, kto bardzo długo ćwiczył.',moral:['ambition',1]},
  {title:'Napisz o tym Lupinowi',desc:'Nie wszystko. Tyle, ile dasz radę',result:'List ma jedno zdanie: „Klucz stuka i nie wiem, co z tym zrobić”. Nie wysyłasz go. Nie wyrzucasz też. Jedzie w kufrze i pierwszy raz od miesięcy coś w nim leży lżej niż klucz.',moral:['honesty',1]},
  {title:'Nakryj go poduszką',desc:'Jeszcze tylko jedna noc',result:'Pod poduszką nic nie słychać. Leżysz i nasłuchujesz tego, że nic nie słychać, dokładnie co cztery oddechy. Rano klucz jest w kieszeni, chociaż dobrze pamiętasz parapet.',moral:['power',1]}]}
} as const satisfies Record<string,SummerScene>;
export type KeyFate=keyof typeof QUIET;
export const keyFate=(p:Player):KeyFate=>p.flags.includes('knot-kept')?'kept':p.flags.includes('knot-shared')?'shared':'sealed';
/** Zakończenie „Obchodu”. Bez niego nie da się wyjechać na drugie wakacje, więc wartość domyślna chroni tylko przed uszkodzonym zapisem. */
export const roundFate=(p:Player):RoundFate=>{const e=questRecord(p,'ch4')?.ending;return e&&Object.hasOwn(QUIET_TWO,e)?e as RoundFate:'watch'};
/** Zakończenie „Pierwszego głosu”, na tej samej zasadzie. */
export const voiceFate=(p:Player):VoiceFate=>{const e=questRecord(p,'ch6')?.ending;return e&&Object.hasOwn(QUIET_THREE,e)?e as VoiceFate:'hour'};
/** Zakończenie „Zaraz wracam”, na tej samej zasadzie. */
export const wordFate=(p:Player):WordFate=>{const e=questRecord(p,'ch8')?.ending;return e&&Object.hasOwn(QUIET_FOUR,e)?e as WordFate:'returned'};
/** Zakończenie „Światła na wyspie”, na tej samej zasadzie. */
export const isleFate=(p:Player):IsleFate=>{const e=questRecord(p,'ch10')?.ending;return e&&Object.hasOwn(QUIET_FIVE,e)?e as IsleFate:'name'};
/** Zakończenie „Pióra i Księgi”, na tej samej zasadzie. */
export const plateFate=(p:Player):PlateFate=>{const e=questRecord(p,'ch12')?.ending;return e&&Object.hasOwn(QUIET_SIX,e)?e as PlateFate:'chair'};
/** Pisze najbliższa osoba, a kto z nikim się nie zżył, dostaje list od Lupina. */
export function closest(p:Player):Acquaintance{const warmth=(w:Acquaintance)=>{const r=relationOf(p,w);return r.trust+r.respect-r.fear};return ACQUAINTANCES.reduce<Acquaintance>((best,w)=>warmth(w)>warmth(best)?w:best,'warden')}
/** Zdanie o minionym roku, wypowiedziane przez kogoś z domu. */
function remembered(p:Player):string{
 const s=schoolOf(p);
 if(yearOf(p)>5){
  const kept=KEEPSAKES[p.origin].find((_,n)=>p.flags.includes('summer-home-'+n)),trunk=kept?' Na wieku kufra leży '+kept+', jakby zawsze tam było.':'';
  if(s.cup?.won)return 'Chorągiewka jest już tak wyblakła, że pasuje do każdego domu.'+trunk;
  if(p.flags.includes('tour-won-6'))return 'Ktoś pyta szeptem, czy to prawda z Dumbledore’em. „Miał gorszy dzień”, mówisz i nikt nie wierzy.'+trunk;
  return 'Na ścianie zostało miejsce na jedno, ostatnie świadectwo. Ktoś co rano ściera tam kurz.'+trunk;
 }
 if(yearOf(p)>4){
  const kept=KEEPSAKES[p.origin].find((_,n)=>p.flags.includes('summer-home-'+n)),trunk=kept?' Obok kufra ktoś postawił półkę na pamiątki. Pierwsza stoi na niej '+kept+'.':'';
  if(s.cup?.won)return 'Pod chorągiewką stoi doniczka i nikt już nie pamięta, co było tu najpierw.'+trunk;
  if(p.flags.includes('tour-won-5'))return 'Dzieci z sąsiedztwa bawią się patykami w turniej i kłócą, kto dziś jest Tobą.'+trunk;
  if(EXAM_IDS.every(e=>(s.exams[e].best??0)>=PASS))return 'Piąty gwóźdź już nie jest pusty. Szóstego jeszcze nikt nie wbił, żeby nie zapeszyć.'+trunk;
  return 'Piąty gwóźdź zostaje na razie pusty. Ktoś wiesza na nim ściereczkę i mówi, że też ładnie.'+trunk;
 }
 if(yearOf(p)>3){
  const kept=KEEPSAKES[p.origin].find((_,n)=>p.flags.includes('summer-home-'+n)),trunk=kept?' Kufer otwiera ktoś młodszy i pierwsze, co wyjmuje, to '+kept+'.':'';
  if(s.cup?.won)return 'Chorągiewki nikt już nie zdejmuje na zimę, wisi na stałe i trochę wyblakła od słońca.'+trunk;
  if(p.flags.includes('tour-won-4'))return 'Sąsiad pyta, czy to prawda, że pokonuje się tam nauczycieli. Ktoś z domowników odpowiada za Ciebie: „Tylko tych najlepszych”.'+trunk;
  if(EXAM_IDS.every(e=>(s.exams[e].best??0)>=PASS))return 'Cztery świadectwa wiszą w rzędzie, a obok wbito już piąty gwóźdź. Trochę wyżej niż pozostałe.'+trunk;
  return 'O świadectwo ktoś pyta dopiero w lipcu, mimochodem, i od razu zmienia temat na pogodę.'+trunk;
 }
 if(yearOf(p)>2){
  const kept=KEEPSAKES[p.origin].find((_,n)=>p.flags.includes('summer-home-'+n)),trunk=kept?' Z kufra wystaje '+kept+'. Trzy lata i ani jednej rysy więcej.':'';
  if(s.cup?.won)return 'Nad stołem wisi chorągiewka w barwach Twojego domu. Tym razem wisi prosto i wszyscy czekają, aż to zauważysz.'+trunk;
  if(p.flags.includes('tour-won-3'))return 'Ktoś pyta, czy to prawda z tym turniejem, i nie czeka na odpowiedź, bo już ją opowiada sąsiadom.'+trunk;
  if(EXAM_IDS.every(e=>(s.exams[e].best??0)>=PASS))return 'Na ścianie czekał już trzeci gwóźdź. Świadectwo wisi na nim, zanim zdążysz zdjąć buty.'+trunk;
  return 'O świadectwo nikt nie pyta. Pytają za to, czy śpisz i czy masz z kim siedzieć przy śniadaniu.'+trunk;
 }
 if(yearOf(p)>1){
  const kept=KEEPSAKES[p.origin].find((_,n)=>p.flags.includes('summer-home-'+n)),trunk=kept?' Na dnie kufra nadal leży '+kept+'.':'';
  if(s.cup?.won)return 'O Pucharze Domów opowiadasz trzy razy, za każdym razem na prośbę kogoś, kto już to słyszał.'+trunk;
  if(p.flags.includes('tour-won-2'))return 'Ktoś wyciął z gazety wzmiankę o szkolnym turnieju. Ma dwa zdania i jest już miękka od pokazywania.'+trunk;
  if(EXAM_IDS.every(e=>(s.exams[e].best??0)>=PASS))return 'Drugie świadectwo wisi obok pierwszego. Oba trochę krzywo, za to na honorowym miejscu.'+trunk;
  return 'Drugie świadectwo trafia do szuflady. „Papier to papier”, mówi ktoś i nakłada Ci dokładkę.'+trunk;
 }
 if(p.flags.includes('dark-exposed'))return 'List ze szkoły o szlabanie leży na półce z rzeczami, o których się nie mówi. Nikt go nie zdjął i nikt o nim nie wspomina.';
 if(s.cup?.won)return 'Wieść o Pucharze Domów dotarła tu przed Tobą. Ktoś upiekł ciasto i wbił w nie chorągiewkę w barwach Twojego domu, do góry nogami.';
 if(p.flags.includes('tour-won'))return 'Ktoś słyszał już o turnieju pojedynków i zerka na Twoją rękę, jakby dało się z niej wyczytać, jak to było.';
 if(EXAM_IDS.every(e=>(s.exams[e].best??0)>=PASS))return 'Świadectwo wędruje z rąk do rąk. „Zdane”, mówi ktoś i czyta to słowo jeszcze raz, bo ładnie brzmi.';
 return 'Świadectwo czytane jest w milczeniu, dwa razy. „Najważniejsze, że w całości”, mówi ktoś w końcu i widać, że nie chodzi o świadectwo.';
}
export function summerScene(p:Player):SummerScene|null{
 const s=p.summer;if(!s)return null;const n=yearOf(p),home=(n>5?HOME_SIX:n>4?HOME_FIVE:n>3?HOME_FOUR:n>2?HOME_THREE:n>1?HOME_TWO:HOME)[p.origin];
 switch(s.picks.length){
  case 0:return {title:'Dom',text:home.place+' '+remembered(p),choices:home.choices};
  case 1:return {title:'List: '+nameOf(s.who),text:(n>5?LETTERS_SIX:n>4?LETTERS_FIVE:n>3?LETTERS_FOUR:n>2?LETTERS_THREE:n>1?LETTERS_TWO:LETTERS)[s.who],choices:REPLIES};
  default:return n>5?QUIET_SIX[plateFate(p)]:n>4?QUIET_FIVE[isleFate(p)]:n>3?QUIET_FOUR[wordFate(p)]:n>2?QUIET_THREE[voiceFate(p)]:n>1?QUIET_TWO[roundFate(p)]:QUIET[keyFate(p)];
 }
}
/** Czego brakuje, żeby zakończyć rok. Null oznacza, że można wyjechać. */
export function leaveBlocked(p:Player):string|null{
 if(yearOf(p)>=LAST_YEAR)return 'To był ostatni rok. Zostaje już tylko kronika.';if(busy(p))return 'Najpierw dokończ bieżącą czynność.';
 if(yearTime(p)<YEAR)return 'Rok szkolny jeszcze trwa.';if(p.stage<10)return 'Najpierw ukończ rozdział II.';
 if(yearOf(p)>1&&questRecord(p,'ch4')?.step!==null)return 'Najpierw ukończ rozdział IV.';
 if(yearOf(p)>2&&questRecord(p,'ch6')?.step!==null)return 'Najpierw ukończ rozdział VI.';
 if(yearOf(p)>3&&questRecord(p,'ch8')?.step!==null)return 'Najpierw ukończ rozdział VIII.';
 if(yearOf(p)>4&&questRecord(p,'ch10')?.step!==null)return 'Najpierw ukończ rozdział X.';
 if(yearOf(p)>5&&questRecord(p,'ch12')?.step!==null)return 'Najpierw ukończ rozdział XII.';
 if(!p.flags.includes('knot-done'))return 'Najpierw rozstrzygnij sprawę drugiej pieczęci.';return p.location==='hall'?null:'Udaj się: Wielka Sala.';
}
/** Uczciwa lista tego, co zostaje za graczem. Pierwsza część przepada, druga jedzie dalej. */
export function leftBehind(p:Player):{lost:string[];kept:string[]}{
 const s=schoolOf(p),waiting=QUESTS.filter(q=>questStatus(p,q)==='available').length,active=QUESTS.filter(q=>questStatus(p,q)==='active').length,events=openScenes(p).filter(id=>!id.startsWith('class-')).length,lessons=SUBJECT_IDS.reduce((n,k)=>n+s.subjects[k].lessons,0),lost:string[]=[],kept:string[]=[];
 if(waiting)lost.push('nierozpoczęte questy: '+waiting);if(events)lost.push('nierozegrane wydarzenia: '+events);
 if(lessons<TOTAL_LESSONS)lost.push('lekcje '+OF_YEAR[yearOf(p)]+' roku: '+lessons+' z '+TOTAL_LESSONS);
 const exams=EXAM_IDS.filter(e=>(s.exams[e].best??0)<PASS).length;if(exams)lost.push('niezaliczone egzaminy: '+exams);if(roundOf(p)<ROUNDS.length)lost.push('tegoroczny turniej pojedynków');
 if(active)kept.push('rozpoczęte questy: '+active);kept.push('zaklęcia, relacje, talenty, ekwipunek i pamiątki',yearOf(p)>2?'zaległe zaklęcia ze wszystkich lat':yearOf(p)>1?'zaległe zaklęcia z obu lat':'zaległe zaklęcia pierwszego roku');return {lost,kept};
}
const NEXT=['Drugi','Trzeci','Czwarty','Piąty','Szósty','Siódmy'] as const;
function finishYear(q:Player){
 const s=schoolOf(q),who=q.summer!.who,before=q.years;
 const earned:Certificate={subjects:Object.fromEntries(SUBJECT_IDS.map(k=>[k,current(q,k)])) as Certificate['subjects'],exams:{theory:s.exams.theory.best,practical:s.exams.practical.best},points:schoolStatus(q).housePoints,won:!!s.cup?.won,tournament:roundOf(q)};
 q.time=Math.max(YEAR,Math.ceil(q.time/WEEK)*WEEK);
 // Punkty za naukę znikają razem z dziennikiem szkolnym, a te za czyny stają się punktem odniesienia nowego Pucharu.
 delete q.school;delete q.tournament;delete q.summer;delete q.years;const base=schoolStatus(q).housePoints;
 const ORDINALS=['first','second','third','fourth','fifth','sixth'] as const,past=before?[before.first,before.second,before.third,before.fourth,before.fifth,before.sixth].filter(c=>c!==undefined):[],all=[...past,earned];
 q.years={year:(all.length+1) as YearRecord['year'],start:q.time,base,...Object.fromEntries(all.map((c,i)=>[ORDINALS[i],c]))} as YearRecord;q.location='hall';q.hp=maxHP(q);q.mana=maxMana(q);
 xp(q,20);note(q,NEXT[yearOf(q)-2]+' rok w Hogwarcie. Wakacyjny list: '+nameOf(who)+'.');
}
/** Akcje: `year:leave` oraz `year:pick:<scena>:<numer>`. Numer sceny sprawia, że powtórzone dotknięcie nic nie robi. */
export function yearAct(q:Player,action:string):boolean{
 const [,verb,at,n]=action.split(':');
 if(verb==='leave'){if(leaveBlocked(q)!==null)return false;ensureCup(q);q.summer={who:closest(q),picks:[]};delete q.copy;if(q.school)q.school.report=null;note(q,'Koniec '+OF_YEAR[yearOf(q)]+' roku. Pociąg do domu.');return true}
 const scene=summerScene(q),c=scene&&verb==='pick'&&String(q.summer!.picks.length)===at&&/^\d$/.test(n??'')?scene.choices[Number(n)]:undefined;if(!scene||!c)return false;
 const s=q.summer!,step=s.picks.length,gains:string[]=[];
 if(c.moral){moral(q,...c.moral);gains.push(MORALS[c.moral[0]].toLowerCase()+' +'+c.moral[1])}
 if(c.rel){changeRelation(q,s.who,...c.rel);gains.push(({trust:'zaufanie',respect:'respekt',fear:'strach'})[c.rel[0]]+': '+nameOf(s.who)+' +'+c.rel[1])}
 flag(q,['summer-','summer2-','summer3-','summer4-','summer5-','summer6-'][yearOf(q)-1]+(step===0?'home':step===1?'letter':'quiet')+'-'+n);s.picks.push(Number(n));q.updated=Date.now();
 const lines=[c.result,gains.join(' · ')+'.'];
 if(s.picks.length===SUMMER_SCENES){const n=yearOf(q),dark=n>5?plateFate(q)==='blank':n>4?isleFate(q)==='leash':n>3?wordFate(q)==='owned':n>2?voiceFate(q)==='master':n>1&&roundFate(q)==='open';finishYear(q);lines.push('Pociąg zwalnia na ostatnim zakręcie i w oknach pojawia się zamek. '+(dark?'Palą się wszystkie światła oprócz jednego.':'Światła palą się dokładnie tak, jak trzeba.')+' Zaczynasz '+NEXT[n-1].toLowerCase()+' rok.');}
 ensureSchool(q).report={title:scene.title,lines};return true;
}
export function validateSummer(x:unknown):x is SummerRecord{const s=x as SummerRecord|null;return !!s&&typeof s==='object'&&ACQUAINTANCES.includes(s.who)&&Array.isArray(s.picks)&&s.picks.length<SUMMER_SCENES&&s.picks.every(n=>Number.isInteger(n)&&n>=0&&n<=2)}
