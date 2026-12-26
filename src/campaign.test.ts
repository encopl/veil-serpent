import {describe,it,expect} from 'vitest';
import {act,battle,createPlayer,maxHP,maxMana,move,spend,train,validateSave,type Player} from './engine';
import {HOUSES,type Attribute,type House} from './data';
import {DAY,WEEK,YEAR} from './calendar';
import {PRACTICAL_SETS,SUBJECTS,SUBJECT_IDS,THEORY_SETS} from './curriculum';
import {blocked,lessonNow,optionKnown,schoolOf} from './education';
import {openScenes,sceneBlocked,termScene} from './secondTerm';
import {ENCOUNTERS,ENCOUNTER_IDS,doneEncounter,encounterBlocked,type EncounterId} from './encounters';
import {MENTOR_IDS,mentorBlocked,mentorPlace,pupilOf} from './mentors';
import {tournamentBlocked,roundOf} from './tournament';
import {RULES,SCHOOL_YEAR,SPELL_IDS,studyBlocked,studyPlace} from './spellcraft';
import {TALENT_IDS,TALENTS,pathBlocked} from './talents';
import {earnedPoints,type SpecId} from './specializations';
import {schoolStatus} from './school';
import {thinking} from './combatSim';
import type {SpellId} from './data';
import {choiceVisible,questBlocked,questScene,questsWith} from './quests';
/** Cały rok rozegrany wyłącznie przez publiczne akcje, bez wstrzykiwania stanu. */
type Pace='calm'|'learning'|'ambitious';
/** Spokojny gracz chodzi na lekcje i żyje historią, uczący się stawia na zaklęcia, a ambitny próbuje wszystkiego. */
function year(house:House,style:{attr:Attribute;specs:readonly SpecId[]},pace:Pace='ambitious'){
 let idle=0;
 let p:Player=createPlayer({name:'Kampania '+house,portrait:0,house,origin:'ordinary',wand:'ash',trait:style.attr});
 const go=(a:string,at?:Player['location'])=>{const q=at?move(p,at):p,n=act(q,a);if(n===q)return false;p=n;expect(validateSave(p)).toBe(true);return true};
 const duel=()=>{for(let i=0;p.combat&&i<80;i++)p=battle(p,thinking(p));expect(p.combat).toBeNull()};
 const story:[string,Player['location']][]=[['welcome','hall'],['mira','library'],['open','court'],['report','crypt'],['negotiate','crypt'],['chapter2-start','crypt'],['council-truth','hall'],['house-virtue','dorm'],['investigate-open','library'],['utility-lesson','court'],['library-study','library'],['lesson','court'],['restore-register','crypt'],['show-register','crypt'],['chapter2-friend','crypt'],['chapter2-truth','crypt']];
 for(let guard=0;p.time<YEAR&&guard<1500;guard++){
  while(p.points)p=spend(p,p.attrs[style.attr]<7?style.attr:p.attrs.resolve<6?'resolve':'control');
  for(const t of TALENT_IDS)if(style.specs.includes(TALENTS[t].spec)&&pathBlocked(p,'path:learn:'+t)===null)go('path:learn:'+t);
  const a=schoolOf(p).active;
  if(a?.kind==='lesson'){go('school:answer:'+SUBJECTS[a.subject].lessons[a.lesson].question.correct);if(!go('school:approach:practice'))go('school:approach:solo');continue}
  if(a?.kind==='exam'){const i=a.answers.length,o=PRACTICAL_SETS[a.set][i]?.options;go('school:answer:'+(a.exam==='theory'?THEORY_SETS[a.set][i].correct:o.map((x,n)=>({n,b:optionKnown(p,x)?x.base:-1})).sort((x,y)=>y.b-x.b)[0].n));continue}
  if(p.hp<maxHP(p)*.6||p.mana<maxMana(p)*.4){go('rest','dorm');continue}
  const now=lessonNow(p.time);if(now&&go('school:lesson:'+now,SUBJECTS[now].location))continue;
  if((['practical','theory'] as const).some(e=>(schoolOf(p).exams[e].best??0)<70&&go('school:exam:'+e,'hall')))continue;
  if(story.some(([s,l])=>go(s,l)))continue;
  const mission=()=>openScenes(p).some(id=>termScene(id)!.kind==='mission'&&[0,1,2].some(k=>sceneBlocked(move(p,termScene(id)!.location),'sc:'+id+':'+k)===null&&go('sc:'+id+':'+k,termScene(id)!.location)));if(mission())continue;
  const encounter=(ids:readonly EncounterId[])=>ids.some(id=>{if(doneEncounter(p,id))return false;const at=ENCOUNTERS[id].location,q=move(p,at);const k=['0','1','fight','help'].find(x=>encounterBlocked(q,'enc:'+id+':'+x)===null&&(x!=='fight'||p.hp>maxHP(p)*.8));return k!==undefined&&go('enc:'+id+':'+k,at)});if(encounter(['echo','sentinel'])){duel();continue}
  const mentor=()=>MENTOR_IDS.some(id=>['task','ask','talk'].some(v=>mentorBlocked(move(p,mentorPlace(id)),'mentor:'+id+':'+v)===null&&go('mentor:'+id+':'+v,mentorPlace(id))));
  if(pace==='ambitious'&&guard%3===0&&mentor())continue;
  const casts=()=>SPELL_IDS.some(k=>studyBlocked(move(p,studyPlace(k)),k)===null&&go('spell:'+k,studyPlace(k)));if(pace!=='calm'&&casts())continue;
  // Trening czaru, którego opanowania wymaga następny z otwartych już miesięcy.
  const weak=SPELL_IDS.filter(k=>p.spells[k]===undefined&&RULES[k].yearMin<=SCHOOL_YEAR&&p.time>=(RULES[k].monthFrom-1)*WEEK).flatMap(k=>(Object.entries(RULES[k].mastery) as [SpellId,number][]).filter(([m,n])=>(p.spells[m]??100)<n)).map(([m])=>m)[0];
  if(weak&&pace!=='calm'&&guard%2){const q=train(move(p,'court'),weak);if(q.time>p.time){p=q;continue}}
  const scene=openScenes(p).find(id=>{const q=move(p,termScene(id)!.location);const n=[0,1,2].find(k=>sceneBlocked(q,'sc:'+id+':'+k)===null);return n!==undefined&&go('sc:'+id+':'+n,termScene(id)!.location)});if(scene)continue;
  const quest=[...questsWith(p,'active'),...questsWith(p,'available')].find(q=>{const s=questScene(p,q)!,at=move(p,s.location),n=s.choices.findIndex((c,i)=>choiceVisible(p,c)&&!c.fight&&questBlocked(at,'q:'+q.id+':'+s.id+':'+i)===null);return n>=0&&go('q:'+q.id+':'+s.id+':'+n,s.location)});if(quest)continue;
  if(encounter(ENCOUNTER_IDS)){duel();continue}
  if(p.hp>maxHP(p)*.9&&tournamentBlocked(move(p,'court'))===null){go('tour:fight','court');duel();continue}
  if(pace!=='learning'&&mentor())continue;
  // Spokojny gracz co drugą wolną chwilę poświęca na zaklęcie, a resztę odpuszcza.
  if(pace==='calm'){if(idle++%2||!casts())go('school:wait');continue}
  if(SUBJECT_IDS.some(s=>blocked(move(p,'library'),'school:makeup:'+s)===null&&go('school:makeup:'+s,'library')))continue;
  const s=SUBJECT_IDS[guard%6];if(go('school:drill:'+s,SUBJECTS[s].location)||go('school:study:'+s,'library'))continue;
  go('school:wait');
 }
 return p;
}
const STYLES:Record<House,{attr:Attribute;specs:readonly SpecId[]}>={veyr:{attr:'power',specs:['duelist','transmuter']},aster:{attr:'mind',specs:['scholar','healer']},thorn:{attr:'empathy',specs:['healer','defender']},sol:{attr:'resolve',specs:['defender','duelist']}};
const summary=(h:House,pace:Pace,p:Player)=>{const s=schoolOf(p);if(process.env.CAMPAIGN)process.stderr.write('\n'+[h,pace,'poziom '+p.level,'punkty domu '+schoolStatus(p).housePoints,'Puchar '+s.cup?.contribution+' '+s.cup?.won,'talenty '+p.path?.talents.length+' ('+earnedPoints(p)+' pkt)','lekcje '+SUBJECT_IDS.reduce((n,i)=>n+s.subjects[i].lessons,0),'zaklęcia '+Object.keys(p.spells).length,'ćwiczenia '+Object.values(p.study??{}).reduce((n,x)=>n+x.sessions,0),'turniej '+roundOf(p),'mentorzy '+pupilOf(p),'sceny '+p.flags.filter(f=>f.startsWith('sc:')).length,'questy '+questsWith(p,'finished').length,'spotkania '+ENCOUNTER_IDS.filter(i=>doneEncounter(p,i)).length,'egzaminy '+s.exams.theory.best+'/'+s.exams.practical.best].join(' | ')+'\n')};
/** Każdy styl przechodzi główną historię, ale żaden zwykły rok nie daje zaklęć z drugiego roku. */
function finished(p:Player){expect(p.stage).toBe(10);expect(p.flags).toContain('knot-done');expect(schoolOf(p).cup).not.toBeNull();expect(Math.floor(p.time/DAY)).toBeGreaterThanOrEqual(YEAR/DAY);expect(p.spells.veil).toBeUndefined();expect(p.spells.expulso).toBeUndefined()}
describe('0.5 pełny rok bez wstrzykiwania stanu',()=>{
 it.each(Object.keys(HOUSES) as House[])('dom %s: ambitny gracz kończy cały rok i niemal całą treść',h=>{
  const p=year(h,STYLES[h]),s=schoolOf(p);summary(h,'ambitious',p);finished(p);
  expect(SUBJECT_IDS.reduce((n,i)=>n+s.subjects[i].lessons,0)).toBe(30);expect(pupilOf(p).length).toBeGreaterThan(0);expect(s.exams.theory.best).toBeGreaterThanOrEqual(50);expect(s.exams.practical.best).toBeGreaterThanOrEqual(50);
  expect(p.flags.filter(f=>f.startsWith('sc:')).length).toBeGreaterThanOrEqual(15);expect(questsWith(p,'finished').length).toBeGreaterThanOrEqual(20);expect(Object.keys(p.spells).length).toBeGreaterThanOrEqual(16);
 },30000);
 it.each(Object.keys(HOUSES) as House[])('dom %s: uczący się gracz poznaje więcej zaklęć niż spokojny, a obaj kończą historię',h=>{
  const learning=year(h,STYLES[h],'learning'),calm=year(h,STYLES[h],'calm');summary(h,'learning',learning);summary(h,'calm',calm);finished(learning);finished(calm);
  const n=(p:Player)=>Object.keys(p.spells).length;expect(n(learning)).toBeGreaterThan(n(calm));expect(n(calm)).toBeGreaterThanOrEqual(5);expect(n(learning)).toBeLessThanOrEqual(22);
 },30000);
});
