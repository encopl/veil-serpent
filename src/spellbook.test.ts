import {expect,it} from 'vitest';
import {matches,plain} from './SpellBook';
import {SPELL_IDS} from './spellcraft';
it('szuka po nazwie, skutku i rodzaju, bez polskich znaków i wielkości liter',()=>{
 expect(plain('Żółć Łąki')).toBe('zolc laki');const found=(t:string)=>SPELL_IDS.filter(k=>matches(k,t));
 expect(found('')).toEqual(SPELL_IDS);expect(found('  STUPEFY ')).toEqual(['spark']);expect(found('leczenie').length).toBeGreaterThanOrEqual(5);expect(found('LECZENIE')).toEqual(found('leczenie'));expect(found('nic takiego')).toEqual([]);
});
