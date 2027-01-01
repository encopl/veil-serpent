/** Półka „Ukończone historie”: grupowanie zapisów i porównanie dwóch postaci. Tylko czyta, niczego nie usuwa. */
import {PROFILES,profileOf} from './character';
import {chronicle,finaleOf} from './chronicle';
import type {Player} from './engine';
import {QUESTS,questRecord} from './quests';
import {TERM_IDS,termScene} from './secondTerm';
import {SPECIALIZATIONS} from './specializations';
import {wayOf} from './way';
import {yearOf} from './year';
/** Kopia z końca roku ma inny identyfikator, ale tę samą osobę. */
export const sameHero=(a:Player,b:Player)=>a.name===b.name&&a.house===b.house&&a.portrait===b.portrait&&a.origin===b.origin&&a.wand===b.wand;
export type Shelf={/** Trwające historie i kopie bez swojej postaci. */active:Player[];finished:Player[];copies:Map<string,Player[]>};
export function shelf(slots:readonly Player[]):Shelf{
 const main=slots.filter(p=>!p.copy),copies=new Map<string,Player[]>(),loose:Player[]=[];
 for(const c of slots.filter(p=>p.copy)){const owner=main.find(p=>sameHero(p,c));if(owner)copies.set(owner.id,[...copies.get(owner.id)??[],c]);else loose.push(c)}
 return {active:[...main.filter(p=>!finaleOf(p)),...loose],finished:main.filter(p=>finaleOf(p)),copies};
}
export const wayName=(p:Player)=>{const w=wayOf(p);return w?SPECIALIZATIONS[w].name:'bez głównej drogi'};
export const profileName=(p:Player)=>PROFILES[profileOf(p)?.id??'own'].name;
export const endingTitle=(p:Player)=>chronicle(p)?.title??'';
export type Difference={title:string;/** Co zdecydowała pierwsza i druga postać. `null`: nie przeżyła tego. */a:string|null;b:string|null};
export type YearDifference={year:number;same:number;list:Difference[]};
/** Rok po roku: te same sprawy zakończone inaczej, a potem sprawy przeżyte tylko przez jedną postać. */
export function compare(a:Player,b:Player):YearDifference[]{
 const out:YearDifference[]=[];
 for(let year=1;year<=Math.max(yearOf(a),yearOf(b));year++){
  let same=0;const other:Difference[]=[],only:Difference[]=[];
  const add=(title:string,x:string|null,y:string|null)=>{if(x===null&&y===null)return;if(x===y)same++;else (x!==null&&y!==null?other:only).push({title,a:x,b:y})};
  for(const q of QUESTS){if((q.start.year??1)!==year)continue;const end=(p:Player)=>{const e=questRecord(p,q.id)?.ending;return e?q.endings.find(x=>x.id===e)?.title??null:null};add(q.title,end(a),end(b))}
  for(const id of TERM_IDS){const s=termScene(id)!;if((s.year??1)!==year)continue;const took=(p:Player)=>{const f=p.flags.find(x=>x.startsWith('sc:'+id+':'));return f?s.choices[Number(f.slice(id.length+4))]?.title??null:null};add(s.title,took(a),took(b))}
  out.push({year,same,list:[...other,...only]});
 }
 return out;
}
/** Imiona innych postaci, które wybrały to samo. `key`: `<quest>/<scena>:<numer>` albo pełna flaga `sc:…`. */
export function takenBy(others:readonly Player[],key:string):string[]{
 const names=others.filter(p=>{if(key.startsWith('sc:'))return p.flags.includes(key);const [q,step]=key.split('/');return !!questRecord(p,q)?.choices.includes(step)}).map(p=>p.name);return [...new Set(names)];
}
