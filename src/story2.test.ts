import {describe,expect,it} from 'vitest';
import {createPlayer,move,validateSave,type Player} from './engine';
import {HOUSES,type House} from './data';
import {WEEK} from './calendar';
import {playYear,type Pace} from './campaignSim';
import {chapterStep} from './chapters';
import {QUESTS,questBlocked,questOf,questRecord,questScene,questStatus,questsWith,sceneLater,type Condition} from './quests';
import {questsHere} from './questJournal';
import {FORBIDDEN,RULES,SPELL_IDS} from './spellcraft';
import {TRIPS,type Trip} from './trips';
import {travelOf} from './travel';
import {yearOf} from './year';
import {grown,second} from '../tests/questPlayer';
const NEW=QUESTS.filter(q=>q.start.year===2),side=NEW.filter(q=>q.size!=='chapter'),trips=(TRIPS as readonly Trip[]).filter(t=>t.year===2);
const hero=(at=0,flags:string[]=[])=>{const p=second(createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'}),at);p.flags.push('crypt-open','knot-done',...flags);return p};
/** Słowa, które padają w cytatach do kogoś innego niż gracz: do Harry’ego, do siostry i w liście Nicka. */
const TO_OTHERS=['Pisałaś','nauczyłeś','przeprosiłeś','wybrałeś'];
const refs=(c:Condition|undefined):string[]=>!c?[]:[...(c.quest?[c.quest.id]:[]),...(c.any??[]).flatMap(refs)];
describe('1.0 fabuła drugiego roku: zakres planu',()=>{
 it('dwa rozdziały, dwadzieścia jeden questów i cztery wyprawy w różnych miesiącach',()=>{expect(NEW).toHaveLength(23);expect(side).toHaveLength(21);expect(trips).toHaveLength(4);expect(new Set(trips.map(t=>t.month)).size).toBe(4);expect(new Set(side.map(q=>q.start.monthFrom??0)).size).toBeGreaterThanOrEqual(7)});
 it('pierwszy rok nie widzi żadnego z nich',()=>{const p=createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});p.stage=10;p.time=9*WEEK;expect(questsWith(p,'available').filter(q=>q.start.year===2)).toEqual([]);expect(chapterStep(p)).toBeNull()});
 it('każdy los klucza zaczyna rozdział III inaczej, a rozdział jest pierwszy na liście',()=>{const first=['knot-sealed','knot-shared','knot-kept'].map(f=>{const p=hero(0,[f]),s=questScene(p,questOf('ch3')!)!;expect(questsHere(move(p,s.location)).offers[0].id).toBe('ch3');return s.id});expect(new Set(first).size).toBe(3)});
 it('rozdział IV otwiera się po każdym zakończeniu rozdziału III, ale nie wcześniej niż w lutym',()=>{const ch4=questOf('ch4')!;for(const e of questOf('ch3')!.endings){const p=hero(5*WEEK);p.quests={ch3:{step:null,choices:[],ending:e.id,started:1,day:2}};expect(questStatus(p,ch4)).toBe('available');p.time-=1;expect(questStatus(p,ch4)).not.toBe('available');expect(chapterStep(p)!.next).toMatch(/luty/)}expect(questStatus(hero(5*WEEK),ch4)).not.toBe('available')});
 it('scena z późniejszego miesiąca czeka i mówi, na co',()=>{const q=questOf('ch3')!,s=q.steps.find(x=>x.monthFrom)!,p=hero(s.monthFrom!*WEEK-1);p.quests={ch3:{step:s.id,choices:[],started:1,day:1}};p.location=s.location;const a='q:ch3:'+s.id+':0';expect(sceneLater(p,s)).toMatch(/Dalszy ciąg/);expect(questBlocked(p,a)).toBe(sceneLater(p,s));p.time++;expect(sceneLater(p,s)).toBeNull();expect(chapterStep(p)!.next).toContain(s.title)});
 it('co najmniej dziesięć nowych spraw pamięta pierwszy rok albo rozdziały',()=>{const n=NEW.filter(q=>[...(q.entries??[]).map(e=>e.when),...q.steps.flatMap(s=>[...(s.variants??[]).map(v=>v.when),...s.choices.map(c=>c.need)])].some(c=>refs(c).length||!!c?.flagsAll||!!c?.flagsAny));expect(n.length).toBeGreaterThanOrEqual(10)});
 it('każdy czar drugiego roku przydaje się w fabule, a zakazany nie jest nikomu dany',()=>{const used=new Set([...NEW.flatMap(q=>q.steps.flatMap(s=>s.choices.map(c=>c.spell))),...trips.flatMap(t=>t.beats.flatMap(b=>b.choices.map(c=>c.spell)))]);expect(SPELL_IDS.filter(k=>RULES[k].yearMin===2&&!FORBIDDEN.includes(k)&&!used.has(k))).toEqual([]);for(const k of FORBIDDEN)expect(used.has(k),k).toBe(false)});
 it('narracja nie zdradza płci gracza',()=>{const text=[...NEW.flatMap(q=>[q.summary,...q.steps.flatMap(s=>[s.text,...(s.variants??[]).map(v=>v.text),...s.choices.map(c=>c.result)]),...q.endings.map(e=>e.text)]),...trips.flatMap(t=>[...t.beats.flatMap(b=>[b.text,...Object.values(b.asides),...b.choices.map(c=>c.result)]),...Object.values(t.endings).map(e=>e.text)])];const bad=text.flatMap(t=>[...t!.matchAll(/(?<![\p{L}])[\p{L}]+(łeś|łaś|łbyś|łabyś)(?![\p{L}])/giu)].filter(m=>!TO_OTHERS.includes(m[0])).map(m=>m[0]+': '+t!.slice(Math.max(0,m.index!-40),m.index!+30)));expect(bad).toEqual([])});
});
/** Dwa lata przez publiczne akcje. Każdy dom, dwa tempa, z wyjazdami. */
describe('1.0 fabuła mieści się w roku',()=>{
 it.each((Object.keys(HOUSES) as House[]).flatMap(h=>(['learning','explorer'] as Pace[]).map(x=>[h,x] as const)))('dom %s, %s: oba rozdziały, sześć nowych czarów i egzaminy',(h,pace)=>{
  const p:Player=playYear(h,pace,{travel:true},x=>expect(validateSave(x)).toBe(true),playYear(h,pace).p).p;expect(yearOf(p)).toBe(2);
  expect(questRecord(p,'ch3')?.ending,'III').toBeTruthy();expect(questRecord(p,'ch4')?.ending,'IV').toBeTruthy();expect(chapterStep(p)).toEqual({title:'Rok II · Po Obchodzie',next:null});
  expect(SPELL_IDS.filter(k=>RULES[k].yearMin===2&&p.spells[k]!==undefined).length).toBeGreaterThanOrEqual(6);expect(trips.filter(t=>(travelOf(p).done as Record<string,unknown>)[t.id]).length).toBe(4);
  expect(side.filter(q=>questRecord(p,q.id)?.step===null).length).toBeGreaterThanOrEqual(8)},40_000);
});
