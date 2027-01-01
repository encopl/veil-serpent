import type {Location,Moral} from './data';
type Way={title:string;desc:string;result:string;moral:Moral};
export type Penance={name:string;place:Location;title:string;text:string;choices:readonly [Way,Way]};
/** Szlaban to scena z nauczycielem, a nie puste czekanie. */
export const PENANCE={
 filch:{name:'Filch',place:'hall',title:'Szlaban u Filcha',text:'Dwieście medali do wypolerowania, ręcznie. Filch siedzi obok i czyta na głos regulamin z 1784 roku. Przy medalu z nazwiskiem Filch milknie i przewraca dwie strony naraz.',choices:[
  {title:'Wypoleruj ten medal najstaranniej',desc:'Bez pytań',result:'Filch ogląda go pod światło. „Za bieganie”, mówi. „Mój ojciec. Najszybszy goniec w zamku”. Kończycie dwadzieścia minut wcześniej. Tego też nie komentuje.',moral:'compassion'},
  {title:'Zapytaj o najdziwniejszy paragraf',desc:'Skoro już czyta',result:'„Paragraf czterdziesty: zakaz wprowadzania rzeki”. Filch zna historię każdego zakazu. Każdy ktoś kiedyś zasłużył. Przy rzece prawie się uśmiecha.',moral:'law'}]},
 snape:{name:'Snape',place:'dungeon',title:'Szlaban w lochach',text:'Trzydzieści słoików bez etykiet i jedno zdanie: „Proszę je nazwać”. Snape siada tyłem i zaczyna sprawdzać wypracowania. Pióro skrzypi jak drzwi do czegoś gorszego.',choices:[
  {title:'Przyznaj się do tych, których nie znasz',desc:'Osiem słoików',result:'Snape wstaje, podchodzi i nazywa wszystkie osiem, każdy raz, bez jednego przytyku. „Zgadywanie”, dodaje, „kosztowałoby drugą godzinę”.',moral:'honesty'},
  {title:'Ułóż je według zapachu i trucizny',desc:'Własny porządek',result:'Snape patrzy na półkę dłużej, niż musi. Rano słoiki nadal stoją w Twoim porządku. Etykiety napisał on.',moral:'ambition'}]},
 wray:{name:'McGonagall',place:'classroom',title:'Szlaban u McGonagall',text:'McGonagall kładzie przed Tobą pustą kartkę. „Proszę napisać regulamin tak, żeby samemu chcieć go przestrzegać. Jeden punkt wystarczy”. Zegar tyka bardzo wyraźnie.',choices:[
  {title:'„Zanim złamiesz, zapytaj, komu to zaszkodzi”',desc:'Jedno zdanie',result:'McGonagall czyta i poprawia przecinek. „To jest w oryginale”, mówi. „Paragraf pierwszy. Nikt do niego nie zagląda, bo wszyscy szukają zakazów”.',moral:'law'},
  {title:'Oddaj pustą kartkę i wyjaśnij dlaczego',desc:'Bez wykrętów',result:'Mówisz, co się stało, od początku i bez ozdób. McGonagall składa kartkę na cztery. „Proszę ją zatrzymać”, mówi. „Na następny raz, kiedy będzie kusiło”.',moral:'honesty'}]},
 hagrid:{name:'Hagrid',place:'court',title:'Szlaban z Hagridem',text:'„Mam Ci dać w kość”, mówi Hagrid z nieszczęśliwą miną i podaje Ci łopatę. Trzeba przekopać grządkę dyń przed mrozem. Kieł kopie w drugą stronę.',choices:[
  {title:'Kop i opowiadaj mu, co się działo',desc:'Hagrid i tak się dowie',result:'Hagrid śmieje się w trzech złych momentach i dwa razy próbuje wyglądać surowo. Grządka jest przekopana, a w kieszeni masz ciastko. Twarde jak kara.',moral:'honesty'},
  {title:'Zrób też jego połowę',desc:'Plecy go bolą, choć nie mówi',result:'Hagrid siedzi na pieńku i udaje, że nadzoruje. „Nie pisz im, że kara była miła”, prosi. „Bo mi zabiorą”.',moral:'compassion'}]}
} as const satisfies Record<string,Penance>;
export type Warden=keyof typeof PENANCE;
/** Zadanie naprawcze po poważnej sprawie: ten sam gabinet, inna robota. */
export const REPAIR:Omit<Penance,'name'|'place'>={title:'Zadanie naprawcze',text:'Tym razem nikt nie każe niczego polerować. Na stole leży lista osób, którym ta sprawa narobiła kłopotu. Pięć nazwisk. „Karę da się odsiedzieć”, słyszysz. „To trzeba naprawić”.',choices:[
 {title:'Idź do każdej z nich osobiście',desc:'Pięć rozmów',result:'Przy pierwszych drzwiach brakuje słów. Przy piątych czeka już herbata, bo wieść szybko się rozeszła. Ktoś mówi „nie szkodzi”. Ktoś inny mówi „szkodzi, ale dziękuję”.',moral:'honesty'},
 {title:'Najpierw napraw, potem przeproś',desc:'Rękami, nie słowami',result:'Do zmroku działa wszystko, co przestało. Na końcu zostaje samo „przepraszam”, i okazuje się lżejsze, kiedy nie musi niczego zastępować.',moral:'compassion'}]};
