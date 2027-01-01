import {describe,expect,it} from 'vitest';
import {compare,sameHero,shelf,takenBy} from './archive';
import {MIN_DECISIONS,PROFILES,PROFILE_IDS,decisions,profileOf,reactionTo} from './character';
import {REACTIONS} from './characterTexts';
import {createPlayer,validateSave,type Player} from './engine';
import type {House,Moral} from './data';
import {QUESTS,questOf} from './quests';
import {TERM_IDS,termScene} from './secondTerm';
import {TITLES,titlesOf} from './titles';
import {second,seventh} from '../tests/questPlayer';
const hero=(name='Rowan',house:House='aster')=>seventh(createPlayer({name,portrait:0,house,origin:'ordinary',wand:'ash',trait:'mind'}));
/** Ktoś, kto w każdej scenie szkolnej wybiera to, na czym mu zależy. */
function living(p:Player,love:Moral[],avoid:Moral[]=[]):Player{
 for(const id of TERM_IDS){const v=termScene(id)!.choices.map(c=>(c.effect.moral??[]).reduce((n,[m,x])=>n+(love.includes(m)?x:avoid.includes(m)?-x:0),0));p.flags.push('sc:'+id+':'+v.indexOf(Math.max(...v)))}return p;
}
const done=(ending:string,...choices:string[])=>({step:null,choices,ending,started:1,day:1});
describe('profil z decyzji',()=>{
 it.each([['idealist',['honesty','sacrifice'],['ambition']],['friend',['compassion','loyalty'],[]],['scholar',['honesty','ambition'],['sacrifice','loyalty']],['opportunist',['ambition','power','compassion'],[]],['guardian',['law','loyalty'],['compassion','sacrifice']],['conqueror',['power','ambition','cruelty'],['compassion']]] as [string,Moral[],Moral[]][])('%s: da się nim zostać, w każdym domu',(id,love,avoid)=>{for(const h of ['veyr','aster','thorn','sol'] as const){const v=profileOf(living(hero('Rowan',h),love,avoid))!;expect(v.id,h).toBe(id);expect(v.why).toHaveLength(3);expect(new Set(v.why.map(d=>d.from)).size).toBe(3)}});
 it('za mało decyzji: gra milczy',()=>{const p=second(hero());p.flags=[];expect(profileOf(p)).toBeNull();const q=living(hero(),['law']);q.flags=q.flags.slice(0,MIN_DECISIONS-1);expect(profileOf(q)).toBeNull()});
 it('ostatnie lata ważą więcej, więc profil może się zmienić',()=>{const p=hero();for(const id of TERM_IDS){const s=termScene(id)!,late=(s.year??1)>=6,want:Moral[]=late?['power','ambition']:['compassion','loyalty'],v=s.choices.map(c=>(c.effect.moral??[]).reduce((n,[m,x])=>n+(want.includes(m)?x:-x),0));p.flags.push('sc:'+id+':'+v.indexOf(Math.max(...v)))}
  const now=decisions(p);expect(now.length).toBeGreaterThan(100);const early=structuredClone(p);early.flags=early.flags.filter(f=>(termScene(f.split(':')[1])?.year??1)<6);expect(profileOf(early)!.id).toBe('friend');expect(profileOf(p)!.id).not.toBe('friend')});
 it('nie zmienia postaci i nie pojawia się w warunkach gry',()=>{const p=living(hero(),['law']),before=structuredClone(p);profileOf(p);titlesOf(p);expect(p).toEqual(before);expect(validateSave(structuredClone(p))).toBe(true)});
 it('36 reakcji: sześć scen po sześć profili, każda scena istnieje',()=>{
  expect(Object.keys(REACTIONS)).toHaveLength(6);const all:string[]=[];for(const [k,r] of Object.entries(REACTIONS)){const [q,s]=k.split('/');expect(questOf(q)!.start.year).toBeGreaterThanOrEqual(3);expect(questOf(q)!.steps.some(x=>x.id===s)).toBe(true);for(const id of PROFILE_IDS){expect(r.lines[id].length).toBeGreaterThan(90);all.push(r.lines[id])}}
  expect(new Set(all).size).toBe(36);expect(all.join(' ')).not.toMatch(/(ałeś|ałaś|iłeś|iłaś|yłeś|yłaś|łbyś|łabyś)/);
  const p=living(hero(),['compassion','loyalty']);expect(reactionTo(p,'ch13','s1')).toBe(REACTIONS['ch13/s1'].lines.friend);expect(reactionTo(p,'ch5','s1-open')).toBe(REACTIONS['ch5/s1'].lines.friend);expect(reactionTo(p,'ch13','s2-photo')).toBeNull();expect(Object.keys(PROFILES)).toHaveLength(7)});
});
describe('tytuły',()=>{
 it('24, bez powtórzeń, a nowa postać nie ma żadnego',()=>{expect(TITLES).toHaveLength(24);expect(new Set(TITLES.map(t=>t.id)).size).toBe(24);expect(titlesOf(createPlayer({name:'Nowa',portrait:0,house:'sol',origin:'ordinary',wand:'ash',trait:'mind'}))).toEqual([])});
 it('część się wyklucza',()=>{const ids=(p:Player)=>titlesOf(p).map(t=>t.id),p=hero();p.quests={ch14:done('dawn')};expect(ids(p)).toEqual(expect.arrayContaining(['unarmed','clean','few']));p.flags.push(...['tour-won','tour-won-2','tour-won-3','tour-won-4','tour-won-5'],'sc:y5-badge:3','dark-used');expect(ids(p)).toEqual(expect.arrayContaining(['duelist','prefect']));for(const x of ['unarmed','clean','nobadge'])expect(ids(p)).not.toContain(x)});
});
describe('archiwum',()=>{
 it('ukończone osobno, kopie przy swojej postaci, nic nie znika',()=>{
  const a=hero('Ada'),b=hero('Bo','sol'),copy={...structuredClone(a),id:'kopia',copy:true} as Player,lost={...hero('Ktoś'),copy:true} as Player;a.quests={ch14:done('dawn')};const s=shelf([a,b,copy,lost]);
  expect(s.finished).toEqual([a]);expect(s.active).toEqual([b,lost]);expect(s.copies.get(a.id)).toEqual([copy]);expect(sameHero(a,copy)).toBe(true);expect(s.finished.length+s.active.length+[...s.copies.values()].flat().length).toBe(4)});
 it('porównanie pokazuje różnice rok po roku i nie zdradza niewidzianych zakończeń',()=>{
  const q=QUESTS.find(x=>x.id==='ch6')!,a=hero('Ada'),b=hero('Bo','sol');a.quests={ch6:done('hour')};b.quests={ch6:done('master')};const y=compare(a,b);expect(y).toHaveLength(7);const d=y[2].list.find(x=>x.title===q.title)!;expect([d.a,d.b]).toEqual(['hour','master'].map(e=>q.endings.find(x=>x.id===e)!.title));
  const text=JSON.stringify(y);for(const e of q.endings.filter(x=>!['hour','master'].includes(x.id)))expect(text).not.toContain(e.title);expect(compare(a,a).every(x=>!x.list.length)).toBe(true)});
 it('znacznik poznaje te same wybory z questów i scen',()=>{const a=hero('Ada');a.quests={ch6:done('hour','s1:0')};a.flags.push('sc:y5-badge:3');expect(takenBy([a],'ch6/s1:0')).toEqual(['Ada']);expect(takenBy([a],'ch6/s1:1')).toEqual([]);expect(takenBy([a],'sc:y5-badge:3')).toEqual(['Ada']);expect(takenBy([],'ch6/s1:0')).toEqual([])});
});
