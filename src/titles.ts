/** Tytuły za to, co się naprawdę wydarzyło. Liczą się z zapisu, nic nie dają i nie zdradzają, czego jeszcze nie było. */
import {profileOf} from './character';
import {finaleOf} from './chronicle';
import {clubTally} from './clubs';
import {craftOf} from './craft';
import {darkOf} from './darkArts';
import {chosen,degreeOf} from './degrees';
import {prefect} from './houseKit';
import type {Player} from './engine';
import {HOST_IDS,eveningsSeen} from './evenings';
import {alliesOf,shadowOf} from './legacy';
import {seasons} from './quidditch';
import {breaches,repaired} from './regulations';
import {certificates} from './year';
export type Title={id:string;name:string;text:string;has:(p:Player)=>boolean};
const tours=(p:Player)=>['tour-won',...[2,3,4,5,6,7].map(n=>'tour-won-'+n)].filter(f=>p.flags.includes(f)).length;
const over=(p:Player)=>finaleOf(p)!==null,known=(p:Player)=>Object.keys(p.spells).length,trips=(p:Player)=>Object.keys(p.travel?.done??{}).length;
const clubs=(p:Player)=>Object.values(clubTally(p).by).reduce((a,b)=>a+b,0),mended=(p:Player)=>p.flags.filter(f=>/^q-y7-.*-mend$/.test(f)).length;
export const TITLES:readonly Title[]=[
 {id:'duelist',name:'Mistrz pojedynków',text:'Pięć wygranych turniejów. Flitwick trzyma listę w ramce.',has:p=>tours(p)>=5},
 {id:'unarmed',name:'Różdżka w rękawie',text:'Siedem lat i ani jednego wygranego turnieju. Nikt nigdy nie powiedział, że trzeba.',has:p=>over(p)&&tours(p)===0},
 {id:'scholar',name:'Wybitny uczeń',text:'Trzy OWUTEM-y zdane na co najmniej 85 punktów.',has:p=>chosen(p).filter(s=>degreeOf(p,'owutem',s)!.best>=85).length>=3},
 {id:'alchemist',name:'Uzdolniony alchemik',text:'Osiem różnych eliksirów warzonych według receptury. Kociołek nadal się do kogoś uśmiecha.',has:p=>Object.keys(craftOf(p).made).length>=8},
 {id:'beasts',name:'Opiekun stworzeń',text:'Dziewięć spotkań koła Hagrida i komplet palców.',has:p=>(clubTally(p).by.beast??0)>=9},
 {id:'friends',name:'Obrońca przyjaciół',text:'W ostatnią noc stanęło obok Ciebie co najmniej dziewięć osób i stron.',has:p=>over(p)&&alliesOf(p).length>=9},
 {id:'alone',name:'Samotna latarnia',text:'Ostatnia noc z najwyżej trójką sojuszników. Resztę trzeba było udźwignąć w pojedynkę.',has:p=>over(p)&&alliesOf(p).length<=3},
 {id:'athlete',name:'Wybitny sportowiec',text:'Co najmniej sześć wygranych meczów w barwach domu.',has:p=>seasons(p).reduce((n,s)=>n+s.won,0)>=6},
 {id:'champion',name:'Mistrzostwo szkoły',text:'Puchar quidditcha z Twoim udziałem na boisku.',has:p=>seasons(p).some(s=>s.champion)},
 {id:'own',name:'Własna droga',text:'Siedem lat i nikt nie znalazł na Ciebie jednego słowa.',has:p=>over(p)&&profileOf(p)?.id==='own'},
 {id:'prefect',name:'Ktoś, kto widzi',text:'Odznaka przyjęta, chociaż nikt jej nie chciał.',has:prefect},
 {id:'nobadge',name:'Uprzejma odmowa',text:'Odznaka odesłana tą samą sową.',has:p=>p.flags.includes('sc:y5-badge:4')},
 {id:'clean',name:'Czysta różdżka',text:'Cała szkoła bez jednego czarnego zaklęcia i prawie bez cienia.',has:p=>over(p)&&darkOf(p).uses===0&&!p.flags.includes('dark-used')&&shadowOf(p).length<=1},
 {id:'price',name:'Kto zna cenę',text:'Osiemdziesiąt punktów wiedzy o ciemnych sztukach. Każdy z nich coś kosztował.',has:p=>darkOf(p).knowledge>=80},
 {id:'traveller',name:'Zdarte podeszwy',text:'Dwadzieścia wypraw poza mury zamku.',has:p=>trips(p)>=20},
 {id:'steady',name:'Jedna droga',text:'Ta sama główna droga od wyboru do końca i cztery jej umiejętności.',has:p=>over(p)&&!!p.path?.way&&!p.path.past?.length&&(p.path.skills?.length??0)>=4},
 {id:'winding',name:'Kręta droga',text:'Główna droga zmieniona co najmniej dwa razy. Za każdym razem z powodem.',has:p=>(p.path?.past?.length??0)>=2},
 {id:'clubs',name:'Stałe miejsce przy stole',text:'Piętnaście spotkań klubów i kół.',has:p=>clubs(p)>=15},
 {id:'mender',name:'Kto wraca',text:'Trzy dawne krzywdy naprawione w ostatnim roku.',has:p=>mended(p)>=3},
 {id:'cup',name:'Czterokrotny Puchar',text:'Cztery Puchary Domów w Twoich latach.',has:p=>certificates(p).filter(c=>c.won).length>=4},
 {id:'evenings',name:'Ostatni przy kominku',text:'Dwanaście wieczorów, z których nic nie wynikało, i dlatego się je pamięta.',has:p=>HOST_IDS.reduce((n,h)=>n+eveningsSeen(p,h),0)>=12},
 {id:'spells',name:'Cały podręcznik',text:'Siedemdziesiąt poznanych zaklęć.',has:p=>known(p)>=70},
 {id:'few',name:'Kilka dobrych słów',text:'Siedem lat i najwyżej dwadzieścia pięć zaklęć. Wystarczyły.',has:p=>over(p)&&known(p)<=25},
 {id:'filch',name:'Ulubieniec Filcha',text:'Pięć wpisów w kartotece i wszystko naprawione własnymi rękami.',has:p=>breaches(p)>=5&&repaired(p)>=1}
];
export const titlesOf=(p:Player)=>TITLES.filter(t=>t.has(p));
