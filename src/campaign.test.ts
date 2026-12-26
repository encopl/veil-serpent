import {describe,it,expect} from 'vitest';
import {validateSave,type Player} from './engine';
import {HOUSES,type House} from './data';
import {DAY,YEAR} from './calendar';
import {SUBJECT_IDS} from './curriculum';
import {schoolOf} from './education';
import {ENCOUNTER_IDS,doneEncounter} from './encounters';
import {pupilOf} from './mentors';
import {roundOf} from './tournament';
import {earnedPoints} from './specializations';
import {schoolStatus} from './school';
import {questsWith} from './quests';
import {playYear,type Limits,type Pace} from './campaignSim';
/** Cały rok rozegrany wyłącznie przez publiczne akcje; każdy stan po drodze musi być poprawnym zapisem. */
const year=(h:House,pace:Pace='ambitious',limits?:Limits)=>playYear(h,pace,limits,p=>expect(validateSave(p)).toBe(true)).p;
const summary=(h:House,pace:Pace,p:Player)=>{const s=schoolOf(p);if(process.env.CAMPAIGN)process.stderr.write('\n'+[h,pace,'poziom '+p.level,'punkty domu '+schoolStatus(p).housePoints,'Puchar '+s.cup?.contribution+' '+s.cup?.won,'talenty '+p.path?.talents.length+' ('+earnedPoints(p)+' pkt)','lekcje '+SUBJECT_IDS.reduce((n,i)=>n+s.subjects[i].lessons,0),'zaklęcia '+Object.keys(p.spells).length,'ćwiczenia '+Object.values(p.study??{}).reduce((n,x)=>n+x.sessions,0),'turniej '+roundOf(p),'mentorzy '+pupilOf(p),'sceny '+p.flags.filter(f=>f.startsWith('sc:')).length,'questy '+questsWith(p,'finished').length,'spotkania '+ENCOUNTER_IDS.filter(i=>doneEncounter(p,i)).length,'egzaminy '+s.exams.theory.best+'/'+s.exams.practical.best].join(' | ')+'\n')};
/** Każdy styl przechodzi główną historię, ale żaden zwykły rok nie daje zaklęć z drugiego roku. */
function finished(p:Player){expect(p.stage).toBe(10);expect(p.flags).toContain('knot-done');expect(schoolOf(p).cup).not.toBeNull();expect(Math.floor(p.time/DAY)).toBeGreaterThanOrEqual(YEAR/DAY);expect(p.spells.veil).toBeUndefined();expect(p.spells.expulso).toBeUndefined()}
describe('0.5 pełny rok bez wstrzykiwania stanu',()=>{
 it.each(Object.keys(HOUSES) as House[])('dom %s: ambitny gracz kończy cały rok i niemal całą treść',h=>{
  const p=year(h),s=schoolOf(p);summary(h,'ambitious',p);finished(p);
  expect(SUBJECT_IDS.reduce((n,i)=>n+s.subjects[i].lessons,0)).toBe(30);expect(pupilOf(p).length).toBeGreaterThan(0);expect(s.exams.theory.best).toBeGreaterThanOrEqual(50);expect(s.exams.practical.best).toBeGreaterThanOrEqual(50);
  expect(p.flags.filter(f=>f.startsWith('sc:')).length).toBeGreaterThanOrEqual(15);expect(questsWith(p,'finished').length).toBeGreaterThanOrEqual(20);expect(Object.keys(p.spells).length).toBeGreaterThanOrEqual(16);
 },30000);
 it.each(Object.keys(HOUSES) as House[])('dom %s: uczący się gracz poznaje więcej zaklęć niż spokojny, a obaj kończą historię',h=>{
  const learning=year(h,'learning'),calm=year(h,'calm');summary(h,'learning',learning);summary(h,'calm',calm);finished(learning);finished(calm);
  const n=(p:Player)=>Object.keys(p.spells).length;expect(n(learning)).toBeGreaterThan(n(calm));
  // Kto zawsze wybiera quest przed nauką, poznaje mniej czarów niż w 0.5.0. To koszt decyzji, a nie zmiana progów: bez nowych questów wynik jest dawny.
  expect(n(calm)).toBeGreaterThanOrEqual(3);expect(n(year(h,'calm',{quests:'old'}))).toBeGreaterThanOrEqual(8);expect(n(learning)).toBeLessThanOrEqual(22);
 },30000);
 it.each(Object.keys(HOUSES) as House[])('dom %s: odkrywca kończy rok z większością nowych questów, a gracz bez zaklęć i bez questów też dochodzi do końca',h=>{
  const explorer=year(h,'explorer');summary(h,'explorer',explorer);finished(explorer);expect(questsWith(explorer,'finished').filter(q=>q.id.startsWith('v6-')).length).toBeGreaterThanOrEqual(10);
  const plain=year(h,'calm',{noMagic:true});finished(plain);expect(Object.keys(plain.spells)).toEqual(['light']);expect(questsWith(plain,'finished').some(q=>q.id.startsWith('v6-'))).toBe(true);
  const none=year(h,'calm',{quests:'none'});finished(none);expect(none.quests).toBeUndefined();
 },30000);
});
