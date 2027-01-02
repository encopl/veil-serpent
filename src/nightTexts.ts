/** Teksty nocnego spaceru (2.6.0). Czas teraźniejszy, bo gracz nie ma płci. Kolejność znalezisk jest stała. */
export const FINDS=[
 {id:'tapestry',name:'Wąż z gobelinu',hint:'W bocznym korytarzu coś szeleści na gobelinie.',text:'Nocą wąż nie goni ogona. Leży zwinięty i śpi, a tkany księżyc świeci naprawdę. Na Twój widok otwiera jedno oko i przesuwa się, żeby zrobić Ci miejsce.'},
 {id:'note',name:'Notatka z ósmego rozdziału',hint:'W bibliotece ktoś zostawił zapaloną lampę nad książką.',text:'Na marginesie ósmego rozdziału dopisano drobnym pismem: „Nie ufać. Ale przeczytać”. Dalej jest przepis na herbatę, podobno bardzo dobry.'},
 {id:'glass',name:'Piasek z klepsydry',hint:'Z kramu w Wielkiej Sali dochodzi cichy stukot.',text:'Klepsydra na kramie sypie piasek w górę. Jedno ziarnko zostaje Ci na palcu i przez chwilę jest tam wczoraj.'},
 {id:'armour',name:'Kołysanka zbroi',hint:'Na północy korytarza ktoś nuci. Ktoś z blachy.',text:'Zbroja nuci kołysankę tej stojącej naprzeciwko. Druga udaje, że nie śpi. Melodia zostaje w głowie aż do rana.'},
 {id:'globe',name:'Wyspa, której nie ma',hint:'Globus w bibliotece kręci się szybciej niż w dzień.',text:'Na środku oceanu świeci wyspa, której za dnia nie widać. Ma jedną zatokę, jedną górę i podpis: „wrócę po śniadaniu”.'},
 {id:'fountain',name:'Siedem knutów',hint:'Fontanna na Dziedzińcu gra, chociaż powinna stać.',text:'Siedem knutów na dnie układa się w Wielki Wóz. Guzik jest Gwiazdą Polarną. Woda gra cicho, żeby nie spłoszyć wzoru.'},
 {id:'chair',name:'Trzecie krzesło',hint:'Przy stole nauczycielskim ktoś odsunął krzesło.',text:'Na trzecim krześle od lewej leży kapelusz i cudza ulga po długim dniu. Obok stoi talerzyk z ciastkiem i karteczka: „dla kogoś, kto nie śpi”.'},
 {id:'ring',name:'Nocny pojedynek',hint:'W kręgu pojedynków na Dziedzińcu drży powietrze.',text:'Dwa cienie kłaniają się sobie w pustym kręgu. Żaden nie podnosi różdżki. Kłaniają się jeszcze raz i znikają, oba zadowolone z wyniku.'},
 {id:'shelf',name:'Książka, która chrapie',hint:'Na tylnym regale biblioteki coś równo oddycha.',text:'Książka chrapie tak, że trzęsie się cała półka. Gdy poprawiasz jej zakładkę, wzdycha i przewraca się na drugi bok, tytułem do ściany.'},
 {id:'window',name:'Zamek o północy',hint:'Przez wysokie okno na końcu korytarza wpada dziwne światło.',text:'W szybie odbija się zamek z wszystkimi światłami naraz, jak w dniu, kiedy go skończono. W jednym oknie ktoś macha. To Ty, tylko trochę później.'}
] as const;
export type FindId=typeof FINDS[number]['id'];
export const GUARD_TEXT={
 filch:{name:'Filch',guard:'Korytarza pilnuje Filch z latarnią.',caught:'Światło latarni zatrzymuje się na Twoich butach. „No proszę”, mówi Filch i uśmiecha się pierwszy raz od wtorku.'},
 snape:{name:'Snape',guard:'W bibliotece krąży Snape.',caught:'„Biblioteka jest zamknięta”, mówi ciemność między regałami. Ciemność ma czarną szatę i nazywa się Snape.'},
 wray:{name:'McGonagall',guard:'W Wielkiej Sali czuwa McGonagall.',caught:'McGonagall nie podnosi głosu. Unosi tylko brew, a to wystarcza na całą drogę do pokoju wspólnego.'},
 hagrid:{name:'Hagrid',guard:'Po Dziedzińcu chodzi Hagrid.',caught:'„A kto to się nie kładzie?”, pyta Hagrid szeptem, który budzi dwie sowy. Odprowadza Cię pod same drzwi.'}
} as const;
export const CAT='Pani Norris nie karze. Siada i patrzy, aż przyjdzie Filch.';
/** Kryjówki: nazwa w przycisku i opis dla czytnika. */
export const HIDES={bench:'Za ławą',armour:'Za zbroją',shade:'Cień przy ścianie',niche:'Wnęka za gobelinem',shelf:'Między regałami',table:'Pod stołem',trunks:'Za kuframi',tree:'Za dębem',stone:'Za kamienną ławką',herbs:'Za grządką'} as const;
export type HideId=keyof typeof HIDES;
export const HOME_TEXT={bare:'Korytarz zostaje za drzwiami razem z chłodem. Dziś bez znaleziska, za to bez kłopotów.'};
