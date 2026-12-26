import {HOUSE_NAMES,SPELL_NAMES} from './lore';
export const HOUSES = {
  veyr:{name:HOUSE_NAMES.veyr,epithet:'Wąż · zieleń i srebro',symbol:'🐍',color:'#81b99e',trait:'Ambicja i samodyscyplina',desc:'Odkrywają sekrety, rozpoznają słabości i często wybierają nieoczywiste drogi.',bonus:'control'},
  aster:{name:HOUSE_NAMES.aster,epithet:'Orzeł · błękit i brąz',symbol:'🦅',color:'#9fb5f5',trait:'Dociekliwość i wiedza',desc:'Badają naturę zaklęć i szukają odpowiedzi tam, gdzie inni widzą zagadki.',bonus:'mind'},
  thorn:{name:HOUSE_NAMES.thorn,epithet:'Lew · szkarłat i złoto',symbol:'🦁',color:'#daa28d',trait:'Odwaga i determinacja',desc:'Nie cofają się przed trudnymi wyzwaniami, chronią innych i cenią czyn.',bonus:'resolve'},
  sol:{name:HOUSE_NAMES.sol,epithet:'Borsuk · żółć i czerń',symbol:'🦡',color:'#e4c378',trait:'Lojalność i cierpliwość',desc:'Budują trwałe więzi, opanowują magię ochronną i pomagają potrzebującym.',bonus:'empathy'}
} as const;
export type House=keyof typeof HOUSES;
export const ATTRS={power:'Moc',control:'Kontrola',mind:'Intelekt',resolve:'Determinacja',empathy:'Empatia',perception:'Percepcja'} as const;
export type Attribute=keyof typeof ATTRS;
export const MORALS={compassion:'Współczucie',ambition:'Ambicja',honesty:'Uczciwość',loyalty:'Lojalność',cruelty:'Okrucieństwo',law:'Szacunek dla zasad',power:'Żądza władzy',sacrifice:'Poświęcenie'} as const;
export type Moral=keyof typeof MORALS;
export const ORIGINS={ordinary:{name:'Mugolskie pochodzenie',desc:'Obserwator świata, do którego dopiero wchodzisz.',bonus:'perception'},ancient:{name:'Czysta krew',desc:'Znasz rytuały, ale reputacja rodu ma swoją cenę.',bonus:'control'},wanderer:{name:'Półkrwi',desc:'Dorastasz między dwoma światami i potrafisz spojrzeć na nie z różnych stron.',bonus:'mind'}} as const;
export type Origin=keyof typeof ORIGINS;
export const WANDS={ash:{name:'Jesion • włos jednorożca',desc:'Wyważona, niezawodna.',bonus:'control'},yew:{name:'Cis • pióro feniksa',desc:'Silna, wymagająca skupienia.',bonus:'power'},willow:{name:'Wierzba • włókno ze smoczego serca',desc:'Wspomaga obronę i cierpliwość.',bonus:'resolve'}} as const;
export type Wand=keyof typeof WANDS;
export type SpellId='spark'|'ward'|'light'|'bind'|'mend'|'veil'|'unlock'|'repair'|'levitate'|'silence'|'dispel'|'flame';
export type Spell={name:string;icon:string;category:string;cost:number;desc:string;difficulty:number;unlock:string;combat:boolean;counter:string};
export const SPELLS:Record<SpellId,Spell>={
 spark:{name:SPELL_NAMES.spark,icon:'✦',category:'Ofensywa',cost:5,desc:'Zaklęcie oszałamiające. Przerywa koncentrację przeciwnika.',difficulty:1,unlock:'Początkowe szkolenie',combat:true,counter:'Osłona ogranicza obrażenia.'},
 ward:{name:SPELL_NAMES.ward,icon:'◇',category:'Obrona',cost:4,desc:'Wzmacnia osłonę przed nadchodzącym atakiem.',difficulty:1,unlock:'Początkowe szkolenie',combat:true,counter:'Przydaje się szczególnie przed ofensywą.'},
 light:{name:SPELL_NAMES.light,icon:'☼',category:'Użytkowe',cost:2,desc:'Zapala światło na końcu różdżki, umożliwiając przeszukanie mrocznych miejsc.',difficulty:1,unlock:'Początkowe szkolenie',combat:false,counter:'Nie przebija nieprzezroczystych osłon.'},
 bind:{name:SPELL_NAMES.bind,icon:'⌘',category:'Kontrola',cost:6,desc:'Rozbraja przeciwnika i może przerwać przygotowywane zaklęcie.',difficulty:2,unlock:'Lekcja zaklęć',combat:true,counter:'Ma mniejszą wartość wobec zwykłego ataku.'},
 mend:{name:SPELL_NAMES.mend,icon:'✚',category:'Leczenie',cost:7,desc:'Przywraca część zdrowia w pojedynku.',difficulty:2,unlock:'Pomoc Mirze w bibliotece albo trzecia lekcja Zielarstwa',combat:true,counter:'Zużywa turę i energię.'},
 veil:{name:SPELL_NAMES.veil,icon:'◈',category:'Magia zakazana',cost:9,desc:'Klątwa niewybaczalna wywołująca cierpienie. Użycie pozostawia poważne konsekwencje społeczne.',difficulty:3,unlock:'Przyjęcie propozycji Głosu',combat:true,counter:'Nie można użyć na uczniowskim pojedynku treningowym.'},
 unlock:{name:SPELL_NAMES.unlock,icon:'⚿',category:'Użytkowe',cost:3,desc:'Otwiera zwyczajne magiczne zamki.',difficulty:1,unlock:'Lekcja zaklęć użytkowych',combat:false,counter:'Nie działa na silne pieczęcie.'},
 repair:{name:SPELL_NAMES.repair,icon:'✧',category:'Użytkowe',cost:4,desc:'Naprawia uszkodzone przedmioty.',difficulty:1,unlock:'Lekcja zaklęć użytkowych',combat:false,counter:'Nie odtwarza brakujących części artefaktów.'},
 levitate:{name:SPELL_NAMES.levitate,icon:'↑',category:'Użytkowe',cost:4,desc:'Unosi przedmioty w powietrzu.',difficulty:1,unlock:'Lekcja zaklęć użytkowych',combat:false,counter:'Ciężar przedmiotu zależy od kontroli.'},
 silence:{name:SPELL_NAMES.silence,icon:'◌',category:'Kontrola',cost:7,desc:'Ucisza przeciwnika i zakłóca przygotowanie czaru.',difficulty:2,unlock:'Badanie zaklęć w bibliotece',combat:true,counter:'Nie powstrzymuje zwykłych ciosów.'},
 dispel:{name:SPELL_NAMES.dispel,icon:'⊘',category:'Kontrola',cost:5,desc:'Kończy działające zaklęcia. Rozprasza osłonę przeciwnika i trafia z pełną siłą.',difficulty:2,unlock:'Druga lekcja Obrony przed Czarną Magią',combat:true,counter:'Przeciwnik bez osłony odczuje je tylko nieznacznie.'},
 flame:{name:SPELL_NAMES.flame,icon:'♨',category:'Ofensywa',cost:6,desc:'Wywołuje płomień, który rani od razu i parzy przez dwie kolejne tury.',difficulty:2,unlock:'Druga lekcja Zielarstwa',combat:true,counter:'Osłona tłumi płomień i zapobiega oparzeniu.'}
};
export const NPCS={mira:{name:'Mira Fen',title:'Uczennica • przyrodniczka',initial:'M',desc:'Uważna, serdeczna i nieustępliwa w kwestii bezpieczeństwa.'},dorian:{name:'Dorian Vale',title:'Uczeń • badacz run',initial:'D',desc:'Ambitny, sceptyczny i skłonny do ryzyka.'},warden:{name:'Profesor Elian Rook',title:'Nauczyciel obrony przed czarną magią',initial:'E',desc:'Ceni dyscyplinę, odpowiedzialność i samodzielny osąd.'}} as const;
export type Npc=keyof typeof NPCS;
export const LOCATIONS={hall:{name:'Wielka Sala',desc:'Pod sklepieniem odbywają się uczty i zebrania uczniów.',icon:'♜'},library:{name:'Biblioteka',desc:'Półki pełne atlasów zapomnianych zaklęć.',icon:'▤'},court:{name:'Dziedziniec',desc:'Przestrzeń ćwiczeń i pojedynków.',icon:'⚔'},crypt:{name:'Krypta pod wieżą',desc:'Zamknięte przejście pod zamkiem.',icon:'◈'},dorm:{name:'Pokój wspólny',desc:'Odpoczynek, cisza i własne notatki.',icon:'☾'},classroom:{name:'Sala Zaklęć',desc:'Ławki, pióra i ślady osmaleń. Zajęcia z Zaklęć i Transmutacji.',icon:'✦'},greenhouse:{name:'Szklarnie',desc:'Wilgotne ciepło, szkło i rośliny, które słuchają. Zajęcia z Zielarstwa.',icon:'❦'},dungeon:{name:'Sala Eliksirów',desc:'Chłodny loch, rzędy kociołków i zapach ziół.',icon:'⚗'}} as const;
export type Location=keyof typeof LOCATIONS;
export const ITEMS={robe:{name:'Szata ucznia',desc:'Przydzielona podczas przyjęcia.',price:0},tonic:{name:'Napój regeneracyjny',desc:'Przywraca 18 PŻ oraz 8 energii poza walką.',price:12},rune:{name:'Odłam runiczny',desc:'Przedmiot związany z tajemnicą krypty.',price:0},book:{name:'Atlas osłon',desc:'Ułatwia opanowanie Protego. +1 do kontroli.',price:20}} as const;
export type Item=keyof typeof ITEMS;
