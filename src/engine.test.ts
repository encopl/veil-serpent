import {describe,it,expect} from 'vitest';
import {act,battle,clock,createPlayer,ending,maxMana,move,startCombat,train,validateSave,spend} from './engine';
const fresh=()=>createPlayer({name:'Rowan Ashford',portrait:1,house:'veyr',origin:'ordinary',wand:'ash',trait:'mind'});
function arrive(route='mira'){let p=act(fresh(),'welcome');p=act(move(p,'library'),route);p=act(move(p,'court'),'open');return move(p,'crypt')}
describe('Veil · first chapter',()=>{
 it('starts on an original balanced character with legal save',()=>{const p=fresh();expect(validateSave(p)).toBe(true);expect(p.level).toBe(1);expect(Object.values(p.attrs).reduce((a,b)=>a+b,0)).toBe(22)});
 it('locks the crypt before finding the passage and rejects out-of-order action',()=>{const p=fresh();expect(move(p,'crypt')).toBe(p);expect(act(p,'shadow')).toBe(p)});
 it('remembers a compassionate choice, then lets the player solve the seal peacefully',()=>{let p=arrive();expect(p.rels.mira.trust).toBe(4);expect(p.spells).toEqual({light:0});expect(p.study?.mend?.found).toBe(true);p=act(p,'report');p=act(p,'negotiate');expect(p.stage).toBe(5);expect(ending(p)).toContain('Opiekun');expect(p.level).toBeGreaterThan(1)});
 it('gives forbidden knowledge, never the curse, for a deal with the Voice',()=>{let p=act(arrive('dorian'),'shadow');expect(p.route).toBe('shadow');expect(p.spells.veil).toBeUndefined();expect(p.dark?.knowledge).toBe(10);expect(p.morals.power).toBe(5);p.spells.veil=0;p=startCombat(p,'shadow');p=battle(p,'veil');expect(p.morals.cruelty).toBe(1);expect(p.rels.warden.trust).toBe(-1)});
 it('interrupts a charged attack with Expelliarmus',()=>{let p=act(arrive(),'keep');p.spells.bind=0;p=startCombat(p,'shadow');const hp=p.hp;p=battle(p,'bind');expect(p.hp).toBe(hp);expect(p.combat?.intent).toBe('strike')});
 it('requires energy and location for practice, and increases time only with actions',()=>{let p=fresh();p.spells.spark=0;expect(train(p,'spark')).toBe(p);p=move(p,'court');const q=train(p,'spark');expect(q.spells.spark).toBe(10);expect(q.mana).toBe(p.mana-5);expect(q.time).toBe(p.time+1);expect(clock(p).day).toBe(1)});
 it('recovers resources via rest but prohibits travel in combat',()=>{let p=move(fresh(),'court');p=startCombat(p,'duel');expect(move(p,'dorm')).toBe(p);expect(act(p,'rest')).toBe(p);p={...p,combat:null,mana:0};p=act(move(p,'dorm'),'rest');expect(p.mana).toBe(maxMana(p))});
 it('rejects malformed or unknown save versions',()=>{expect(validateSave({schema:2})).toBe(false);expect(validateSave({...fresh(),spells:{fake:1}})).toBe(false);expect(validateSave({...fresh(),stage:99})).toBe(false)});
 it('does not award duplicate lesson or book purchases',()=>{let p=move(fresh(),'court');p=act(p,'lesson');expect(act(p,'lesson')).toBe(p);p=move(p,'library');p=act(p,'buy-book');expect(act(p,'buy-book')).toBe(p)});
 it('uses level-up points and only when available',()=>{let p=fresh();expect(spend(p,'power')).toBe(p);p=act(act(arrive(),'report'),'negotiate');const points=p.points;const power=p.attrs.power;p=spend(p,'power');expect(p.points).toBe(points-1);expect(p.attrs.power).toBe(power+1)})
});
