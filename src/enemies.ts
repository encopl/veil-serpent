import type {Status} from './combatEffects';
import type {SpellId} from './data';
export type Tag='impact'|'fire'|'water'|'ice'|'cut'|'mind'|'dark'|'charm';
export const TAGS:Record<Tag,string>={impact:'uderzenie',fire:'ogień',water:'woda',ice:'lód',cut:'cięcie',mind:'umysł',dark:'klątwy',charm:'uroki'};
export const SPELL_TAG:Partial<Record<SpellId,Tag>>={spark:'impact',bind:'charm',silence:'mind',dispel:'charm',flame:'fire',levitate:'impact',veil:'dark',accio:'charm',petrify:'charm',impede:'charm',confundo:'mind',reducto:'impact',diffindo:'cut',aguamenti:'water',glacius:'ice',tickle:'charm',expulso:'impact',flagrate:'fire',riddikulus:'charm',depulso:'impact',relashio:'charm',incarcerous:'charm',avis:'charm',bombarda:'impact',oppugno:'charm',piertotum:'impact',descendo:'impact',confringo:'fire',evanesco:'charm'};
export const INTENTS=['strike','charge','guard','counter','curse','mend','close'] as const;
export type Intent=typeof INTENTS[number];
export const INTENT_INFO:Record<Intent,{name:string;tip:string}>={
 strike:{name:'Szybki atak',tip:'Unik omija go w całości.'},charge:{name:'Potężny impuls',tip:'Przerwij go, osłoń się albo zmniejsz unikiem o połowę.'},guard:{name:'Osłona',tip:'Zatrzymuje połowę obrażeń. Przebija ją Finite Incantatem i Reducto.'},
 counter:{name:'Kontrzaklęcie',tip:'Odbije zaklęcie ofensywne. Wykorzystaj turę na coś innego.'},curse:{name:'Urok',tip:'Nałoży efekt. Pomaga osłona, unik lub przerwanie.'},mend:{name:'Leczenie',tip:'Odzyska zdrowie, jeśli mu nie przerwiesz.'},close:{name:'Skraca dystans',tip:'Zaraz będzie w zwarciu. Impedimenta go zatrzyma.'}
};
export const ENEMY_IDS=['duel','cato','linnea','perrin','armour','shadow','boggart','snare','books','acromantula','echo','sentinel','ginny','cedric','hermione','cho','fred','harry','ron','luna','neville','lupin','percy','malfoy','mcgonagall','flitwick'] as const;
export type EnemyId=typeof ENEMY_IDS[number];
export type Enemy={
 name:string;tier:1|2|3;desc:string;opening:string;hp:number;strike:number;charge:number;speed:number;
 /** Istoty walczące wręcz muszą podejść, żeby zadać szybki atak. */
 melee?:boolean;far?:boolean;
 /** 0–3: od 2 przeciwnik rozpoznaje powtarzane zaklęcia. */
 wits:0|1|2|3;
 moves:Partial<Record<Intent,number>>;first:Intent;curse?:Status;weak:readonly Tag[];resist:readonly Tag[];immune:readonly Status[];
 /** Pancerz zużywany przed zdrowiem. */
 shell?:number;
};
const BEAST:readonly Status[]=['disarm','silence'],THING:readonly Status[]=['silence','confuse','unfocus'];
/** Identyfikatory trafiają do zapisów trwających walk. */
export const ENEMIES:Record<EnemyId,Enemy>={
 duel:{name:'Draco Malfoy',tier:1,desc:'Badacz run. Myśli dwa ruchy naprzód i odbija to, co już widział.',opening:'Draco unosi różdżkę.',hp:24,strike:7,charge:13,speed:7,wits:2,moves:{strike:4,charge:3,guard:2,counter:2},first:'charge',weak:['mind'],resist:[],immune:[]},
 cato:{name:'Cato Merrin',tier:1,desc:'Atakuje bez przerwy i rzadko się osłania.',opening:'Cato rusza, zanim opadnie chustka.',hp:28,strike:9,charge:14,speed:9,wits:0,moves:{strike:6,charge:4},first:'strike',weak:['charm'],resist:[],immune:[]},
 linnea:{name:'Linnea Frost',tier:1,desc:'Czeka za osłoną, leczy się i liczy na Twoje zmęczenie.',opening:'Linnea spokojnie kreśli krąg ochronny.',hp:30,strike:6,charge:11,speed:6,wits:1,moves:{strike:3,charge:1,guard:4,mend:2,counter:1},first:'guard',weak:['impact'],resist:['charm'],immune:[]},
 perrin:{name:'Perrin Sloane',tier:1,desc:'Woli upokorzyć niż zranić. Sypie urokami.',opening:'Perrin kłania się przesadnie nisko.',hp:26,strike:6,charge:11,speed:8,wits:2,moves:{strike:3,curse:4,charge:1,guard:1},first:'curse',curse:'confuse',weak:['water'],resist:['mind'],immune:[]},
 armour:{name:'Zaczarowana zbroja',tier:1,desc:'Nie myśli i nie czuje. Najpierw trzeba rozbić pancerz.',opening:'Przyłbica opada z trzaskiem.',hp:22,shell:14,strike:8,charge:14,speed:3,melee:true,wits:0,moves:{strike:4,charge:3,guard:1},first:'strike',weak:['impact'],resist:['fire','mind','cut'],immune:THING},
 shadow:{name:'Cień pieczęci',tier:2,desc:'Żywi się strachem i unika światła.',opening:'Cień wyłania się za pieczęcią.',hp:40,strike:9,charge:15,speed:5,wits:1,moves:{strike:4,charge:3,guard:3},first:'charge',weak:['fire'],resist:['cut'],immune:[]},
 boggart:{name:'Bogin',tier:2,desc:'Przybiera postać Twojego lęku. Zwykła magia prawie go nie rani, śmiech tak.',opening:'Drzwi szafy uchylają się powoli.',hp:30,strike:8,charge:12,speed:8,wits:0,moves:{strike:3,curse:3,charge:2},first:'curse',curse:'unfocus',weak:[],resist:['impact','fire','water','ice','cut','mind','dark'],immune:['disarm','silence','root']},
 snare:{name:'Diabelskie Sidła',tier:2,desc:'Oplata i zaciska. Boi się ognia, a woda ją wzmacnia.',opening:'Pnącza prostują się w ciemności.',hp:36,strike:8,charge:13,speed:2,wits:0,moves:{strike:4,curse:3,charge:2,mend:1},first:'curse',curse:'root',weak:['fire','cut'],resist:['water','impact','mind','ice'],immune:[...THING,'disarm','root','stun']},
 books:{name:'Wściekłe księgi',tier:2,desc:'Rój wyrwany z Działu Ksiąg Zakazanych. Szybki i kruchy.',opening:'Łańcuchy na regale pękają.',hp:28,strike:8,charge:10,speed:10,melee:true,far:true,wits:0,moves:{strike:6,charge:1,curse:2},first:'close',curse:'silence',weak:['fire','ice'],resist:['cut'],immune:THING},
 acromantula:{name:'Młoda akromantula',tier:2,desc:'Poluje z zasadzki. Trzymaj ją na dystans.',opening:'Osiem oczu odbija światło Twojej różdżki.',hp:46,strike:12,charge:17,speed:9,melee:true,far:true,wits:1,moves:{strike:5,curse:2,charge:2},first:'close',curse:'slow',weak:['fire','ice'],resist:['charm'],immune:BEAST},
 echo:{name:'Echo pieczęci',tier:2,desc:'Powtarza Twoje ruchy z niewielkim opóźnieniem. Zaskakuj je.',opening:'Ktoś w ciemności unosi różdżkę dokładnie tak jak Ty.',hp:46,strike:10,charge:16,speed:7,wits:3,moves:{strike:3,charge:2,counter:3,guard:1,curse:2},first:'counter',curse:'silence',weak:['mind'],resist:['dark'],immune:[]},
 ginny:{name:'Ginny Weasley',tier:1,desc:'Szybka jak złoty znicz. Nie daje czasu na skupienie.',opening:'Ginny rusza, zanim skończysz ukłon.',hp:44,strike:9,charge:14,speed:12,wits:1,moves:{strike:5,charge:2,curse:2},first:'strike',curse:'unfocus',weak:['ice'],resist:['fire'],immune:[]},
 cedric:{name:'Cedrik Diggory',tier:1,desc:'Uczciwy i cierpliwy. Kończy osłonę dokładnie wtedy, kiedy trzeba.',opening:'Cedrik kłania się i czeka, aż staniesz pewnie.',hp:50,strike:8,charge:14,speed:9,wits:2,moves:{strike:4,charge:3,guard:3,mend:1},first:'guard',weak:['mind'],resist:['charm'],immune:[]},
 hermione:{name:'Hermiona Granger',tier:1,desc:'Zna Twoje zaklęcia lepiej niż Ty. Powtórka nigdy na nią nie działa.',opening:'Hermiona zamyka książkę, zapamiętując stronę.',hp:62,strike:8,charge:14,speed:9,wits:3,moves:{strike:3,charge:2,counter:3,guard:2,curse:2},first:'counter',curse:'silence',weak:['impact'],resist:['mind'],immune:[]},
 cho:{name:'Cho Chang',tier:1,desc:'Trzyma dystans i czeka na Twój błąd. Szuka go jak znicza.',opening:'Cho kłania się i od razu cofa się o trzy kroki.',hp:50,strike:9,charge:15,speed:13,far:true,wits:2,moves:{strike:4,charge:3,counter:2,curse:1},first:'counter',curse:'slow',weak:['charm'],resist:['impact'],immune:[]},
 fred:{name:'Fred Weasley',tier:1,desc:'Nigdy nie wiadomo, co będzie dalej. On też nie wie.',opening:'Fred kłania się publiczności, a dopiero potem Tobie.',hp:56,strike:9,charge:15,speed:10,wits:1,moves:{strike:3,charge:2,curse:4,guard:1,mend:1},first:'curse',curse:'confuse',weak:['water'],resist:['fire'],immune:['confuse']},
 harry:{name:'Harry Potter',tier:1,desc:'Myśli w ruchu i nie odpuszcza. Najczęściej próbuje Cię rozbroić.',opening:'Harry poprawia okulary. „Bez taryfy ulgowej?”',hp:58,strike:8,charge:13,speed:12,wits:2,moves:{strike:4,charge:3,counter:1,guard:2,curse:1},first:'strike',curse:'disarm',weak:['mind','ice'],resist:['water'],immune:[]},
 ron:{name:'Ron Weasley',tier:1,desc:'Gra jak w szachy: poświęca pionka, żeby dostać króla.',opening:'Ron kłania się i mruczy: „Szach”.',hp:56,strike:9,charge:17,speed:10,wits:2,moves:{strike:3,charge:4,guard:3},first:'guard',weak:['mind','water'],resist:['impact'],immune:[]},
 luna:{name:'Luna Lovegood',tier:1,desc:'Patrzy obok Ciebie i trafia dokładnie w Ciebie.',opening:'Luna kłania się najpierw komuś, kogo nie widać.',hp:58,strike:9,charge:14,speed:13,far:true,wits:2,moves:{strike:3,charge:2,curse:4,counter:2,mend:1},first:'curse',curse:'confuse',weak:['impact'],resist:['mind'],immune:['confuse']},
 neville:{name:'Neville Longbottom',tier:1,desc:'Stoi mocno jak drzewo. Im dłużej trwa walka, tym lepiej dla niego.',opening:'Neville bierze głęboki oddech i nie cofa się ani o krok.',hp:68,strike:9,charge:15,speed:8,wits:2,moves:{strike:4,charge:3,guard:3,mend:2,curse:1},first:'guard',curse:'root',weak:['fire','ice'],resist:['charm'],immune:['slow']},
 lupin:{name:'Profesor Lupin',tier:1,desc:'Walczy uprzejmie i widzi wszystko, co już było. Zaskocz go.',opening:'Lupin odkłada płaszcz na ławkę. „Tym razem bez podpowiedzi”.',hp:70,strike:9,charge:15,speed:12,wits:3,moves:{strike:3,charge:3,counter:3,guard:2,curse:2},first:'counter',curse:'disarm',weak:['dark','cut'],resist:['mind'],immune:['stun']},
 percy:{name:'Percy Weasley',tier:1,desc:'Przyjechał z ministerstwa skontrolować turniej i przez pomyłkę został zapisany. Walczy zgodnie z regulaminem.',opening:'Percy poprawia okulary i odczytuje na głos paragraf czwarty.',hp:62,strike:9,charge:15,speed:9,wits:2,moves:{strike:4,charge:2,guard:4,counter:1},first:'guard',weak:['charm','water'],resist:['cut'],immune:['unfocus']},
 malfoy:{name:'Draco Malfoy',tier:1,desc:'Od pierwszego roku nauczył się czekać. Nadal nie znosi przegrywać, ale już umie.',opening:'Draco kłania się. Tym razem naprawdę.',hp:62,strike:9,charge:15,speed:12,wits:3,moves:{strike:3,charge:3,counter:3,curse:2},first:'counter',curse:'disarm',weak:['mind','fire'],resist:['dark'],immune:['confuse']},
 mcgonagall:{name:'Profesor McGonagall',tier:1,desc:'Zamienia Twoje błędy w swoje przewagi. Nie daje forów i nie bierze.',opening:'McGonagall odkłada kapelusz. „Proszę się nie krępować”.',hp:72,strike:10,charge:16,speed:12,wits:2,moves:{strike:3,charge:3,guard:3,curse:2,mend:1},first:'guard',curse:'root',weak:['impact','fire'],resist:['charm'],immune:['slow','root']},
 flitwick:{name:'Profesor Flitwick',tier:1,desc:'Dawny mistrz pojedynków. Mały, szybki i zachwycony każdym Twoim dobrym pomysłem.',opening:'Flitwick zeskakuje ze stosu książek. „Wreszcie!”, piszczy.',hp:58,strike:9,charge:14,speed:13,wits:2,moves:{strike:4,charge:2,counter:3,curse:2,guard:1},first:'strike',curse:'silence',weak:['ice','cut'],resist:['charm','mind'],immune:['stun','silence']},
 sentinel:{name:'Strażnik Drugiej Pieczęci',tier:3,desc:'Trzy oblicza: Kamień, Zwierciadło, Żar i Szron. Każde wymaga innej odpowiedzi.',opening:'Posąg otwiera oczy. „Kto pyta, ten odpowiada”.',hp:45,shell:12,strike:9,charge:14,speed:6,wits:2,moves:{strike:4,charge:3,guard:1,curse:2},first:'strike',curse:'slow',weak:[],resist:['mind'],immune:['disarm','confuse']}
};
/** Oblicza bossa wynikają z jego zdrowia. */
export const SENTINEL_PHASES=[
 {name:'Kamień',tip:'Rozbij kamienną powłokę. Finite Incantatem, Reducto i Expulso działają na nią w pełni, reszta w jednej czwartej.'},
 {name:'Zwierciadło',tip:'Odbija każde zaklęcie ofensywne użyte w dwóch poprzednich ruchach. Zmieniaj czary.'},
 {name:'Żar i Szron',tip:'Co turę zmienia naturę. Na Żar działa woda i lód, na Szron ogień. Reszta działa w połowie.'}
] as const;
