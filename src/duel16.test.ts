import {describe,it,expect} from 'vitest';
import golden from '../tests/fixtures/duels-1.5.0.json';
import {act,validateSave,type Player} from './engine';
import {battle,beginCombat,type BattleAction} from './combat';
import {fight,makeBuild,thinking} from './combatSim';
import {reviewOf,validateDuel} from './duelReview';
const plain=(x:unknown)=>JSON.parse(JSON.stringify(x));
describe('1.6 walki rozpoczęte w 1.5.0',()=>{
 it.each(golden.map(g=>[g.enemy,g] as const))('%s kończy się dokładnie jak dawniej',(_,g)=>{
  let p=plain(g.start) as Player;expect(validateSave(p)).toBe(true);
  g.moves.forEach((m,i)=>{p=battle(p,m as BattleAction);expect([p.hp,p.mana,p.combat?.hp??0,p.combat?.intent??''].join(' ')).toBe(g.track[i]);expect(validateSave(plain(p))).toBe(true)});
  expect(p.location).toBe(g.location);expect(p.journal[0]).toBe(g.journal);expect(p.duel).toBeUndefined();
 });
});
describe('1.6 analiza po pojedynku',()=>{
 const end=(enemy:'cato'|'moody')=>{let p=makeBuild(enemy==='cato'?'duelist':'none',3);beginCombat(p,enemy);while(p.combat)p=battle(p,enemy==='cato'?thinking(p):'spark'===p.combat.lastMove?'focus':'spark');return p};
 it('opisuje wygraną i przegraną, przechodzi walidację i zamyka się bez śladu',()=>{
  const w=end('cato'),l=end('moody');expect(w.duel?.end).toBe('won');expect(l.duel?.end).toBe('lost');
  for(const p of [w,l]){expect(validateSave(plain(p))).toBe(true);const r=reviewOf(p.duel!);expect(r.good.length).toBeLessThanOrEqual(2);const q=act(p,'duel:close');expect(q.duel).toBeUndefined();expect({...q,duel:p.duel}).toEqual(p);expect(act(q,'duel:close')).toBe(q)}
  expect(reviewOf(w.duel!).cause).toBeNull();expect(reviewOf(l.duel!).cause).not.toBeNull();expect(reviewOf(l.duel!).tip).not.toBeNull();
 });
 it('poddany pojedynek też ma analizę, a uszkodzona jest odrzucana',()=>{
  const p=makeBuild('none',1);beginCombat(p,'cato');const q=battle(p,'flee');expect(q.duel?.end).toBe('left');
  for(const bad of [null,{},{...q.duel,kind:'smok'},{...q.duel,tally:{n:{fake:1}}},{...q.duel,tally:{n:{block:-1}}},{...q.duel,turns:1.5}])expect(validateDuel(bad)).toBe(false);
 });
 it('analiza zajmuje mniej niż 2 KB',()=>{let big=0;for(let i=0;i<20;i++){let p=makeBuild('scholar',i);beginCombat(p,'echo');while(p.combat&&p.combat.turn<80)p=battle(p,thinking(p));big=Math.max(big,JSON.stringify(p.duel??'').length)}expect(big).toBeLessThan(2000);expect(fight(makeBuild('none',1),'cato',thinking).stalled).toBe(false)});
});
