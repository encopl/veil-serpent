/**
 * Dziedzictwo: jedna suma wyborów z siedmiu lat. Czyta zapisane zakończenia, relacje, cechy i zaklęcia, nigdy ich nie zmienia
 * i niczego nie zapisuje, więc działa też dla postaci sprzed 1.5.0. Korzystają z niej finał, walka z Voldemortem i kronika.
 */
import {bondOf,canMend,willCome,type BondView} from './bonds';
import type {SpellId} from './data';
import {darkOf} from './darkArts';
import type {Player} from './engine';
import {questRecord} from './quests';
import {relationOf,type Acquaintance} from './social';
import {certificates} from './year';
const end=(p:Player,id:string)=>questRecord(p,id)?.ending;
const flag=(p:Player,f:string)=>p.flags.includes(f);
const trust=(p:Player,w:Acquaintance)=>relationOf(p,w).trust;
export const ALLY_IDS=['neville','draco','harry','hermione','weasleys','luna','lupin','teachers','voice','aunt','rhys','guardian'] as const;
export type AllyId=typeof ALLY_IDS[number];
/** Co sojusznik robi w walce finałowej. Liczby są w combat.ts. */
export type Aid='heal'|'shield'|'strike'|'focus'|'free'|'strip';
type Ally={name:string;/** Quest siódmego roku, w którym można go pozyskać mimo dawnych wyborów. */quest:string;/** Zasada sprzed 1.6.2. Zostaje dla gier ukończonych wcześniej. */base:(p:Player)=>boolean;/** Dlaczego stoi obok. */why:string;/** Czego zabrakło. */missing:string;aid:Aid;line:string};
export const ALLIES:Record<AllyId,Ally>={
 neville:{name:'Neville',quest:'y7-neville',base:p=>trust(p,'mira')>=12&&end(p,'ch8')!=='owned'&&end(p,'ch12')!=='blank',why:'Od pierwszego roku wie, że można się bać i iść.',missing:'Przestał mówić przy Tobie głośno.',aid:'free',line:'Neville wbija łopatkę w posadzkę. Korzenie wychodzą spod kamieni i trzymają, co trzeba trzymać.'},
 draco:{name:'Draco',quest:'y7-draco',base:p=>trust(p,'dorian')>=12&&(end(p,'ch10')!=='leash'||flag(p,'q-y7-draco-free')),why:'Nauczył się podpisywać własnym imieniem.',missing:'Wciąż pamięta, na jakim papierze go trzymasz.',aid:'strip',line:'Draco staje obok, blady jak ściana. „Nie”, mówi Voldemortowi, i jego osłona pęka na dwoje.'},
 harry:{name:'Harry',quest:'y7-harry',base:p=>trust(p,'harry')>=12,why:'Nie musi być sam na środku i dobrze mu z tym.',missing:'Nie wie, po której stronie staniesz.',aid:'strike',line:'„Teraz!”, krzyczy Harry. Uderza z lewej, dokładnie tam, gdzie nikt nie patrzy.'},
 hermione:{name:'Hermiona',quest:'y7-hermione',base:p=>trust(p,'hermione')>=10,why:'Sprawdziła Twoje przypisy i zgadzają się.',missing:'Znalazła w Twojej historii lukę i czeka na wyjaśnienie.',aid:'focus',line:'„On zawsze zaczyna od ramienia!”, woła Hermiona znad notatek. Nagle widzisz to i Ty.'},
 weasleys:{name:'Weasleyowie',quest:'y7-weasleys',base:p=>trust(p,'ron')+trust(p,'ginny')+trust(p,'fred')>=24,why:'Liczą Cię przy stole, zanim usiądziesz.',missing:'Przy stole jest miejsce, ale nikt go nie proponuje.',aid:'strike',line:'Coś wybucha na zielono, potem na różowo. „Czytaj etykietę!”, woła Fred. Ron i Ginny biją z dwóch stron.'},
 luna:{name:'Luna',quest:'y7-luna',base:p=>trust(p,'luna')>=10,why:'Zawsze widziała to, czego inni nie zauważali. Także Ciebie.',missing:'Kiwa Ci głową z bardzo daleka.',aid:'heal',line:'Luna podaje Ci rękę, zupełnie spokojnie. „Oddychaj”, mówi. „On o tym zapomniał”.'},
 lupin:{name:'Lupin',quest:'y7-lupin',base:p=>trust(p,'warden')>=12,why:'Był obok, kiedy to się zaczęło.',missing:'Nadal czeka, aż opowiesz mu prawdę.',aid:'shield',line:'Lupin staje przed Tobą, chociaż ledwie stoi. Osłona jest stara, połatana i nie do przebicia.'},
 teachers:{name:'Grono nauczycielskie',quest:'y7-teachers',base:p=>flag(p,'tour-won-6')&&certificates(p).filter(c=>c.won).length>=2,why:'Uczyli Cię sześć lat i zgłosili się wszyscy.',missing:'Nie są pewni, czego właściwie Cię nauczyli.',aid:'shield',line:'McGonagall, Snape, Sprout i Flitwick unoszą różdżki w jednej chwili. Osłon jest cztery. Trzyma pierwsza.'},
 voice:{name:'Głos i Osmund Wick',quest:'y7-voice',base:p=>end(p,'ch6')!=='master'&&end(p,'ch8')!=='owned',why:'Przestał prosić, bo ktoś go w końcu wysłuchał.',missing:'Zamek milczy, bo ktoś zabrał mu głos.',aid:'focus',line:'Cztery oddechy i pukanie. Cały zamek mówi jednym głosem Twoje imię. Nikt inny go teraz nie słyszy.'},
 aunt:{name:'Ciotka z wysepki',quest:'y7-aunt',base:p=>!!end(p,'ch10')&&end(p,'ch10')!=='leash',why:'Wie, jak wygląda ktoś, kogo próbowano wymazać i nie wymazano.',missing:'Na środku jeziora od dawna nie pali się lampa.',aid:'heal',line:'Na jeziorze zapala się lampa. Zielony szalik ląduje Ci na ramionach i robi się ciepło.'},
 rhys:{name:'Rhys i Księga Przyjęć',quest:'y7-rhys',base:p=>!!end(p,'ch12')&&end(p,'ch12')!=='blank',why:'Nie ma magii. Przyszedł i tak.',missing:'Miły chłopak z sowiarni nie wie, że powinien tu być.',aid:'strip',line:'Rhys przebiega przez środek sali z wielką Księgą i czyta na głos: „Riddle, Tom”. Pancerz z cudzego strachu pęka.'},
 guardian:{name:'Strażnik Drugiej Pieczęci',quest:'y7-guardian',base:p=>flag(p,'enc:sentinel:peace')&&!flag(p,'knot-kept'),why:'Ktoś zapytał go kiedyś o imię zamiast go rozbić.',missing:'Pod zamkiem leżą kamienie, które nikomu nie ufają.',aid:'shield',line:'Kamienny Strażnik schodzi z cokołu i zasłania Cię całym sobą. „Kto pyta”, mówi, „tego bronię”.'}
};
const own=(p:Player,id:AllyId,what:string)=>flag(p,'q-'+ALLIES[id].quest+'-'+what);
/** Finał rozstrzygnięty przed 1.6.2 zachowuje swoich sojuszników i swoją kronikę. */
export const oldFinale=(p:Player)=>!!end(p,'ch14')&&!flag(p,'q-ch14-remembered');
const oldAlly=(p:Player,id:AllyId)=>own(p,id,'ally')||(ALLIES[id].base(p)&&!own(p,id,'lost'));
export const isAlly=(p:Player,id:AllyId)=>oldFinale(p)?oldAlly(p,id):willCome(p,id,ALLIES[id].quest);
export const bond=(p:Player,id:AllyId):BondView=>bondOf(p,id,ALLIES[id].quest);
export const mendable=(p:Player,id:AllyId)=>canMend(p,id,ALLIES[id].quest);
/** Szkoda naprawiona: przed 1.6.2 wystarczał sojusz, dziś trzeba oddać, co zabrano. */
const righted=(p:Player,id:AllyId)=>own(p,id,'ally')||own(p,id,'mend');
export const alliesOf=(p:Player):AllyId[]=>ALLY_IDS.filter(id=>isAlly(p,id));
/** Kto pomaga w toczącej się walce. Lista jest ustalana na początku. Walka zaczęta przed 1.6.2 jej nie ma i kończy się po staremu. */
export const helpers=(p:Player):AllyId[]=>p.combat?.allies??ALLY_IDS.filter(id=>oldAlly(p,id));
const gaveBack=(p:Player)=>end(p,'y7-return')==='all';
/** Czyny, które Voldemort zna i uważa za obietnicę. Krzywda naprawiona w siódmym roku przestaje się liczyć. */
const DEEDS:readonly {text:string;done:(p:Player)=>boolean}[]=[
 {text:'Oferta Głosu, przyjęta w pierwszym roku',done:p=>p.route==='shadow'},
 {text:'Klucz z czarnego kamienia, zatrzymany dla siebie',done:p=>flag(p,'knot-kept')&&!righted(p,'guardian')},
 {text:'Zakazane zaklęcie, rzucone choć raz',done:p=>flag(p,'dark-used')||darkOf(p).uses>0},
 {text:'Trzynasta ławka, z której rządzi się cudzym głosem',done:p=>end(p,'ch6')==='master'&&!righted(p,'voice')},
 {text:'Cudze imię, noszone w kieszeni',done:p=>end(p,'ch7')==='locked'&&!gaveBack(p)},
 {text:'Niemy portret',done:p=>end(p,'ch8')==='owned'&&!righted(p,'voice')},
 {text:'Wiedza o cudzym wstydzie, odłożona na później',done:p=>end(p,'ch9')==='hold'&&!gaveBack(p)},
 {text:'Papier, na którym trzyma się rodzinę',done:p=>end(p,'ch10')==='leash'&&!righted(p,'aunt')&&!flag(p,'q-y7-draco-free')},
 {text:'Praca domowa odrabiana czyimś strachem',done:p=>end(p,'ch11')==='favour'&&!gaveBack(p)},
 {text:'Chłopak, którego kazano zapomnieć',done:p=>end(p,'ch12')==='blank'&&!righted(p,'rhys')},
 {text:'Żądza władzy, której już się nie ukrywa',done:p=>p.morals.power>=14},
 {text:'Okrucieństwo, które weszło w zwyczaj',done:p=>p.morals.cruelty>=6},
 {text:'Znak zapytania na przedramieniu',done:p=>end(p,'ch13')==='pact'},
 {text:'Zakazany rozdział, przeczytany do końca',done:p=>flag(p,'q-y7-dark-read')}
];
export const shadowOf=(p:Player):string[]=>DEEDS.filter(d=>d.done(p)).map(d=>d.text);
const passed=(x:number|null|undefined)=>(x??0)>=50?1:0;
/** Potęga 0–100: poziom, liczba i opanowanie zaklęć, turnieje, egzaminy. */
export function mightOf(p:Player):number{
 const known=Object.keys(p.spells) as SpellId[],mastered=known.filter(k=>(p.spells[k]??0)>=60).length;
 const tours=['tour-won','tour-won-2','tour-won-3','tour-won-4','tour-won-5','tour-won-6','tour-won-7'].filter(f=>flag(p,f)).length;
 const exams=certificates(p).reduce((n,c)=>n+passed(c.exams.theory)+passed(c.exams.practical),0);
 return Math.min(100,Math.round(Math.min(30,p.level*1.15)+Math.min(30,known.length*.5)+Math.min(16,mastered*.8)+tours*2+exams*.85));
}
export type Legacy={allies?:number;might?:number;shadow?:number;shadowMax?:number};
/** Progi do pokazania graczowi, zawsze z jego obecnym wynikiem. */
export function legacyNeeds(p:Player,c:Legacy):{ok:boolean;text:string}[]{
 const out:{ok:boolean;text:string}[]=[],a=alliesOf(p).length,m=mightOf(p),s=shadowOf(p).length;
 if(c.allies!==undefined)out.push({ok:a>=c.allies,text:'sojusznicy '+c.allies+' (masz '+a+')'});
 if(c.might!==undefined)out.push({ok:m>=c.might,text:'potęga '+c.might+' (masz '+m+')'});
 if(c.shadow!==undefined)out.push({ok:s>=c.shadow,text:'cień '+c.shadow+' (masz '+s+')'});
 if(c.shadowMax!==undefined)out.push({ok:s<=c.shadowMax,text:'cień najwyżej '+c.shadowMax+' (masz '+s+')'});
 return out;
}
