/** Ustawienia tego urządzenia. Nie należą do postaci, więc nie trafiają do zapisu gry ani do kopii zapasowej. */
export const TEXT_SIZES={normal:'Zwykły',large:'Większy',largest:'Największy'} as const;
export type TextSize=keyof typeof TEXT_SIZES;
export type Settings={text:TextSize;sound:boolean;calm:boolean;marks:boolean;remind:boolean;/** Od 2.1.0: wolniejsze mecze quidditcha 2D. */slow:boolean;/** Od 2.2.0: pojedynki na arenie; wyłączone wraca do widoku z listą ruchów. */arena:boolean;/** Od 2.2.0: w pojedynku tylko cztery wybrane zaklęcia. */four:boolean;/** Od 2.3.0: chodzenie po zamku w 2D; wyłączone wraca do widoku z listą czynności. */walk:boolean;/** Łączny czas gry wszystkich postaci w chwili ostatniej kopii. */backup:number};
const KEY='veil-settings',OLD_MARKS='veil-other-lives';
export const DEFAULTS:Settings={text:'normal',sound:false,calm:false,marks:false,remind:true,slow:false,arena:true,four:false,walk:true,backup:0};
/** Odczyt znosi brak pamięci, uszkodzony tekst i pola z innej wersji. */
export function readSettings(raw:string|null,oldMarks:string|null=null):Settings{
 let x:Record<string,unknown>={};try{const v:unknown=JSON.parse(raw??'{}');if(v&&typeof v==='object')x=v as Record<string,unknown>}catch{/* zostają ustawienia początkowe */}
 const on=(k:'sound'|'calm'|'marks'|'remind'|'slow'|'arena'|'four'|'walk',base:boolean)=>typeof x[k]==='boolean'?x[k]:base;
 return {text:typeof x.text==='string'&&Object.hasOwn(TEXT_SIZES,x.text)?x.text as TextSize:'normal',sound:on('sound',false),calm:on('calm',false),marks:on('marks',oldMarks==='1'),remind:on('remind',true),slow:on('slow',false),arena:on('arena',true),four:on('four',false),walk:on('walk',true),backup:typeof x.backup==='number'&&Number.isFinite(x.backup)&&x.backup>=0?x.backup:0};
}
export function loadSettings():Settings{try{return readSettings(localStorage.getItem(KEY),localStorage.getItem(OLD_MARKS))}catch{return {...DEFAULTS}}}
export function saveSettings(s:Settings){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{/* bez pamięci ustawienia działają do zamknięcia gry */}}
/** Wielkość tekstu i spokojniejszy obraz ustawia się na całym dokumencie. */
export function applySettings(s:Settings){const d=document.documentElement;d.dataset.text=s.text;d.toggleAttribute('data-calm',s.calm)}
