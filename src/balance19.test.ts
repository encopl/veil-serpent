import {describe,expect,it} from 'vitest';
import {battle,beginCombat,effective,fightAttrs,moveBlocked,pressure,validateCombat} from './combat';
import {createPlayer,maxMana} from './engine';
import {RHYTHM,rhythm,tournamentAct,validateTournament} from './tournament';
import {SECOND_TERM} from './education';
import {DAY,WEEK} from './calendar';
const hero=()=>{const p=createPlayer({name:'Test',portrait:0,house:'aster',origin:'ordinary',wand:'yew',trait:'mind'});Object.assign(p.attrs,{power:3,control:3,mind:3,resolve:3,empathy:3,perception:20});p.stage=2;p.location='court';p.time=SECOND_TERM*WEEK;return p};
describe('1.9.0: równowaga cech',()=>{
 it('najwyższa cecha wspiera pozostałe, ale nie zastępuje ich w pełni',()=>{const p=hero();beginCombat(p,'perrin');const a=fightAttrs(p,p.combat!);expect(a.perception).toBe(effective(20));expect(a.power).toBe(Math.floor(effective(20)*.8));expect(a.power).toBeLessThan(a.perception);expect(maxMana(p)).toBe(24+16*3)});
 it('walka z dawnego zapisu kończy się na dawnych cechach i energii',()=>{const p=hero();beginCombat(p,'perrin');delete p.combat!.lead;expect(fightAttrs(p,p.combat!).power).toBe(3);expect(maxMana(p)).toBe(24+9);expect(validateCombat(p.combat)).toBe(true)});
 it('Strażnik i Voldemort liczą cechy po dawnemu',()=>{const p=hero();beginCombat(p,'voldemort');expect(fightAttrs(p,p.combat!)).toEqual(p.attrs)});
 it('siła ciosów po dwudziestym stopniu rośnie wolniej i nigdy nie maleje',()=>{expect(pressure(20)).toBe(14);expect(pressure(28)).toBe(16);for(let t=1;t<=28;t++)expect(pressure(t)).toBeGreaterThanOrEqual(pressure(t-1))});
});
describe('1.9.0: rewanż w turnieju',()=>{
 it('po porażce znasz słabości rywala, a jego ciosy są słabsze, najwyżej trzy razy',()=>{
  let p=hero();p.level=20;expect(tournamentAct(p)).toBe(true);expect(p.combat!.known).toBeUndefined();const power=p.combat!.power!;
  for(let i=1;i<=5;i++){p.hp=1;while(p.combat){p.hp=1;p=battle(p,moveBlocked(p,'step')===null?'step':'focus')}p.time+=DAY*2;p.location='court';p.hp=20;expect(rhythm(p)).toBe(Math.min(3,i));expect(tournamentAct(p)).toBe(true);expect(p.combat!.known).toBe(true);expect(p.combat!.power).toBe(Math.max(0,power-RHYTHM*Math.min(3,i)))}
  expect(validateTournament(p.tournament)).toBe(true);expect(validateTournament({round:1,day:3})).toBe(true);expect(validateTournament({round:1,day:3,tries:-1})).toBe(false);
 });
});
