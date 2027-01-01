import type {Player} from './engine';
/**
 * Kolejność na ekranie zależy od postaci, a nie od losowania. W zapisie zawsze zostaje numer z danych,
 * więc zmiana kolejności niczego w nim nie psuje. `id` celowo pominięto: zmienia się przy imporcie.
 */
export function displayOrder(p:Pick<Player,'name'|'house'|'wand'|'portrait'>,key:string,n:number):number[]{
 let h=2166136261;for(const c of p.name+'|'+p.house+'|'+p.wand+'|'+p.portrait+'|'+key)h=Math.imul(h^c.charCodeAt(0),16777619);
 const out=Array.from({length:n},(_,i)=>i);
 for(let i=n-1;i>0;i--){h=Math.imul(h^(h>>>15),2246822507)+i|0;const j=(h>>>0)%(i+1);[out[i],out[j]]=[out[j],out[i]]}
 return out;
}
