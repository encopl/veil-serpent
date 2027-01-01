/**
 * Pamięć czynów: co konkretna osoba pamięta z siedmiu lat i na ile jest gotowa pomóc. Moduł tylko czyta zapis i niczego w nim nie zmienia,
 * więc działa dla każdej dawnej postaci. Zaufanie, szacunek i strach pochodzą z `social.ts`, reszta z zapisanych zakończeń questów.
 */
import {darkOf} from './darkArts';
import type {Player} from './engine';
import type {AllyId} from './legacy';
import {questRecord} from './quests';
import {relationOf,type Acquaintance} from './social';
import {certificates} from './year';
export const BOND_STATES=['firm','conditional','neutral','wary','opposed'] as const;
export type BondState=typeof BOND_STATES[number];
export const STATE_NAMES:Record<BondState,string>={firm:'Zdecydowany sojusznik',conditional:'Warunkowy sojusznik',neutral:'Neutralność',wary:'Nieufność',opposed:'Przeciwko Tobie'};
/** `quest/zakończenie`, a bez ukośnika flaga. */
type Key=string;
type Deed={of:Key|((p:Player)=>boolean);text:string};
export type Hurt=Deed&{/** 1: zgrzyt, 2: zawód, 3 i więcej: krzywda, po której nikt nie staje obok jak dawniej. */weight:number;/** Flaga, która naprawia akurat to. */mend?:Key;/** Tego się nie naprawia. */forever?:true};
export type Bond={/** Czyje zaufanie się liczy. Pusta lista: osoba bez licznika relacji. */who:readonly Acquaintance[];shared:readonly Deed[];hurts:readonly Hurt[]};
const flag=(p:Player,f:string)=>p.flags.includes(f);
export const did=(p:Player,k:Key|((p:Player)=>boolean)):boolean=>{if(typeof k==='function')return k(p);const [q,e]=k.split('/');return e?questRecord(p,q)?.ending===e:flag(p,k)};
const any=(...k:Key[])=>(p:Player)=>k.some(x=>did(p,x));
/** Karteczka, zeszyt i cudze wypracowania, oddane w siódmym roku. */
const GAVE_BACK='y7-return/all';
const examsPassed=(p:Player)=>certificates(p).filter(c=>(c.exams.theory??0)>=50&&(c.exams.practical??0)>=50).length;
export const BONDS:Record<AllyId,Bond>={
 neville:{who:['mira'],shared:[
   {of:any('v6-neville-trust/lead','v6-neville-trust/quiet'),text:'Pamięta swoją pierwszą prezentację i kto wtedy był obok.'},
   {of:'ch3/friends',text:'Pamięta noc w krypcie, kiedy odpukiwaliście na zmianę.'},
   {of:any('y2-plant/honest','y2-plant/quiet','y2-plant/science'),text:'Pamięta doniczkę zza szopy.'},
   {of:'ch7/hers',text:'Pamięta styczeń pod portretem Hildy.'},
   {of:any('y4-doors/night','y4-doors/coats','y4-doors/bouquet'),text:'Pamięta, kto trzymał deski, kiedy budował szklarnię.'},
   {of:any('y5-branch/goes','y5-branch/later','y5-branch/gran'),text:'Pamięta list spod trzeciej doniczki.'},
   {of:any('y5-ticket/go','y5-ticket/cover'),text:'Pamięta, że wolno mu było wyjechać.'},
   {of:'y6-letters/write',text:'Ma pudełko listów od Ciebie. Wszystkie przyszły na czas.'},
   {of:'ch13/council',text:'Pamięta zimę przy długim stole.'}],
  hurts:[
   {of:'reputation/isolated',weight:1,text:'Pamięta, że zostawiono go wtedy w pojedynkę.'},
   {of:'ch8/owned',weight:3,mend:'q-y7-voice-mend',text:'Pamięta, komu odebrano głos, i sam mówi przy Tobie ciszej.'},
   {of:'ch10/leash',weight:1,mend:'q-y7-aunt-mend',text:'Wie o papierze na Malfoyów i nie umie na to patrzeć.'},
   {of:'ch11/favour',weight:2,mend:GAVE_BACK,text:'Widział, jak Rhys przepisuje Twoje notatki.'},
   {of:'ch12/blank',weight:3,mend:'q-y7-rhys-mend',text:'Trzyma w kufrze granatowy szalik i wie już czyj.'},
   {of:'y5-ticket/stay',weight:2,mend:'y6-letters/sorry',text:'Został z powodu czwartków. Bilet do Irlandii ma do dziś.'},
   {of:'y5-ticket/chose',weight:1,text:'Pytał Cię o radę i nie dostał żadnej.'},
   {of:'y6-letters/thursday',weight:2,text:'Czekał przy kominku do dziewiątej.'},
   {of:'q-y7-neville-lost',weight:2,text:'Usłyszał, że stać trzeba umieć w pojedynkę.'}]},
 draco:{who:['dorian'],shared:[
   {of:any('surname/boundary','surname/thumb','surname/choice'),text:'Pamięta, że nikt go nie popędzał, kiedy odmawiał rodzinie.'},
   {of:any('y2-letters/ash','y2-letters/warden','y2-letters/reply'),text:'Pamięta pięć listów bez podpisu i kto przy nich siedział.'},
   {of:any('y3-casket/own','y3-casket/name','y3-casket/sealed'),text:'Pamięta szkatułkę, której nie zawiózł do domu.'},
   {of:any('y4-table/stay','y4-table/guest','y4-table/chair'),text:'Pamięta dzień, w którym ojciec przyjechał go zabrać.'},
   {of:'ch9/lamp',text:'Pamięta łódkę co jedenaście dni.'},
   {of:any('ch10/name','ch10/own','ch10/stitch'),text:'Pamięta, jak ciotka przestała być dziurą w gobelinie.'},
   {of:any('y6-skates/scarf','y6-skates/nine','y6-skates/shore'),text:'Pamięta lód i to, że wolno się było przewrócić.'},
   {of:p=>did(p,'y2-promise/given')&&(did(p,'y4-owl/silence')||did(p,'y4-owl/guard')),text:'Sprawdził, że dane mu słowo zostało dotrzymane.'}],
  hurts:[
   {of:'page/public',weight:1,text:'Pamięta stronę powieszoną na widoku.'},
   {of:'v6-duel-reputation/humiliate',weight:1,text:'Pamięta śmiech na korytarzu.'},
   {of:'y2-promise/refused',weight:1,text:'Poprosił Cię raz o słowo i go nie dostał.'},
   {of:p=>did(p,'y4-owl/told')&&did(p,'y2-promise/given'),weight:3,text:'Dowiedział się od obcych, że słowo zostało złamane.'},
   {of:p=>did(p,'y4-owl/told')&&!did(p,'y2-promise/given'),weight:1,text:'O swoich listach usłyszał od Harry’ego.'},
   {of:'y4-owl/own',weight:2,text:'Słowo zostało złamane. Przynajmniej usłyszał to od Ciebie.'},
   {of:'y4-owl/three',weight:1,text:'Wolałby odpowiadać bez świadków.'},
   {of:'ch9/hold',weight:3,mend:GAVE_BACK,text:'Pytał dwa razy, czy coś przed nim ukrywasz.'},
   {of:'ch10/leash',weight:5,mend:'q-y7-draco-mend',text:'Wie, na jakim papierze trzymasz jego rodzinę.'}]},
 harry:{who:['harry'],shared:[
   {of:any('letter/privacy','letter/quill-friend'),text:'Pamięta list, który wrócił do niego nieprzeczytany.'},
   {of:any('courage/open','courage/voice','v6-courage-limit/safe'),text:'Pamięta, że przy Tobie nie musiał być odważny.'},
   {of:any('y2-harry/silver','y2-harry/page','y2-harry/evening'),text:'Pamięta wieczór ze wspomnieniami.'},
   {of:any('ch6/hour','ch6/farewell'),text:'Pamięta, co usłyszał w Izbie Pożegnań.'},
   {of:any('y4-practice/trust','y4-practice/shield','y4-practice/hand'),text:'Pamięta czwartki, na których stało się po dwoje.'},
   {of:any('y5-career/teach','y5-career/happy','y5-career/blank'),text:'Pamięta rozmowę o tym, kim można być zamiast bohatera.'},
   {of:any('y5-ticket/stay','y5-ticket/cover'),text:'Pamięta, że czwartki się wtedy odbyły.'},
   {of:any('y6-final/flight','y6-final/hat','y6-final/both'),text:'Pamięta finał Ginny i miejsce obok na ławce.'},
   {of:'ch13/council',text:'Pamięta zimę przy długim stole.'}],
  hurts:[
   {of:'v6-courage-limit/fame',weight:1,text:'Pamięta, że zrobiono z niego opowieść.'},
   {of:'ch6/master',weight:3,mend:'q-y7-voice-mend',text:'Wie, że ktoś zatrzymał dla siebie głos jego rodziców.'},
   {of:'ch8/owned',weight:2,mend:'q-y7-voice-mend',text:'Zapytał kiedyś, czy tamten głos umie być jego mamą.'},
   {of:'ch12/blank',weight:2,mend:'q-y7-rhys-mend',text:'Pyta, czy jemu też coś wymazano.'},
   {of:'y4-owl/silence',weight:2,text:'Pytał, czy uczniom coś grozi, i nie dostał odpowiedzi.'},
   {of:p=>did(p,'y4-owl/guard')||did(p,'y4-owl/three'),weight:1,text:'Pamięta, że trzeba było pytać dwa razy.'},
   {of:'y5-ticket/go',weight:2,mend:'y6-letters/thursday',text:'Został w styczniu z dwudziestoma uczniami i jedną szafą.'},
   {of:'y5-ticket/chose',weight:1,text:'Pytał Cię o radę i nie dostał żadnej.'},
   {of:p=>did(p,'y5-ticket/cover')&&!did(p,'y6-letters/thursday')&&!!questRecord(p,'y6-letters')?.ending,weight:2,text:'Czwartki były obiecane. W lutym nikt nie przyszedł.'},
   {of:p=>did(p,'ch13/pact')&&!did(p,'q-ch14-double'),weight:3,forever:true,text:'Wie, z kim rozmawiasz o trzeciej siedem.'}]},
 hermione:{who:['hermione'],shared:[
   {of:any('ash/amends','ash/needles','ash/formal'),text:'Pamięta popiół w bibliotece i to, że najpierw pytaliście.'},
   {of:any('y2-essay/both','y2-essay/frame','y2-essay/ream'),text:'Pamięta zdanie, którego nikt z Was nie napisał.'},
   {of:any('y3-sentence/unknown','y3-sentence/museum','y3-sentence/register'),text:'Pamięta karę, której nie powinno być.'},
   {of:'ch7/register',text:'Pamięta, jak wpisywaliście imię Hildy.'},
   {of:any('y4-mistake/snow','y4-mistake/floor'),text:'Pamięta błąd, na który pozwoliła sobie przy Tobie.'},
   {of:'ch9/record',text:'Pamięta protokół, którego Rada się wyparła.'},
   {of:any('y5-wednesday/bell','y5-wednesday/club','y5-wednesday/evening'),text:'Pamięta środę, w którą nie robiliście niczego.'},
   {of:any('y6-banned/shelf','y6-banned/safe'),text:'Pamięta własne wypracowanie w spisie ksiąg zakazanych.'},
   {of:'y3-burn/told',text:'Pamięta, że na jej pytanie padła prosta odpowiedź.'},
   {of:'ch13/council',text:'Prowadziła protokół Rady i ma w nim każdy Twój głos.'}],
  hurts:[
   {of:'v6-forbidden-knowledge/hide',weight:1,text:'Pamięta trzy rozsądne odpowiedzi, z których żadna nie była prawdą.'},
   {of:'y3-burn/week',weight:2,text:'Pytała, skąd pierwszoroczny miał karmelki, i usłyszała: „nie wiem”.'},
   {of:'y3-burn/slip',weight:3,text:'Przez jedno „nie wiem” Barnaby trafił do skrzydła szpitalnego.'},
   {of:'y3-burn/night',weight:1,text:'Czekała do rana ze zgłoszeniem i nie spała.'},
   {of:'ch7/locked',weight:2,mend:GAVE_BACK,text:'Szukała imienia Hildy przez pół roku. Leżało w Twojej kieszeni.'},
   {of:'ch11/favour',weight:2,mend:GAVE_BACK,text:'Rozpoznała pismo Rhysa w Twoich wypracowaniach.'},
   {of:'ch12/blank',weight:5,forever:true,text:'Znalazła Twój podpis pod wymazaniem Rhysa. Tego nie wybaczy.'},
   {of:'y6-oath/blame',weight:4,text:'Jej nazwisko stoi w protokole Ministerstwa, a Ty wiesz, że niesłusznie.'},
   {of:'y6-oath/mine',weight:1,text:'Uważa, że kłamstwo w aktach zostaje kłamstwem, także szlachetne.'}]},
 weasleys:{who:['ron','ginny','fred'],shared:[
   {of:any('chess/queen','chess/draw','rat/shawl'),text:'Ron pamięta pierwszą przegraną, po której się śmiał.'},
   {of:any('y2-reserve/flight','y2-reserve/own','y2-reserve/band','y3-captain/pass','y3-captain/own','y3-captain/quiet'),text:'Ginny pamięta, kto siedział na trybunach, zanim zaczęła wygrywać.'},
   {of:any('y4-useful/gift','y4-useful/shop','y4-useful/fangs'),text:'Fred pamięta dzień, w którym zrobili coś pożytecznego.'},
   {of:any('y5-clock/beside','y5-clock/free','y5-clock/mum'),text:'Ron pamięta zegar mamy.'},
   {of:any('y5-trial/team','y5-trial/own','y5-trial/rest'),text:'Ginny pamięta trzy minuty przed skautką.'},
   {of:any('y6-shop/together','y6-shop/name','y6-shop/hazel'),text:'Bliźniacy pamiętają Hazel i zupę na trzy talerze.'},
   {of:any('y3-burn/week','y3-burn/slip'),text:'Fred pamięta, że dostał swój tydzień.'},
   {of:any('ch12/chair','ch12/gate'),text:'Naprawiali z Tobą ławki dla Rhysa.'},
   {of:'ch13/council',text:'Pamiętają zimę przy długim stole.'}],
  hurts:[
   {of:'v6-fred-debt/cover',weight:1,text:'Fred pamięta, kto kogo wtedy krył i za jaką cenę.'},
   {of:'y3-burn/told',weight:2,mend:'q-y4-useful-again',text:'Fred prosił o tydzień i usłyszał swoje nazwisko w zgłoszeniu.'},
   {of:any('y3-burn/share','y3-burn/night'),weight:1,text:'Fred dostał szlaban. Przynajmniej nie siedział tam bez Ciebie.'},
   {of:'ch11/favour',weight:2,mend:GAVE_BACK,text:'Wiedzą, kto pisał Twoje wypracowania i dlaczego się bał.'},
   {of:'ch12/blank',weight:3,mend:'q-y7-rhys-mend',text:'Pytają o chłopaka, dla którego zrobili ławkę.'},
   {of:p=>did(p,'ch13/pact')&&!did(p,'q-ch14-double'),weight:2,forever:true,text:'Widzieli znak pod Twoim rękawem.'}]},
 luna:{who:['luna'],shared:[
   {of:any('shoes/quiet','shoes/prevention','shoes/boats'),text:'Pamięta buty i łódki z papieru.'},
   {of:'ch3/friends',text:'Pamięta noc w krypcie, kiedy odpukiwaliście na zmianę.'},
   {of:any('y2-flint/lesson','y2-flint/spark','y2-name/baskets','y2-name/two','y2-name/crypt'),text:'Pamięta imię na wierzbowej korze.'},
   {of:any('y3-paper/door','y3-paper/birds'),text:'Pamięta gazetę dla jednej osoby.'},
   {of:any('ch6/rest','ch6/hour'),text:'Mówi, że Głos lubi Cię od tamtej wiosny.'},
   {of:any('y4-river/postman','y4-river/further'),text:'Pamięta pocztę, którą oddała rzeka.'},
   {of:any('ch8/named','ch8/returned'),text:'Mówi, że zamek od czwartego roku śpi spokojniej.'},
   {of:any('y5-found/ring','y5-found/back'),text:'Pamięta rzeczy, które się znalazły.'},
   {of:'ch13/council',text:'Na Radzie siadała zawsze naprzeciwko Ciebie.'}],
  hurts:[
   {of:'ch6/master',weight:3,mend:'q-y7-voice-mend',text:'Wie, że ktoś w zamku nie może mówić bez pozwolenia.'},
   {of:'ch8/owned',weight:3,mend:'q-y7-voice-mend',text:'Czyta z ruchu malowanych warg i jest jej smutno.'},
   {of:'ch12/blank',weight:2,mend:'q-y7-rhys-mend',text:'Codziennie mówi Rhysowi, że się znają.'},
   {of:any('y7-return/none'),weight:1,text:'Mówi, że Twoje kieszenie są za ciężkie.'}]},
 lupin:{who:['warden'],shared:[
   {of:any('ch3/teacher','ch3/friends'),text:'Pamięta, że o pukaniu ktoś mu powiedział.'},
   {of:any('ch4/watch','ch4/word','ch4/seal'),text:'Pamięta, że drzwi krypty zamykaliście razem.'},
   {of:any('y2-boggart/staff','y2-boggart/attic','y2-boggart/guard'),text:'Pamięta bogina z trzeciego piętra.'},
   {of:any('ch5/keeper','ch5/open-book'),text:'Pamięta, że o Izbie mógł usłyszeć od Ciebie.'},
   {of:any('ch6/farewell','ch6/hour'),text:'Pamięta wiosnę, w którą powiedział komuś „do widzenia”.'},
   {of:any('ch7/register','ch7/hers'),text:'Czytał Hildzie na głos i trzymał dla Ciebie drugie krzesło.'},
   {of:'y4-keys/told',text:'Pamięta wieczór, w który usłyszał całą prawdę.'},
   {of:any('y6-office/laugh','y6-office/turns','y6-office/door'),text:'Pamięta, w czyich rękach zostawił klucze.'},
   {of:'ch13/council',text:'Pamięta zimę przy długim stole.'}],
  hurts:[
   {of:'ch3/secret',weight:2,mend:'y4-keys/told',text:'Wie, że nocne pukanie miało przed nim zostać tajemnicą.'},
   {of:'ch4/open',weight:3,mend:'y4-keys/told',text:'Słyszał na schodach, jak Osmund prosił, żeby zamknąć.'},
   {of:'ch5/threshold',weight:1,mend:'y4-keys/told',text:'Widział ślad na Twoim czole i czekał, aż coś powiesz.'},
   {of:'ch6/master',weight:3,mend:'q-y7-voice-mend',text:'Wie, kto siedzi na trzynastej ławce.'},
   {of:'ch7/locked',weight:1,mend:GAVE_BACK,text:'Zapytał raz o imię Hildy. Drugi raz już nie.'},
   {of:'ch8/owned',weight:3,mend:'q-y7-voice-mend',text:'Nauczył się czytać z ruchu warg. Wolałby nie umieć.'},
   {of:'y4-keys/denied',weight:2,text:'Trzymał dla Ciebie krzesło. Usłyszał, że nie wiesz, o czym mówi.'},
   {of:'y4-keys/half',weight:1,text:'Dostał pół prawdy i poznał to od razu.'},
   {of:p=>did(p,'ch13/pact')&&!did(p,'q-ch14-double'),weight:2,forever:true,text:'Rozpoznał, czego uczysz się nocą.'}]},
 teachers:{who:[],shared:[
   {of:p=>examsPassed(p)>=2,text:'Podpisywali Ci świadectwa.'},
   {of:p=>examsPassed(p)>=5,text:'Pięć razy z rzędu wystarczyło zapytać o wyniki egzaminów.'},
   {of:p=>flag(p,'tour-won-4')||flag(p,'tour-won-5')||flag(p,'tour-won-6'),text:'Stawali z Tobą do turnieju i znają Twoją klasę.'},
   {of:p=>certificates(p).filter(c=>c.won).length>=2,text:'Pamiętają Puchary Domów.'},
   {of:any('y3-vial/asked','y3-vial/number','y3-vial/shelf'),text:'Snape pamięta fiolkę z datą. Nie powie tego.'},
   {of:any('y6-office/laugh','y6-office/turns','y6-office/door'),text:'Wiedzą, kto prowadził czwartki, kiedy Lupina nie było.'},
   {of:any('ch11/counted','ch11/quiet'),text:'Pamiętają, kto pierwszy policzył krzesła.'},
   {of:any('y6-oath/mine'),text:'McGonagall wie, za kogo wzięto tamtą winę.'},
   {of:'ch13/council',text:'Pamiętają zimę przy długim stole.'}],
  hurts:[
   {of:'ch4/open',weight:1,mend:'y4-keys/told',text:'Wiedzą, kto otworzył drzwi krypty.'},
   {of:p=>flag(p,'dark-exposed')||darkOf(p).suspicion>=15,weight:3,text:'Mają w rejestrze Twoją różdżkę i zakazane zaklęcie.'},
   {of:'ch12/blank',weight:3,mend:'q-y7-rhys-mend',text:'McGonagall nie wymazała sobie tamtego popołudnia.'},
   {of:'y6-oath/truth',weight:2,text:'McGonagall ma w aktach naganę z Twoim zeznaniem.'},
   {of:'y6-oath/amends',weight:1,text:'McGonagall ma naganę. Pierwszy podpis pod odwołaniem jest Twój.'},
   {of:'y6-oath/blame',weight:2,text:'Wiedzą, że zeznanie obciążyło niewłaściwą osobę.'}]},
 voice:{who:[],shared:[
   {of:any('ch3/friends','ch3/teacher'),text:'Osmund pamięta, kto pierwszy odpukał.'},
   {of:any('ch4/watch','ch4/word','ch4/seal'),text:'Osmund pamięta, że pytano go o zdanie.'},
   {of:any('ch6/hour','ch6/rest','ch6/farewell'),text:'Głos pamięta, że pozwolono mu przestać prosić.'},
   {of:any('ch7/hers','ch7/register'),text:'Hilda pamięta, kto znalazł jej imię.'},
   {of:any('ch8/returned','ch8/named','ch8/together'),text:'Hilda i Głos pamiętają wiosnę, w którą wyszli z Izby.'}],
  hurts:[
   {of:'ch4/open',weight:1,mend:'y4-keys/told',text:'Osmund prosił, żeby zamknąć.'},
   {of:'ch6/master',weight:4,mend:'q-y7-voice-mend',text:'Głos odpowiada na Twoje rozkazy. Nie dlatego, że chce.'},
   {of:'ch7/locked',weight:2,mend:GAVE_BACK,text:'Hilda wie, gdzie było jej imię.'},
   {of:'ch8/owned',weight:4,mend:'q-y7-voice-mend',text:'Hilda powtarza jedno zdanie, którego nikt nie słyszy.'},
   {of:'q-y7-voice-lost',weight:4,text:'Pukali. Nikt nie odpukał.'}]},
 aunt:{who:[],shared:[
   {of:'ch9/lamp',text:'Pamięta gazety, krówki i to, że ktoś ją pytał o radę.'},
   {of:'ch9/record',text:'Pamięta, że ktoś odważył się zapytać o nią Radę.'},
   {of:any('ch10/name','ch10/own','ch10/stitch'),text:'Pamięta, że o swoim imieniu zdecydowała sama.'},
   {of:any('ch10/name','ch10/own','ch10/stitch'),text:'Ma przy stole krzesło, które uważa za Twoje.'},
   {of:any('y6-skates/scarf','y6-skates/nine','y6-skates/shore'),text:'Wie od Dracona, kto trzymał go na lodzie.'}],
  hurts:[
   {of:'ch9/hold',weight:1,mend:GAVE_BACK,text:'Szara sowa usiadła kiedyś przed Tobą i odleciała bez odpowiedzi.'},
   {of:'ch10/leash',weight:5,mend:'q-y7-aunt-mend',text:'Zgasiła lampę, kiedy usłyszała, co zrobiono z jej papierem.'}]},
 rhys:{who:[],shared:[
   {of:any('ch11/counted','ch11/quiet'),text:'Pamięta, kto pierwszy zauważył, że siedzi przy stole.'},
   {of:any('ch12/chair','ch12/gate','ch12/letters'),text:'Pamięta dzień, w którym Ministerstwo wyjechało bez niego.'},
   {of:any('ch12/chair','ch12/gate','ch12/letters'),text:'Ma krzesło z własnym nazwiskiem.'},
   {of:'y6-oath/mine',text:'Wie, że ktoś wziął na siebie winę za to, że tu jest.'}],
  hurts:[
   {of:'ch11/favour',weight:2,mend:GAVE_BACK,text:'Odrabiał Twoje lekcje, bo się bał.'},
   {of:'ch12/blank',weight:5,mend:'q-y7-rhys-mend',text:'Nie pamięta Cię. Ktoś o tym zdecydował za niego.'},
   {of:any('y6-oath/truth','y6-oath/amends','y6-oath/blame'),weight:1,text:'Wie, że za jego krzesło zapłacił ktoś trzeci.'}]},
 guardian:{who:[],shared:[
   {of:'enc:sentinel:peace',text:'Pamięta, że ktoś z nim rozmawiał, zanim podniósł różdżkę.'},
   {of:'enc:sentinel:peace',text:'Pozwolił Ci przejść i nigdy tego nie żałował.'},
   {of:p=>flag(p,'knot-done')&&!flag(p,'knot-kept'),text:'Pamięta, że klucz do niego wrócił.'},
   {of:any('y2-socks/warm','y2-socks/pair'),text:'Nosi skarpety. Nikomu ich nie pokazuje.'}],
  hurts:[
   {of:'knot-kept',weight:4,mend:'q-y7-guardian-mend',text:'Od pierwszego roku szuka klucza z czarnego kamienia.'}]}
};
const between=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
/** Sprawa siódmego roku skończyła się wspólnie. `-ally` pochodzi z wersji do 1.6.1 i zostaje ważne na zawsze. */
export const grandfathered=(p:Player,quest:string)=>flag(p,'q-'+quest+'-ally');
export const cameRound=(p:Player,quest:string)=>flag(p,'q-'+quest+'-came')||grandfathered(p,quest);
export const mended=(p:Player,h:Hurt,own:string)=>!h.forever&&((!!h.mend&&did(p,h.mend))||flag(p,own));
export type BondView={state:BondState;score:number;/** Pamiętane dobro, najnowsze najpierw. */good:string[];/** Nienaprawione krzywdy, najcięższe najpierw. */open:Hurt[];/** Krzywdy naprawione. */healed:Hurt[]};
/**
 * Zaufanie daje najwyżej 3 punkty, wspólne sprawy 3 (bez licznika relacji 2 na start i do 6), sprawa siódmego roku 2. Otwarta krzywda odejmuje swoją wagę,
 * naprawiona zawsze 1. Cięższej krzywdy nie da się przeważyć sympatią: póki jest otwarta, nikt nie stanie obok jak dawniej.
 */
export function bondOf(p:Player,id:AllyId,quest:string):BondView{
 const b=BONDS[id],own='q-'+quest+'-mend',rel=b.who.map(w=>relationOf(p,w)),avg=(k:'trust'|'respect'|'fear')=>rel.length?rel.reduce((n,r)=>n+r[k],0)/rel.length:0;
 const good=b.shared.filter(d=>did(p,d.of)).map(d=>d.text).reverse(),hurts=b.hurts.filter(h=>did(p,h.of)),healed=hurts.filter(h=>mended(p,h,own)),open=hurts.filter(h=>!healed.includes(h)).sort((x,y)=>y.weight-x.weight);
 const came=cameRound(p,quest),score=between(Math.trunc(avg('trust')/5),-3,3)+(avg('respect')>=10?1:0)-(avg('fear')>=4?2:0)+(b.who.length?Math.min(3,good.length):2+Math.min(6,good.length))+(came?2:0)-healed.length-open.reduce((n,h)=>n+h.weight,0);
 const worst=open[0]?.weight??0,most:BondState=worst>=3?'neutral':worst===2||(healed.some(h=>h.weight>=2)&&!came)?'conditional':'firm';
 const raw:BondState=score>=5?'firm':score>=3?'conditional':score>=0?'neutral':score>=-3?'wary':'opposed';
 return {state:BOND_STATES[Math.max(BOND_STATES.indexOf(raw),BOND_STATES.indexOf(most))],score,good,open,healed};
}
/** Zdecydowany sojusznik przychodzi sam, odtrącony wcale. Warunkowy przychodzi, jeżeli w siódmym roku stanęliście razem i nie ma między Wami otwartej krzywdy. */
export const willCome=(p:Player,id:AllyId,quest:string)=>{const v=bondOf(p,id,quest);if(!cameRound(p,quest)&&flag(p,'q-'+quest+'-lost'))return false;return grandfathered(p,quest)||v.state==='firm'||(v.state==='conditional'&&cameRound(p,quest)&&(v.open[0]?.weight??0)<2)};
/** Czy tę osobę boli coś, co da się jeszcze naprawić rozmową w siódmym roku. */
export const canMend=(p:Player,id:AllyId,quest:string)=>bondOf(p,id,quest).open.some(h=>h.weight>=2&&!h.forever);
