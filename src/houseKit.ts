/** Wspólne kroki scen domów. Osobny plik, żeby cztery historie nie zależały od siebie. */
import type {House,Location} from './data';
import type {Player} from './engine';
import type {TermChoice,TermScene} from './secondTerm';
import {monthOpen} from './year';
type Year=NonNullable<TermScene['year']>;
/** Odznaka przyjęta w piątym roku. Prefekt nie może udawać, że czegoś nie widział. */
export const prefect=(p:Player)=>p.flags.includes('sc:y5-badge:3');
export const pick=(title:string,desc:string,result:string,effect:TermChoice['effect'],extra:Partial<TermChoice>={}):TermChoice=>({title,desc,result,effect,...extra});
/** Przymknięcie oka. Niedostępne dla prefekta. */
export const blind=(title:string,desc:string,result:string,effect:TermChoice['effect']):TermChoice=>pick(title,desc,result,effect,{need:p=>prefect(p)?'Prefekt nie może udawać, że tego nie widzi.':null});
export const did=(p:Player,id:string,...n:number[])=>n.some(i=>p.flags.includes('sc:'+id+':'+i));
export const ending=(p:Player,id:string)=>p.quests?.[id]?.ending;
export const scenesOf=(house:House)=>(year:Year,month:number,location:Location,title:string,text:TermScene['text'],...choices:TermChoice[]):TermScene=>({kind:'event',year,location,title,when:p=>p.house===house&&monthOpen(p,month,year),text,choices});
