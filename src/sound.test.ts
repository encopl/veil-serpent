import {describe,expect,it} from 'vitest';
import {battle,beginCombat} from './combat';
import {createPlayer} from './engine';
import {CUES,PLACES,RATE,cueWave,placeWave} from './soundWaves';
import {cuesOf,placeOf} from './sound';
const hero=()=>createPlayer({name:'Dźwięk',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});
const peak=(w:Float32Array)=>w.reduce((m,x)=>Math.max(m,Math.abs(x)),0);
describe('fale dźwiękowe',()=>{
 it.each(CUES)('%s: słyszalna, bez przesteru i bez trzasku na końcach',c=>{const w=cueWave(c);expect(w.every(Number.isFinite)).toBe(true);expect(peak(w)).toBeGreaterThan(.2);expect(peak(w)).toBeLessThanOrEqual(.76);expect(Math.abs(w[0]!)).toBeLessThan(.01);expect(Math.abs(w.at(-1)!)).toBeLessThan(.01);expect(w.length/RATE).toBeLessThan(5)});
 it.each(PLACES)('%s: równe tło, które zapętla się bez skoku',c=>{const w=placeWave(c);expect(w.every(Number.isFinite)).toBe(true);expect(peak(w)).toBeLessThanOrEqual(.51);let step=0;for(let i=1;i<w.length;i++)step=Math.max(step,Math.abs(w[i]!-w[i-1]!));expect(Math.abs(w[0]!-w.at(-1)!)).toBeLessThanOrEqual(step)});
 it('ta sama fala za każdym razem',()=>expect([...cueWave('fire')]).toEqual([...cueWave('fire')]));
});
describe('kiedy słychać',()=>{
 it('zaklęcie, cios i strona kroniki',()=>{
  const p={...hero(),location:'court' as const},f=structuredClone(p);beginCombat(f,'duel','training');
  expect(cuesOf(p,f)).toEqual([]);const n=battle(f,'focus');expect(n).not.toBe(f);const cues=cuesOf(f,n,'focus');expect(cues[0]).toBe('charm');expect(cues.includes('hit')).toBe(n.hp<f.hp);
  const q=structuredClone(p);q.journal.push('Nowy wpis');expect(cuesOf(p,q)).toEqual(['page']);expect(cuesOf(null,q)).toEqual([]);expect(cuesOf(p,{...q,id:'inna'})).toEqual([]);
 });
 it('nie zmienia zapisu gracza',()=>{const p=hero(),s=JSON.stringify(p);cuesOf(p,p,'spark');placeOf(p);expect(JSON.stringify(p)).toBe(s)});
 it('tło mają zamek i pokój wspólny, w walce jest cisza',()=>{const p=hero();expect(placeOf({...p,location:'hall'})).toBe('rain');expect(placeOf({...p,location:'dorm'})).toBe('hearth');expect(placeOf(null)).toBe(null)});
});
