import {readFileSync,readdirSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {act,battle,createPlayer,maxHP,maxMana,move,startCombat,train,validateSave,type Player} from './engine';
import {LOCATIONS,SPELLS,type Location,type SpellId} from './data';
import {DAY,WEEK,YEAR} from './calendar';
import {PRACTICAL_SETS,SUBJECT_IDS} from './curriculum';
import {emptySchool,optionKnown} from './education';
import {beginCombat,guided,moveBlocked,usableSpells} from './combat';
import {ENEMIES,ENEMY_IDS} from './enemies';
import {ENCOUNTERS,ENCOUNTER_IDS,encounterBlocked} from './encounters';
import {thinking} from './combatSim';
import {MENTOR_IDS} from './mentors';
import {QUESTS} from './quests';
import {TERM_IDS,termScene} from './secondTerm';
import {castSpell} from './testTools';
import {RULES,SPELL_IDS,discover,requirements,spellStage,studyBlocked,studyPlace} from './spellcraft';
import old1 from '../tests/fixtures/save-0.1.0-chapter1.json';
import old2 from '../tests/fixtures/save-0.2.0-chapter2.json';
import old3 from '../tests/fixtures/save-0.3.0-semester1.json';
import old4 from '../tests/fixtures/save-0.4.0.json';
const fresh=()=>createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});
const rested=(p:Player):Player=>({...p,hp:maxHP(p),mana:maxMana(p)});
/** Uczeń, który spełnia wszystko poza sesjami. */
function able(time=9*WEEK):Player{const p=act(fresh(),'welcome');p.time=time;p.level=9;p.school=emptySchool();for(const s of SUBJECT_IDS)p.school.subjects[s]={knowledge:100,practice:100,lessons:5,studies:0,drills:0};p.school.exams.practical.best=90;return p}
const master=(p:Player,k:SpellId)=>{for(const m of Object.keys(RULES[k].mastery))p.spells[m as SpellId]=100;return p};
const year1=SPELL_IDS.filter(k=>RULES[k].yearMin===1&&k!=='light');
describe('0.5 dane nauki zaklęć',()=>{
 it('każdy z 24 czarów ma komplet progów, a wymagane czary są łatwiejsze i dostępne wcześniej',()=>{expect(Object.keys(RULES).sort()).toEqual([...SPELL_IDS].sort());for(const k of SPELL_IDS){const r=RULES[k];expect(SUBJECT_IDS).toContain(r.subject);for(const n of [r.knowledge,r.practice])expect(n>=0&&n<=100).toBe(true);expect(r.sessions).toBeGreaterThanOrEqual(1);expect(r.lessons).toBeLessThanOrEqual(5);expect(r.monthFrom).toBeLessThanOrEqual(9);for(const [m,n] of Object.entries(r.mastery)){const x=RULES[m as SpellId];expect(n).toBeLessThanOrEqual(100);expect(x.yearMin*10+x.monthFrom).toBeLessThanOrEqual(r.yearMin*10+r.monthFrom)}}});
 it('łańcuch wymaganych czarów nie ma pętli',()=>{const walk=(k:SpellId,path:SpellId[])=>{expect(path).not.toContain(k);for(const m of Object.keys(RULES[k].mastery))walk(m as SpellId,[...path,k])};SPELL_IDS.forEach(k=>walk(k,[]))});
 it('tylko spellcraft.ts dopisuje nowe zaklęcie',()=>{for(const f of readdirSync('src').filter(f=>/\.tsx?$/.test(f)&&!f.includes('.test.')&&!['spellcraft.ts','combatSim.ts'].includes(f)))expect(readFileSync('src/'+f,'utf8'),f).not.toMatch(/\blearn\(|\.spells\s*=|Object\.assign\(\w+\.spells/)});
});
describe('0.5 droga: teoria, ćwiczenia, zaliczenie',()=>{
 it.each(year1)('%s wymaga każdego progu osobno, a sesje przypadają na różne dni',k=>{
  let p=master(able(),k);p.location=studyPlace(k);const r=RULES[k];delete p.spells[k];
  if(r.monthFrom)expect(act({...p,time:r.monthFrom*WEEK-1},'spell:'+k).time).toBe(r.monthFrom*WEEK-1);
  const weak=(f:(q:Player)=>void)=>{const q=structuredClone(p);f(q);return studyBlocked(q,k)};
  if(r.lessons)expect(weak(q=>{q.school!.subjects[r.subject].lessons=r.lessons-1})).toMatch(/lekcje/);if(r.knowledge)expect(weak(q=>{q.school!.subjects[r.subject].knowledge=r.knowledge-1})).toMatch(/wiedza/);
  for(let i=0;i<r.sessions;i++){expect(spellStage(p,k)).toBe('practice');const n=castSpell(rested(p),k);expect(n.time).toBe(p.time+1);expect(n.spells[k]).toBeUndefined();expect(validateSave(JSON.parse(JSON.stringify(n)))).toBe(true);if(i<r.sessions-1){expect(studyBlocked(rested(n),k)).toMatch(/jutro/);p={...n,time:p.time+DAY}}else p=n}
  expect(spellStage(p,k)).toBe('exam');p=rested(p);
  if(r.practice)expect(weak(q=>{q.school!.subjects[r.subject].practice=r.practice-1})).toMatch(/praktyka/);if(r.levelMin>1)expect(weak(q=>{q.level=r.levelMin-1})).toMatch(/poziom/);
  for(const [m,n] of Object.entries(r.mastery) as [SpellId,number][]){expect(weak(q=>{q.spells[m]=n-1})).toMatch(/opanowanie/);expect(weak(q=>{delete q.spells[m]})).toMatch(/opanowanie/)}
  expect(act({...p,location:'dorm'},'spell:'+k).spells[k]).toBeUndefined();const done=castSpell(p,k);expect(done.spells[k]).toBe(0);expect(done.time).toBe(p.time);expect(act(done,'spell:'+k)).toBe(done);
 });
 it('zaklęcia drugiego roku są uczciwie zablokowane nawet po końcu roku i przy pełnych progach',()=>{for(const k of ['expulso','veil'] as const){const p=master(able(3*YEAR),k);p.location=studyPlace(k);p.flags.push('dark-scholar','crypt-open');p.dark={knowledge:40,uses:0,trace:0,suspicion:0,day:0,inquiry:'none'};p.study={[k]:{sessions:RULES[k].sessions,day:1,found:true}};expect(studyBlocked(p,k)).toMatch(k==='veil'?/nie jest dostępne dla uczniów/:/drugiego roku/);expect(act(p,'spell:'+k)).toBe(p);expect(act(move(p,'crypt'),'dark:learn').spells[k]).toBeUndefined()}});
 it('odkrycie nie skraca drogi',()=>{const p=act(fresh(),'welcome');expect(discover(p,'mend','light')).toEqual(['mend']);expect(discover(p,'mend')).toEqual([]);expect(p.spells.mend).toBeUndefined();expect(spellStage(p,'mend')).toBe('theory');expect(requirements(p,'mend').filter(r=>r.ok)).toEqual([])});
});
describe('0.5 pierwszy dzień i obejścia',()=>{
 it('nowa postać zna tylko Lumos i dopiero po wprowadzeniu',()=>{const p=fresh();expect(p.spells).toEqual({});expect(act(p,'welcome').spells).toEqual({light:0})});
 it('żadna czynność pierwszego dnia, w żadnej kolejności lokacji, nie daje innego zaklęcia',()=>{
  const actions=['mira','dorian','search','open','report','keep','shadow','negotiate','lesson','utility-lesson','library-study','house-virtue','house-temptation','buy-book','buy-tonic','rest','drink','dark:read','dark:learn','dark:practice','school:wait',...SUBJECT_IDS.flatMap(s=>['school:lesson:'+s,'school:makeup:'+s,'school:study:'+s,'school:drill:'+s]),'school:answer:0','school:approach:practice',...SPELL_IDS.map(k=>'spell:'+k),...MENTOR_IDS.flatMap(m=>['talk','ask','task','train'].map(v=>'mentor:'+m+':'+v)),...ENCOUNTER_IDS.flatMap(e=>['0','1','help'].map(n=>'enc:'+e+':'+n)),...QUESTS.flatMap(q=>q.steps.flatMap(s=>s.choices.map((_,n)=>'q:'+q.id+':'+s.id+':'+n)))];
  for(let seed=0;seed<6;seed++){let p=act(fresh(),'welcome');for(let round=0;round<3;round++)for(const l of Object.keys(LOCATIONS) as Location[]){p=move(p,l);actions.forEach((_,i)=>{const a=actions[(i*(2*seed+1)+seed*37)%actions.length];if(p.time<DAY){const n=act(p,a);p=n.combat?{...n,combat:null}:n}for(const k of SPELL_IDS)p=train(p,k)});expect(Object.keys(p.spells)).toEqual(['light'])}}
 });
 it('import starego zapisu zachowuje poznane zaklęcia i ich opanowanie',()=>{for(const f of [old1,old2,old3,old4]){const p=structuredClone(f.player) as unknown as Player;expect(validateSave(p)).toBe(true);expect(p.study).toBeUndefined();const q=act({...p,combat:null,location:'dorm',...(p.school?{school:{...p.school,active:null}}:{})},'rest');expect(q.spells).toEqual(p.spells);for(const k of Object.keys(p.spells))expect(studyBlocked(q,k as SpellId)).toBe('Znasz to zaklęcie.')}});
 it('zapis z 0.4.0 zachowuje także Crucio i zaklęcia poznane bez ćwiczeń, a nowe czary idą już pełną drogą',()=>{const p=structuredClone(old4.player) as unknown as Player;expect(Object.keys(p.spells)).toEqual(expect.arrayContaining(['spark','ward','light','bind','veil','unlock','repair','levitate','silence','tickle']));expect(train(rested(move(p,'court')),'bind').spells.bind).toBe((p.spells.bind??0)+10);expect(studyBlocked(p,'accio')).toMatch(/Wymaga/)});
 it('uszkodzony postęp nauki jest odrzucany',()=>{const p=fresh(),bad=(study:unknown)=>validateSave({...p,study});expect(bad({mend:{sessions:1,day:3}})).toBe(true);for(const s of [[],null,{fake:{sessions:1,day:1}},{mend:{sessions:9,day:1}},{mend:{sessions:-1,day:1}},{mend:{sessions:1}},{mend:{sessions:1,day:1,found:'tak'}},{mend:null}])expect(bad(s)).toBe(false)});
});
describe('0.5 bez ślepych zaułków',()=>{
 it('pojedynki pod nadzorem dają Stupefy i Protego tylko na czas walki',()=>{for(const kind of ENEMY_IDS){const p=structuredClone(act(fresh(),'welcome'));beginCombat(p,kind);const ok=ENEMIES[kind].tier===1||kind==='shadow';expect(guided(p,'spark')).toBe(ok);expect(moveBlocked(p,'ward')===null).toBe(ok);expect(moveBlocked(p,'flame')).toBe('Nie znasz tego zaklęcia.')}
  let p=startCombat(move(act(fresh(),'welcome'),'court'),'duel');expect(usableSpells(p)).toEqual(['spark','ward','light']);p=battle(p,'spark');expect(p.spells).toEqual({light:0})});
 it('pierwszy pojedynek i Cień są do wygrania bez poznanych zaklęć bojowych',()=>{for(const kind of ['duel','shadow'] as const){let won=0;for(let i=0;i<20;i++){let p=act(fresh(),'welcome');p.name='P'+i;p=rested(p);beginCombat(p,kind);for(let t=0;p.combat&&t<80;t++)p=battle(p,thinking(p));won+=+(p.location!=='dorm')}expect(won,kind).toBeGreaterThanOrEqual(12)}});
 it('każde spotkanie, wydarzenie, rozdział i stacja egzaminu ma drogę bez zaklęć',()=>{
  for(const id of ENCOUNTER_IDS){const p=able();p.stage=10;p.flags.push('crypt-open','enc:echo:peace');if(id==='echo')p.flags.pop();p.location=ENCOUNTERS[id].location;expect(encounterBlocked(p,'enc:'+id+':help'),id).toBeNull();expect(encounterBlocked(p,'enc:'+id+':fight'),id).toMatch(/poznaj zaklęcie/);const q=act(p,'enc:'+id+':help');expect(q.flags).toContain('enc:'+id+':peace');expect(act(move(q,ENCOUNTERS[id].location),'enc:'+id+':help').time).toBe(q.time)}
  for(const id of TERM_IDS)expect(termScene(id)!.choices.some(c=>!c.spell&&!c.need),id).toBe(true);
  const p=act(fresh(),'welcome');for(const set of PRACTICAL_SETS)for(const s of set)expect(s.options.some(o=>optionKnown(p,o))).toBe(true);
  const crypt={...able(),stage:8,location:'crypt' as const};expect(act(crypt,'restore-register')).toBe(crypt);expect(act(crypt,'show-register').stage).toBe(9);
 });
 it('każdy czar ma opis i koszt mieszczący się w energii ucznia',()=>{for(const k of year1)expect(SPELLS[k].cost).toBeLessThanOrEqual(maxMana(fresh()))});
});
