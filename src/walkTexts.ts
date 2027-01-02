/** Teksty otoczenia w spacerze 2D (2.3.0). Nic nie dają i niczego nie zmieniają. Czas teraźniejszy, bo gracz nie ma płci. */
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
 bed:{name:'Dormitorium',text:['Zasłony, koc i kilka minut ciszy. Zamek skrzypi jak stary statek.']}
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
 oak:{name:'Stary dąb',text:['W korze wycięto inicjały. Dąb dorysował sobie własne, trochę krzywo.']}
} as const;
/** Co mówią osoby, które akurat nie mają sprawy. Zmienia się z porą dnia. */
export const SMALL_TALK:Partial<Record<PersonId,readonly string[]>>={
 nick:['Dobrego dnia! Po pięciuset latach trudno nadążyć, ale chyba dziś jest dzień.','Obiad. Pamiętam zapach pieczeni. Proszę zjeść też za mnie.','Drzwi do sal są w bocznym korytarzu. Ja zwykle używam ściany.','Wieczorem te korytarze należą do nas. Ale chętnie się podzielimy.'],
 mira:['Zapisuję hasło na dłoni. Gorzej, że potem ją myję.','Sprout mówi, że rośliny wolą, gdy się z nimi rozmawia. Łatwiej mi niż z ludźmi.','Sprawdzam kieszenie. Coś się rusza, więc wszystko w porządku.','Wieczorem schody są gorsze. Trzeci stopień lubi udawać, że go nie ma.'],
 hermione:['Zajęłam stół, zanim otworzyli. Technicznie to nie jest wbrew regulaminowi.','Jeśli szukasz ciszy, unikaj działu z bestiariuszami.','Jeszcze jeden rozdział. Mówię to od trzech rozdziałów.','Pani Pince gasi lampy za kwadrans. Zdążę dwa przypisy.'],
 luna:['Rosa jest dziś zakręcona. To dobry znak, tylko nie wiem, czego.','Chmury idą pod prąd. Ktoś im chyba powiedział, że można.','Drzewa szepczą. Nie do nas, więc nie wypada słuchać.','Gwiazdy też nas oglądają. Dlatego wieczorem ładniej się uczesałam.'],
 hagrid:['Dobrze cię widzieć! Trawa mokra, niebo całe. Ładny dzień, co?','Kanapkę? Sam piekłem. Chleb trochę twardy, ale zęby masz młode.','Dynie rosną jak szalone. Jedna to już chyba mnie przerosła.','Wieczorem za furtkę nie chodź. Mówię poważnie. No, prawie zawsze mówię poważnie.']
};
/** Gdy osoba nie ma własnych zdań. */
export const SHY='Kiwa Ci głową i wraca do swoich spraw.';
