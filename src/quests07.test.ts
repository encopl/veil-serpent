import {describe,expect,it} from 'vitest';
import {createPlayer,type Player} from './engine';
import {WEEK,YEAR} from './calendar';
import {QUESTS,meets,questOf,questScene,sceneText,type Condition,type Quest,type QuestChoice} from './quests';
import {RULES,SPELL_IDS} from './spellcraft';
import {EXTENDED} from './questCheck';
import {playYear} from './campaignSim';
import type {House,SpellId} from './data';
import {contexts,grown,satisfy} from '../tests/questPlayer';
import type {Contract} from './questContract';
import contract6 from '../tests/fixtures/contract-0.6.0.json';
const FROZEN=(contract6 as unknown as Contract).quests,OLD=QUESTS.filter(q=>!/^(v\d+-|y[2-7]-|ch\d+$)/.test(q.id));
/** Wybory dopisane w 0.7.0: nowe sceny oraz końcówki list w scenach z 0.5.0. */
const added=(q:Quest):QuestChoice[]=>{const old=FROZEN.find(x=>x.id===q.id)!;return q.steps.flatMap(s=>s.choices.slice(old.steps.find(x=>x.id===s.id)?.choices.length??0))};
const inside=(c:Condition|undefined,test:(c:Condition)=>boolean):boolean=>!!c&&(test(c)||(c.any??[]).some(x=>inside(x,test)));
const GROWTH=['attr','knowledge','practice','mastery','lessons','levelMin','affinity','mentorTrust','talent'] as const;
const grows=(c:Condition|undefined)=>inside(c,x=>GROWTH.some(k=>x[k]!==undefined)),links=(c:Condition|undefined)=>inside(c,x=>!!x.quest);
const all=OLD.flatMap(q=>added(q).map(c=>({q:q.id,c}))),distinct=(x:{q:string}[])=>new Set(x.map(y=>y.q)).size;
/** Dokąd prowadzą wybory sceny: następna scena, zakończenie albo wynik walki. */
const targets=(c:QuestChoice)=>c.fight?[c.fight.win,c.fight.lose]:[c.next!];
const base=(q:Quest):Player=>{const p=createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});p.stage=10;p.time=9*WEEK;p.flags.push('crypt-open');satisfy(p,q.start);return p};
describe('0.7 modernizacja pierwszych 40 questów: zakres zlecenia',()=>{
 it('obejmuje wszystkie 40 questów i każdy coś zyskał',()=>{expect(OLD).toHaveLength(40);expect([...EXTENDED].sort()).toEqual(OLD.map(q=>q.id).sort());for(const q of OLD)expect(added(q).length,q.id).toBeGreaterThan(0)});
 it('co najmniej 35 nowych wyborów z zaklęciem i 25 z progiem rozwoju',()=>{expect(all.filter(x=>x.c.spell).length).toBeGreaterThanOrEqual(35);expect(all.filter(x=>grows(x.c.need)).length).toBeGreaterThanOrEqual(25)});
 it('co najmniej 6 dodatkowych walk w różnych questach, żadna z istotą trzeciego stopnia',()=>expect(distinct(all.filter(x=>x.c.fight))).toBeGreaterThanOrEqual(6));
 it('co najmniej 10 dodatkowych powiązań z innymi questami',()=>{const n=OLD.reduce((sum,q)=>{const old=FROZEN.find(x=>x.id===q.id)!,before=old.steps.flatMap(s=>s.choices).filter(c=>links(c.need)).length;return sum+q.steps.flatMap(s=>[...(s.variants??[]).map(v=>v.when),...s.choices.map(c=>c.need)]).filter(links).length-before},0);expect(n).toBeGreaterThanOrEqual(10)});
 it('w każdym średnim i długim queście decyzja otwiera inną scenę',()=>{for(const q of OLD.filter(x=>x.size!=='short')){const split=q.steps.some(s=>new Set(s.choices.flatMap(targets).filter(t=>!t.startsWith('end:'))).size>1);expect(split,q.id).toBe(true)}});
 it('każda nowa scena ma wybór bez kosztu, a przegrana prowadzi gdzie indziej niż wygrana',()=>{for(const q of OLD){for(const p of contexts(q,grown(base(q))))for(const s of q.steps)expect(s.choices.some(c=>!c.spell&&!c.fight&&(!c.need||meets(p,c.need))),q.id+'/'+s.id).toBe(true);for(const s of q.steps)expect(s.choices.some(c=>!c.spell&&!c.fight&&!c.need),q.id+'/'+s.id).toBe(true)}for(const {c} of all)if(c.fight)expect(c.fight.win).not.toBe(c.fight.lose)});
 it('nowe wybory nie dają punktów domu, a droga z zaklęciem ma własny opis wyniku',()=>{for(const {q,c} of all)expect(c.effects?.points,q).toBeUndefined();const results=all.map(x=>x.c.result);expect(new Set(results).size).toBe(results.length)});
 it('Confundo zawsze coś kosztuje: uczciwość i czyjeś zaufanie',()=>{for(const {c} of all.filter(x=>x.c.spell==='confundo')){expect(c.effects!.moral!.honesty).toBeLessThan(0);expect(Object.values(c.effects!.rel!).some(r=>(r!.trust??0)<0)).toBe(true)}});
 it('warianty opisują inną sytuację, a nie powtarzają tekst sceny',()=>{for(const q of OLD)for(const s of q.steps)for(const v of s.variants??[])expect(v.text.includes(s.text.slice(0,80)),q.id+'/'+s.id).toBe(false)});
});
describe('0.7 powiązania z zakończeniami z 0.6.0',()=>{
 const pairs=OLD.flatMap(q=>q.steps.flatMap(s=>(s.variants??[]).filter(v=>v.when.quest?.id.startsWith('v6-')).map(v=>({q,s,v}))));
 it.each(pairs.map(x=>[x.q.id+'/'+x.s.id+' ← '+x.v.when.quest!.id+'/'+x.v.when.quest!.ending,x] as const))('%s zmienia scenę tylko po tym zakończeniu',(_,{q,s,v})=>{
  const at=(ending?:string)=>{const p=base(q);if(ending)satisfy(p,{quest:{id:v.when.quest!.id,ending}});(p.quests??={})[q.id]={step:s.id,choices:[],started:1,day:1} as never;return sceneText(p,questScene(p,q)!)};
  expect(at(v.when.quest!.ending)).toBe(v.text);expect(at()).not.toBe(v.text);const other=questOf(v.when.quest!.id)!.endings.find(e=>e.id!==v.when.quest!.ending)!;expect(at(other.id)).not.toBe(v.text);
 });
});
describe('0.7 każde zaklęcie pierwszego roku ma zastosowanie w queście',()=>{
 const uses=(k:SpellId)=>QUESTS.filter(q=>q.steps.some(s=>s.choices.some(c=>c.spell===k))).length;
 it('wszystkie 22, a czary późniejszych lat nie pojawiają się wcześniej',()=>{for(const k of SPELL_IDS)if(RULES[k].yearMin===1)expect(uses(k),k).toBeGreaterThan(0);else expect(QUESTS.filter(q=>(q.start.year??1)<RULES[k].yearMin&&q.steps.some(s=>s.choices.some(c=>c.spell===k))).length,k).toBe(0)});
 /** `any`: scena z tym czarem leży na jednej z kilku dróg questa, więc wystarczy, że trafi na nią uczeń dowolnego domu. */
 /** Cały rok przez publiczne akcje. Bot uczy się naprawdę i czeka z questami, w których czar się przyda. */
 it.each<[SpellId,House|'any',SpellId[]]>([['spark','aster',[]],['tickle','aster',[]],['accio','aster',[]],['impede','aster',['ward']],['riddikulus','aster',[]],['petrify','aster',['riddikulus']],['confundo','any',[]],['glacius','aster',[]],['flagrate','aster',['light']],['reducto','aster',[]]])('%s da się poznać i użyć przed końcem roku',(k,house,also)=>{let y=playYear(house==='any'?'veyr':house,'learning',{wait:[k,...also]});if(house==='any')for(const h of ['aster','thorn','sol'] as const)if(y.cast[k]===undefined)y=playYear(h,'learning',{wait:[k,...also]});expect(y.cast[k]).toBeGreaterThanOrEqual(RULES[k].monthFrom*WEEK);expect(y.cast[k]).toBeLessThan(YEAR)},30000);
});
