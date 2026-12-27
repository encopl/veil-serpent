/**
 * Zadania z lekcji. Moduł jest czysty: dostaje zadanie i listę wyborów, zwraca stan. Zapis przechowuje tylko numery wyborów
 * z danych, dlatego wyniku nie da się podrobić ani zgubić, a kolejność na ekranie może być inna dla każdej postaci.
 */
import type {Acquaintance} from './social';
export type Kind='look'|'order'|'fault'|'force'|'match'|'duel'|'team'|'sources'|'care';
export type Person=Acquaintance|(string&{});
export type Block=
 |{t:'look';clues:readonly (readonly [string,string])[]}
 |{t:'order';items:readonly string[];why:string}
 |{t:'pair';needs:readonly string[];tools:readonly string[];use:readonly number[];why:string;people?:readonly Person[]}
 |{t:'choose';text:string;options:readonly string[];correct:number;why:string;/** Stała kolejność na ekranie. */fixed?:'force'|'duel'|'lines'|'docs'};
export type Task={kind:Kind;lead:string;docs?:readonly (readonly [string,string])[];blocks:readonly Block[]};
export const KIND_NAMES:Record<Kind,string>={look:'Rozpoznanie',order:'Kolejność',fault:'Znajdź błąd',force:'Siła czaru',match:'Dobór',duel:'Pojedynek ćwiczebny',team:'Zespół',sources:'Źródła',care:'Krok po kroku'};
export const FORCE=['Słabiej','Tak samo','Mocniej'] as const;
export const DUEL=['Osłoń się','Przerwij jego ruch','Zaatakuj','Wycofaj się'] as const;
export const RETREAT=3;
/** Krok rozwiązany znanym zaklęciem zamiast własnym wyborem. */
export const CAST=-1;

// Skróty, w których pisane są zadania. Poprawna odpowiedź zawsze stoi pierwsza, a ekran i tak zmienia kolejność.
export type Asked=Extract<Block,{t:'choose'}>;
export const ask=(text:string,good:string,bad:string,worse:string,why:string):Asked=>({t:'choose',text,options:[good,bad,worse],correct:0,why});
/** Cztery tropy, z których sprawdza się tylko część, a potem diagnoza. */
export const look=(lead:string,clues:readonly (readonly [string,string])[],...asks:Asked[]):Task=>({kind:'look',lead,blocks:[{t:'look',clues},...asks]});
/** Czynności podane we właściwej kolejności. */
export const order=(lead:string,items:readonly string[],why:string,...asks:Asked[]):Task=>({kind:'order',lead,blocks:[{t:'order',items,why},...asks]});
export const fault=(lead:string,lines:readonly string[],wrong:number,why:string,...asks:Asked[]):Task=>({kind:'fault',lead,blocks:[{t:'choose',text:'Który krok się nie zgadza?',options:lines,correct:wrong,why,fixed:'lines'},...asks]});
/** Kolejne próby: 0 słabiej, 1 tak samo, 2 mocniej. */
export const force=(lead:string,rounds:readonly (readonly [string,0|1|2,string])[],...asks:Asked[]):Task=>({kind:'force',lead,blocks:[...rounds.map(([text,correct,why]):Block=>({t:'choose',text,options:FORCE,correct,why,fixed:'force'})),...asks]});
export const match=(lead:string,pairs:readonly (readonly [string,string])[],extra:readonly string[],why:string,...asks:Asked[]):Task=>({kind:'match',lead,blocks:[{t:'pair',needs:pairs.map(x=>x[0]),tools:[...pairs.map(x=>x[1]),...extra],use:pairs.map((_,i)=>i),why},...asks]});
/** Zamiar przeciwnika jest zapowiedziany: 0 osłona, 1 przerwanie, 2 atak, 3 odwrót. */
export const duel=(lead:string,rounds:readonly (readonly [string,0|1|2|3,string])[],...asks:Asked[]):Task=>({kind:'duel',lead,blocks:[...rounds.map(([text,correct,why]):Block=>({t:'choose',text,options:DUEL,correct,why,fixed:'duel'})),...asks]});
/** Zadanie, osoba, która robi to najlepiej, i to, co o niej wiadomo. */
export const team=(lead:string,jobs:readonly (readonly [string,Person,string])[],extra:readonly (readonly [Person,string])[],why:string,...asks:Asked[]):Task=>({kind:'team',lead,blocks:[{t:'pair',needs:jobs.map(x=>x[0]),tools:[...jobs.map(x=>x[2]),...extra.map(x=>x[1])],use:jobs.map((_,i)=>i),people:[...jobs.map(x=>x[1]),...extra.map(x=>x[0])],why},...asks]});
/** Dwa źródła i twierdzenia: 0 pierwsze, 1 drugie, 2 oba, 3 żadne. */
export const sources=(lead:string,docs:readonly [readonly [string,string],readonly [string,string]],claims:readonly (readonly [string,0|1|2|3,string])[],...asks:Asked[]):Task=>({kind:'sources',lead,docs,blocks:[...claims.map(([text,correct,why]):Block=>({t:'choose',text:'„'+text+'” Z czego to wynika?',options:[docs[0][0],docs[1][0],'Z obu źródeł','Z żadnego'],correct,why,fixed:'docs'})),...asks]});
export const care=(lead:string,...asks:Asked[]):Task=>({kind:'care',lead,blocks:asks});

/** Ile tropów można sprawdzić. Profesor Sprout pozwala patrzeć dłużej. */
export const looks=(patient:boolean)=>patient?3:2;
const length=(b:Block,patient:boolean)=>b.t==='look'?looks(patient):b.t==='order'?b.items.length:b.t==='pair'?b.needs.length:1;
export const optionsOf=(b:Block)=>b.t==='look'?b.clues.length:b.t==='order'?b.items.length:b.t==='pair'?b.tools.length:b.options.length;
/** Błędy w kroku: zamiana dwóch miejsc to jeden błąd, większe pomieszanie to dwa. */
function wrongIn(b:Block,picks:readonly number[]):number{
 if(picks[0]===CAST||b.t==='look')return 0;if(b.t==='choose')return +(picks[0]!==b.correct);
 return Math.min(2,Math.ceil((b.t==='order'?picks.filter((x,i)=>x!==i):picks.filter((x,i)=>x!==b.use[i])).length/2));
}
export type Step={block:Block;index:number;picks:readonly number[];wrong:number};
export type Progress={steps:readonly Step[];/** Trwający krok albo null po ostatnim. */now:{block:Block;index:number;picks:readonly number[]}|null;mistakes:number};
/** Odtwarza zadanie z listy wyborów. Zwraca null, gdy lista do niego nie pasuje, np. po uszkodzeniu zapisu. */
export function replay(task:Task,picks:readonly number[],patient=false,/** Pierwszy odwrót w pojedynku nie jest błędem. */retreat=false):Progress|null{
 const steps:Step[]=[];let at=0,free=retreat;
 for(const [index,block] of task.blocks.entries()){
  if(at===picks.length)return {steps,now:{block,index,picks:[]},mistakes:steps.reduce((n,s)=>n+s.wrong,0)};
  if(picks[at]===CAST){if(block.t==='look')return null;steps.push({block,index,picks:[CAST],wrong:0});at++;continue}
  const mine=picks.slice(at,at+length(block,patient));
  if(!mine.every(x=>Number.isInteger(x)&&x>=0&&x<optionsOf(block))||new Set(mine).size!==mine.length)return null;
  at+=mine.length;
  if(mine.length<length(block,patient))return {steps,now:{block,index,picks:mine},mistakes:steps.reduce((n,s)=>n+s.wrong,0)};
  let wrong=wrongIn(block,mine);
  if(wrong&&free&&block.t==='choose'&&block.fixed==='duel'&&mine[0]===RETREAT){wrong=0;free=false}
  steps.push({block,index,picks:mine,wrong});
 }
 return at===picks.length?{steps,now:null,mistakes:steps.reduce((n,s)=>n+s.wrong,0)}:null;
}
/** Następny właściwy wybór. Używają go podpowiedzi, boty i testy. */
export function rightPick(b:Block,done:number):number{return b.t==='look'||b.t==='order'?done:b.t==='pair'?b.use[done]:b.correct}
/** Błędna odpowiedź, którą odradza partner albo nauczyciel. Przy układaniu podpowiedź wskazuje zamiast tego pierwszy krok. */
export const discouraged=(b:Block):number=>b.t==='choose'?b.options.findIndex((_,i)=>i!==b.correct&&!(b.fixed==='duel'&&i===RETREAT)):-1;
export const scored=(t:Task)=>t.blocks.flatMap((b,i)=>b.t==='look'?[]:[i]);
