import {describe,expect,it} from 'vitest';
import {battle,beginCombat,CHANGE,MAX_FOCUS} from './combat';
import {maxHP,maxMana,type Player} from './engine';
import {makeBuild} from './combatSim';
import {SPELLS} from './data';
import type {TalentId} from './talents';
import type {EnemyId} from './enemies';
const ready=(talents:TalentId[],foe:EnemyId='dumbledore'):Player=>{
 const p=makeBuild('none',7);p.path={talents};p.level=24;for(const k of ['mend','vulnera','ferula','levitate','repair','diffindo','spark'] as const)p.spells[k]=50;
 p.hp=maxHP(p);p.mana=maxMana(p);beginCombat(p,foe);p.combat!.intent='strike';p.combat!.focus=0;return p;
};
describe('2.0.1: drogi Uzdrowiciela i Mistrza Transmutacji',()=>{
 it('Oczyszczenie działa z każdym czarem leczącym',()=>{for(const k of ['mend','vulnera','ferula'] as const){const p=ready(['cleanse']);p.combat!.me={slow:2,burn:2};const n=battle(p,k);expect(n.combat!.me!.slow).toBeUndefined();expect(n.combat!.me!.burn).toBeUndefined()}});
 it('Dar życia: leczenie dodaje koncentrację, a Skupienie leczy 8 PŻ',()=>{
  const p=ready(['lifegift']);p.combat!.intent='counter';p.hp=5;expect(battle(p,'mend').combat!.focus).toBe(1);expect(battle(p,'focus').hp).toBe(13);
  p.combat!.focus=MAX_FOCUS;expect(battle(p,'mend').combat!.focus).toBe(MAX_FOCUS);
 });
 it('Ożywione przedmioty wzmacniają czary zmieniające rzeczy, a innych nie',()=>{
  const hit=(t:TalentId[],k:'diffindo'|'spark')=>{const p=ready(t);return p.combat!.hp-battle(p,k).combat!.hp};
  expect(hit(['animate'],'diffindo')).toBeGreaterThan(hit([],'diffindo'));expect(hit(['animate'],'spark')).toBe(hit([],'spark'));for(const k of CHANGE)expect(SPELLS[k]).toBeDefined();
 });
 it('bariera, która zatrzyma impuls, daje koncentrację i odsłania rywala',()=>{
  const p=ready(['barrier']);p.combat!.intent='charge';const n=battle(p,'repair');expect(n.hp).toBe(p.hp);expect(n.combat!.focus).toBe(1);expect(n.combat!.foe!.open).toBeGreaterThan(0);
 });
 it('w finale z Voldemortem talenty działają po dawnemu',()=>{const p=ready(['lifegift','animate'],'voldemort');p.combat!.intent='counter';p.hp=5;expect(battle(p,'focus').hp).toBe(10);expect(battle(p,'mend').combat!.focus).toBe(0)});
});
