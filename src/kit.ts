/** Czwórka: zaklęcia, które na arenie są pod ręką. Nie zmienia siły czarów, tylko to, co widać od razu w menu. */
import {SPELLS,type SpellId} from './data';
import {SPELL_TAG} from './enemies';
import {usableSpells} from './combat';
import {combatReady} from './talents';
import type {Player} from './engine';
export const KIT=4;
/** Wszystkie zaklęcia, które działają w tej walce. Riddikulus tylko przy boginie. */
export const battleSpells=(p:Player)=>usableSpells(p).filter(k=>combatReady(p,k)&&(k!=='riddikulus'||p.combat?.kind==='boggart'));
/** Propozycja: dwa ataki różnego rodzaju, osłona i leczenie albo kontrola. */
export function suggestKit(p:Player):SpellId[]{
 const all=battleSpells(p),by=(g:readonly string[],most=99)=>all.filter(k=>g.includes(SPELLS[k].category)&&SPELLS[k].cost<=most).sort((a,b)=>SPELLS[b].cost-SPELLS[a].cost),out:SpellId[]=[];
 const add=(k?:SpellId)=>{if(k&&!out.includes(k)&&out.length<KIT)out.push(k)};
 if(p.combat?.kind==='boggart')add(all.find(k=>k==='riddikulus'));
 const hits=by(['Ofensywa'],8),first=hits[0]??by(['Ofensywa'])[0];add(first);add([...by(['Ofensywa']),...by(['Kontrola'])].find(k=>k!==first&&SPELL_TAG[k]!==(first&&SPELL_TAG[first])));
 add(by(['Obrona'],8).filter(k=>k!=='riddikulus')[0]);add(by(['Leczenie'])[0]);add(by(['Kontrola'])[0]);for(const k of [...by(['Ofensywa']),...by(['Kontrola','Obrona','Użytkowe'])])add(k);return out;
}
/** Zapisany wybór albo propozycja, jeżeli gracz niczego jeszcze nie wybrał. */
export function kitOf(p:Player):SpellId[]{
 const all=battleSpells(p),own=(p.kit??[]).filter(k=>all.includes(k)),out=own.length?own:suggestKit(p);
 return p.combat?.kind==='boggart'&&all.includes('riddikulus')&&!out.includes('riddikulus')?[...out.slice(0,KIT-1),'riddikulus']:out;
}
/** Dodaje albo zdejmuje zaklęcie. Piąte wypiera to, które czeka najdłużej. */
export function pin(p:Player,k:SpellId):Player{
 if(!battleSpells(p).includes(k))return p;const now=kitOf(p),next=now.includes(k)?now.filter(x=>x!==k):[...now,k].slice(-KIT);return next.length?{...p,kit:next}:p;
}
export const validateKit=(x:unknown):x is SpellId[]=>Array.isArray(x)&&x.length<=KIT&&new Set(x).size===x.length&&x.every(k=>typeof k==='string'&&Object.hasOwn(SPELLS,k));
