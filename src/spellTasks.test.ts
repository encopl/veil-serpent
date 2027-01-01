import {describe,expect,it} from 'vitest';
import {act,createPlayer,maxMana,validateSave,type Player} from './engine';
import {SPELLS,type SpellId} from './data';
import {DAY,WEEK} from './calendar';
import {SUBJECTS,SUBJECT_IDS} from './curriculum';
import {CYCLE,blocked,current,emptySchool,lessonNow,programBlocked,repeatQuestion,schoolOf,type ActiveRepeat} from './education';
import {FORBIDDEN,RULES,SPELL_IDS,sessionGoal,spellNeed,spellStage,studyBlocked,studyOf,studyPlace} from './spellcraft';
import {PATHS,SPELL_AIMS,sessionDrill,trialDrills,type Drill} from './spellTasks';
import {castSpell,repeatOnce} from './testTools';
const all:Drill[]=[...Object.values(PATHS).flatMap(p=>p.steps.flatMap(s=>s.drills)),...Object.values(SPELL_AIMS).map(s=>s.drill)];
const taught=SPELL_IDS.filter(k=>!FORBIDDEN.includes(k)&&k!=='light');
/** Uczeń pierwszego roku, który spełnia progi, stoi we właściwym miejscu i ma pełną energię. */
function ready(k:SpellId,sessions=0):Player{
 const p=act(createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'}),'welcome');p.time=9*WEEK+DAY;p.level=9;p.school=emptySchool();
 for(const s of SUBJECT_IDS)p.school.subjects[s]={knowledge:70,practice:60,lessons:5,studies:0,drills:0};p.school.exams.practical.best=90;for(const m of Object.keys(RULES[k].mastery))p.spells[m as SpellId]=100;
 p.location=studyPlace(k);p.mana=maxMana(p);if(sessions)p.study={[k]:{sessions,day:1}};return p}
const json=(p:Player)=>JSON.parse(JSON.stringify(p)) as Player;
describe('1.7 treść ćwiczeń zaklęć',()=>{
 it('sześć ścieżek, a każde zaklęcie ma własny cel i własny sprawdzian',()=>{
  expect(Object.keys(PATHS)).toHaveLength(6);expect(Object.keys(SPELL_AIMS).sort()).toEqual([...SPELL_IDS].sort());
  expect(new Set(Object.values(SPELL_AIMS).map(s=>s.aim)).size).toBe(SPELL_IDS.length);expect(new Set(all.map(d=>d.text)).size).toBe(all.length);
  for(const id of Object.keys(PATHS))expect(SPELL_IDS.filter(k=>SPELL_AIMS[k].path===id).length,id).toBeGreaterThanOrEqual(7);
 });
 it('odpowiedzi są różne, a najdłuższa bywa poprawna najwyżej w 40% pytań',()=>{
  for(const d of all)expect(new Set(d.options).size,d.text).toBe(3);
  const longest=all.filter(d=>d.options[0].length>Math.max(d.options[1].length,d.options[2].length)).length;expect(longest/all.length).toBeLessThanOrEqual(.4);
 });
 it('nie zakłada płci postaci',()=>{for(const d of all)for(const t of [d.text,d.why,...d.options])expect(t).not.toMatch(/\p{L}+(łeś|łaś)(?!\p{L})/u)});
 it('kolejne ćwiczenia różnią się od siebie, a próby na zaliczeniu nie powtarzają się w jednym podejściu',()=>{for(const k of taught){const n=RULES[k].sessions,s=Array.from({length:n},(_,i)=>sessionDrill(k,i,n).text);expect(new Set(s).size,k).toBe(n);expect(new Set(s.map((_,i)=>sessionGoal(k,i))).size).toBe(n);for(let t=0;t<8;t++){const x=trialDrills(k,t);expect(new Set(x.map(d=>d.text)).size).toBe(3);expect(x.map(d=>d.text)).not.toEqual(trialDrills(k,t+1).map(d=>d.text))}}});
});
describe('1.7 ćwiczenia i zaliczenie',()=>{
 it('dobra decyzja daje praktykę +3, słaba +1, a sesja, pora i energia liczą się tak samo',()=>{
  const p=ready('repair'),s=RULES.repair.subject;for(const [slips,gain] of [[0,3],[1,1]] as const){const q=castSpell(p,'repair',slips);expect(q.school!.subjects[s].practice-60).toBe(gain);expect(studyOf(q,'repair').sessions).toBe(1);expect(q.time-p.time).toBe(1);expect(p.mana-q.mana).toBe(SPELLS.repair.cost);expect(q.spells.repair).toBeUndefined();expect(studyBlocked(q,'repair')).toMatch(/jutro/)}
 });
 it('trwające ćwiczenia przetrwają zapis, blokują resztę i nie dają się wyklikać dwa razy',()=>{
  const q=json(act(ready('repair'),'spell:repair'));expect(validateSave(q)).toBe(true);expect(q.time).toBe(ready('repair').time);for(const a of ['rest','school:wait','spell:repair','spell:levitate','school:study:charms'])expect(act(q,a),a).toBe(q);
  const done=act(q,'school:answer:0');expect(done.school!.active).toBeNull();expect(act(done,'school:answer:0')).toBe(done);
 });
 it.each([0,1])('zaliczenie wychodzi przy %i nieudanych próbach i nie zajmuje pory',slips=>{const p=ready('repair',RULES.repair.sessions),q=castSpell(p,'repair',slips);expect(q.spells.repair).toBe(0);expect(q.time).toBe(p.time)});
 it.each(taught.filter(k=>RULES[k].yearMin===1))('%s: oblane zaliczenie wraca następnego dnia i niczego nie zabiera',k=>{
  const p=ready(k,RULES[k].sessions),q=castSpell(p,k,2);expect(q.spells[k]).toBeUndefined();expect(studyOf(q,k)).toMatchObject({sessions:RULES[k].sessions,tries:1});expect(q.xp).toBe(p.xp);expect(q.school!.subjects).toEqual(p.school!.subjects);expect(validateSave(json(q))).toBe(true);
  expect(studyBlocked({...q,mana:maxMana(q)},k)).toMatch(/jutro/);const next={...q,time:q.time+DAY,mana:maxMana(q)};expect(studyBlocked(next,k)).toBeNull();expect(castSpell(next,k).spells[k]).toBe(0);
 });
 it('w trakcie zaliczenia nie widać wyniku prób',()=>{let p=act(ready('repair',RULES.repair.sessions),'spell:repair');p=act(act(p,'school:answer:1'),'school:answer:0');expect(p.school!.report).toBeNull();expect((p.school!.active as {picks:number[]}).picks).toEqual([1,0])});
 it('zapis z niepasującym zadaniem jest odrzucany',()=>{const p=ready('repair'),bad=(active:unknown)=>validateSave({...p,school:{...p.school!,active}});expect(bad({kind:'spell',spell:'repair',trial:false,picks:[]})).toBe(true);for(const a of [{kind:'spell',spell:'repair',trial:true,picks:[]},{kind:'spell',spell:'repair',trial:false,picks:[0]},{kind:'spell',spell:'brak',trial:false,picks:[]},{kind:'spell',spell:'veil',trial:false,picks:[]},{kind:'spell',spell:'light',trial:false,picks:[]},{kind:'spell',spell:'repair',trial:false}])expect(bad(a),JSON.stringify(a)).toBe(false);expect(validateSave({...p,study:{repair:{sessions:1,day:1,tries:-1}}})).toBe(false)});
 it('zapis sprzed 1.7.0 bez nowych pól działa dalej',()=>{const p=ready('repair',1);p.study={repair:{sessions:1,day:3,found:true}};expect(validateSave(json(p))).toBe(true);expect(spellStage(castSpell(p,'repair'),'repair')).toMatch(/practice|exam/)});
});
describe('1.7 powtórki',()=>{
 const student=(studies=0):Player=>{const p=ready('repair');p.location='library';p.time=9*WEEK+5*DAY;for(const s of SUBJECT_IDS)p.school!.subjects[s]={knowledge:40,practice:40,lessons:5,studies,drills:studies};return p};
 it('pierwsze dwie w roku to pytania z różnych lekcji: dobra odpowiedź daje tyle co dawniej, słaba o dwa mniej',()=>{
  const p=student(),q=act(p,'school:study:charms');expect(q.school!.active).toEqual({kind:'repeat',subject:'charms',verb:'study'});expect(q.time).toBe(p.time);expect(validateSave(json(q))).toBe(true);
  expect(current(repeatOnce(p,'school:study:charms'),'charms').knowledge).toBe(48);expect(current(repeatOnce(p,'school:study:charms',true),'charms').knowledge).toBe(46);
  const a=q.school!.active as ActiveRepeat,b=repeatOnce(p,'school:study:charms');expect(repeatQuestion(q,a).lesson).not.toBe(repeatQuestion(b,a).lesson);expect(blocked(p,'school:study:charms:4')).toMatch(/dwie krótkie/);
 });
 it('każdy praktyczny przedmiot ma pytania do ćwiczeń, które nie są pytaniami z omówienia',()=>{for(const s of SUBJECT_IDS.filter(s=>SUBJECTS[s].practical)){const p=student(),d=repeatQuestion(p,{kind:'repeat',subject:s,verb:'drill'}),t=repeatQuestion(p,{kind:'repeat',subject:s,verb:'study'});expect(new Set([...d.options]).size).toBe(3);expect(d.text,s).not.toBe(t.text)}});
 it('cykl daje dokładnie tyle co pojedyncze powtórki i tyle samo czasu zajmuje',()=>{for(let n=1;n<=CYCLE;n++){const p=student(2);p.time=8*WEEK+6*DAY;let one=p;for(let i=0;i<n;i++)one=act(one,'school:study:charms');const many=act(p,'school:study:charms:'+n);expect(many.time).toBe(one.time);expect(current(many,'charms')).toEqual(current(one,'charms'));expect(many.school!.subjects.charms.studies).toBe(one.school!.subjects.charms.studies)}});
 it('cykl zatrzymuje się przed lekcją i przed nowym miesiącem',()=>{
  const p=student(2);for(const s of SUBJECT_IDS)p.school!.subjects[s].lessons=4;let seen=0;
  for(let t=8*WEEK;t<9*WEEK;t++){const q=act({...p,time:t},'school:study:history:4');for(let x=t+1;x<q.time;x++){const l=lessonNow(x);expect(l&&!programBlocked(p,l),String(x)).toBeFalsy();expect(x%WEEK).not.toBe(0)}if(q.time-t<4)seen++}
  expect(seen).toBeGreaterThan(5);
 });
 it('zła liczba pór niczego nie robi',()=>{const p=student(2);for(const n of ['0','5','x','','-1','1:1'])expect(schoolOf(act(p,'school:study:charms:'+n)).subjects,n).toEqual(n==='1:1'?schoolOf(act(p,'school:study:charms')).subjects:p.school!.subjects)});
 it('próg dla zaklęć liczy tylko czary, których jeszcze trzeba się nauczyć',()=>{const p=student(2);expect(spellNeed(p,'charms','knowledge')).toBeGreaterThan(0);for(const k of SPELL_IDS)p.spells[k]=0;expect(spellNeed(p,'charms','knowledge')).toBe(0)});
});
