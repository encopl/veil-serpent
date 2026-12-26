import {describe,expect,it} from 'vitest';
import {act,battle,createPlayer,maxHP,maxMana,move,validateSave,type Player} from './engine';
import {HOUSES,LOCATIONS,MORALS,NPCS,SPELLS,type House} from './data';
import {WEEK} from './calendar';
import {ENEMIES} from './enemies';
import {MENTOR_IDS,mentorOf} from './mentors';
import {PEOPLE} from './people';
import {schoolOf} from './education';
import {thinking} from './combatSim';
import {QUESTS,QUEST_XP,choiceVisible,meets,questBlocked,questOf,questRecord,questScene,questStatus,questsWith,sceneText,stepOf,type Condition,type Quest,type QuestEffects} from './quests';
import old1 from '../tests/fixtures/save-0.1.0-chapter1.json';
import old2 from '../tests/fixtures/save-0.2.0-chapter2.json';
import old3 from '../tests/fixtures/save-0.3.0-semester1.json';
const keysIn=(o:object,allowed:readonly string[])=>Object.keys(o).filter(k=>!allowed.includes(k));
const fresh=(house:House='aster')=>createPlayer({name:'Rowan Ashford',portrait:0,house,origin:'ordinary',wand:'ash',trait:'mind'});
const rested=(p:Player):Player=>({...p,hp:maxHP(p),mana:maxMana(p)});
/** Postać, która spełnia warunki startu questa niezależnie od pozostałych. */
function ready(q:Quest,spells=false):Player{
 const p=rested(fresh(q.start.house?.[0]??'aster'));p.stage=10;p.time=9*WEEK;p.flags.push('crypt-open');if(spells)p.spells.repair=40;
 const satisfy=(c:Condition)=>{p.flags.push(...(c.flagsAll??[]),...(c.flagsAny??[]).slice(0,1));if(c.quest)(p.quests??={})[c.quest.id]={step:null,choices:[],ending:c.quest.ending,started:1,day:1};if(c.any)satisfy(c.any[0])};
 satisfy(q.start);expect(meets(p,q.start)).toBe(true);return p;
}
const pick=(p:Player,q:Quest,n:number)=>{const s=questScene(p,q)!;return act(rested(move(p,s.location)),'q:'+q.id+':'+s.id+':'+n)};
describe('0.5 questy: dane',()=>{
 it('czterdzieści questów z unikalnymi identyfikatorami i znanymi osobami',()=>{expect(QUESTS).toHaveLength(40);expect(new Set(QUESTS.map(q=>q.id)).size).toBe(40);for(const q of QUESTS){expect(q.id).toMatch(/^[a-z0-9-]+$/);expect(PEOPLE).toHaveProperty(q.giver);expect(q.steps.length).toBeLessThanOrEqual(6)}});
 it('warunki, skutki, przejścia i zaklęcia używają tylko obsługiwanych pól',()=>{
  const cond=(c:Condition)=>{expect(keysIn(c,['stageMin','monthFrom','suspicionMin','house','flagsAll','flagsAny','quest','rel','any'])).toEqual([]);for(const h of c.house??[])expect(HOUSES).toHaveProperty(h);if(c.quest)expect(questOf(c.quest.id)?.endings.some(e=>e.id===c.quest!.ending)).toBe(true);for(const n of Object.keys(c.rel??{}))expect(NPCS).toHaveProperty(n);c.any?.forEach(cond)};
  const eff=(e:QuestEffects|undefined,quest:string)=>{if(!e)return;expect(keysIn(e,['flags','points','moral','rel','mentor'])).toEqual([]);expect(Math.abs(e.points??0)).toBeLessThanOrEqual(5);for(const f of e.flags??[])expect(f.startsWith('q-'+quest+'-')).toBe(true);for(const [k,v] of Object.entries(e.moral??{})){expect(MORALS).toHaveProperty(k);expect(Math.abs(v)).toBeLessThanOrEqual(3)}for(const [n,r] of Object.entries(e.rel??{})){expect(NPCS).toHaveProperty(n);expect(keysIn(r,['trust','respect','fear'])).toEqual([]);for(const v of Object.values(r))expect(Math.abs(v)).toBeLessThanOrEqual(3)}for(const m of Object.keys(e.mentor??{}))expect(MENTOR_IDS).toContain(m)};
  for(const q of QUESTS){
   cond(q.start);expect(stepOf(q,q.first)).toBeTruthy();expect(new Set(q.steps.map(s=>s.id)).size).toBe(q.steps.length);
   const target=(t:string)=>expect(t.startsWith('end:')?q.endings.some(e=>'end:'+e.id===t):!!stepOf(q,t)).toBe(true);
   for(const s of q.steps){expect(LOCATIONS).toHaveProperty(s.location);s.variants?.forEach(v=>cond(v.when));for(const c of s.choices){if(c.need)cond(c.need);eff(c.effects,q.id);if(c.spell)expect(SPELLS).toHaveProperty(c.spell);expect(!!c.next).toBe(!c.fight);if(c.fight){expect(ENEMIES).toHaveProperty(c.fight.enemy);target(c.fight.win);target(c.fight.lose)}else target(c.next!)}
    expect(s.choices.some(c=>!c.need&&!c.spell&&!c.fight)).toBe(true)}
   for(const e of q.endings)eff(e.effects,q.id);
  }
 });
 it('grafy nie mają cykli, a każda scena i każde zakończenie są osiągalne',()=>{for(const q of QUESTS){const seen=new Set<string>();const walk=(t:string,path:string[])=>{expect(path).not.toContain(t);seen.add(t);if(!t.startsWith('end:'))for(const c of stepOf(q,t)!.choices)for(const n of c.fight?[c.fight.win,c.fight.lose]:[c.next!])walk(n,[...path,t])};walk(q.first,[]);expect(seen.size).toBe(q.steps.length+q.endings.length)}});
});
describe('0.5 questy: rozgrywka',()=>{
 it.each(QUESTS.map(q=>[q.id,q] as const))('%s: każda droga prowadzi do zakończenia i jednej nagrody',(_,q)=>{
  const endings=new Set<string>(),variants=new Set<string>();let walked=0;
  const walk=(p:Player)=>{
   expect(validateSave(JSON.parse(JSON.stringify(p)))).toBe(true);const r=questRecord(p,q.id);
   if(r?.step===null){endings.add(r.ending!);walked++;for(const s of q.steps)s.choices.forEach((_c,n)=>expect(act(move(p,s.location),'q:'+q.id+':'+s.id+':'+n).quests).toEqual(p.quests));return}
   const s=questScene(p,q)!;variants.add(s.id+'|'+sceneText(p,s));
   s.choices.forEach((c,n)=>{if(!choiceVisible(p,c))return;const before=rested(move(p,s.location)),a='q:'+q.id+':'+s.id+':'+n,next=act(before,a);expect(next).not.toBe(before);
    if(c.fight){expect(next.combat?.encounter).toBe(a);let won=structuredClone(next);won.combat!.hp=1;won.hp=300;for(let i=0;won.combat&&i<60;i++)won=battle(won,thinking(won));expect(questRecord(won,q.id)!.step).toBe(c.fight.win);const fled=battle(next,'flee');expect(questRecord(fled,q.id)!.step).toBe(c.fight.lose);const down=structuredClone(next);down.hp=1;let lost=down;for(let i=0;lost.combat&&i<60;i++)lost=battle(lost,'focus');expect(questRecord(lost,q.id)!.step).toBe(c.fight.lose);walk(won);walk(lost);return}
    expect(next.time).toBe(before.time+1);expect(act(next,a)).toBe(next);walk(next)});
  };
  walk(ready(q,true));expect(endings.size).toBe(q.endings.length);expect(walked).toBeGreaterThanOrEqual(q.endings.length);
  for(const s of q.steps)for(const v of s.variants??[])if(!v.when.flagsAll?.every(f=>!q.steps.some(x=>x.choices.some(c=>!c.need&&c.effects?.flags?.includes(f)))))expect(variants).toContain(s.id+'|'+v.text);
 });
 it.each([['ash','secret','portrait'],['ash','amends','page'],['portrait','archive','armour'],['name','archive','memories'],['surname','boundary','shared'],['wound','self','diagnosis'],['duel','pause','reputation'],['privilege','fair','surname'],['seed','joint','plants']])('%s:%s otwiera dodatkową opcję w %s i zmienia następną scenę',(from,ending,to)=>{
  const q=questOf(to)!,p=ready(q),s=stepOf(q,q.first)!,n=s.choices.findIndex(c=>c.need);expect(n).toBeGreaterThanOrEqual(0);
  (p.quests??={})[from]={step:null,choices:[],ending:questOf(from)!.endings.find(e=>e.id!==ending)!.id,started:1,day:1};if(q.start.any||meets(p,q.start)){expect(choiceVisible(p,s.choices[n])).toBe(false);expect(pick(p,q,n).quests).toEqual(p.quests)}
  p.quests[from].ending=ending;const next=JSON.parse(JSON.stringify(pick(p,q,n))) as Player;expect(validateSave(next)).toBe(true);const scene=questScene(next,q)!;expect(sceneText(next,scene)).not.toBe(scene.text);
 });
 it('wymagania miejsca, zaklęcia i zajętej postaci mają powód',()=>{const q=questOf('ash')!,p=ready(q);expect(questBlocked(move(p,'court'),'q:ash:s1:1')).toMatch(/Biblioteka/);expect(questBlocked(move(p,'library'),'q:ash:s1:0')).toMatch(/Nie znasz/);expect(questBlocked(p,'q:ash:s2:0')).toMatch(/minęła/);expect(questBlocked(p,'q:nic:s1:0')).toBe('Nieznany wybór.');for(const a of ['q:','q:ash','q:ash:s1','q:ash:s1:9','q:ash:s1:x'])expect(act(p,a)).toBe(p)});
 it('nagroda trafia do księgi punktów i mentorów raz',()=>{const q=questOf('wound')!;let p=ready(q);while(questStatus(p,q)!=='finished'){const s=questScene(p,q)!,n=Math.max(0,s.choices.findIndex(c=>c.next==='end:team'));p=pick(p,q,n)}expect(questRecord(p,'wound')!.ending).toBe('team');expect(schoolOf(p).ledger['quest:wound']).toBe(3);expect(mentorOf(p,'rook').trust).toBe(1);expect(schoolOf(p).report!.lines.join(' ')).toContain(QUEST_XP.medium+' doświadczenia')});
 it('przed lutym katalog oferuje co najmniej 18 questów, a pierwszy dzień nie zalewa gracza',()=>{
  const early=new Set<string>();for(const house of Object.keys(HOUSES) as House[]){const p=fresh(house);expect(questsWith(p,'available')).toEqual([]);const q=act(p,'welcome');expect(questsWith(q,'available').length).toBeLessThanOrEqual(5);q.time=5*WEEK-1;q.stage=5;const list=questsWith(q,'available');expect(list.length).toBeGreaterThanOrEqual(18);list.forEach(x=>early.add(x.id))}
  expect(early.size).toBeGreaterThanOrEqual(23);
 });
 it('stare zapisy pozostają bez zmian i mogą zacząć questy',()=>{for(const f of [old1,old2,old3]){const p=structuredClone(f.player) as unknown as Player;expect(p.quests).toBeUndefined();expect(validateSave(p)).toBe(true);p.combat=null;if(p.school)p.school.active=null;if(p.stage>=1){const q=questsWith(p,'available')[0];expect(q).toBeTruthy();const n=questScene(p,q)!.choices.findIndex(c=>!c.need&&!c.spell);const next=pick(p,q,n);expect(next.quests![q.id]).toBeTruthy();expect(next.spells).toEqual(p.spells)}}});
 it('uszkodzony stan questa jest odrzucany, a nieznany quest zachowany',()=>{const p=fresh();const bad=(r:unknown)=>validateSave({...p,quests:r});const ok={step:null,choices:['s1:0'],ending:'amends',started:1,day:2};expect(bad({ash:ok})).toBe(true);expect(bad({przyszly:{...ok,ending:'x'}})).toBe(true);for(const r of [[],null,{ash:null},{ash:{...ok,ending:'zmyslone'}},{ash:{...ok,ending:undefined}},{ash:{...ok,step:'s1'}},{ash:{step:'s9',choices:[],started:1,day:1}},{ash:{...ok,day:0}},{ash:{...ok,choices:[1]}}])expect(bad(r)).toBe(false)});
});
