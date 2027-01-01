import {describe,expect,it} from 'vitest';
import {HOUSES,type House} from './data';
import {SUBJECT_IDS} from './curriculum';
import {schoolOf} from './education';
import {validateSave,type Player} from './engine';
import {playYear,type Pace} from './campaignSim';
import {RULES,SPELL_IDS} from './spellcraft';
import {yearOf} from './year';
/** Dwa lata rozegrane wyłącznie przez publiczne akcje, każdy stan jest poprawnym zapisem. */
const both=(h:House,pace:Pace)=>playYear(h,pace,{},p=>expect(validateSave(p)).toBe(true),playYear(h,pace).p).p;
const learned=(p:Player)=>SPELL_IDS.filter(k=>RULES[k].yearMin===2&&p.spells[k]!==undefined).length;
describe('1.0 drugi rok bez wstrzykiwania stanu',()=>{
 it.each(Object.keys(HOUSES) as House[])('dom %s: ambitny gracz kończy program i poznaje co najmniej sześć nowych czarów',h=>{const p=both(h,'ambitious'),s=schoolOf(p);expect(yearOf(p)).toBe(2);expect(SUBJECT_IDS.reduce((n,k)=>n+s.subjects[k].lessons,0)).toBe(30);expect(s.exams.theory.best).toBeGreaterThanOrEqual(50);expect(s.exams.practical.best).toBeGreaterThanOrEqual(50);expect(s.cup).not.toBeNull();expect(learned(p)).toBeGreaterThanOrEqual(6);expect(p.spells.veil).toBeUndefined()},30000);
 it.each(Object.keys(HOUSES) as House[])('dom %s: spokojny gracz też kończy rok',h=>{const p=both(h,'calm');expect(schoolOf(p).cup).not.toBeNull();expect(schoolOf(p).exams.theory.best).toBeGreaterThanOrEqual(50)},30000);
});
