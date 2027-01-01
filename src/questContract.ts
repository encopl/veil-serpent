/** Kontrakt wydanych questów. Zapisy graczy przechowują identyfikatory scen i numery wyborów, dlatego wydany quest wolno tylko rozszerzać. */
import type {Quest,QuestChoice,QuestEnding} from './quests';
type FrozenChoice=Pick<QuestChoice,'title'|'next'|'fight'|'need'|'spell'|'potion'|'effects'>&{/** Skrót opisu i wyniku. */text:string};
export type FrozenQuest={id:string;size:string;giver:string;start:Quest['start'];first:string;entries?:Quest['entries'];steps:{id:string;location:string;choices:FrozenChoice[]}[];endings:(Pick<QuestEnding,'id'|'title'|'effects'>&{text:string})[]};
export type Contract={version:string;quests:FrozenQuest[]};
/** FNV-1a: krótki, stabilny skrót treści, bez zależności od środowiska. */
const digest=(s:string)=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0)!,16777619);return (h>>>0).toString(36)};
export const freeze=(q:Quest):FrozenQuest=>JSON.parse(JSON.stringify({id:q.id,size:q.size,giver:q.giver,start:q.start,first:q.first,entries:q.entries,
 steps:q.steps.map(s=>({id:s.id,location:s.location,choices:s.choices.map(c=>({title:c.title,text:digest(c.desc+'|'+c.result),next:c.next,fight:c.fight,need:c.need,spell:c.spell,potion:c.potion,effects:c.effects}))})),
 endings:q.endings.map(e=>({id:e.id,title:e.title,text:digest(e.text),effects:e.effects}))}));
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
/** Dozwolone: nowa scena, nowy wybór na końcu listy, nowe zakończenie i nowe `entries` po starych. Wszystko inne jest naruszeniem. */
export function contractProblems(quests:readonly Quest[],contract:Contract):string[]{
 const out:string[]=[];
 for(const old of contract.quests){
  const q=quests.find(x=>x.id===old.id);if(!q){out.push(old.id+': usunięty quest');continue}const now=freeze(q),say=(t:string)=>void out.push(old.id+': '+t);
  for(const k of ['size','giver','start','first'] as const)if(!same(now[k],old[k]))say('zmienione pole '+k);
  if(!same((now.entries??[]).slice(0,old.entries?.length??0),old.entries??[]))say('zmienione wejścia');
  for(const s of old.steps){const n=now.steps.find(x=>x.id===s.id);if(!n){say('usunięta scena '+s.id);continue}if(n.location!==s.location)say('scena '+s.id+' zmieniła miejsce');
   s.choices.forEach((c,i)=>{if(!same(n.choices[i],c))say('zmieniony wybór '+s.id+':'+i)})}
  for(const e of old.endings)if(!same(now.endings.find(x=>x.id===e.id),e))say('zmienione zakończenie '+e.id);
 }
 return out;
}
