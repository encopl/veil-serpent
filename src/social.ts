/** Relacje z ludźmi. Jedyne miejsce, które je czyta i zmienia: trzy osoby od 0.1.0 żyją w `rels`, pozostałe w opcjonalnym `social`. Zaufanie nauczycieli liczy `mentors.ts`. */
import {NPCS,type Npc} from './data';
import {PEOPLE} from './people';
import {clamp,rel,type Player,type Relation} from './engine';
export const SOCIAL_IDS=['harry','hermione','ron','ginny','fred','luna','cedric','cho','dumbledore'] as const;
export type SocialId=typeof SOCIAL_IDS[number];
export type Acquaintance=Npc|SocialId;
/** Numer wersji pozwoli kiedyś przenieść zapis, zamiast zgadywać jego kształt. */
export type SocialRecord={v:1;people:Partial<Record<SocialId,Relation>>};
export const RELATION_KEYS=['trust','respect','fear'] as const;
export const RELATION_LIMIT=20;
export const ACQUAINTANCES:readonly Acquaintance[]=[...(Object.keys(NPCS) as Npc[]),...SOCIAL_IDS];
const isNpc=(who:Acquaintance):who is Npc=>Object.hasOwn(NPCS,who);
export const nameOf=(who:Acquaintance)=>isNpc(who)?NPCS[who].name:PEOPLE[who];
/** Brak wpisu oznacza neutralność. Odczyt niczego nie dopisuje do zapisu. */
export function relationOf(p:Player,who:Acquaintance):Relation{return isNpc(who)?p.rels[who]:p.social?.people[who]??{trust:0,respect:0,fear:0}}
export function changeRelation(q:Player,who:Acquaintance,k:keyof Relation,v:number){
 if(isNpc(who)){rel(q,who,k,v);return}
 const r=(q.social??={v:1,people:{}}).people[who]??={trust:0,respect:0,fear:0};r[k]=clamp(r[k]+v,-RELATION_LIMIT,RELATION_LIMIT);
}
export function validateSocial(x:unknown):x is SocialRecord{
 const s=x as SocialRecord|null;if(!s||typeof s!=='object'||s.v!==1||!s.people||typeof s.people!=='object'||Array.isArray(s.people))return false;
 return Object.entries(s.people).every(([id,r])=>(SOCIAL_IDS as readonly string[]).includes(id)&&!!r&&typeof r==='object'&&RELATION_KEYS.every(k=>Number.isInteger(r[k])&&Math.abs(r[k])<=RELATION_LIMIT));
}
