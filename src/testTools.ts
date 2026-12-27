/** Wspólne kroki testów. Nie trafia do paczki gry. */
import {act,type Player} from './engine';
import {schoolOf,solveStep} from './education';
import type {SpellId} from './data';
/** Kończy trwające zadanie z lekcji: bezbłędnie albo z pomyłką w pierwszym wyborze. */
export function finishTask(p:Player,slip=false):Player{
 for(let n=0;n<80;n++){const a=schoolOf(p).active;if(a?.kind!=='lesson'||!a.work)return p;p=act(p,solveStep(p,slip&&!a.work.picks.length)!)}
 throw Error('zadanie bez końca');
}
/** Ćwiczenia albo zaliczenie czaru od początku do końca. `slips` mówi, ile pierwszych prób ma wyjść źle. */
export function castSpell(p:Player,k:SpellId,slips=0):Player{
 let q=act(p,'spell:'+k);for(let n=0;schoolOf(q).active?.kind==='spell';n++)q=act(q,solveStep(q,n<slips)!);return q;
}
/** Jedna powtórka razem z krótkim zadaniem, jeśli takie jest. */
export function repeatOnce(p:Player,action:string,slip=false):Player{const q=act(p,action);return schoolOf(q).active?.kind==='repeat'?act(q,solveStep(q,slip)!):q}
