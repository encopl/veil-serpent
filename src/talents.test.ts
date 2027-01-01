import {finishTask} from './testTools';
import {ENEMIES} from './enemies';
import {readFileSync,readdirSync} from 'node:fs';
import {describe,it,expect} from 'vitest';
import {act,battle,createPlayer,maxHP,maxMana,move,startCombat,validateSave,type Player} from './engine';
import {HOUSES,type House,type SpellId} from './data';
import {MILESTONES,SPEC_IDS,affinity,earnedPoints} from './specializations';
import {COST,TALENTS,TALENT_IDS,freePoints,pathBlocked,spentPoints,treeOf,type TalentId} from './talents';
import {incoming,moveBlocked,type Intent} from './combat';
import {canLift,canNegotiate,canPick} from './engine';
import {blocked,drillMana,lessonMana,schoolOf,studyGain} from './education';
import {SUBJECTS} from './curriculum';
import {schoolStatus} from './school';
const ALL=['spark','ward','light','bind','mend','veil','unlock','repair','levitate','silence','dispel','flame'] as SpellId[];
const make=(house:House='sol')=>{const p=act(createPlayer({name:'Rowan Ashford',portrait:1,house,origin:'ordinary',wand:'ash',trait:'perception'}),'welcome');p.spells=Object.fromEntries(ALL.map(k=>[k,0]));return p};
const give=(p:Player,...t:TalentId[]):Player=>({...structuredClone(p),path:{talents:t}});
const duel=(intent:Intent='strike',...t:TalentId[])=>{const p=startCombat(move(give(make(),...t),'court'),'duel');p.combat!.intent=intent;p.combat!.hp=p.combat!.max=200;return p};
const dealt=(p:Player,k:Parameters<typeof battle>[1])=>200-(battle(p,k).combat?.hp??0);
const fixture=(f:string)=>JSON.parse(readFileSync('tests/fixtures/'+f,'utf8')).player as Player;

describe('0.4 specjalizacje',()=>{
 it('sześć ścieżek, w każdej pięć talentów na czterech stopniach',()=>{expect(TALENT_IDS.length).toBe(30);for(const s of SPEC_IDS){expect(treeOf(s).length).toBe(5);expect(new Set(treeOf(s).map(t=>TALENTS[t].tier)).size).toBe(4)}});
 it('dom nie zmienia biegłości przy tych samych cechach i czynach',()=>{const p=make();for(const s of SPEC_IDS)expect(new Set((Object.keys(HOUSES) as House[]).map(h=>affinity({...p,house:h},s))).size).toBe(1)});
 it('rośnie dzięki działaniom, a nie wyborowi',()=>{
  const p=make(),q=structuredClone(p);q.spells.mend=100;q.flags.push('peaceful');q.morals.compassion=8;expect(affinity(q,'healer')).toBeGreaterThan(affinity(p,'healer')+30);expect(affinity(q,'duelist')).toBe(affinity(p,'duelist'));
  const d=structuredClone(p);d.morals.power=8;d.morals.ambition=6;d.flags.push('chapter2-secret');expect(affinity(d,'dark')).toBeGreaterThanOrEqual(25);
 });
 it('jednego roku nie starcza na opanowanie wszystkiego',()=>{const total=TALENT_IDS.reduce((n,t)=>n+COST[TALENTS[t].tier],0);const until=(y:number)=>MILESTONES.filter(m=>(m.year??1)<=y).reduce((n,m)=>n+m.points,0);expect(until(1)).toBeLessThan(total*.4);expect(until(2)).toBeLessThan(total/2);expect(until(3)).toBeLessThan(total*.6)});
});
describe('0.4 punkty talentów',()=>{
 it('stare zapisy dostają skończoną liczbę punktów za realne osiągnięcia',()=>{
  expect(earnedPoints(fixture('save-0.1.0-chapter1.json'))).toBe(2);expect(earnedPoints(fixture('save-0.2.0-chapter2.json'))).toBe(5);expect(earnedPoints(fixture('save-0.3.0-semester1.json'))).toBeLessThanOrEqual(MILESTONES.length);
 });
 it('trening i odpoczynek nie dają punktów',()=>{let p=move(make(),'court');const n=earnedPoints(p);for(let i=0;i<20;i++){p={...p,mana:maxMana(p)};p.location='dorm';p=act(p,'rest')}expect(earnedPoints(p)).toBe(n)});
 it('pilnuje biegłości, kolejności, wykluczeń i kosztu',()=>{
  let p={...make(),level:8};expect(pathBlocked(p,'path:learn:soothing')).toContain('biegłości');p.spells.mend=100;p.flags.push('peaceful','chapter2-friend');p.morals.compassion=10;
  expect(pathBlocked(p,'path:learn:cleanse')).toContain('poprzedniego');for(const t of ['soothing','cleanse','peacemaker']){const q=act(p,'path:learn:'+t);expect(q).not.toBe(p);p=q}
  expect(act(p,'path:learn:soothing')).toBe(p);expect(pathBlocked(p,'path:learn:field-medic')).toContain('Wyklucza');expect(spentPoints(p)).toBe(4);
  expect(freePoints(p)).toBe(earnedPoints(p)-4);const poor={...structuredClone(p),level:1,stage:1};expect(pathBlocked(poor,'path:learn:lifegift')).toContain('Brakuje punktów');expect(validateSave(p)).toBe(true);
 });
 it('reset zwraca punkty za opłatą i niczego nie duplikuje',()=>{const p=move(give({...make(),level:5},'soothing'),'dorm');const q=act(p,'path:reset');expect(freePoints(q)).toBe(earnedPoints(p));expect(q.coins).toBe(p.coins-10);expect(q.time).toBe(p.time+2);expect(act(q,'path:reset')).toBe(q)});
 it('odrzuca nieznane, powtórzone i wykluczające się talenty w zapisie',()=>{const p=make();expect(validateSave(give(p,'reflect'))).toBe(true);for(const t of [['fake'],['reflect','reflect'],['reflect','guardian']])expect(validateSave({...p,path:{talents:t}})).toBe(false)});
});
describe('0.4 każdy talent działa',()=>{
 const lose=(p:Player,k:Parameters<typeof battle>[1])=>p.hp-battle(p,k).hp;
 const checks:Record<TalentId,()=>void>={
  'first-move':()=>{expect(incoming(duel('charge','first-move'))).toBeLessThan(incoming(duel('charge')));const p=battle(duel('strike','first-move'),'ward');p.combat!.intent='strike';expect(incoming(p)).toBe(incoming(duel('strike')))},
  riposte:()=>expect(battle(duel('charge','riposte'),'bind').mana).toBe(battle(duel('charge'),'bind').mana+4),
  breaker:()=>expect(dealt(duel('guard','breaker'),'spark')).toBeGreaterThan(dealt(duel('guard'),'spark')),
  rhythm:()=>{const seq=(...t:TalentId[])=>{const p=battle(duel('strike',...t),'spark');p.combat!.intent='strike';const h=p.combat!.hp;return h-battle(p,'silence').combat!.hp};expect(seq('rhythm')).toBeGreaterThanOrEqual(seq()+3)},
  initiative:()=>{const seq=(...t:TalentId[])=>{const p=battle(duel('charge',...t),'bind');p.combat!.intent='strike';const h=p.combat!.hp;return h-battle(p,'spark').combat!.hp};expect(seq('initiative')).toBeGreaterThan(seq()*1.5)},
  bulwark:()=>expect(battle(duel('strike','bulwark'),'ward').combat!.carry).toBeGreaterThan(battle(duel('strike'),'ward').combat!.carry!),
  'steady-guard':()=>expect(lose(duel('charge','steady-guard'),'focus')).toBeLessThan(lose(duel('charge'),'focus')),
  reflect:()=>expect(dealt(duel('strike','reflect'),'ward')).toBe(6),
  guardian:()=>{const f=(...t:TalentId[])=>{let p=give(make(),...t);p=act(p,'school:wait:potions');p=act(move(p,SUBJECTS.potions.location),'school:lesson:potions');p=finishTask(act(act(p,'school:answer:2'),'school:approach:help'));return schoolStatus(p).housePoints};expect(f('guardian')).toBeGreaterThan(f())},
  unbroken:()=>{const p=duel('charge','unbroken');p.hp=1;const q=battle(p,'spark');expect(q.hp).toBe(1);expect(q.combat).not.toBeNull();q.combat!.intent='charge';expect(battle(q,'spark').combat).toBeNull()},
  soothing:()=>{const p={...give(make(),'soothing'),hp:5};expect(act(p,'path:mend').hp).toBeGreaterThan(20);expect(act({...p,path:undefined},'path:mend').hp).toBe(5)},
  cleanse:()=>{const h=(...t:TalentId[])=>battle({...duel('charge',...t),hp:20},'mend').hp;expect(h('cleanse')).toBeGreaterThan(h())},
  peacemaker:()=>{const p={...make(),stage:4};p.attrs.mind=3;expect(canNegotiate(p)).toBe(false);expect(canNegotiate(give(p,'peacemaker'))).toBe(true)},
  'field-medic':()=>{const f=(...t:TalentId[])=>act({...give(make(),...t),hp:1},'drink').hp;expect(f('field-medic')).toBe(f()+18)},
  lifegift:()=>{const f=(...t:TalentId[])=>battle({...duel('strike',...t),hp:20},'focus').hp;expect(f('lifegift')).toBe(f()+8)},
  'matter-sense':()=>{expect(lessonMana(give(make(),'matter-sense'))).toBe(0);expect(drillMana(give(make(),'matter-sense'))).toBe(0)},
  animate:()=>{expect(moveBlocked(duel(),'levitate')).not.toBeNull();expect(dealt(duel('guard','animate'),'levitate')).toBeGreaterThan(5)},
  barrier:()=>{expect(moveBlocked(duel(),'repair')).not.toBeNull();const p=duel('charge','barrier');expect(lose(p,'repair')).toBe(0);expect(moveBlocked(battle(p,'repair'),'repair')).toContain('Wykorzystano')},
  makeshift:()=>{const p={...make(),mana:0};expect(canPick(p)||canLift(p)).toBe(false);expect(canPick(give(p,'makeshift'))&&canLift(give(p,'makeshift'))).toBe(true)},
  'grand-change':()=>expect(lose(duel('charge','grand-change'),'levitate')).toBe(0),
  insight:()=>expect(dealt(duel('strike','insight'),'silence')).toBeGreaterThanOrEqual(dealt(duel('strike'),'silence')),
  'quick-notes':()=>{expect(studyGain(give(make(),'quick-notes'),0)).toBe(10);expect(studyGain(give(make(),'quick-notes'),9)).toBe(3)},
  'old-runes':()=>{const p=move(give(make(),'old-runes'),'library'),q=act(p,'path:runes');expect(q.flags).toContain('runes-read');expect(act(q,'path:runes')).toBe(q);expect(act({...p,path:undefined},'path:runes').flags).not.toContain('runes-read')},
  lecturer:()=>{const p=give({...make(),school:{...schoolOf(make()),active:{kind:'exam',exam:'theory',set:0,answers:[]}}},'lecturer');expect([0,1,2].filter(i=>blocked(p,'school:answer:'+i)).length).toBe(1)},
  synthesis:()=>{const p=duel('strike','synthesis'),q=battle(p,'spark');expect(q.mana).toBe(p.mana);expect(battle(q,'spark').mana).toBe(q.mana-5)},
  menace:()=>{const p=duel('charge','menace');expect(lose(p,'menace')).toBe(0);expect(moveBlocked(battle(p,'menace'),'menace')).toContain('Wykorzystano')},
  'blood-price':()=>{const p={...duel('guard','blood-price'),mana:3};expect(battle(p,'spark').hp).toBeLessThan(p.hp-3);expect(moveBlocked({...duel(),mana:3},'spark')).toContain('Brakuje')},
  drain:()=>{const f=(...t:TalentId[])=>battle({...duel('strike',...t),hp:20},'spark').hp;expect(f('drain')).toBeGreaterThan(f())},
  'covered-tracks':()=>{const f=(...t:TalentId[])=>{const p=duel('strike',...t);p.combat!.kind='shadow';const q=battle(p,'veil');expect(q.flags).toContain('dark-used');return q.rels.warden.trust};expect(f('covered-tracks')).toBe(f()+1)},
  dread:()=>{const q=battle(duel('charge','menace','dread'),'menace');q.combat!.intent='charge';expect(incoming(q)).toBe(Math.floor(ENEMIES.duel.charge/2))}
 };
 it.each(TALENT_IDS)('%s',id=>checks[id]());
});
describe('0.4 zgodność z 0.3.0',()=>{
 it.each(readdirSync('tests/fixtures').filter(f=>f.startsWith('save-0.')))('%s wczytuje się bez zmian i bez talentów',f=>{const p=fixture(f);expect(validateSave(p)).toBe(true);expect(p.path).toBeUndefined();expect(validateSave(JSON.parse(JSON.stringify(p)))).toBe(true)});
 it('wznawia przerwaną walkę, lekcję i egzamin z 0.3.0',()=>{
  const d=fixture('save-0.3.0-mid-duel.json');expect(battle(d,'focus')).not.toBe(d);expect(validateSave(battle(d,'focus'))).toBe(true);
  let l=fixture('save-0.3.0-mid-lesson.json');l=act(act(l,'school:answer:0'),'school:approach:solo');expect(schoolOf(l).active).toBeNull();
  let e=fixture('save-0.3.0-mid-exam.json');for(let i=0;i<3;i++)e=act(e,'school:answer:0');expect(schoolOf(e).exams.theory.attempts).toBe(1);
 });
 it('wyleczenie nie przekracza maksimum',()=>{const p={...give(make(),'soothing'),hp:maxHP(make())-1};expect(act(p,'path:mend').hp).toBe(maxHP(p))});
});
