import {ENEMIES,INTENTS,type Intent} from './enemies';
import {CONTROL} from './combatEffects';
import type {Combat} from './combat';
import type {Player} from './engine';
import {hash} from './hash';
import {rivalOf,styleWeights} from './duelStyles';
import {planWeights} from './duelAdapt';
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
 // Bez oddechu rywal musi odpocząć. Potknięcie nieprzewidywalnego działa tak samo.
 const rival=rivalOf(p,c);if(c.breath!==undefined&&(c.breath<=0||(rival?.style==='wild'&&last!=='rest'&&c.turn>2&&hash('slip'+c.seed+'|'+c.turn)%100<12)))return 'rest';
 const w=Object.fromEntries(INTENTS.map(i=>[i,e.moves[i]??0])) as Record<Intent,number>;
 const add=(i:Intent,n:number)=>{if(w[i]>0)w[i]=Math.max(0,w[i]+n)};
 if(p.hp<maxHp*.35){add('strike',2);add('charge',2)}
 if(p.mana<6){add('charge',3);add('guard',-2);add('counter',-2)}
 if(c.hp<c.max*.4){add('mend',4);add('guard',2)}else w.mend=0;
 if(e.wits>=1&&c.lastMove==='ward'){add('curse',2);add('charge',-2)}
 if(e.wits>=1&&c.lastMove==='dodge')add('charge',2);
 if(e.wits>=2&&used[0]&&used[0]===used[1])add('counter',4);
 if(rival)styleWeights(p,c,rival,maxHp,add,i=>{w[i]=0});
 if(CONTROL.some(k=>p.combat?.me?.[k]||p.combat?.me?.steady))w.curse=0;
 if((c.mends??0)>=2)w.mend=0;
 if(last)w[last]*=last==='strike'?.6:.15;
 // Bez impasu: po dwóch turach bez ataku przeciwnik musi zaatakować.
 const passive=(i?:Intent)=>i==='guard'||i==='counter'||i==='mend'||i==='rest';if(passive(past[0])&&passive(past[1]))w.guard=w.counter=w.mend=0;
 for(const i of INTENTS)if(forbidden(c,i)&&!c.foe?.stun)w[i]=0;
 planWeights(c,add);
 const step=rival?.script&&rival.script[(c.turn-1)%rival.script.length];if(step&&!c.plan&&!forbidden(c,step)&&!(step==='curse'&&!w.curse))return step;
 const total=INTENTS.reduce((n,i)=>n+w[i],0);if(!total)return 'strike';
 let roll=hash((c.seed??0)+'|'+c.turn)%1000/1000*total;for(const i of INTENTS){roll-=w[i];if(roll<0)return i}return 'strike';
}
