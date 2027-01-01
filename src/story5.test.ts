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
import {fourth,fifth} from '../tests/questPlayer';
const NEW=QUESTS.filter(q=>q.start.year===5),side=NEW.filter(q=>q.size!=='chapter'),trips=(TRIPS as readonly Trip[]).filter(t=>t.year===5);
const FATES=['returned','named','together','owned'] as const,fresh=()=>createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});
const done=(ending:string)=>({step:null,choices:[],ending,started:1,day:2});
const hero=(at=0,fate:string='returned')=>{const p=fifth(fresh(),at);p.flags.push('crypt-open','knot-done');p.quests={ch4:done('watch'),ch6:done('hour'),ch7:done('hers'),ch8:done(fate)};return p};
/** Cały tekst roku, razem z wyprawami. */
const TEXT=[...NEW.flatMap(q=>[q.summary,...q.steps.flatMap(s=>[s.text,...(s.variants??[]).map(v=>v.text),...s.choices.flatMap(c=>[c.title,c.desc,c.result])]),...q.endings.map(e=>e.text)]),...trips.flatMap(t=>[...t.beats.flatMap(b=>[b.text,...Object.values(b.asides),...b.choices.flatMap(c=>[c.title,c.desc,c.result])]),...Object.values(t.endings).map(e=>e.text)])];
/** Słowa skierowane w cytatach do Dracona, Lucjusza, Hermiony i Narcyzy. */
const TO_OTHERS=['Wyrosłeś','byłeś','Osiwiałeś','dorosłeś','urodziłeś','Zapytałaś','Pisałeś','Płakałaś','znałaś'];
const refs=(c:Condition|undefined):string[]=>!c?[]:[...(c.quest?[c.quest.id]:[]),...(c.any??[]).flatMap(refs)];
describe('1.3 fabuła piątego roku: zakres',()=>{
 it('dwa rozdziały, trzynaście questów i cztery wyprawy w różnych miesiącach',()=>{const plot=(q:{id:string})=>!/^y\d-(way|house)-/.test(q.id);expect(NEW.filter(plot)).toHaveLength(15);expect(side.filter(plot)).toHaveLength(13);expect(trips).toHaveLength(4);expect(new Set(trips.map(t=>t.month)).size).toBe(4);expect(new Set(side.map(q=>q.start.monthFrom??0)).size).toBeGreaterThanOrEqual(7)});
 it('czwarty rok nie widzi żadnego z nich',()=>{const p=fourth(fresh(),9*WEEK);p.flags.push('knot-done');expect(questsWith(p,'available').filter(q=>q.start.year===5)).toEqual([])});
 it('rozdział IX jest pierwszy na liście po każdym zakończeniu rozdziału VIII',()=>{const first=FATES.map(f=>{const p=hero(0,f),s=questScene(p,questOf('ch9')!)!;expect(questStatus(p,questOf('ch9')!)).toBe('available');expect(questsHere(move(p,s.location)).offers[0].id).toBe('ch9');return s.id});expect(first).toEqual(['s1','s1','s1','s1'])});
 it('rozdział X otwiera się po każdym zakończeniu rozdziału IX, ale nie wcześniej niż w lutym',()=>{const ch10=questOf('ch10')!;for(const e of questOf('ch9')!.endings){const p=hero(5*WEEK);p.quests!.ch9=done(e.id);expect(questStatus(p,ch10)).toBe('available');p.time-=1;expect(questStatus(p,ch10)).not.toBe('available');expect(chapterStep(p)!.next).toMatch(/luty/)}expect(questStatus(hero(5*WEEK),ch10)).not.toBe('available')});
 it('scena czeka na miesiąc piątego roku, a nie czwartego',()=>{for(const q of NEW)for(const s of q.steps.filter(x=>x.monthFrom)){const p=hero(s.monthFrom!*WEEK-1);p.quests![q.id]={step:s.id,choices:[],started:1,day:1};p.location=s.location;expect(questBlocked(p,'q:'+q.id+':'+s.id+':'+s.choices.findIndex(c=>!c.need&&!c.spell)),s.id).toMatch(/Dalszy ciąg/);p.time++;expect(sceneLater(p,s),s.id).toBeNull()}});
 it('co najmniej siedem spraw pamięta poprzednie lata albo rozdziały',()=>{const n=NEW.filter(q=>[q.start,...(q.entries??[]).map(e=>e.when),...q.steps.flatMap(s=>[...(s.variants??[]).map(v=>v.when),...s.choices.map(c=>c.need)])].some(c=>refs(c).some(id=>id!==q.id)));expect(n.length).toBeGreaterThanOrEqual(7)});
 it('każdy czar piątego roku przydaje się w fabule, a zakazany nie jest nikomu dany',()=>{const used=new Set([...NEW.flatMap(q=>q.steps.flatMap(s=>s.choices.map(c=>c.spell))),...trips.flatMap(t=>t.beats.flatMap(b=>b.choices.map(c=>c.spell)))]);expect(SPELL_IDS.filter(k=>RULES[k].yearMin===5&&!FORBIDDEN.includes(k)&&!used.has(k))).toEqual([]);for(const k of FORBIDDEN)expect(used.has(k),k).toBe(false)});
 it('narracja nie zdradza płci gracza',()=>{expect(TEXT.flatMap(t=>[...t.matchAll(/(?<![\p{L}])[\p{L}]+(łeś|łaś|łbyś|łabyś)(?![\p{L}])/giu)].filter(m=>!TO_OTHERS.includes(m[0])).map(m=>t.slice(Math.max(0,m.index-40),m.index+30)))).toEqual([])});
 it('po umowie z sekretarzem Rady rozdział X zaczyna się inaczej, a zatrzymane imię wymaga protokołu',()=>{const p=hero(5*WEEK),ch10=questOf('ch10')!;p.quests!.ch9=done('hold');expect(questScene(p,ch10)!.id).toBe('s1-hold');p.quests!.ch9=done('lamp');expect(questScene(p,ch10)!.id).toBe('s1');const leash=ch10.steps.find(s=>s.id==='s6')!.choices.find(c=>c.next==='end:leash')!;expect(leash.need).toEqual({flagsAll:['q-ch10-leash']})});
 it('imię ciotki pada dopiero w rozdziale X, a pierwsze cztery lata milczą o niej',()=>{for(const q of QUESTS.filter(q=>q.id!=='ch10'))expect(JSON.stringify(q),q.id).not.toMatch(/Letycj/);for(const q of QUESTS.filter(q=>(q.start.year??1)<5))expect(JSON.stringify(q),q.id).not.toMatch(/Thrale|ciotk[aęi] Dracona|siostr[aęy] Lucjusza/)});
});
/** Pięć lat przez publiczne akcje. */
describe('1.3 fabuła mieści się w roku',()=>{
 it.each((Object.keys(HOUSES) as House[]).map((h,i)=>[h,(['learning','explorer'] as Pace[])[i%2]] as const))('dom %s, %s: oba rozdziały, nowe czary i wyprawy',(h,pace)=>{
  let four=playYear(h,pace).p;for(let n=2;n<5;n++)four=playYear(h,pace,{travel:true},undefined,four).p;const p:Player=playYear(h,pace,{travel:true},x=>expect(validateSave(x)).toBe(true),four).p;expect(yearOf(p)).toBe(5);
  expect(questRecord(p,'ch9')?.ending,'IX').toBeTruthy();expect(questRecord(p,'ch10')?.ending,'X').toBeTruthy();expect(chapterStep(p)).toEqual({title:'Rok V · Pełny gobelin',next:null});
  expect(SPELL_IDS.filter(k=>RULES[k].yearMin===5&&p.spells[k]!==undefined).length).toBeGreaterThanOrEqual(6);expect(trips.filter(t=>(travelOf(p).done as Record<string,unknown>)[t.id]).length).toBeGreaterThanOrEqual(3);
  expect(side.filter(q=>questRecord(p,q.id)?.step===null).length).toBeGreaterThanOrEqual(6)},90_000);
});
