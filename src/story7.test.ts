import {describe,expect,it} from 'vitest';
import {createPlayer,move} from './engine';
import {WEEK} from './calendar';
import {chapterStep} from './chapters';
import {QUESTS,meets,questBlocked,questOf,questScene,questStatus,questsWith,sceneLater,type Condition} from './quests';
import {ALLIES,ALLY_IDS,isAlly,shadowOf} from './legacy';
import {questsHere} from './questJournal';
import {FORBIDDEN,RULES,SPELL_IDS} from './spellcraft';
import {TRIPS,type Trip} from './trips';
import {sixth,seventh} from '../tests/questPlayer';
const NEW=QUESTS.filter(q=>q.start.year===7),side=NEW.filter(q=>q.size!=='chapter'),trips=(TRIPS as readonly Trip[]).filter(t=>t.year===7);
const FATES=['chair','gate','letters','blank'] as const,fresh=()=>createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});
const done=(ending:string)=>({step:null,choices:[],ending,started:1,day:2});
const hero=(at=0,fate:string='chair')=>{const p=seventh(fresh(),at);p.flags.push('crypt-open','knot-done');p.quests={ch4:done('watch'),ch6:done('hour'),ch8:done('returned'),ch9:done('lamp'),ch10:done('name'),ch11:done('counted'),ch12:done(fate)};return p};
/** Cały tekst roku, razem z wyprawami. */
const TEXT=[...NEW.flatMap(q=>[q.summary,...q.steps.flatMap(s=>[s.text,...(s.variants??[]).map(v=>v.text),...s.choices.flatMap(c=>[c.title,c.desc,c.result])]),...q.endings.map(e=>e.text)]),...trips.flatMap(t=>[...t.beats.flatMap(b=>[b.text,...Object.values(b.asides),...b.choices.flatMap(c=>[c.title,c.desc,c.result])]),...Object.values(t.endings).map(e=>e.text)])];
/** Słowa skierowane w cytacie do Voldemorta. */
const TO_OTHERS:string[]=['zapytałeś'];
const refs=(c:Condition|undefined):string[]=>!c?[]:[...(c.quest?[c.quest.id]:[]),...(c.any??[]).flatMap(refs)];
describe('1.5 fabuła siódmego roku: zakres',()=>{
 it('dwa rozdziały, czternaście questów i cztery wyprawy w różnych miesiącach',()=>{expect(NEW).toHaveLength(16);expect(side).toHaveLength(14);expect(trips).toHaveLength(4);expect(new Set(trips.map(t=>t.month)).size).toBe(4);expect(new Set(side.map(q=>q.start.monthFrom??0)).size).toBeGreaterThanOrEqual(7)});
 it('szósty rok nie widzi żadnego z nich',()=>{const p=sixth(fresh(),9*WEEK);p.flags.push('knot-done');expect(questsWith(p,'available').filter(q=>q.start.year===7)).toEqual([])});
 it('rozdział XIII jest pierwszy na liście po każdym zakończeniu rozdziału XII',()=>{const first=FATES.map(f=>{const p=hero(0,f),s=questScene(p,questOf('ch13')!)!;expect(questStatus(p,questOf('ch13')!)).toBe('available');expect(questsHere(move(p,s.location)).offers[0].id).toBe('ch13');return s.id});expect(first).toEqual(['s1','s1','s1','s1'])});
 it('rozdział XIV otwiera się po każdym zakończeniu rozdziału XIII, ale nie wcześniej niż w lutym',()=>{const ch14=questOf('ch14')!;for(const e of questOf('ch13')!.endings){const p=hero(5*WEEK);p.quests!.ch13=done(e.id);expect(questStatus(p,ch14)).toBe('available');p.time-=1;expect(questStatus(p,ch14)).not.toBe('available');expect(chapterStep(p)!.next).toMatch(/luty/)}expect(questStatus(hero(5*WEEK),ch14)).not.toBe('available')});
 it('scena czeka na miesiąc siódmego roku, a nie szóstego',()=>{for(const q of NEW)for(const s of q.steps.filter(x=>x.monthFrom)){const p=hero(s.monthFrom!*WEEK-1);p.quests![q.id]={step:s.id,choices:[],started:1,day:1};p.location=s.location;expect(questBlocked(p,'q:'+q.id+':'+s.id+':'+s.choices.findIndex(c=>!c.need&&!c.spell)),s.id).toMatch(/Dalszy ciąg/);p.time++;expect(sceneLater(p,s),s.id).toBeNull()}});
 it('co najmniej siedem spraw pamięta poprzednie lata albo rozdziały',()=>{const n=NEW.filter(q=>[q.start,...(q.entries??[]).map(e=>e.when),...q.steps.flatMap(s=>[...(s.variants??[]).map(v=>v.when),...s.choices.map(c=>c.need)])].some(c=>refs(c).some(id=>id!==q.id)));expect(n.length).toBeGreaterThanOrEqual(7)});
 it('każdy czar siódmego roku przydaje się w fabule, a zakazany nie jest nikomu dany',()=>{const used=new Set([...NEW.flatMap(q=>q.steps.flatMap(s=>s.choices.map(c=>c.spell))),...trips.flatMap(t=>t.beats.flatMap(b=>b.choices.map(c=>c.spell)))]);expect(SPELL_IDS.filter(k=>RULES[k].yearMin===7&&!FORBIDDEN.includes(k)&&!used.has(k))).toEqual([]);for(const k of FORBIDDEN)expect(used.has(k),k).toBe(false)});
 it('narracja nie zdradza płci gracza',()=>{expect(TEXT.flatMap(t=>[...t.matchAll(/(?<![\p{L}])[\p{L}]+(łeś|łaś|łbyś|łabyś)(?![\p{L}])/giu)].filter(m=>!TO_OTHERS.includes(m[0])).map(m=>t.slice(Math.max(0,m.index-40),m.index+30)))).toEqual([])});
 it('każdy sojusznik ma quest, w którym można go pozyskać, a krzywdy z dawnych lat dają się naprawić',()=>{for(const id of ALLY_IDS){const q=questOf(ALLIES[id].quest)!;expect(q,id).toBeDefined();expect(JSON.stringify(q)).toContain('q-'+q.id+'-came')}
  for(const [ch,ending,quest,ally] of [['ch6','master','y7-voice','voice'],['ch10','leash','y7-aunt','aunt'],['ch12','blank','y7-rhys','rhys']] as const){const p=hero(9*WEEK);p.quests![ch]=done(ending);expect(isAlly(p,ally),ally).toBe(false);const before=shadowOf(p).length,q=questOf(quest)!;expect(questScene(p,q)!.variants?.some(v=>meets(p,v.when)),quest).toBe(true);expect(q.steps[0].choices.some(c=>c.need&&meets(p,c.need)&&c.next==='s-later'&&c.effects?.flags?.includes('q-'+quest+'-came')),quest).toBe(true);p.flags.push('q-'+quest+'-came');expect(isAlly(p,ally),ally+': sama rozmowa').toBe(false);expect(shadowOf(p).length).toBe(before);p.flags.push('q-'+quest+'-mend');expect(isAlly(p,ally),ally+': czyn').toBe(true);expect(shadowOf(p).length).toBe(before-1)}});
 it('finał zaczyna się inaczej po pakcie, a Voldemorta nie spotyka się przed ostatnim rozdziałem',()=>{const p=hero(5*WEEK),ch14=questOf('ch14')!;p.quests!.ch13=done('pact');expect(questScene(p,ch14)!.id).toBe('s1-pact');p.quests!.ch13=done('council');expect(questScene(p,ch14)!.id).toBe('s1');for(const q of QUESTS)if(q.id!=='ch14')expect(JSON.stringify(q),q.id).not.toContain('"enemy":"voldemort"');for(const q of QUESTS.filter(q=>(q.start.year??1)<7))expect(JSON.stringify(q),q.id).not.toMatch(/Voldemort|Riddle/)});
});
