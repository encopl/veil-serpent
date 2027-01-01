import {describe,expect,it} from 'vitest';
import {act,createPlayer,maxMana,validateSave,type Player} from './engine';
import {SPELLS} from './data';
import {WEEK,YEAR} from './calendar';
import {SUBJECTS,lessonsIn} from './curriculum';
import {emptySchool,hintedSteps,lessonNow,schoolOf,solveStep,type ActiveLesson} from './education';
import {ERRANDS,TIERS} from './errands';
import {CONSULT_AT,MENTORS,MENTOR_IDS,errandTraces,mentorBlocked,mentorOf,mentorPlace,mentorTrust,type Tier} from './mentors';
import {SPELL_IDS} from './spellcraft';
import {finishTask} from './testTools';
import {LAST_YEAR,yearOf} from './year';
const all=MENTOR_IDS.flatMap(id=>ERRANDS[id].map((e,t)=>({id,t:t as Tier,e})));
/** Postać na początku podanego roku, z pełnym zaufaniem i znanymi czarami. */
function at(year:number):Player{
 const p=act(createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'}),'welcome'),c={subjects:Object.fromEntries(Object.keys(SUBJECTS).map(s=>[s,{knowledge:50,practice:50,lessons:5}])),exams:{theory:60,practical:60},points:0,won:false,tournament:0};
 if(year>1){const past=['first','second','third','fourth','fifth','sixth'].slice(0,year-1);p.years={year,start:(year-1)*YEAR,base:0,...Object.fromEntries(past.map(k=>[k,c]))} as never}
 p.time=(year-1)*YEAR+4;p.school=emptySchool();p.mentors=Object.fromEntries(MENTOR_IDS.map(id=>[id,{trust:15,tasks:0,pupil:false,talked:0,trained:0}]));for(const k of SPELL_IDS)if(k!=='veil')p.spells[k]=10;p.mana=maxMana(p);return p}
/** Dobra odpowiedź na pytanie z pierwszej albo drugiej lekcji Zaklęć w drugim roku. */
const right=(n=0)=>'school:answer:'+lessonsIn(2,'charms')[n].question.correct;
const json=(p:Player)=>JSON.parse(JSON.stringify(p)) as Player;
describe('1.7 zadania od nauczycieli',()=>{
 it('jest ich osiemnaście, każde inne, a wybory w drugim kroku różnią się charakterem i śladem',()=>{
  expect(all).toHaveLength(18);expect(new Set(all.map(x=>x.e.title)).size).toBe(18);expect(new Set(all.flatMap(x=>x.e.ways.map(w=>w.trace))).size).toBe(54);
  for(const {e} of all){expect(new Set(e.ways.map(w=>w.trait)).size,e.title).toBe(3);expect(e.ways.some(w=>w.trait==='cruelty')).toBe(false);for(const k of e.spells)expect(SPELLS[k]).toBeDefined()}
  expect(TIERS.map(t=>[t.from,t.to])).toEqual([[2,3],[4,5],[6,7]]);
 });
 it('teksty nie zakładają płci postaci, a długość nie zdradza odpowiedzi',()=>{for(const {e} of all)for(const t of [e.lead,e.ask.text,e.then,...e.ask.options,...e.ways.flatMap(w=>[w.text,w.result,w.trace])])expect(t,t).not.toMatch(/\p{L}+(łeś|łaś)(?!\p{L})/u);expect(all.filter(({e})=>e.ask.options[0].length>Math.max(e.ask.options[1].length,e.ask.options[2].length)).length/18).toBeLessThanOrEqual(.4)});
 it.each(all)('$id, próg $t: dwa kroki, dwie pory, nagroda raz i ślad w kronice',({id,t,e})=>{
  const p={...at(TIERS[t].from),location:mentorPlace(id)};expect(mentorTrust(p,id)).toBeGreaterThanOrEqual(TIERS[t].trust);
  for(const [first,trust,gain] of [[0,2,8],[1,1,4]] as const){
   let q=act(p,'mentor:'+id+':own');expect(q.school!.active).toMatchObject({kind:'errand',mentor:id,tier:t});expect(validateSave(json(q))).toBe(true);q=act(q,'school:answer:'+first);expect(q.time).toBe(p.time);expect(validateSave(json(q))).toBe(true);
   const n=act(q,'school:answer:'+first);expect(n.time-p.time).toBe(2);expect(mentorOf(n,id).trust-mentorOf(p,id).trust).toBe(trust);expect(n.spells[e.spells[0]]!-p.spells[e.spells[0]]!).toBe(gain);expect(Object.keys(n.spells)).toEqual(Object.keys(p.spells));expect(errandTraces(n)).toEqual([e.ways[first].trace]);
   expect(validateSave(json(n))).toBe(true);expect(act(n,'mentor:'+id+':own')).toBe(n);expect(act({...n,time:n.time+WEEK},'mentor:'+id+':own').school!.active).toBeNull();
  }
 });
 it('nie uczy nowego czaru, gdy postać go nie zna',()=>{const p={...at(2),location:mentorPlace('rook')};p.spells={light:0};let q=act(p,'mentor:rook:own');q=act(act(q,'school:answer:0'),'school:answer:0');expect(q.spells).toEqual({light:8})});
 it('w pierwszym roku i bez zaufania zadania nie ma',()=>{expect(mentorBlocked({...at(1),location:mentorPlace('rook')},'mentor:rook:own')).toMatch(/drugim roku/);const p={...at(2),location:mentorPlace('rook')};p.mentors={};p.rels.warden.trust=0;expect(mentorBlocked(p,'mentor:rook:own')).toMatch(/Wymaga zaufania 8/)});
 it('działa też w ostatnim roku',()=>{const p={...at(LAST_YEAR),location:mentorPlace('quill')};expect(yearOf(p)).toBe(7);expect(mentorBlocked(p,'mentor:quill:own')).toBeNull()});
});
describe('1.7 konsultacje',()=>{
 /** Pierwsza lekcja Zaklęć z jednym błędem i dzień konsultacji. */
 const after=(slip:boolean)=>{let p=at(2);p={...p,location:SUBJECTS.charms.location};while(lessonNow(p.time)!=='charms')p.time++;p=finishTask(act(act(act(p,'school:lesson:charms'),right()),'school:approach:practice'),slip);return p};
 it('omawia ostatni błąd i daje podpowiedź, która działa raz',()=>{
  const p=after(true);expect(p.school!.slips?.charms).toBeDefined();const q=act(p,'mentor:marrin:consult');expect(q.time-p.time).toBe(1);expect(q.school!.report!.lines.join(' ')).toMatch(/Wracacie do lekcji/);expect(q.school!.tips).toEqual(['charms']);expect(q.school!.slips?.charms).toBeUndefined();expect(validateSave(json(q))).toBe(true);
  expect(mentorBlocked(q,'mentor:marrin:consult')).toMatch(/Podpowiedź czeka/);const l={...q,time:q.time};while(lessonNow(l.time)!=='charms')l.time++;const w=act(act(act(l,'school:lesson:charms'),right(1)),'school:approach:practice');
  expect(w.school!.tips).toEqual([]);expect(hintedSteps(w,w.school!.active as ActiveLesson)).toHaveLength(1);const again=(time:number)=>mentorBlocked({...q,time,school:{...q.school!,tips:[]}},'mentor:marrin:consult');expect(again(q.time)).toMatch(/następnym miesiącu/);expect(again(q.time+WEEK)).toBeNull();
 });
 it('bez błędów nauczyciel chwali, a notatki nie zużywają podpowiedzi',()=>{const q=act(after(false),'mentor:marrin:consult');expect(q.school!.report!.lines[0]).toMatch(/^„/);const l={...q,time:q.time};while(lessonNow(l.time)!=='charms')l.time++;expect(act(act(act(l,'school:lesson:charms'),right(1)),'school:approach:solo').school!.tips).toEqual(['charms'])});
 it('wymaga zaufania i lekcji w tym roku',()=>{const p={...at(2),location:mentorPlace('marrin')};expect(mentorBlocked(p,'mentor:marrin:consult')).toMatch(/pierwszą lekcję/);p.mentors={};p.years!.first!.subjects.charms.lessons=0;expect(mentorTrust(p,'marrin')).toBeLessThan(CONSULT_AT);expect(mentorBlocked(p,'mentor:marrin:consult')).toMatch(/Wymaga zaufania 4/);expect(MENTORS.marrin.subject).toBe('charms')});
 it('uszkodzone zapisy są odrzucane, a dawne działają',()=>{const p=at(2),bad=(o:object)=>validateSave({...p,mentors:{rook:{trust:1,tasks:0,pupil:false,talked:0,trained:0,...o}}});expect(bad({})).toBe(true);expect(bad({own:{0:{way:1,well:true}},consulted:3})).toBe(true);for(const o of [{own:[]},{own:{3:{way:1,well:true}}},{own:{0:{way:3,well:true}}},{own:{0:{way:1}}},{consulted:-1}])expect(bad(o),JSON.stringify(o)).toBe(false);
  const act2=(active:unknown)=>validateSave({...p,school:{...schoolOf(p),active}});expect(act2({kind:'errand',mentor:'rook',tier:0,picks:[0]})).toBe(true);for(const a of [{kind:'errand',mentor:'x',tier:0,picks:[]},{kind:'errand',mentor:'rook',tier:4,picks:[]},{kind:'errand',mentor:'rook',tier:0,picks:[0,1]}])expect(act2(a)).toBe(false);expect(validateSave({...p,school:{...schoolOf(p),tips:['x']}})).toBe(false)});
 it('solver zna drogę',()=>{const p={...at(2),location:mentorPlace('rook')};expect(solveStep(act(p,'mentor:rook:own'))).toBe('school:answer:0')});
});
