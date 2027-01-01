/** Od 1.8.0: na dwunastu wyprawach z lat II–VII towarzysz wraca do czegoś, co naprawdę się wydarzyło. Moduł tylko czyta zapis. */
import {did} from './bonds';
import type {Player} from './engine';
import {seasonOf,seasons} from './quidditch';
import {breaches,repaired} from './regulations';
import {hurtOf,lastExam} from './remarks';
import {relationOf,type Acquaintance} from './social';
type Memory=readonly [who:Acquaintance,when:(p:Player)=>boolean,text:string];
const sc=(...keys:string[])=>(p:Player)=>keys.some(k=>p.flags.includes('sc:'+k));
const end=(...keys:string[])=>(p:Player)=>keys.some(k=>did(p,k));
const plays=(p:Player)=>seasonOf(p).role!==null||seasons(p).length>0;
const champion=(p:Player)=>seasons(p).some(s=>s.champion);
/** Odcinek, w którym pada wspomnienie, i możliwe zdania. Wygrywa pierwsze prawdziwe. */
export const TRIP_MEMORY:Readonly<Record<string,{beat:0|1|2;lines:readonly Memory[]}>>={
 round:{beat:0,lines:[
  ['mira',end('plants/hat','plants/voice'),'„W szklarni też było ciemno”, mówi Neville. „I też staliśmy obok siebie. To pomaga na nogi”.'],
  ['luna',sc('y2-pumpkins:0'),'„Dynia Zenobia pytała, czy jeszcze pamiętasz jej imię”, mówi Luna. „Powiedziałam, że tak”.'],
  ['cedric',plays,'„Na boisku patrzy się w górę”, mówi Cedrik. „Tu trzeba w dół. Zawsze mylę”.']]},
 market:{beat:1,lines:[
  ['ron',sc('r2-kitchen:0','r2-kitchen:1','r2-kitchen:2'),'„Tamtej małej od zupy też byśmy coś kupili?”, pyta Ron i już liczy drobne od nowa.'],
  ['ginny',p=>p.morals.honesty>=6,'„Ty nie umiesz udawać zachwytu nad prezentem”, stwierdza Ginny. „Dlatego Ty wybierasz”.'],
  ['hermione',p=>(lastExam(p)??0)>=70,'„Egzamin zdajemy lepiej niż to”, przyznaje Hermiona i patrzy bezradnie na trzysta rodzajów szalików.']]},
 station:{beat:1,lines:[
  ['ron',sc('y2-leavers:0','y2-leavers:1'),'„Ty też nosisz coś, co ktoś zostawił”, mówi Ron. „I też nie wiesz po co. Ładne to jest”.'],
  ['luna',sc('r3-list:0','r3-list:1','r3-list:2'),'„Może prababka Celestyna tędy fruwała”, mówi Luna. „Walizkę zostawiłaby na pewno. Nie lubiła dźwigać”.'],
  ['ginny',plays,'Ginny podnosi najmniejszą walizkę jedną ręką. „Lżejsza niż tłuczek”, ocenia. „Ale trudniej ją odbić”.']]},
 gran:{beat:0,lines:[
  ['mira',end('wound/team','wound/self','wound/board'),'„Napisałem babci, że ćwiczymy razem”, szepcze Neville. „Dlatego są trzy rodzaje ciasta”.'],
  ['harry',p=>relationOf(p,'harry').trust>=8,'„U Dursleyów też czytali zasady”, mówi Harry. „Ale nikt nie mówił potem, że jestem za chudy”.'],
  ['hermione',p=>breaches(p)>0,'„Zasada siódma: nie biegać po nocy”, czyta Hermiona. Patrzy na Ciebie o sekundę za długo.']]},
 ordinary:{beat:0,lines:[
  ['harry',sc('r4-corridor:0','r4-corridor:1','r4-corridor:2'),'„Gdyby Hagrid miał tu guzik”, mówi Harry, „podpis byłby: »Ktoś się za mną wstawił«”.'],
  ['dorian',end('y3-casket/own','y3-casket/name','y3-casket/sealed'),'„U mnie w szkatułce leży połowa takiej sali”, mówi Draco ściszonym głosem. „Tylko podpisy robiłem sam”.'],
  ['hermione',sc('s4-books:0','s4-books:1','s4-books:2'),'„Tobiasz oddałby tu swój przepisany rozdział”, mówi Hermiona. „I byłby to najlepszy eksponat”.']]},
 icefair:{beat:0,lines:[
  ['ginny',champion,'„Mistrzostwo na miotle, zobaczymy na lodzie”, mówi Ginny i podaje Ci łyżwy ostrzem do przodu.'],
  ['cedric',sc('s3-brooms:0','s3-brooms:1','s3-brooms:2'),'„Tamta miotła od skręcania w prawo tu by wygrała”, mówi Cedrik. „Cała ulica Śliska skręca w prawo”.'],
  ['cho',p=>relationOf(p,'cho').trust>=6,'„Z Tobą się nie boję ciszy między trzaskami”, mówi Cho. Zaraz potem sprawdza lód jeszcze raz.']]},
 studio:{beat:1,lines:[
  ['cho',p=>relationOf(p,'cho').trust>=8,'„Kiedy zapomnę słów, spojrzę na Ciebie”, uprzedza Cho. „Nic nie rób. Po prostu bądź tam, gdzie zwykle”.'],
  ['fred',sc('r3-crate:0','r3-crate:1'),'„Kto umiał sprzedać skarpety Filchowi, umie wszystko”, mówi Fred i poprawia Ci mikrofon.'],
  ['ginny',sc('y5-meeting:0'),'„Powiedz im to co wtedy w piżamie”, szepcze Ginny. „Że Ty też się boisz. Działa”.']]},
 lastline:{beat:0,lines:[
  ['dorian',end('ch10/name','ch10/own','ch10/stitch'),'„Ciotka jeździła wszędzie, bo nigdzie na nią nie czekali”, mówi Draco. „Ja mogę jechać, bo ktoś czeka. To inna podróż”.'],
  ['harry',p=>relationOf(p,'harry').trust>=10,'„Pierwszego września siedzieliśmy tak samo”, mówi Harry. „Tylko wtedy każde z nas udawało, że wie, dokąd jedzie”.'],
  ['hermione',sc('r5-drawer:1'),'„Snape powiedział o Tobie »uczciwość«”, zdradza Hermiona. „Co prawda z niesmakiem”.']]},
 letters:{beat:0,lines:[
  ['harry',end('y6-letters/write','y6-letters/half'),'„Neville trzyma Twoje listy w pudełku po nawozie”, mówi Harry. „Nigdy tu żaden nie trafi. Sprawdziłem adresy”.'],
  ['ron',sc('s4-books:0'),'„Tamta paczka z książkami też była bez nadawcy”, mówi Ron. „A i tak wszyscy wiemy od kogo”.'],
  ['ginny',sc('r6-comet:0','r6-comet:1','r6-comet:2'),'„Najmniejszy z tych od komety napisał do komety”, mówi Ginny. „Założę się, że leży gdzieś tutaj”.']]},
 puppets:{beat:0,lines:[
  ['fred',sc('y4-show:2'),'„Od czasu guzików nie było takiej sceny”, mówi Fred. „Snape nadal zapina się krzywo. Z ostrożności”.'],
  ['cho',sc('r6-radio:0','r6-radio:1','r6-radio:2'),'„Trzydzieści listów przyszło wtedy do radia”, mówi Cho. „Tu nie przyszedł nikt, a ona i tak gra”.'],
  ['cedric',plays,'„Znasz mecze przy pustych trybunach?”, pyta Cedrik. „Najtrudniejsze. I te pamiętam najlepiej”.']]},
 orphanage:{beat:0,lines:[
  ['harry',sc('y6-supper:1'),'„Na uczcie siedziało nas czworo”, mówi Harry. „Zastanawiam się, czy jemu ktoś kiedyś postawił talerz”.'],
  ['dorian',end('ch9/lamp'),'„Mnie co jedenaście dni ktoś płynął po ciemku”, mówi Draco. „Jemu nikt. To nie usprawiedliwia. To tylko widać”.'],
  ['mira',p=>p.morals.compassion>=12,'„Od Ciebie dostałby koc”, mówi Neville z przekonaniem. „I to pierwszego dnia”.']]},
 raft:{beat:2,lines:[
  ['cedric',champion,'„Dopisz, że mistrzostwo trwało jeden dzień, a drużyna trwa nadal”, prosi Cedrik.'],
  ['cho',sc('y6-leavers:1'),'„Na drzwiach została pusta tabliczka”, przypomina Cho. „Na kartce też zostaw trochę miejsca”.'],
  ['hermione',p=>repaired(p)>0,'„Napisz też o tym, co trzeba było naprawiać”, mówi Hermiona. „Z tego nauczyliśmy się więcej niż z regulaminu”.']]}
};
/** Wspomnienie towarzysza w tym odcinku. Ciężka nienaprawiona krzywda odzywa się zamiast niego, raz, bez kary. */
export function tripMemory(p:Player,trip:string,beat:number,who:Acquaintance):string|null{
 const m=TRIP_MEMORY[trip];if(!m||m.beat!==beat)return null;return hurtOf(p,who)??m.lines.find(([w,when])=>w===who&&when(p))?.[2]??null;
}
