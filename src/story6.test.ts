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
import {fifth,sixth} from '../tests/questPlayer';
const NEW=QUESTS.filter(q=>q.start.year===6),side=NEW.filter(q=>q.size!=='chapter'),trips=(TRIPS as readonly Trip[]).filter(t=>t.year===6);
const FATES=['name','own','stitch','leash'] as const,fresh=()=>createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});
const done=(ending:string)=>({step:null,choices:[],ending,started:1,day:2});
const hero=(at=0,fate:string='name')=>{const p=sixth(fresh(),at);p.flags.push('crypt-open','knot-done');p.quests={ch4:done('watch'),ch6:done('hour'),ch8:done('returned'),ch9:done('lamp'),ch10:done(fate)};return p};
/** Cały tekst roku, razem z wyprawami. */
const TEXT=[...NEW.flatMap(q=>[q.summary,...q.steps.flatMap(s=>[s.text,...(s.variants??[]).map(v=>v.text),...s.choices.flatMap(c=>[c.title,c.desc,c.result])]),...q.endings.map(e=>e.text)]),...trips.flatMap(t=>[...t.beats.flatMap(b=>[b.text,...Object.values(b.asides),...b.choices.flatMap(c=>[c.title,c.desc,c.result])]),...Object.values(t.endings).map(e=>e.text)])];
/** Słowa skierowane w cytatach do Snape’a, Rhysa i Hermiony. */
const TO_OTHERS:string[]=['Zestarzałeś','powiedziałeś','Miałaś','zgubiłeś'];
const refs=(c:Condition|undefined):string[]=>!c?[]:[...(c.quest?[c.quest.id]:[]),...(c.any??[]).flatMap(refs)];
describe('1.4 fabuła szóstego roku: zakres',()=>{
 it('dwa rozdziały, czternaście questów i cztery wyprawy w różnych miesiącach',()=>{const plot=(q:{id:string})=>!/^y\d-(way|house)-/.test(q.id);expect(NEW.filter(plot)).toHaveLength(16);expect(side.filter(plot)).toHaveLength(14);expect(trips).toHaveLength(4);expect(new Set(trips.map(t=>t.month)).size).toBe(4);expect(new Set(side.map(q=>q.start.monthFrom??0)).size).toBeGreaterThanOrEqual(7)});
 it('piąty rok nie widzi żadnego z nich',()=>{const p=fifth(fresh(),9*WEEK);p.flags.push('knot-done');expect(questsWith(p,'available').filter(q=>q.start.year===6)).toEqual([])});
 it('rozdział XI jest pierwszy na liście po każdym zakończeniu rozdziału X',()=>{const first=FATES.map(f=>{const p=hero(0,f),s=questScene(p,questOf('ch11')!)!;expect(questStatus(p,questOf('ch11')!)).toBe('available');expect(questsHere(move(p,s.location)).offers[0].id).toBe('ch11');return s.id});expect(first).toEqual(['s1','s1','s1','s1'])});
 it('rozdział XII otwiera się po każdym zakończeniu rozdziału XI, ale nie wcześniej niż w lutym',()=>{const ch12=questOf('ch12')!;for(const e of questOf('ch11')!.endings){const p=hero(5*WEEK);p.quests!.ch11=done(e.id);expect(questStatus(p,ch12)).toBe('available');p.time-=1;expect(questStatus(p,ch12)).not.toBe('available');expect(chapterStep(p)!.next).toMatch(/luty/)}expect(questStatus(hero(5*WEEK),ch12)).not.toBe('available')});
 it('scena czeka na miesiąc szóstego roku, a nie piątego',()=>{for(const q of NEW)for(const s of q.steps.filter(x=>x.monthFrom)){const p=hero(s.monthFrom!*WEEK-1);p.quests![q.id]={step:s.id,choices:[],started:1,day:1};p.location=s.location;expect(questBlocked(p,'q:'+q.id+':'+s.id+':'+s.choices.findIndex(c=>!c.need&&!c.spell)),s.id).toMatch(/Dalszy ciąg/);p.time++;expect(sceneLater(p,s),s.id).toBeNull()}});
 it('co najmniej siedem spraw pamięta poprzednie lata albo rozdziały',()=>{const n=NEW.filter(q=>[q.start,...(q.entries??[]).map(e=>e.when),...q.steps.flatMap(s=>[...(s.variants??[]).map(v=>v.when),...s.choices.map(c=>c.need)])].some(c=>refs(c).some(id=>id!==q.id)));expect(n.length).toBeGreaterThanOrEqual(7)});
 it('każdy czar szóstego roku przydaje się w fabule, a zakazany nie jest nikomu dany',()=>{const used=new Set([...NEW.flatMap(q=>q.steps.flatMap(s=>s.choices.map(c=>c.spell))),...trips.flatMap(t=>t.beats.flatMap(b=>b.choices.map(c=>c.spell)))]);expect(SPELL_IDS.filter(k=>RULES[k].yearMin===6&&!FORBIDDEN.includes(k)&&!used.has(k))).toEqual([]);for(const k of FORBIDDEN)expect(used.has(k),k).toBe(false)});
 it('narracja nie zdradza płci gracza',()=>{expect(TEXT.flatMap(t=>[...t.matchAll(/(?<![\p{L}])[\p{L}]+(łeś|łaś|łbyś|łabyś)(?![\p{L}])/giu)].filter(m=>!TO_OTHERS.includes(m[0])).map(m=>t.slice(Math.max(0,m.index-40),m.index+30)))).toEqual([])});
 it('po przysłudze rozdział XII zaczyna się inaczej, a zapomnienie wymaga dwóch świadomych podpisów',()=>{const p=hero(5*WEEK),ch12=questOf('ch12')!;p.quests!.ch11=done('favour');expect(questScene(p,ch12)!.id).toBe('s1-favour');p.quests!.ch11=done('counted');expect(questScene(p,ch12)!.id).toBe('s1');const pick=(step:string,at:(c:{next?:string;effects?:{flags?:readonly string[]}})=>boolean)=>ch12.steps.find(s=>s.id===step)!.choices.find(at)!;expect(pick('s6',c=>!!c.effects?.flags?.includes('q-ch12-sold')).need).toEqual({flagsAll:['q-ch12-given']});expect(pick('s7',c=>c.next==='end:blank').need).toEqual({flagsAll:['q-ch12-sold']});for(const s of ch12.steps.filter(s=>s.id!=='s1-favour'))expect(s.choices.some(c=>c.effects?.flags?.includes('q-ch12-given')),s.id).toBe(false)});
 it('o Rhysie nie mówi nic, co dzieje się przed szóstym rokiem',()=>{for(const q of QUESTS.filter(q=>(q.start.year??1)<6))expect(JSON.stringify(q),q.id).not.toMatch(/Rhys|Pike/)});
});
/** Sześć lat przez publiczne akcje. */
describe('1.4 fabuła mieści się w roku',()=>{
 it.each((Object.keys(HOUSES) as House[]).map((h,i)=>[h,(['learning','explorer'] as Pace[])[i%2]] as const))('dom %s, %s: oba rozdziały, nowe czary i wyprawy',(h,pace)=>{
  let five=playYear(h,pace).p;for(let n=2;n<6;n++)five=playYear(h,pace,{travel:true},undefined,five).p;const p:Player=playYear(h,pace,{travel:true},x=>expect(validateSave(x)).toBe(true),five).p;expect(yearOf(p)).toBe(6);
  expect(questRecord(p,'ch11')?.ending,'XI').toBeTruthy();expect(questRecord(p,'ch12')?.ending,'XII').toBeTruthy();expect(chapterStep(p)).toEqual({title:'Rok VI · Policzone talerze',next:null});
  expect(SPELL_IDS.filter(k=>RULES[k].yearMin===6&&p.spells[k]!==undefined).length).toBeGreaterThanOrEqual(6);expect(trips.filter(t=>(travelOf(p).done as Record<string,unknown>)[t.id]).length).toBeGreaterThanOrEqual(3);
  expect(side.filter(q=>questRecord(p,q.id)?.step===null).length).toBeGreaterThanOrEqual(6)},120_000);
});
