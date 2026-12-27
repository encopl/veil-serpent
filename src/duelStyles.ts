/** Style rywali. Styl zmienia wagi zamiarów zależnie od sytuacji, nigdy nie zna przyszłego ruchu gracza. */
import {SPELLS,type SpellId} from './data';
import {CONTROL} from './combatEffects';
import {hash} from './hash';
import {yearOf} from './year';
import type {Combat} from './combat';
import type {EnemyId,Intent} from './enemies';
import type {Player} from './engine';
export const STYLE_IDS=['aggressor','defender','controller','counter','thrifty','tactician','hunter','wild'] as const;
export type StyleId=typeof STYLE_IDS[number];
export const STYLES:Record<StyleId,{name:string;tip:string}>={
 aggressor:{name:'Agresor',tip:'Naciska po każdym trafieniu, ale szybko traci oddech. Przetrwaj serię i uderz, gdy odpoczywa.'},
 defender:{name:'Obrońca',tip:'Po osłonie zwykle uderza mocno. Przebij osłonę, zamiast w nią bić.'},
 controller:{name:'Kontroler',tip:'Najpierw urok, potem cios. Usuwaj efekty i zatrzymuj uroki.'},
 counter:{name:'Kontratakujący',tip:'Czeka na Twój mocny czar. Zmuś go do ruchu prostymi zaklęciami.'},
 thrifty:{name:'Oszczędny',tip:'Liczy na Twoje zmęczenie. Nie dopuść, żeby zabrakło Ci energii.'},
 tactician:{name:'Taktyk',tip:'Szybko odczytuje nawyki. Zmieniaj plan, gdy tylko to zapowie.'},
 hunter:{name:'Łowca słabości',tip:'Celuje w to, czego Ci teraz brakuje: energię, koncentrację albo swobodę ruchu.'},
 wild:{name:'Nieprzewidywalny',tip:'Łamie własny rytm i bywa odsłonięty. Czytaj zamiar, nie zgaduj.'}
};
export type Rival={style:StyleId;/** Znak rozpoznawczy pokazywany na ekranie. */sign:string;
 /** Po tym ruchu zwykle następuje tamten. */
 follow?:Partial<Record<Intent,Intent>>;
 /** Stała kolejność ruchów, którą można odczytać. */
 script?:readonly Intent[];
 /** Urok zdejmuje połowę ochrony przygotowanej na następną turę. */
 strips?:boolean;
 /** Leczy się tylko za osłoną. */
 hides?:boolean;
 /** Jak zapowiada, że coś zauważył. */
 tell?:string};
const RIVALS:Partial<Record<EnemyId,Rival>>={
 perrin:{style:'controller',sign:'Po uroku prawie zawsze idzie szybki atak.',follow:{curse:'strike'},tell:'Perrin uśmiecha się szeroko.'},
 linnea:{style:'defender',sign:'Osłona, a zaraz po niej impuls.',follow:{guard:'charge'},tell:'Linnea mruży oczy znad osłony.'},
 cato:{style:'aggressor',sign:'Bije seriami i potem łapie oddech.',tell:'Cato zaciska zęby.'},
 duel:{style:'counter',sign:'Odbija mocne zaklęcia. Na proste szkoda mu czasu.',tell:'Draco unosi brew.'},
 ginny:{style:'aggressor',sign:'Rzuca się naprzód, gdy tylko się skupiasz.',tell:'Ginny przeskakuje z nogi na nogę.'},
 cedric:{style:'defender',sign:'Czeka za osłoną, a potem uderza raz i mocno.',follow:{guard:'charge'},tell:'Cedrik kiwa głową z uznaniem.'},
 hermione:{style:'tactician',sign:'Zapamiętuje rodzaj zaklęć, a nie tylko nazwę.',tell:'Hermiona porusza bezgłośnie ustami, jakby liczyła.'},
 cho:{style:'controller',sign:'Spowalnia i dopiero wtedy ryzykuje mocny ruch.',tell:'Cho przechyla głowę.'},
 fred:{style:'wild',sign:'Myli tropy. Czasem też sobie.',tell:'Fred szepcze coś do publiczności.'},
 harry:{style:'hunter',sign:'Próbuje rozbroić, kiedy masz zebraną koncentrację.',tell:'Harry patrzy na Twoją rękę, nie na różdżkę.'},
 ron:{style:'thrifty',sign:'Oddaje turę, żeby przygotować impuls.',follow:{guard:'charge'},tell:'Ron mruczy: „Widzę ten gambit”.'},
 luna:{style:'wild',sign:'Kolejność nie ma sensu, ale każdy zamiar jest szczery.',tell:'Luna mówi: „O, znowu to samo. Ładne”.'},
 neville:{style:'defender',sign:'Im dłużej stoi, tym pewniej odpowiada na każdy cios.',follow:{guard:'strike'},tell:'Neville kiwa głową i mocniej staje na ziemi.'},
 lupin:{style:'hunter',sign:'Uderza w to, czego Ci akurat brakuje.',tell:'Lupin mówi łagodnie: „To już było”.'},
 percy:{style:'thrifty',sign:'Zawsze ta sama kolejność: osłona, atak, impuls, atak.',script:['guard','strike','charge','strike'],tell:'Percy notuje coś w regulaminie.'},
 malfoy:{style:'counter',sign:'Cierpliwie czeka na mocny czar. Ryzykuje dopiero, gdy przegrywa.',tell:'Draco uśmiecha się samym kącikiem ust.'},
 mcgonagall:{style:'controller',sign:'Po jej osłonie posadzka zaczyna łapać za buty.',follow:{guard:'curse',curse:'charge'},tell:'McGonagall unosi jeden palec.'},
 flitwick:{style:'tactician',sign:'Zmienia plan, zanim zdążysz się do niego przyzwyczaić.',tell:'Flitwick klaszcze: „Sprytne! Ale już wiem”.'},
 hagrid:{style:'defender',sign:'Długo się zasłania i bardzo się stara nie trafić za mocno.',follow:{guard:'strike'},tell:'Hagrid drapie się po brodzie.'},
 sprout:{style:'controller',sign:'Najpierw pnącza, potem spokojne leczenie.',follow:{curse:'mend'},tell:'Sprout wbija łopatkę głębiej.'},
 snape:{style:'counter',sign:'Karze powtarzany rodzaj zaklęć i pośpiech.',tell:'Snape cedzi: „Przewidywalne”.'},
 dumbledore:{style:'tactician',sign:'Plan w trzech krokach: osłona, urok, impuls.',script:['guard','curse','charge'],tell:'Dumbledore uśmiecha się znad okularów.'},
 tonks:{style:'wild',sign:'Potknięcie zdarza się naprawdę. Wtedy jest odsłonięta.',tell:'Tonks zmienia kolor włosów.'},
 bill:{style:'hunter',sign:'Jego urok zdejmuje połowę przygotowanej przez Ciebie ochrony.',strips:true,tell:'Bill liczy na palcach warstwy Twojego zaklęcia.'},
 moody:{style:'aggressor',sign:'Naciska bez przerwy, ale nie zapomina o kontrze.',tell:'Magiczne oko Moody’ego zatrzymuje się na Tobie.'},
 mirror:{style:'tactician',sign:'Gra stylem, którego najczęściej używasz.',tell:'Odbicie rusza się pół chwili przed Tobą.'},
 shadow:{style:'defender',sign:'Zbiera ciemność, a potem uderza.',follow:{guard:'charge'},tell:'Cień gęstnieje.'},
 echo:{style:'counter',sign:'Oddaje to, co dostanie.',tell:'Echo powtarza Twój gest.'},
 boggart:{style:'wild',sign:'Zmienia postać szybciej, niż da się mrugnąć.'},
 books:{style:'aggressor',sign:'Rój naciera bez przerwy i musi zawrócić.'},
 acromantula:{style:'aggressor',sign:'Poluje: spowalnia i dopada.',follow:{curse:'charge'}},
 snare:{style:'controller',sign:'Oplata, a potem zaciska.',follow:{curse:'charge'}},
 armour:{style:'defender',sign:'Nie myśli i nie czuje zmęczenia.'}
};
/** Starsza wersja tej samej osoby gra inaczej. */
const LATER:Partial<Record<EnemyId,[number,Rival]>>={linnea:[2,{style:'thrifty',sign:'Leczy się tylko za osłoną. Przebij ją w porę.',hides:true,tell:'Linnea mówi cicho: „Pamiętam to z zeszłego roku”.'}]};
const share=(c:Combat,f:(a:string)=>boolean)=>(c.trail??[]).filter(f).length;
const attack=(a:string)=>Object.hasOwn(SPELLS,a)&&['Ofensywa','Kontrola','Magia zakazana'].includes(SPELLS[a as SpellId].category);
/** Odbicie przejmuje styl gracza. */
export function mirrored(c:Combat):StyleId{
 if((c.trail?.length??0)<3)return 'tactician';const shields=share(c,a=>Object.hasOwn(SPELLS,a)&&SPELLS[a as SpellId].category==='Obrona'),calm=share(c,a=>a==='focus'),hits=share(c,attack);
 return hits>shields+calm?'aggressor':shields>=calm?'defender':'counter';
}
export function rivalOf(p:Player,c:Combat):Rival|null{
 if(c.rules!==2)return null;const later=LATER[c.kind],r=later&&yearOf(p)>=later[0]?later[1]:RIVALS[c.kind];if(!r)return null;
 return c.kind==='mirror'?{...r,style:mirrored(c)}:r;
}
/** Zmiany wag wynikające ze stylu. `roll` jest z przedziału 0–1 i pochodzi z ziarna walki. */
export function styleWeights(p:Player,c:Combat,r:Rival,maxHp:number,add:(i:Intent,n:number)=>void,drop:(i:Intent)=>void){
 const a=c.lastMove,last=c.past?.[0],focus=c.focus??0,me=c.me??{},held=CONTROL.some(k=>me[k])||!!me.slow,low=c.hp<c.max*.4;
 switch(r.style){
  case 'aggressor':if(c.landed)add('strike',3);if(a==='focus'){add('strike',3);add('charge',3)}add('guard',-1);break;
  case 'defender':if(low)add('guard',2);if(c.turn>6)add('strike',1);break;
  case 'controller':if(held){add('charge',4);add('strike',2)}else add('curse',3);break;
  case 'counter':if(focus>=2||(a&&Object.hasOwn(SPELLS,a)&&SPELLS[a as SpellId].cost>=8))add('counter',5);else add('counter',1);if(low){add('charge',4);add('counter',-2)}break;
  case 'thrifty':if(c.turn<=4)add('guard',2);if(p.mana<10)add('charge',5);break;
  case 'hunter':if(p.mana<10)add('charge',4);if(focus>=2)add('curse',5);if(held)add('charge',4);if(p.hp<maxHp*.5)add('strike',2);break;
  case 'tactician':if(focus>=2)add('counter',3);if(p.mana<10)add('charge',3);break;
  case 'wild':{const list=(['strike','charge','guard','counter','curse','mend'] as const),pick=list[hash('wild'+c.seed+'|'+c.turn)%list.length];add(pick,6);break}
 }
 if(r.hides&&last!=='guard')drop('mend');else if(r.hides)add('mend',4);
 const next=last&&r.follow?.[last];if(next)add(next,7);
}
