/** Arena bez ekranu: zamienia turę policzoną przez silnik w kolejne komunikaty, animacje i stany pasków. Nie ma tu żadnej zasady walki. */
import {matchup,type BattleAction,type Beat,type Combat,type Snap} from './combat';
import {SPELLS,type SpellId} from './data';
import {ENEMIES,SPELL_TAG,type Intent,type Tag} from './enemies';
import {isAttack} from './duelAdapt';
import type {Player} from './engine';
import {hasTalent} from './talents';
export type Side='me'|'foe';
export type FxKind=Tag|'shield'|'heal'|'focus'|'blow'|'burst';
export type Fx={kind:FxKind;by:Side;/** Leci do drugiej strony albo zostaje przy tej, która działa. */fly:boolean};
export type Step={text:string;fx?:Fx;move?:'dodge'|'step'|'lunge';after?:Snap;tone?:'good'|'bad';/** Ostatni komunikat: czeka na dotknięcie. */end?:'won'|'lost'};
export const isSpell=(a:string):a is SpellId=>Object.hasOwn(SPELLS,a);
/** Co gracz już wie o tym rodzaju magii: z talentu, z podpatrzonego treningu, z wcześniejszej wygranej albo z próby w tej walce. */
export function known(p:Player,c:Combat,a:SpellId):'weak'|'resist'|'plain'|null{
 if(!isAttack(a)&&a!=='riddikulus')return null;const tag=SPELL_TAG[a],m=matchup(c,a);if(!tag)return null;
 const all=hasTalent(p,'insight')||!!c.known||c.kind==='sentinel'||beaten(p,c.kind)||!!c.tried?.includes(tag);
 return all?m??'plain':c.scouted&&m==='weak'?'weak':null;
}
const beaten=(p:Player,kind:string)=>p.flags.includes(kind==='duel'?'duel-win':'win:'+kind);
export const firstName=(p:Player)=>p.name.trim().split(/\s+/)[0];
const ACTS:Record<Intent,(n:string)=>string>={strike:n=>n+' atakuje!',charge:n=>n+' uwalnia Potężny impuls!',guard:n=>n+' trzyma osłonę.',counter:n=>n+' czeka z kontrzaklęciem.',curse:n=>n+' rzuca urok!',mend:n=>n+' leczy się.',close:n=>n+' skraca dystans!',rest:n=>n+' łapie oddech.'};
const MOVE_TEXT:Partial<Record<BattleAction,string>>={focus:'zbiera koncentrację.',dodge:'szykuje unik.',step:'zmienia dystans.',tonic:'sięga po napój.',menace:'rzuca groźbę.'};
/** Linie, które na arenie pokazuje pasek zdrowia albo liczba nad postacią. */
const SHOWN=/^(Przeciwnik zadaje [1-9]\d* obrażeń\.|Skupienie odzyskuje energię\.|Wypijasz napój)/;
export function script(before:Player,after:Player,a:BattleAction,beats:readonly Beat[]):Step[]{
 const c=before.combat!,foe=ENEMIES[c.kind],me=firstName(before),out:Step[]=[],mine=beats.find(b=>b.who==='me'),theirs=beats.find(b=>b.who==='foe'),end=beats.find(b=>b.who==='end');
 if(mine){
  const s=mine.after,hit=c.hp-s.foe+(c.shell??0)-s.shell;
  if(isSpell(a)){
   const spell=SPELLS[a],tag=SPELL_TAG[a],hurts=hit>0||isAttack(a);
   out.push({text:me+' rzuca '+spell.name+'!',after:s,fx:hurts?{kind:tag??'impact',by:'me',fly:true}:{kind:spell.category==='Leczenie'?'heal':'shield',by:'me',fly:false}});
   const m=hit>0?matchup(c,a):null;if(m)out.push(m==='weak'?{text:'To bardzo skuteczne!',tone:'good'}:{text:'To mało skuteczne.',tone:'bad'});
  }else out.push({text:me+' '+(MOVE_TEXT[a]??'działa.'),after:s,...(a==='focus'?{fx:{kind:'focus',by:'me',fly:false} as Fx}:a==='tonic'?{fx:{kind:'heal',by:'me',fly:false} as Fx}:a==='menace'?{fx:{kind:'dark',by:'me',fly:true} as Fx}:{move:a as 'dodge'|'step'})});
  for(const t of mine.lines)if(!SHOWN.test(t)&&!(isSpell(a)&&t.startsWith(SPELLS[a].name)&&!t.includes('pancerz')))out.push({text:t});
 }
 if(theirs){
  const s=theirs.after,stopped=theirs.lines.some(t=>t.startsWith('Przerwano atak')||t.endsWith('nie może się ruszyć.')),hits=c.intent==='strike'||c.intent==='charge'||c.intent==='close',near=!!foe.melee;
  if(stopped)out.push({text:theirs.lines.find(t=>t.startsWith('Przerwano atak')||t.endsWith('nie może się ruszyć.'))!,after:s,tone:'good'});
  else out.push({text:ACTS[c.intent](foe.name),after:s,...(hits&&near?{move:'lunge' as const,fx:{kind:'burst',by:'foe',fly:true} as Fx}:hits?{fx:{kind:c.intent==='charge'?'blow':'impact',by:'foe',fly:true} as Fx}:c.intent==='curse'?{fx:{kind:'dark',by:'foe',fly:true} as Fx}:c.intent==='mend'?{fx:{kind:'heal',by:'foe',fly:false} as Fx}:c.intent==='guard'||c.intent==='counter'?{fx:{kind:'shield',by:'foe',fly:false} as Fx}:{})});
  for(const t of theirs.lines)if(!SHOWN.test(t)&&!t.startsWith('Przerwano atak')&&!t.endsWith('nie może się ruszyć.')&&!t.endsWith(' łapie oddech.'))out.push(t==='Przeciwnik zadaje 0 obrażeń.'?{text:'Cały cios zatrzymany!',tone:'good'}:{text:t});
 }
 if(end){for(const t of end.lines)out.push({text:t,tone:'bad'});out.push({text:'',after:end.after})}
 if(!after.combat){const won=c.tally&&after.duel?after.duel.end==='won':!!mine&&(theirs??mine).after.foe===0;out.push(won?{text:foe.name+' nie może dalej walczyć. Zwycięstwo!',end:'won',tone:'good'}:{text:me+' nie może dalej walczyć.',end:'lost',tone:'bad'})}
 return out.filter(s=>s.text||s.after);
}
