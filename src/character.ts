/** Kim się stajesz: profil z decyzji, a nie z liczb. Czyta zapis i niczego nie zmienia, nie blokuje i nie daje. */
import {REACTIONS} from './characterTexts';
import type {Moral} from './data';
import type {Player} from './engine';
import {QUESTS} from './quests';
import {TERM_IDS,termScene} from './secondTerm';
import {yearOf} from './year';
export const PROFILE_IDS=['idealist','friend','scholar','opportunist','guardian','conqueror'] as const;
export type ProfileId=typeof PROFILE_IDS[number];
export const PROFILES:Record<ProfileId|'own',{name:string;text:string}>={
 idealist:{name:'Odważny idealista',text:'Mówisz, jak jest, i płacisz za to z własnej kieszeni. Ludzie czasem wolą, żeby Cię nie było w pokoju, a potem żałują, że Cię nie było.'},
 friend:{name:'Lojalny przyjaciel',text:'Najpierw pytasz, komu to zrobi krzywdę, a dopiero potem, czy się opłaca. Masz dużo cudzych szalików.'},
 scholar:{name:'Pragmatyczny badacz',text:'Chcesz wiedzieć, jak jest naprawdę, i chcesz z tą wiedzą dokądś dojść. Rzadko obiecujesz. Zwykle masz notatki.'},
 opportunist:{name:'Ambitny oportunista',text:'Widzisz drzwi tam, gdzie inni widzą ścianę, i wchodzisz, zanim ktoś zapyta o zaproszenie. Nie ranisz bez potrzeby. Potrzeby jednak bywają różne.'},
 guardian:{name:'Spokojny obrońca',text:'Wolisz zasadę niż wyjątek i swoich niż obcych. Nie podnosisz głosu. Po prostu stoisz tam, gdzie obiecane.'},
 conqueror:{name:'Bezwzględny zdobywca władzy',text:'Bierzesz to, co da się wziąć, i nie pytasz, komu zabraknie. Ludzie robią Ci miejsce, zanim poprosisz.'},
 own:{name:'Własna droga',text:'Raz tak, raz inaczej, za każdym razem z powodem. Nikt nie potrafi przewidzieć, co zrobisz, i chyba o to chodzi.'}
};
type Weights=Partial<Record<Moral,number>>;
type Taken={year:number;from:string;title:string;got:Weights;best:Weights};
/** Jaką część okazji wykorzystuje ktoś, kto wybiera na ślepo. Zmierzone na przebiegach 1.8.0. */
const USUAL:Weights={compassion:.41,loyalty:.42,sacrifice:.29,honesty:.41,law:.36,ambition:.37,power:.27};
const DIMS=Object.keys(USUAL) as Moral[],PRIOR=5,CLEAR=1.12,LATE=3;
export const MIN_DECISIONS=12;
const best=(all:readonly Weights[]):Weights=>Object.fromEntries(DIMS.map(m=>[m,Math.max(0,...all.map(w=>w[m]??0))]));
/** Wszystkie zapisane decyzje: z questów i ze scen szkolnych. */
export function decisions(p:Player):Taken[]{
 const out:Taken[]=[];
 for(const q of QUESTS){const r=p.quests?.[q.id];if(!r)continue;for(const k of r.choices){const [step,n]=k.split(':'),s=q.steps.find(x=>x.id===step),c=s?.choices[Number(n)];if(!s||!c)continue;
  out.push({year:q.start.year??1,from:q.title,title:c.title,got:c.effects?.moral??{},best:best(s.choices.filter(x=>x===c||!x.need?.way).map(x=>x.effects?.moral??{}))})}}
 for(const id of TERM_IDS){const f=p.flags.find(x=>x.startsWith('sc:'+id+':'));if(!f)continue;const s=termScene(id)!,c=s.choices[Number(f.slice(4+id.length))];if(!c)continue;
  const of=(x:typeof c)=>Object.fromEntries(x.effect.moral??[]) as Weights;out.push({year:s.year??1,from:s.title,title:c.title,got:of(c),best:best(s.choices.map(of))})}
 return out.sort((a,b)=>a.year-b.year);
}
/** Wykorzystane okazje w porównaniu ze zwykłym graczem. 1 oznacza „jak wszyscy”. Dwa ostatnie lata liczą się potrójnie. */
export function leanings(p:Player,list=decisions(p)):Record<string,number>{
 const now=yearOf(p);return Object.fromEntries(DIMS.map(m=>{let got=USUAL[m]!*PRIOR,all=PRIOR;for(const d of list){const w=d.year>=now-1?LATE:1;got+=w*Math.max(0,d.got[m]??0);all+=w*(d.best[m]??0)}return [m,got/all/USUAL[m]!]}));
}
const PAIR:Record<ProfileId,readonly [Moral,Moral]>={idealist:['honesty','sacrifice'],friend:['loyalty','compassion'],scholar:['honesty','ambition'],opportunist:['ambition','power'],guardian:['law','loyalty'],conqueror:['power','ambition']};
export function scores(p:Player,list=decisions(p)):Record<ProfileId,number>{
 const x=leanings(p,list),out=Object.fromEntries(PROFILE_IDS.map(id=>[id,(x[PAIR[id][0]]+x[PAIR[id][1]])/2])) as Record<ProfileId,number>;
 // Ta sama ambicja bez litości to już co innego.
 out[x.compassion<=.6?'opportunist':'conqueror']=0;return out;
}
export type Profile={id:ProfileId|'own';/** Decyzje, z których wynika, od najnowszej. */why:{title:string;from:string;year:number}[]};
/** Profil albo null, dopóki decyzji jest za mało, żeby cokolwiek o kimś mówić. */
export function profileOf(p:Player):Profile|null{
 const list=decisions(p);if(list.length<MIN_DECISIONS)return null;const s=scores(p,list),top=PROFILE_IDS.reduce((a,b)=>s[b]>s[a]?b:a),id=s[top]>=CLEAR?top:'own';
 const weight=(d:Taken)=>id==='own'?Math.max(...DIMS.map(m=>d.got[m]??0)):PAIR[id].reduce((n,m)=>n+Math.max(0,d.got[m]??0),0),used=new Set<string>();
 const why=[...list].filter(d=>weight(d)>0).sort((a,b)=>(b.year+weight(b))-(a.year+weight(a))).filter(d=>!used.has(d.from)&&!!used.add(d.from)).slice(0,3).map(({title,from,year})=>({title,from,year}));
 return {id,why};
}
/** Jak zaczyna rozmowę ktoś, kto już Cię zna. Tylko sześć scen i tylko przy wyraźnym profilu. */
export function reactionTo(p:Player,quest:string,step:string):string|null{
 const lines=REACTIONS[quest+'/'+step.split('-')[0]]?.lines;if(!lines)return null;const id=profileOf(p)?.id;return !id||id==='own'?null:lines[id];
}
