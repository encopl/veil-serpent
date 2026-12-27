/** Wspólne kroki testów. Nie trafia do paczki gry. */
import {act,type Player} from './engine';
import {schoolOf,solveStep} from './education';
/** Kończy trwające zadanie z lekcji: bezbłędnie albo z pomyłką w pierwszym wyborze. */
export function finishTask(p:Player,slip=false):Player{
 for(let n=0;n<80;n++){const a=schoolOf(p).active;if(a?.kind!=='lesson'||!a.work)return p;p=act(p,solveStep(p,slip&&!a.work.picks.length)!)}
 throw Error('zadanie bez końca');
}
