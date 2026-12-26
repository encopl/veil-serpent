import {ENEMIES,INTENTS,type Intent} from './enemies';
import {CONTROL} from './combatEffects';
import type {Combat} from './combat';
import type {Player} from './engine';
export function hash(text:string){let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);return (h^h>>>16)>>>0}
/** Ruchy niemożliwe przy obecnych efektach. Zapowiedziany ruch, który stanie się niemożliwy, przepada. */
export function forbidden(c:Combat,i:Intent):boolean{
 const s=c.foe??{};
 if(s.stun)return true;
 if((i==='charge'||i==='curse')&&(s.disarm||s.silence||s.unfocus))return true;
 if((i==='counter'||i==='mend')&&(s.disarm||s.silence))return true;
 return i==='close'&&!!s.root;
}
/**
 * Wybór zamiaru na następną turę. AI widzi tylko stan po zakończonej turze i historię, nigdy przyszły ruch gracza,
 * a jej wybór jest od razu pokazywany. Rozrzut pochodzi z ziarna zapisanego w walce, więc ponowne wczytanie go nie zmienia.
 */
export function chooseIntent(p:Player,c:Combat,maxHp:number):Intent{
 const e=ENEMIES[c.kind],past=c.past??[],last=past[0],used=c.history??[];
 if(e.melee&&c.far&&!forbidden(c,'close'))return 'close';
 const w=Object.fromEntries(INTENTS.map(i=>[i,e.moves[i]??0])) as Record<Intent,number>;
 const add=(i:Intent,n:number)=>{if(w[i]>0)w[i]=Math.max(0,w[i]+n)};
 if(p.hp<maxHp*.35){add('strike',2);add('charge',2)}
 if(p.mana<6){add('charge',3);add('guard',-2);add('counter',-2)}
 if(c.hp<c.max*.4){add('mend',4);add('guard',2)}else w.mend=0;
 if(e.wits>=1&&c.lastMove==='ward'){add('curse',2);add('charge',-2)}
 if(e.wits>=1&&c.lastMove==='dodge')add('charge',2);
 if(e.wits>=2&&used[0]&&used[0]===used[1])add('counter',4);
 if(CONTROL.some(k=>p.combat?.me?.[k]||p.combat?.me?.steady))w.curse=0;
 if((c.mends??0)>=2)w.mend=0;
 if(last)w[last]*=last==='strike'?.6:.15;
 // Bez impasu: po dwóch turach bez ataku przeciwnik musi zaatakować.
 const passive=(i?:Intent)=>i==='guard'||i==='counter'||i==='mend';if(passive(past[0])&&passive(past[1]))w.guard=w.counter=w.mend=0;
 for(const i of INTENTS)if(forbidden(c,i)&&!c.foe?.stun)w[i]=0;
 const total=INTENTS.reduce((n,i)=>n+w[i],0);if(!total)return 'strike';
 let roll=hash((c.seed??0)+'|'+c.turn)%1000/1000*total;for(const i of INTENTS){roll-=w[i];if(roll<0)return i}return 'strike';
}
