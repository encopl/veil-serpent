import {describe,it,expect} from 'vitest';
import {act,battle,createPlayer,maxHP,maxMana,move,spend,validateSave,type Player} from './engine';
import {HOUSES,type Attribute,type House} from './data';
import {DAY,YEAR} from './calendar';
import {PRACTICAL_SETS,SUBJECTS,SUBJECT_IDS,THEORY_SETS} from './curriculum';
import {blocked,lessonNow,optionKnown,schoolOf} from './education';
import {openScenes,sceneBlocked,termScene} from './secondTerm';
import {ENCOUNTERS,ENCOUNTER_IDS,doneEncounter,encounterBlocked} from './encounters';
import {MENTOR_IDS,mentorBlocked,mentorPlace,pupilOf} from './mentors';
import {tournamentBlocked,roundOf} from './tournament';
import {STUDIES,studyBlocked} from './spellcraft';
import {TALENT_IDS,TALENTS,pathBlocked} from './talents';
import {earnedPoints,type SpecId} from './specializations';
import {schoolStatus} from './school';
import {thinking} from './combatSim';
import type {SpellId} from './data';
import {choiceVisible,questBlocked,questScene,questsWith} from './quests';
/** Cały rok rozegrany wyłącznie przez publiczne akcje, bez wstrzykiwania stanu. */
function year(house:House,style:{attr:Attribute;specs:readonly SpecId[]}){
 let p:Player=createPlayer({name:'Kampania '+house,portrait:0,house,origin:'ordinary',wand:'ash',trait:style.attr});
 const go=(a:string,at?:Player['location'])=>{const q=at?move(p,at):p,n=act(q,a);if(n===q)return false;p=n;expect(validateSave(p)).toBe(true);return true};
 const duel=()=>{for(let i=0;p.combat&&i<80;i++)p=battle(p,thinking(p));expect(p.combat).toBeNull()};
 const story:[string,Player['location']][]=[['welcome','hall'],['mira','library'],['open','court'],['report','crypt'],['negotiate','crypt'],['chapter2-start','crypt'],['council-truth','hall'],['house-virtue','dorm'],['investigate-open','library'],['utility-lesson','court'],['library-study','library'],['lesson','court'],['restore-register','crypt'],['chapter2-friend','crypt'],['chapter2-truth','crypt']];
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
  const scene=openScenes(p).find(id=>{const q=move(p,termScene(id)!.location);const n=[0,1,2].find(k=>sceneBlocked(q,'sc:'+id+':'+k)===null);return n!==undefined&&go('sc:'+id+':'+n,termScene(id)!.location)});if(scene)continue;
  const quest=[...questsWith(p,'active'),...questsWith(p,'available')].find(q=>{const s=questScene(p,q)!,at=move(p,s.location),n=s.choices.findIndex((c,i)=>choiceVisible(p,c)&&!c.fight&&questBlocked(at,'q:'+q.id+':'+s.id+':'+i)===null);return n>=0&&go('q:'+q.id+':'+s.id+':'+n,s.location)});if(quest)continue;
  const enc=ENCOUNTER_IDS.find(id=>{if(doneEncounter(p,id))return false;const at=ENCOUNTERS[id].location,q=move(p,at);const k=['0','1','fight'].find(x=>encounterBlocked(q,'enc:'+id+':'+x)===null&&(x!=='fight'||p.hp>maxHP(p)*.8));return k!==undefined&&go('enc:'+id+':'+k,at)});if(enc){duel();continue}
  if(p.hp>maxHP(p)*.9&&tournamentBlocked(move(p,'court'))===null){go('tour:fight','court');duel();continue}
  if(MENTOR_IDS.some(id=>['task','ask','talk'].some(v=>mentorBlocked(move(p,mentorPlace(id)),'mentor:'+id+':'+v)===null&&go('mentor:'+id+':'+v,mentorPlace(id)))))continue;
  if((Object.keys(STUDIES) as SpellId[]).some(k=>studyBlocked(move(p,STUDIES[k]!.location),k)===null&&go('spell:'+k,STUDIES[k]!.location)))continue;
  if(SUBJECT_IDS.some(s=>blocked(move(p,'library'),'school:makeup:'+s)===null&&go('school:makeup:'+s,'library')))continue;
  const s=SUBJECT_IDS[guard%6];if(go('school:drill:'+s,SUBJECTS[s].location)||go('school:study:'+s,'library'))continue;
  go('school:wait');
 }
 return p;
}
const STYLES:Record<House,{attr:Attribute;specs:readonly SpecId[]}>={veyr:{attr:'power',specs:['duelist','transmuter']},aster:{attr:'mind',specs:['scholar','healer']},thorn:{attr:'empathy',specs:['healer','defender']},sol:{attr:'resolve',specs:['defender','duelist']}};
describe('0.4 pełny rok bez wstrzykiwania stanu',()=>{
 it.each(Object.keys(HOUSES) as House[])('dom %s kończy cały rok i całą treść',h=>{
  const p=year(h,STYLES[h]),s=schoolOf(p);
  if(process.env.CAMPAIGN)process.stderr.write('\n'+[h,'poziom '+p.level,'punkty domu '+schoolStatus(p).housePoints,'Puchar '+s.cup?.contribution+' '+s.cup?.won,'talenty '+p.path?.talents.length+' ('+earnedPoints(p)+' pkt)','zaklęcia '+Object.keys(p.spells).length,'turniej '+roundOf(p),'mentorzy '+pupilOf(p),'sceny '+p.flags.filter(f=>f.startsWith('sc:')).length,'questy '+questsWith(p,'finished').length,'spotkania '+ENCOUNTER_IDS.filter(i=>doneEncounter(p,i)).length,'egzaminy '+s.exams.theory.best+'/'+s.exams.practical.best].join(' | ')+'\n');
  expect(p.stage).toBe(10);expect(SUBJECT_IDS.reduce((n,i)=>n+s.subjects[i].lessons,0)).toBe(30);expect(p.flags).toContain('knot-done');expect(pupilOf(p).length).toBeGreaterThan(0);expect(s.exams.theory.best).toBeGreaterThanOrEqual(50);expect(s.exams.practical.best).toBeGreaterThanOrEqual(50);
  expect(p.flags.filter(f=>f.startsWith('sc:')).length).toBeGreaterThanOrEqual(15);expect(questsWith(p,'finished').length).toBeGreaterThanOrEqual(25);expect(s.cup).not.toBeNull();expect(Math.floor(p.time/DAY)).toBeGreaterThanOrEqual(YEAR/DAY);
 });
});
