/** Sześć scen, które zaczynają się inaczej, zależnie od tego, z kim ktoś myśli, że rozmawia. Klucz to `<quest>/<początek nazwy sceny>`. */
import type {ProfileId} from './character';
export const REACTIONS:Record<string,{who:string;lines:Record<ProfileId,string>}>={
 'ch5/s1':{who:'Lupin',lines:{
  idealist:'Zanim zaczęła się uczta, Lupin zajął Ci miejsce przy drzwiach. „Gdyby coś się stało, i tak wybiegniesz stąd przed wszystkimi”, powiedział. „Oszczędzam Ci stołów po drodze”.',
  friend:'Lupin policzył dziś przy stołach nieobecnych i zapytał o nich Ciebie, a nie prefektów. Trzy nazwiska, trzy odpowiedzi. „Tak myślałem”, powiedział. „Do kogo innego by z tym nie przyszli”.',
  scholar:'„Masz zeszyt?”, pyta Lupin szeptem przy deserze. Masz. „Dobrze. Coś jest dzisiaj nie tak z ciszą między rozmowami. Chciałbym, żeby ktoś to zmierzył, a nie tylko się przestraszył”.',
  opportunist:'„Zauważyłem, że siedzisz dziś obok wyjścia, starosty i dzbanka”, mówi Lupin z podziwem. „Same dobre pozycje. Powiedz, czy umiesz też siedzieć tam, gdzie nic nie ma do zyskania?”',
  guardian:'Lupin kładzie przy Twoim talerzu grafik dyżurów. Wszystkie okienka są puste oprócz Twojego. „Zapomniałem poprosić”, mówi. „A Ty tam już stoisz. Zaczynam to traktować jak element murów”.',
  conqueror:'Lupin mówi Ci „dobry wieczór” i dopiero po chwili odkłada różdżkę, którą trzymał pod stołem. „Odruch”, wyjaśnia uprzejmie. Nie mówi, skąd wziął się u niego taki odruch.'}},
 'ch7/s2':{who:'Hermiona',lines:{
  idealist:'„Powiem Ci od razu, żeby nie było sceny przy ludziach”, zaczyna Hermiona. „Chodzi o kogoś biednego, komu nikt nie pomógł. Wiem. Usiądź. Najpierw papier”.',
  friend:'Hermiona przysuwa Ci chusteczki, zanim powie cokolwiek. „Na zapas”, wyjaśnia. „Widziałam Cię ostatnio nad rachunkiem za świece. Tu jest gorzej”.',
  scholar:'„Nie patrz na treść, patrz na papier”, mówi Hermiona i urywa. Trzymasz już kartkę pod światło. „No tak”, mówi. „Bardzo przyjemnie się z Tobą pracuje. Mówię to z przykrością”.',
  opportunist:'„Zanim zapytasz: nie, tego się nie da sprzedać”, mówi Hermiona. Nikt o to nie pytał. „I nie, nikt nam za to nie będzie nic winien. Robimy to, bo trzeba. Uprzedzam, żeby potem nie było rozczarowania”.',
  guardian:'Hermiona stawia krzesło tyłem do drzwi. Bez słowa przestawiasz je na swoją stronę i siadasz twarzą do wejścia. „Dziękuję”, mówi. „Lepiej mi się czyta, kiedy ktoś pilnuje”.',
  conqueror:'Hermiona zakrywa kartki dłonią. „Pokażę Ci”, mówi, „ale najpierw obiecaj, że nie użyjesz tego przeciwko nikomu”. Czeka na odpowiedź dłużej, niż wypada, i odsłania tylko połowę.'}},
 'ch9/s1':{who:'Draco',lines:{
  idealist:'„Tylko mi nic nie mów o prawdzie, dopóki nie zjem”, uprzedza Draco, siadając. „Znam tę minę. To mina kogoś, kto zaraz każe mi być odważnym przed ósmą rano”.',
  friend:'Draco siada obok Ciebie, chociaż ma swoje miejsce. „Tu jest wygodniej”, mówi i nie dodaje dlaczego. Posuwa Ci dżem, ten, który lubisz. Nigdy o nim nie rozmawialiście.',
  scholar:'„Zapisałem, o której przylatują sowy z tamtej strony”, mówi Draco i kładzie przed Tobą tabelkę. „Od trzech lat. Wiem, że nie uwierzysz mi na słowo. Ja też bym sobie nie uwierzył”.',
  opportunist:'„Nie mam nic do zaoferowania”, mówi Draco na powitanie. „Mówię od razu, żebyśmy mieli to za sobą. Jeśli mimo to zostaniesz przy tym stole, to będzie nowość i zapiszę datę”.',
  guardian:'Draco siada po Twojej lewej stronie, tak jak zawsze, kiedy spodziewa się złej wiadomości. „Ty się nie odsuwasz, jak coś wybucha”, mówi do dzbanka. „To praktyczna cecha. Nic więcej”.',
  conqueror:'Rozmowa przy stole milknie, kiedy siadasz. Draco patrzy na te twarze i znowu na Ciebie. „U mnie w domu też tak cichło”, mówi. „Nie wiem, czy to komplement. Chyba już zapomniałem”.'}},
 'ch11/s1':{who:'McGonagall',lines:{
  idealist:'„Proszę, żeby tym razem obyło się bez przemówienia na stole”, zaczyna McGonagall. Po chwili dodaje: „Chyba że okaże się potrzebne. Wtedy proszę zdjąć buty”.',
  friend:'McGonagall staje przy Tobie, chociaż prefekci siedzą bliżej. „Potrzebuję kogoś, komu ludzie mówią rzeczy”, stwierdza. „Mnie mówią tylko: »tak, pani profesor«”.',
  scholar:'„Mam zagadkę bez rozwiązania w podręczniku”, mówi McGonagall i widzi, że odkładasz widelec. „Tak przypuszczałam. Niektórych trzeba przekupić deserem. Tu wystarczy rozbieżność w rachunkach”.',
  opportunist:'„Nie ma w tym punktów, medalu ani niczyjej wdzięczności”, mówi McGonagall na wstępie i przygląda Ci się znad okularów. „Pytam mimo to. Proszę to uznać za wyraz mojej wiary albo mojej desperacji”.',
  guardian:'„Wybrałam osobę, która nie narobi hałasu i nie zostawi sprawy w połowie”, mówi McGonagall. Potem, znacznie ciszej: „Lista była krótka. Prawdę mówiąc, nie była to lista”.',
  conqueror:'McGonagall nie siada. „Waham się, czy prosić o to właśnie tu”, mówi otwarcie. „Ktoś może się przestraszyć. Ale kto ma siłę, ten powinien raz dostać do ręki coś kruchego. Zobaczymy”.'}},
 'ch13/s1':{who:'Dumbledore',lines:{
  idealist:'„Miałem nadzieję, że przyjdzie ktoś, kto nie umie przejść obok”, mówi Dumbledore, nie odwracając głowy. „I jednocześnie miałem nadzieję, że w tym roku komuś innemu przypadnie taka rola”.',
  friend:'Na stole stoją dwie filiżanki i jedna jest Twoja, ta z uszczerbionym uchem. „Kiedy ktoś w zamku płacze, idzie do Ciebie, a potem do mnie”, mówi Dumbledore. „Ja dostaję już wersję uspokojoną. Dziękuję”.',
  scholar:'„Zanim powiem, co myślę, proszę powiedzieć, co widać”, mówi Dumbledore i czeka, aż policzysz świece. Liczysz. „Znakomicie”, wzdycha. „Większość ludzi najpierw pyta mnie, co mają zobaczyć”.',
  opportunist:'„Usiądź tam, gdzie najlepiej widać”, mówi Dumbledore i nie jest to złośliwość. „Znajdujesz takie miejsca bez trudu. W tym roku od tego, co z niego zobaczysz, będzie zależeć więcej niż Twoja przyszłość”.',
  guardian:'Dumbledore robi Ci miejsce obok, plecami do ściany, z widokiem na oba wejścia. „Tak będzie wygodniej, prawda?”, pyta. „Ja też nigdy nie umiałem usiąść inaczej. To się u niektórych nie kończy z wiekiem”.',
  conqueror:'„Znałem kiedyś ucznia, przy którym też robiło się cicho”, mówi Dumbledore. „Popełniłem przy nim błąd. Zacząłem go obserwować, zamiast zapytać, jak mu minął dzień”. Podsuwa Ci krzesło. „Jak minął?”'}},
 'ch14/s2':{who:'mieszkańcy Hogsmeade',lines:{
  idealist:'Kiedy idziesz ulicą, ludzie przestają się pakować i czekają. „Ten ktoś powie, jak jest”, słyszysz. „Nawet jak nie będzie nam się podobało”. Czyjeś dziecko niesie za Tobą krzesło, na wypadek gdyby trzeba było na coś wejść.',
  friend:'Zanim dojdziesz na rynek, masz w rękach słoik miodu, cudzego kota i adres czyjejś siostry w Kornwalii. „Tylko na chwilę”, mówią. Wszyscy wiedzą, że Tobie można coś zostawić i odnajdzie się po wojnie.',
  scholar:'Pani Rosmerta już z daleka macha do Ciebie kartką. „Spisałam, kto wyjechał i którędy, bo pomyślałam, że zapytasz”, mówi. Na dole jest dopisek: „jeden kot, brak danych”.',
  opportunist:'„Ty zawsze wychodzisz na swoje”, mówi ktoś z wozu, bardziej z nadzieją niż z wyrzutem. „Jak Ty zostajesz, to może warto”. Pięć osób zatrzymuje się i patrzy, w którą stronę masz skierowane buty.',
  guardian:'Na rynku ktoś narysował kredą kółko i napisał: „tu zwykle stoi”. Jest w Twoim rozmiarze. Dzieci bawią się w Hogsmeade w pilnowanie bramy i kłócą się o to, kto będzie Tobą, bo to najnudniejsza rola i najważniejsza.',
  conqueror:'Na Twój widok zasłony w oknach opadają jedna po drugiej. Potem ktoś otwiera drzwi. „Jeżeli mamy się kogoś bać”, mówi stara kobieta, „to wolę kogoś, kto przyszedł bez maski”. Robi Ci miejsce. Nie podaje ręki.'}}
};
