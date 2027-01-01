/** Kopia wszystkich postaci w jednym pliku i przypomnienie o niej. Liczy się czas szkolny, a nie zegar telefonu. */
import {validateSave,type Player} from './engine';
import {WEEK} from './calendar';
export const REMIND_AFTER=3*WEEK;
export const playedTime=(list:readonly Player[])=>list.filter(p=>!p.copy).reduce((n,p)=>n+p.time,0);
/** Ile miesięcy szkolnych minęło od kopii. Zero oznacza, że nie ma o czym przypominać. */
export function monthsSince(list:readonly Player[],backup:number){const gone=playedTime(list)-backup;return gone>=REMIND_AFTER?Math.floor(gone/WEEK):0}
export const packAll=(players:readonly Player[])=>({format:'veil-saves' as const,version:1 as const,players});
const core=(p:Player)=>JSON.stringify(Object.entries(p).filter(([k])=>k!=='id'&&k!=='updated').sort(([a],[b])=>a<b?-1:1));
export type Unpacked={add:Player[];same:number;bad:number};
/** Czyta kopię jednej postaci albo wszystkich. Niczego nie nadpisuje: każda postać dostaje nowy numer, a identyczne są pomijane. */
export function unpack(data:unknown,have:readonly Player[],id:()=>string):Unpacked{
 const x=data as {format?:unknown;version?:unknown;player?:unknown;players?:unknown}|null,list=x?.version!==1?null:x.format==='veil-save'?[x.player]:x.format==='veil-saves'&&Array.isArray(x.players)?x.players as unknown[]:null;
 if(!list?.length)throw Error('To nie jest kopia zapisu tej gry.');
 const seen=new Set(have.map(core)),out:Unpacked={add:[],same:0,bad:0};
 for(const p of list){if(!validateSave(p)){out.bad++;continue}const k=core(p);if(seen.has(k)){out.same++;continue}seen.add(k);out.add.push({...p,id:id()})}
 if(!out.add.length&&!out.same)throw Error('Nieprawidłowy lub nieobsługiwany zapis');return out;
}
const many=(n:number,one:string,few:string,lots:string)=>n+' '+(n===1?one:n%10>1&&n%10<5&&(n%100<10||n%100>20)?few:lots);
export const importText=(r:Unpacked)=>[r.add.length?'Dodano: '+many(r.add.length,'postać','postacie','postaci')+'.':'Nic nowego do dodania.',r.same?'Już tu były: '+r.same+'.':'',r.bad?'Nie udało się odczytać: '+r.bad+'.':''].filter(Boolean).join(' ');
export const monthsText=(n:number)=>n>10?'ponad rok szkolny':many(n,'miesiąc szkolny','miesiące szkolne','miesięcy szkolnych');
