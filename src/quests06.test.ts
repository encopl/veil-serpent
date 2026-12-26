import {describe,expect,it} from 'vitest';
import {createPlayer,type Player} from './engine';
import {WEEK} from './calendar';
import {QUESTS,choiceVisible,meets,questOf,type Condition,type Quest} from './quests';
import {contexts,grown,satisfy} from '../tests/questPlayer';
const NEW=QUESTS.filter(q=>q.id.startsWith('v6-'));
/** Powiązania zapisane w zleceniu 0.6.0: nowy quest i zakończenie starszego, które go zmienia. */
const LINKS:[string,string,string][]=[
 ['v6-corridor','clock','off'],['v6-whisper-books','book','permission'],['v6-stone','shoes','prevention'],['v6-guardian','armour','off'],['v6-guardian','armour','study'],
 ['v6-duel-reputation','duel','practice'],['v6-courage-limit','courage','voice'],['v6-fair-win','justice','facts'],['v6-fred-debt','prank','truth'],
];
const refs=(c:Condition|undefined):{id:string;ending:string}[]=>!c?[]:[...(c.quest?[c.quest]:[]),...(c.any??[]).flatMap(refs)];
const flagRefs=(c:Condition|undefined):string[]=>!c?[]:[...(c.flagsAll??[]),...(c.flagsAny??[]),...(c.any??[]).flatMap(flagRefs)];
const conditions=(q:Quest)=>[...(q.entries??[]).map(e=>e.when),...q.steps.flatMap(s=>[...(s.variants??[]).map(v=>v.when),...s.choices.flatMap(c=>c.need?[c.need]:[])])];
const base=(q:Quest):Player=>{const p=createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});p.stage=10;p.time=9*WEEK;p.flags.push('crypt-open');satisfy(p,q.start);return p};
describe('0.6 questy: powiązania',()=>{
 it.each(LINKS)('%s reaguje na %s/%s, a inne zakończenie nic nie otwiera',(id,old,ending)=>{
  const q=questOf(id)!,own=conditions(q).filter(c=>refs(c).some(r=>r.id===old&&r.ending===ending));expect(own.length).toBeGreaterThan(0);
  const expected=new Set(own.flatMap(refs).filter(r=>r.id===old).map(r=>r.ending)),other=questOf(old)!.endings.find(e=>!expected.has(e.id));
  for(const c of own){const p=base(q);satisfy(p,{quest:{id:old,ending}});expect(meets(p,c)).toBe(true);const without=base(q);expect(meets(without,c)).toBe(false);if(other){satisfy(without,{quest:{id:old,ending:other.id}});expect(meets(without,c)).toBe(false)}}
 });
 it('żaden nowy quest nie wymaga na starcie ukończenia innego ani konkretnego domu',()=>{for(const q of NEW){expect(q.start.house).toBeUndefined();expect(refs(q.start)).toEqual([]);expect(q.start.flagsAll).toBeUndefined()}});
 it('opcja, do której brakuje tylko rozwoju, jest widoczna, a zależna od przeszłości ukryta',()=>{let open=0,hidden=0;for(const q of NEW)for(const c of q.steps.flatMap(s=>s.choices)){if(!c.need)continue;const p=base(q),story=refs(c.need).length>0||flagRefs(c.need).length>0;if(story){if(!meets(p,c.need)){expect(choiceVisible(p,c)).toBe(false);hidden++}}else if(!c.need.moral&&!c.need.rel){expect(choiceVisible(p,c)).toBe(true);open++}}expect(open).toBeGreaterThan(0);expect(hidden).toBeGreaterThan(0)});
 it('każdy wariant opisuje inną sytuację, a nie powtarza tekst z dopiskiem',()=>{for(const q of NEW)for(const s of q.steps)for(const v of s.variants??[])expect(v.text.includes(s.text.slice(0,120))).toBe(false)});
 it('każdy stan questa ma co najmniej jedną opcję bez kosztu',()=>{for(const q of NEW)for(const p of contexts(q,grown(base(q))))for(const s of q.steps)expect(s.choices.some(c=>!c.need&&!c.spell&&!c.fight&&choiceVisible(p,c))).toBe(true)});
});
