/** Teksty otoczenia w spacerze 2D (2.3.0, sale 2.4.0). Nic nie dają i niczego nie zmieniają. Czas teraźniejszy, bo gracz nie ma płci. */
import type {PersonId} from './people';
/** Miejsca, w których otwierają się czynności. Opis widać zawsze, także gdy akurat nic tu nie ma. */
export const SPOT_TEXT={
 high:{name:'Stół nauczycielski',text:['Dwa złote krzesła stoją wyżej niż inne. Stąd widać całą salę, więc sala widzi też Ciebie.']},
 stall:{name:'Kram',text:['Flakony, zioła i rękawice po kimś, kto miał mniejsze dłonie. Ceny wypisano kredą.']},
 trunks:{name:'Kufry przy wyjściu',text:['Sterta bagaży czeka na najbliższy wyjazd. Jeden kufer cicho chrapie.']},
 reading:{name:'Czytelnia',text:['Lampa świeci tylko na Twoją stronę. Obok leży cudza notatka: „nie ufać rozdziałowi ósmemu”.']},
 spellshelf:{name:'Dział zaklęć',text:['Grzbiety są ciepłe w dotyku. Kilka książek przysuwa się bliżej krawędzi.']},
 ring:{name:'Krąg pojedynków',text:['Bruk w środku jest gładki od butów. Na brzegu ktoś wyrył: „ukłon też się liczy”.']},
 lockers:{name:'Szatnia quidditcha',text:['Pachnie pastą do mioteł i mokrą trawą. Pierwszoroczni na razie tylko zaglądają.']},
 herbs:{name:'Grządka z ziołami',text:['Pokrzywy rosną równo, jakby ktoś je pilnował. Jedna ostentacyjnie się odwraca.']},
 hearth:{name:'Kominek',text:['Ogień pamięta, kto lubi siedzieć bliżej. Fotel jest jeszcze ciepły.']},
 board:{name:'Tablica ogłoszeń',text:['Kluby, zguby i prośba, żeby nie karmić portretów. Karteczki zmieniają miejsca, gdy nikt nie patrzy.']},
 bed:{name:'Dormitorium',text:['Zasłony, koc i kilka minut ciszy. Zamek skrzypi jak stary statek.']},
 lectern:{name:'Katedra',text:['Na krześle leżą trzy tomy słowników. Bez nich znad blatu widać tylko czubek kapelusza.']},
 wardrobe:{name:'Stara szafa',text:['Ma siedem zamków i jeden haczyk na płaszcz. Haczyk jest pusty.']},
 slate:{name:'Tablica',text:['Kreda poprawia literówki, ale tylko cudze. W rogu zostało zdanie: „machnij i przytnij”.']},
 master:{name:'Stół mistrza eliksirów',text:['Waga, nóż i kałamarz leżą równo jak pod linijkę. Lepiej niczego nie przesuwać.']},
 cauldron:{name:'Kociołek',text:['Dno jest wyszorowane do połysku. Ktoś odrabiał tu szlaban i bardzo się starał.']},
 bench:{name:'Stół do przesadzania',text:['Ziemia, sznurek i sześć par nauszników. Siódma wisi na gwoździu z napisem „tylko w razie czego”.']},
 beds:{name:'Grządki',text:['Liście odwracają się za Tobą jak za słońcem. Po chwili udają, że to przeciąg.']},
 vines:{name:'Ciemny kąt',text:['Tu światło dochodzi z opóźnieniem. Pnącza leżą nieruchomo, trochę zbyt starannie.']},
 seal:{name:'Pieczęć w posadzce',text:['Wąż z kamienia zatacza krąg. Runy są wytarte tam, gdzie ktoś klękał przed Tobą.']},
 deep:{name:'Zejście w głąb',text:['Z ciemności ciągnie zimnem. Echo odpowiada z lekkim opóźnieniem, jakby się namyślało.']}
} as const;
export const DOOR_TEXT={
 classroom:{name:'Sala Zaklęć',text:'Zza drzwi dobiega szelest piór. Nie tych do pisania.'},
 dungeon:{name:'Sala Eliksirów',text:'Ze schodów ciągnie chłodem i czymś, co mogło być miętą.'},
 greenhouse:{name:'Szklarnie',text:'Szyby są zaparowane. Od środka ktoś narysował na nich uśmiech.'},
 crypt:{name:'Krypta pod wieżą',text:'Kamienna płyta. Runy pod palcami są zimniejsze niż bruk wokół.'},
 lake:{name:'Brzeg jeziora',text:'Ścieżka schodzi do pomostu. Woda jest dziś bardzo spokojna.'},
 forest:{name:'Skraj Zakazanego Lasu',text:'Za furtką widać dym z komina Hagrida, a dalej już tylko drzewa.'},
 village:{name:'Hogsmeade',text:'Droga do wsi. Drogowskaz skrzypi, choć nie ma wiatru.'}
} as const;
export const VIEW_TEXT={
 fountain:{name:'Fontanna',text:['Woda jest lodowata. Na dnie leży siedem knutów i jeden guzik.']},
 shelf1:{name:'Regał',text:['„Tysiąc magicznych ziół i grzybów”. Ktoś zasuszył w środku liść jako zakładkę.']},
 shelf2:{name:'Regał',text:['„Historia Hogwartu”. Na karcie wypożyczeń jedenaście razy to samo nazwisko.']},
 shelf3:{name:'Regał',text:['Książka mruczy, gdy dotykasz grzbietu. Lepiej odłożyć ją powoli.']},
 shelf4:{name:'Regał',text:['Atlas gwiazd. Na marginesie ktoś przeprasza Plutona, nie wiadomo za co.']},
 shelf5:{name:'Regał',text:['Trzy tomy o trollach. Czwarty jest nadgryziony.']},
 globe:{name:'Globus',text:['Obręcze kręcą się same. Londyn jest trochę za duży.']},
 tapestry:{name:'Gobelin',text:['Wąż goni własny ogon. Gdy odwracasz wzrok, zaczyna gonić szybciej.']},
 armour1:{name:'Zbroja',text:['Przyłbica opada z trzaskiem. Potem unosi się odrobinę, żeby sprawdzić, czy ktoś się przestraszył.']},
 armour2:{name:'Zbroja',text:['Ktoś wypolerował tylko prawą połowę. Lewa wygląda na urażoną.']},
 armour3:{name:'Zbroja',text:['W rękawicy tkwi zwinięta karteczka: „Nie ma mnie. Patrol”.']},
 armour4:{name:'Zbroja',text:['Nuci coś pod nosem, chociaż nie ma nosa.']},
 window:{name:'Wysokie okno',text:['Widać stąd wieże i kawałek jeziora. Szkło jest tak stare, że świat lekko faluje.']},
 crest:{name:'Herb domu',text:['Nici połyskują, kiedy ktoś wraca późno. Zwierzę z herbu udaje, że śpi.']},
 chest:{name:'Skrzynia zgub',text:['Trzy rękawiczki, wszystkie lewe. Talia kart bez waleta. Czyjś bardzo mały but.']},
 oak:{name:'Stary dąb',text:['W korze wycięto inicjały. Dąb dorysował sobie własne, trochę krzywo.']},
 perch:{name:'Koszyk z piórami',text:['Pióra do ćwiczeń. Jedno wisi pod samym sufitem od września i nie zamierza schodzić.']},
 books:{name:'Podręczniki',text:['„Standardowa księga zaklęć”, dwadzieścia sztuk. Wszystkie otwierają się na stronie o piórach.']},
 ink:{name:'Ławka z napisami',text:['„Tu usnąłem. 1974”. Pod spodem ktoś dopisał: „Ja też. 1975”.']},
 jars1:{name:'Półka ze słojami',text:['Ropuszy śluz, suszone pokrzywy i słój podpisany „nie pytać”.']},
 jars2:{name:'Półka ze słojami',text:['Coś w trzecim słoju mruga. Nie do Ciebie, raczej do sąsiada.']},
 rinse:{name:'Przypalony kociołek',text:['Wypalona dziura ma kształt gwiazdy. Obok ktoś wyskrobał: „prawie się udało”.']},
 mandrakes:{name:'Donice z mandragorami',text:['Liście drgają w równym rytmie. To chrapanie. Lepiej ciągnąć za co innego.']},
 barrel:{name:'Beczka z deszczówką',text:['W wodzie pływa konewka. Wygląda na to, że sama wybrała wolny dzień.']},
 tomb1:{name:'Kamienny grobowiec',text:['Imię starło się dawno temu. Ktoś mimo to położył tu świeżą gałązkę.']},
 tomb2:{name:'Kamienny grobowiec',text:['Na płycie wykuto śpiącego psa. Nos jest gładki od dotyku.']},
 pillar:{name:'Filar z runami',text:['Runy biegną w górę i kończą się w połowie słowa. Dalej jest już tylko wieża.']}
} as const;
/** Co mówią osoby, które akurat nie mają sprawy. Zmienia się z porą dnia. */
export const SMALL_TALK:Partial<Record<PersonId,readonly string[]>>={
 nick:['Dobrego dnia! Po pięciuset latach trudno nadążyć, ale chyba dziś jest dzień.','Obiad. Pamiętam zapach pieczeni. Proszę zjeść też za mnie.','Drzwi do sal są w bocznym korytarzu. Ja zwykle używam ściany.','Wieczorem te korytarze należą do nas. Ale chętnie się podzielimy.'],
 mira:['Zapisuję hasło na dłoni. Gorzej, że potem ją myję.','Sprout mówi, że rośliny wolą, gdy się z nimi rozmawia. Łatwiej mi niż z ludźmi.','Sprawdzam kieszenie. Coś się rusza, więc wszystko w porządku.','Wieczorem schody są gorsze. Trzeci stopień lubi udawać, że go nie ma.'],
 hermione:['Zajęłam stół, zanim otworzyli. Technicznie to nie jest wbrew regulaminowi.','Jeśli szukasz ciszy, unikaj działu z bestiariuszami.','Jeszcze jeden rozdział. Mówię to od trzech rozdziałów.','Pani Pince gasi lampy za kwadrans. Zdążę dwa przypisy.'],
 luna:['Rosa jest dziś zakręcona. To dobry znak, tylko nie wiem, czego.','Chmury idą pod prąd. Ktoś im chyba powiedział, że można.','Drzewa szepczą. Nie do nas, więc nie wypada słuchać.','Gwiazdy też nas oglądają. Dlatego wieczorem ładniej się uczesałam.'],
 hagrid:['Dobrze cię widzieć! Trawa mokra, niebo całe. Ładny dzień, co?','Kanapkę? Sam piekłem. Chleb trochę twardy, ale zęby masz młode.','Dynie rosną jak szalone. Jedna to już chyba mnie przerosła.','Wieczorem za furtkę nie chodź. Mówię poważnie. No, prawie zawsze mówię poważnie.'],
 marrin:['Dzień dobry, dzień dobry! Nadgarstek luźno, a reszta przyjdzie sama.','Przerwa obiadowa to najlepszy czas na ćwiczenia. Kotlety świetnie się lewitują.','Jeszcze odrobina dokładności i pióro samo poprosi, żeby je podnieść.','Późno już. Ale jedno zaklęcie na dobranoc nikomu nie zaszkodzi.'],
 crewe:['Nie dotykaj niczego, czego nie umiesz nazwać. Czyli niczego.','Zapach z kotła nie jest zaproszeniem na obiad.','Cisza. Rzadki składnik, a tu wyjątkowo świeży.','O tej porze uczniowie mają łóżka. Kociołki mają mnie.'],
 brant:['Rękawice na haczyku, kochanie. Nie ten haczyk. Ten gryzie.','W południe rośliny drzemią. Mów ciszej, a zobaczysz, jak ziewają.','Dobra ziemia pod paznokciami to żaden wstyd.','Wieczorem gaszę lampy, ale dyniom zostawiam jedną. Nie lubią ciemności.']
};
/** Gdy osoba nie ma własnych zdań. */
export const SHY='Kiwa Ci głową i wraca do swoich spraw.';
