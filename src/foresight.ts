/** Co umiejętności drogi dopowiadają przy wyborze w queście. Liczby zostają ukryte: widać, kto zapamięta i co to powie o charakterze. */
import {MORALS,type Moral} from './data';
import type {Player} from './engine';
import {MENTORS,type MentorId} from './mentors';
import type {Quest,QuestChoice,QuestEffects} from './quests';
import {nameOf,type Acquaintance} from './social';
import {hasPerk} from './way';
const effectsOf=(q:Quest,c:QuestChoice):QuestEffects[]=>[c.effects,c.next?.startsWith('end:')?q.endings.find(e=>'end:'+e.id===c.next)?.effects:undefined].filter((e):e is QuestEffects=>!!e);
export function foresee(p:Player,q:Quest,c:QuestChoice):string[]{
 const list=effectsOf(q,c),out:string[]=[];
 if(hasPerk(p,'see')){const who=[...new Set(list.flatMap(e=>[...Object.keys(e.rel??{}).map(k=>nameOf(k as Acquaintance)),...Object.keys(e.mentor??{}).map(k=>MENTORS[k as MentorId].name)]))];out.push(who.length?'Zapamięta: '+who.join(', '):'Nikt tego nie zapamięta')}
 if(hasPerk(p,'weigh')){const say=[...new Set(list.flatMap(e=>(Object.entries(e.moral??{}) as [Moral,number][]).map(([k,n])=>(n>0?'więcej: ':'mniej: ')+MORALS[k].toLowerCase())))];out.push(say.length?'O Tobie powie: '+say.join(', '):'Nic o Tobie nie powie')}
 return out;
}
