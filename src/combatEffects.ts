/** Efekty statusowe działają tak samo dla gracza i przeciwnika. */
export const STATUS_IDS=['stun','root','disarm','silence','confuse','unfocus','slow','burn','wet','steady','open'] as const;
export type Status=typeof STATUS_IDS[number];
export type Statuses=Partial<Record<Status,number>>;
/**
 * Zasady ograniczające blokowanie:
 * 1. naraz działa najwyżej jeden efekt kontroli,
 * 2. gdy się kończy, cel jest przez 2 tury odporny na kontrolę („opanowanie”),
 * 3. żaden efekt się nie sumuje ani nie odnawia, dopóki trwa.
 */
export const CONTROL:readonly Status[]=['stun','root','disarm','silence','confuse','unfocus'];
export const STEADY_TURNS=2;
export const STATUS:Record<Status,{name:string;icon:string;foe:string;me:string;cure:string}>={
 stun:{name:'Oszołomienie',icon:'✷',foe:'Traci najbliższy ruch.',me:'Możesz tylko się skupić, osłonić lub sięgnąć po napój.',cure:'Mija po 1 turze.'},
 root:{name:'Unieruchomienie',icon:'⚓',foe:'Atakuje o 40% słabiej i nie skraca dystansu.',me:'Bez uników i zmiany dystansu.',cure:'Mija samo; Finite Incantatem.'},
 disarm:{name:'Rozbrojenie',icon:'⌘',foe:'Atakuje o 60% słabiej, bez silnych zaklęć.',me:'Twoje zaklęcia zadają połowę obrażeń.',cure:'Accio albo Skupienie.'},
 silence:{name:'Uciszenie',icon:'◌',foe:'Nie używa silnych zaklęć ani klątw.',me:'Tylko zaklęcia o koszcie do 5 EM.',cure:'Mija samo; Finite Incantatem.'},
 confuse:{name:'Dezorientacja',icon:'?',foe:'Atakuje o połowę słabiej i rani sam siebie.',me:'Nie widzisz zamiarów przeciwnika.',cure:'Skupienie; Finite Incantatem.'},
 unfocus:{name:'Utrata koncentracji',icon:'≈',foe:'Nie przygotuje silnego ataku ani klątwy.',me:'Zaklęcia kosztują 2 EM więcej, koncentracja nie rośnie.',cure:'Skupienie; Finite Incantatem.'},
 slow:{name:'Spowolnienie',icon:'⌛',foe:'Atakuje o jedną czwartą słabiej, a uniki zawsze się udają.',me:'Bez uników.',cure:'Mija samo; Finite Incantatem.'},
 burn:{name:'Podpalenie',icon:'♨',foe:'3 obrażenia na turę.',me:'3 obrażenia na turę.',cure:'Aguamenti; Episkey z talentem Oczyszczenie.'},
 wet:{name:'Przemoczenie',icon:'☂',foe:'Ogień działa o połowę słabiej, a Glacius unieruchamia.',me:'Ogień działa o połowę słabiej.',cure:'Mija samo.'},
 steady:{name:'Opanowanie',icon:'◉',foe:'Odporny na efekty kontroli.',me:'Odporność na efekty kontroli.',cure:'Mija samo.'},
 open:{name:'Odsłonięcie',icon:'◇',foe:'Teraz działają mocniej wszystkie ataki, a proste zaklęcia najbardziej.',me:'Ataki działają mocniej.',cure:'Mija po 1 turze.'}
};
export function applyStatus(map:Statuses,s:Status,turns:number,immune:readonly Status[]=[]):boolean{
 if(immune.includes(s)||map[s])return false;
 if(CONTROL.includes(s)&&(map.steady||CONTROL.some(k=>map[k])))return false;
 if(s==='burn'&&map.wet)return false;
 map[s]=turns;return true;
}
/** Usuwa efekt przed czasem. Kontrola usunięta wcześniej także zostawia opanowanie. */
export function cure(map:Statuses,list:readonly Status[]){for(const s of list)if(map[s]){delete map[s];if(CONTROL.includes(s))map.steady=STEADY_TURNS}}
/** Wywoływane raz na koniec tury celu. `fresh` to efekty nałożone w tej turze: ich czas zaczyna biec od następnej. */
export function tick(map:Statuses,fresh:readonly Status[]=[]){
 let ended=false;const steady=map.steady;
 for(const s of STATUS_IDS){const left=map[s];if(!left||fresh.includes(s))continue;if(left>1)map[s]=left-1;else{delete map[s];if(CONTROL.includes(s))ended=true}}
 if(ended&&!steady)map.steady=STEADY_TURNS;
}
export function validateStatuses(x:unknown):x is Statuses{return x===undefined||(!!x&&typeof x==='object'&&Object.entries(x).every(([k,v])=>(STATUS_IDS as readonly string[]).includes(k)&&Number.isInteger(v)&&(v as number)>0&&(v as number)<=5))}
