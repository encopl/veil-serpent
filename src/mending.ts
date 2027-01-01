/** Dokąd pójść, żeby naprawić krzywdę, i czy jeszcze można. Tylko do odczytu. */
import type {Player} from './engine';
import {ALLIES,bond,type AllyId} from './legacy';
import {questOf,questRecord,questStatus} from './quests';
export type Mending={open:string}|'later'|'late';
/** Sprawa, w której naprawia się daną krzywdę: cudza (`q-y7-…-mend`), wspólne oddanie rzeczy albo własna sprawa tej osoby. */
const questFor=(id:AllyId,mend:string|undefined)=>{const flag=mend?.match(/^q-(y7-[a-z]+)-mend$/)?.[1];return flag??(mend?.startsWith('y7-return/')?'y7-return':ALLIES[id].quest)};
export function mendingOf(p:Player,id:AllyId):Mending|null{
 const heavy=bond(p,id).open.filter(h=>h.weight>=2&&!h.forever);if(!heavy.length)return null;let later=false;
 for(const h of heavy)for(const k of new Set([questFor(id,h.mend),ALLIES[id].quest])){
  const q=questOf(k)!,s=questStatus(p,q),starts=q.steps[0].choices.some(c=>c.next==='s-later'||c.next==='s2-all'),step=questRecord(p,k)?.step;if(!starts)continue;
  if(s==='available'||(s==='active'&&(step==='s1'||step==='s-later'||step==='s2-all')))return {open:q.title};
  if(s==='hidden')later=true;
 }
 return later?'later':'late';
}
