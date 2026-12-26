import {SPELLS,type SpellId} from './data';
import {busy,clamp,flag,maxHP,maxMana,moral,note,rel,settle,step,xp,type Player} from './engine';
import {combatReady,hasTalent,mendPower} from './talents';
export type Intent='strike'|'charge'|'guard';
export type Combat={hp:number;max:number;turn:number;intent:Intent;guard:boolean;log:string[];kind:'duel'|'shadow';
 burn?:number;
 /** Pola od 0.4.0. Brak oznacza walkę rozpoczętą w starszej wersji. */
 once?:string[];last?:SpellId;carry?:number;empowered?:boolean;dread?:number;hits?:number};
export type BattleAction=SpellId|'focus'|'menace';
const CYCLE:readonly Intent[]=['charge','strike','guard'];
export function startCombat(p:Player,kind:'duel'|'shadow'):Player{
 if(busy(p)||p.hp<1||(kind==='duel'&&p.location!=='court')||(kind==='shadow'&&(p.location!=='crypt'||p.stage!==4)))return p;
 const q=structuredClone(p),hp=kind==='duel'?24:q.flags.includes('reported')?30:40;
 q.combat={hp,max:hp,turn:1,intent:'charge',guard:false,log:[kind==='duel'?'Dorian unosi różdżkę.':'Cień wyłania się za pieczęcią.'],kind,once:[]};return q;
}
export const spellCost=(p:Player,k:SpellId)=>p.combat&&hasTalent(p,'synthesis')&&!p.combat.once?.includes('synthesis')?0:SPELLS[k].cost;
/** Powód, dla którego ruch jest niedostępny, albo null. Wspólne źródło dla silnika i UI. */
export function moveBlocked(p:Player,a:BattleAction):string|null{
 const c=p.combat;if(!c)return 'Nie trwa starcie.';
 if(a==='focus')return null;
 if(a==='menace')return !hasTalent(p,'menace')?'Wymaga talentu Zastraszenie.':c.once?.includes('menace')?'Wykorzystano w tym starciu.':null;
 if(p.spells[a]===undefined)return 'Nie znasz tego zaklęcia.';
 if(!combatReady(p,a))return 'To zaklęcie nie działa w walce.';
 if(a==='veil'&&c.kind==='duel')return 'Zakazane w uczniowskim pojedynku.';
 if(a==='repair'&&c.once?.includes('barrier'))return 'Wykorzystano w tym starciu.';
 const missing=spellCost(p,a)-p.mana;if(missing<=0)return null;
 return hasTalent(p,'blood-price')&&p.hp>missing*2?null:'Brakuje '+missing+' EM.';
}
/** Siła zapowiedzianego ataku przed osłoną. */
export function incoming(p:Player){
 const c=p.combat;if(!c)return 0;let hit=(c.intent==='charge'?13:c.intent==='strike'?7:2)+(c.kind==='shadow'?2:0);
 if(hasTalent(p,'first-move')&&!c.hits)hit=Math.floor(hit/2);
 return c.dread?Math.floor(hit/2):hit;
}
export function battle(p:Player,a:BattleAction):Player{
 if(moveBlocked(p,a)!==null)return p;
 const q=structuredClone(p),c=q.combat!,once=c.once??=[],has=(t:Parameters<typeof hasTalent>[1])=>hasTalent(q,t);let damage=0,shield=c.carry??0,interrupt=false,barrier=false,offensive=false;c.carry=0;
 if(a==='focus'){q.mana=clamp(q.mana+9,0,maxMana(q));shield+=has('steady-guard')?6:2;if(has('lifegift'))q.hp=clamp(q.hp+5,0,maxHP(q));c.log.unshift('Skupienie odzyskuje energię.')}
 else if(a==='menace'){once.push('menace');interrupt=true;moral(q,'cruelty',1);if(has('dread'))c.dread=3;c.log.unshift('Twoje słowa mrożą krew w żyłach.')}
 else{
  const cost=spellCost(q,a),missing=Math.max(0,cost-q.mana);q.mana=Math.max(0,q.mana-cost);if(missing){q.hp-=missing*2;c.log.unshift('Płacisz krwią: '+missing*2+' PŻ.')}
  if(has('synthesis')&&!once.includes('synthesis'))once.push('synthesis');
  const mastery=Math.floor((q.spells[a]||0)/25);q.spells[a]=clamp((q.spells[a]||0)+6,0,100);
  if(a==='spark')damage=6+q.attrs.power+mastery;
  if(a==='ward')shield+=8+q.attrs.control+mastery;
  if(a==='bind'){damage=3+mastery;interrupt=c.intent==='charge'}
  if(a==='mend'){q.hp=clamp(q.hp+mendPower(p),0,maxHP(q));if(has('cleanse'))shield+=4}
  if(a==='silence'){damage=2+mastery;interrupt=c.intent!=='guard'}
  if(a==='dispel')damage=c.intent==='guard'?7+q.attrs.control+mastery:2+mastery;
  if(a==='flame'){damage=3+q.attrs.power+mastery;if(c.intent!=='guard')c.burn=3}
  if(a==='levitate'){damage=4+q.attrs.control+mastery;interrupt=has('grand-change')&&c.intent==='charge'}
  if(a==='repair'){once.push('barrier');barrier=true}
  if(a==='veil'){flag(q,'dark-used');damage=13+q.attrs.power+mastery;moral(q,'power',1);moral(q,'cruelty',1);if(!has('covered-tracks'))rel(q,'warden','trust',-1)}
  offensive=damage>0;
  if(offensive){
   if(has('rhythm')&&c.last&&c.last!==a)damage+=3;
   if(c.empowered){damage*=2;c.empowered=false}
   if(c.intent==='guard'&&a!=='dispel'&&a!=='levitate')damage=Math.floor(damage*(has('breaker')?.75:.5));
   if(has('drain'))q.hp=clamp(q.hp+Math.floor(Math.min(damage,c.hp)/4),0,maxHP(q));
   c.last=a;
  }
  c.hp=clamp(c.hp-damage,0,c.max);c.log.unshift(SPELLS[a].name+(damage?' • '+damage+' obrażeń.':'.'));
  if(interrupt&&has('initiative'))c.empowered=true;
 }
 if(interrupt&&has('riposte'))q.mana=clamp(q.mana+4,0,maxMana(q));
 if(c.burn){if(!(a==='flame'&&c.burn===3)&&c.hp>0){c.hp=clamp(c.hp-3,0,c.max);c.log.unshift('Oparzenie zadaje 3 obrażenia.')}c.burn--}
 if(c.hp===0)return win(p,q);
 const attack=interrupt||barrier?0:incoming(q),hit=Math.max(0,attack-shield);if(!interrupt&&c.intent!=='guard')c.hits=(c.hits??0)+1;
 q.hp=clamp(q.hp-hit,0,maxHP(q));
 c.log.unshift(interrupt?'Przerwano atak przeciwnika.':barrier?'Bariera zatrzymuje cały atak.':'Przeciwnik zadaje '+hit+' obrażeń.');
 if(!q.hp&&has('unbroken')&&!once.includes('unbroken')){once.push('unbroken');q.hp=1;c.log.unshift('Nie padasz. Jeszcze nie teraz.')}
 if(!q.hp){note(q,'Porażka. Nauczyciele sprowadzili Cię do komnaty.');q.location='dorm';q.hp=Math.ceil(maxHP(q)/2);q.mana=Math.ceil(maxMana(q)/2);q.combat=null;step(q);return settle(p,q)}
 if(a==='ward'&&attack>0){if(hit===0&&has('reflect')){c.hp=clamp(c.hp-6,0,c.max);c.log.unshift('Odbity czar zadaje 6 obrażeń.');if(!c.hp)return win(p,q)}if(has('bulwark'))c.carry=Math.floor(Math.max(0,shield-attack)/2)}
 if(c.dread&&a!=='menace')c.dread--;
 c.turn++;c.intent=CYCLE[(c.turn-1)%3];c.log=c.log.slice(0,8);return q;
}
function win(p:Player,q:Player):Player{
 const c=q.combat!;note(q,c.kind==='shadow'?'Pokonano Cień pieczęci.':'Zwycięstwo w pojedynku.');
 if(c.kind==='shadow'){q.stage=5;xp(q,35);flag(q,'shadow-defeated')}
 else if(!q.flags.includes('duel-win')){xp(q,15);flag(q,'duel-win');rel(q,'dorian','respect',3)}
 if(hasTalent(q,'field-medic'))q.hp=clamp(q.hp+12,0,maxHP(q));
 q.combat=null;step(q);return settle(p,q);
}
const int=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;
const opt=(v:unknown,min:number,max:number)=>v===undefined||int(v,min,max);
export function validateCombat(x:unknown):x is Combat{
 if(!x||typeof x!=='object')return false;const c=x as Combat;
 return ['duel','shadow'].includes(c.kind)&&['strike','charge','guard'].includes(c.intent)&&[c.hp,c.max,c.turn].every(v=>int(v,0,1e6))&&Array.isArray(c.log)&&c.log.every(l=>typeof l==='string')
  &&opt(c.burn,0,3)&&opt(c.carry,0,1000)&&opt(c.dread,0,3)&&opt(c.hits,0,1e6)&&(c.empowered===undefined||typeof c.empowered==='boolean')
  &&(c.once===undefined||(Array.isArray(c.once)&&c.once.every(v=>typeof v==='string')))&&(c.last===undefined||Object.hasOwn(SPELLS,c.last));
}
