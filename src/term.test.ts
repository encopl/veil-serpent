import {describe,it,expect} from 'vitest';
import {act,battle,createPlayer,maxHP,maxMana,move,startCombat,validateSave,type Player} from './engine';
import {HOUSES,LOCATIONS,type House} from './data';
import {DAY,WEEK,YEAR} from './calendar';
import {SUBJECTS,SUBJECT_IDS} from './curriculum';
import {blocked,emptySchool,missedLessons,schoolOf} from './education';
import {cupShare,cupTable,othersScore} from './cup';
import {schoolStatus} from './school';
import {TERM_IDS,nextMission,openScenes,sceneBlocked,sceneDone,termScene} from './secondTerm';
import {MENTORS,MENTOR_IDS,mentorBlocked,mentorPlace,mentorTrust} from './mentors';
import {INQUIRY_AT,darkBlocked,darkOf,darkUsed,inquiryOpen} from './darkArts';
import {ROUNDS,roundOf,tournamentBlocked} from './tournament';
import {ENCOUNTER_IDS,doneEncounter,encounterBlocked,encounterOf} from './encounters';
import {earnedPoints,MILESTONES,affinity,SPEC_IDS} from './specializations';
import {series,spam,thinking} from './combatSim';
import settled from '../tests/fixtures/save-0.3.0-cup-settled.json';
import old1 from '../tests/fixtures/save-0.1.0-chapter1.json';
import old2 from '../tests/fixtures/save-0.2.0-chapter2.json';
import old3 from '../tests/fixtures/save-0.3.0-semester1.json';

const FEB=5*WEEK,load=(f:{player:unknown})=>structuredClone(f.player) as Player;
const make=(house:House='aster',time=FEB):Player=>({...act(createPlayer({name:'Rowan Ashford',portrait:1,house,origin:'ordinary',wand:'ash',trait:'mind'}),'welcome'),time});
const run=(p:Player,...actions:string[])=>actions.reduce((q,a)=>{const n=act(q,a);if(n===q)throw Error(a+': '+(sceneBlocked(q,a)??blocked(q,a)));return n},p);
const rested=(p:Player):Player=>({...p,hp:maxHP(p),mana:maxMana(p)});
/** Postać po dwóch rozdziałach, z uczciwą drogą i zamkniętym pierwszym semestrem. */
function student(house:House='aster'){
 let p=make(house);p.stage=10;p.level=6;p.flags.push('crypt-open','reported','chapter2-truth','house-virtue');p.rels.mira.trust=6;p.rels.dorian.trust=5;p.rels.warden.trust=8;p.spells={light:0,spark:0,ward:0,mend:40,dispel:40,bind:40,flame:40,levitate:20};
 p.school=emptySchool();for(const s of SUBJECT_IDS)p.school.subjects[s]={knowledge:70,practice:s==='history'?0:60,lessons:4,studies:0,drills:0};return rested(p);
}
const scene=(p:Player,id:string,n=0)=>run(rested(move(p,termScene(id)!.location)),'sc:'+id+':'+n);

describe('0.4 drugi semestr: lekcje',()=>{
 it('dodaje 12 kompletnych, niepowtarzalnych lekcji',()=>{
  const all=SUBJECT_IDS.flatMap(s=>SUBJECTS[s].lessons);expect(all.length).toBe(30);expect(new Set(all.map(l=>l.title)).size).toBe(30);expect(new Set(all.map(l=>l.question.text)).size).toBe(30);
  for(const l of all){expect(new Set(l.question.answers).size).toBe(3);expect(l.intro.length).toBeGreaterThan(40);expect(l.question.explain.length).toBeGreaterThan(20)}
 });
 it('zajęcia zaawansowane zaczynają się w lutym i nie są zaległością przed czasem',()=>{
  const p=make('aster',4*WEEK);p.school=emptySchool();for(const s of SUBJECT_IDS)p.school.subjects[s].lessons=3;
  expect(blocked(p,'school:lesson:charms')).toContain('w lutym');expect(missedLessons(p,'charms')).toBe(0);
  const q=run(p,'school:wait:term');expect(q.time).toBe(FEB);expect(q.xp).toBe(p.xp);expect(missedLessons(q,'charms')).toBe(0);expect(blocked(move(q,'classroom'),'school:lesson:charms')).toBeNull();expect(missedLessons({...q,time:FEB+WEEK},'charms')).toBe(2);
 });
 it('zapis z 0.3.0 po trzech lekcjach dostaje dalszy ciąg, a nie powtórkę',()=>{const p=load(old3);expect(validateSave(p)).toBe(true);for(const s of SUBJECT_IDS)expect(schoolOf(p).subjects[s].lessons).toBeLessThanOrEqual(3)});
});

describe('0.4 wydarzenia',()=>{
 it('jest co najmniej 8 wydarzeń, 6 zajęć, 4 wyzwania i misja, każde z wyborem',()=>{
  const n=(k:string)=>TERM_IDS.filter(id=>termScene(id)!.kind===k&&!termScene(id)!.year).length;expect(n('event')).toBeGreaterThanOrEqual(8);expect(n('class')).toBe(6);expect(n('challenge')).toBe(4);expect(n('mission')).toBe(3);
  for(const id of TERM_IDS){const s=termScene(id)!;expect(s.choices.length).toBeGreaterThanOrEqual(2);expect(LOCATIONS[s.location]).toBeDefined()}
 });
 it('każde wydarzenie ma wyjście bez wymagań albo gwarantowane warunkiem pojawienia się',()=>{for(const id of TERM_IDS)expect(termScene(id)!.choices.some(c=>!c.need&&!c.spell),id).toBe(true)});
 it('każdy wybór działa raz, nagradza raz i zapisuje się poprawnie',()=>{
  for(const id of TERM_IDS.filter(id=>!termScene(id)!.year))termScene(id)!.choices.forEach((c,i)=>{
   let p=student(id.startsWith('house-')?id.slice(6) as House:'aster');p.time=8*WEEK;for(const a of Object.keys(p.attrs))p.attrs[a as 'mind']=8;for(const s of SUBJECT_IDS)Object.assign(p.school!.subjects[s],{knowledge:90,practice:90});
   Object.assign(p.spells,{accio:0,aguamenti:0,veil:50,silence:40,confundo:40,repair:40});p.morals.power=10;p.flags.push('dark-used','second-sign');
   if(id==='rumours')p.flags.push('dark-exposed');if(id==='knot-name')p.flags.push('sc:knot-sign:0');if(id==='knot-end')p.flags.push('enc:sentinel:won');
   const a='sc:'+id+':'+i;p=rested(move(p,termScene(id)!.location));const q=act(p,a);expect(q,a+' '+sceneBlocked(p,a)).not.toBe(p);
   expect(q.time).toBe(p.time+(termScene(id)!.periods??1));expect(validateSave(q)).toBe(true);expect(sceneDone(q,id)).toBe(true);expect(schoolOf(q).report!.lines.length).toBe(2);
   const again=move(q,termScene(id)!.location);for(let k=0;k<3;k++)expect(act(again,'sc:'+id+':'+k)).toBe(again);
  });
 });
 it('zależy od decyzji, domu, reputacji, wiedzy i zaklęć, a nie pojawia się przed lutym',()=>{
  const honest=student(),secret=structuredClone(honest);secret.flags=['crypt-open','council-secret'];secret.rels.dorian.trust=0;
  expect(openScenes(honest)).toContain('patrol');expect(openScenes(secret)).not.toContain('patrol');expect(openScenes(secret)).toContain('deal');
  expect(openScenes(student('sol'))).toContain('house-sol');expect(openScenes(student('sol'))).not.toContain('house-aster');
  const plain=make();expect(openScenes(plain)).not.toContain('poison');expect(openScenes(honest)).toContain('poison');expect(openScenes({...plain,time:0})).toEqual([]);
  expect(sceneBlocked(move(plain,'classroom'),'sc:rafters:0')).toContain('Accio');expect(sceneBlocked(move(plain,'classroom'),'sc:rafters:2')).toBeNull();
  const feared=make();feared.rels.mira.fear=8;expect(openScenes(feared)).toContain('rumours');
 });
 it('opis wydarzenia pamięta wcześniejszą decyzję',()=>{const t=termScene('house-aster')!.text as (p:Player)=>string,p=student(),q=structuredClone(p);q.flags=[];expect(t(p)).not.toBe(t(q))});
});

describe('0.4 misja Druga pieczęć',()=>{
 it.each(Object.keys(HOUSES) as House[])('dom %s kończy misję bez walki',h=>{
  let p=scene(student(h),'knot-sign',0);p=scene(p,'knot-name',0);expect(p.flags).toContain('sentinel-name');
  p=run(rested(move(p,'crypt')),'enc:echo:0');p=run(rested(p),'enc:sentinel:0');p=scene(p,'knot-end',0);
  expect(p.flags).toContain('knot-done');expect(p.stage).toBe(10);expect(openScenes(p).filter(x=>x.startsWith('knot'))).toEqual([]);expect(nextMission(p)).toBeNull();
 });
 it('nie zamyka drogi temu, kto zszedł do krypty bez przygotowania',()=>{let p=student();p.flags.push('enc:echo:won','enc:sentinel:won');expect(openScenes(p)).toContain('knot-end');expect(openScenes(p)).not.toContain('knot-sign');expect(scene(p,'knot-end',2).flags).toContain('knot-kept')});
});

describe('0.4 mentorzy',()=>{
 it('każdy ma osobowość, dwa zadania i trening',()=>{for(const id of MENTOR_IDS){const m=MENTORS[id];expect(m.talk.length).toBe(3);expect(m.tasks.length).toBe(2);expect(m.spells.length).toBeGreaterThan(2);expect(m.desc.length).toBeGreaterThan(30)}expect(new Set(MENTOR_IDS.map(i=>MENTORS[i].likes+MENTORS[i].dislikes)).size).toBeGreaterThanOrEqual(5)});
 it('dostęp zależy od zaufania i kompetencji, nie od domu',()=>{
  for(const id of MENTOR_IDS){const t=(Object.keys(HOUSES) as House[]).map(h=>mentorTrust(student(h),id));expect(new Set(t).size).toBe(1)}
  const p=move(make(),mentorPlace('quill'));expect(mentorBlocked(p,'mentor:quill:ask')).toContain('Zaufanie');
  const bad=student();bad.morals.cruelty=12;expect(mentorTrust(bad,'brant')).toBeLessThan(mentorTrust(student(),'brant'));
 });
 it('pełna nauka: rozmowa, opieka, zadania, trening i limity',()=>{
  let p=move(student(),'greenhouse');const t=mentorTrust(p,'brant');p=run(p,'mentor:brant:talk');expect(mentorTrust(p,'brant')).toBe(t+1);expect(act(p,'mentor:brant:talk')).toBe(p);
  while(mentorBlocked(p,'mentor:brant:ask')){p={...p,time:p.time+DAY};p=run(p,'mentor:brant:talk')}
  p=run(p,'mentor:brant:ask');expect(mentorBlocked(p,'mentor:brant:train')).toContain('zadanie');p=run(p,'mentor:brant:task');const mend=Math.min(p.spells.mend!,p.spells.flame!);p=run(p,'mentor:brant:train');expect(Math.max(p.spells.mend!,p.spells.flame!)).toBe(mend+20);expect(act(p,'mentor:brant:train')).toBe(p);
  const e=p.attrs.empathy,points=earnedPoints(p);p=run(p,'mentor:brant:task');expect(p.attrs.empathy).toBe(e+1);expect(earnedPoints(p)).toBeGreaterThan(points);expect(act(p,'mentor:brant:task')).toBe(p);expect(validateSave(p)).toBe(true);
  const three=structuredClone(p);three.mentors!.crewe={trust:9,tasks:0,pupil:true,talked:0,trained:0};three.mentors!.quill={trust:9,tasks:0,pupil:false,talked:0,trained:0};expect(mentorBlocked(move(three,'library'),'mentor:quill:ask')).toContain('najwyżej');
 });
 it('każdy mentor jest osiągalny dla postaci, która zna swój przedmiot i go odwiedza',()=>{
  for(const id of MENTOR_IDS){let p=move(student(),mentorPlace(id));for(const s of SUBJECT_IDS)p.school!.subjects[s].lessons=5;for(let i=0;i<12&&mentorBlocked(p,'mentor:'+id+':ask');i++){p={...p,time:p.time+DAY};p=act(p,'mentor:'+id+':talk')}expect(mentorBlocked(p,'mentor:'+id+':ask'),id).toBeNull()}
 });
});

describe('0.4 zakazana magia',()=>{
 const night=(p:Player)=>({...p,time:Math.floor(p.time/DAY)*DAY+3});
 it('rozdziela wiedzę, naukę, ćwiczenie i użycie',()=>{
  let p=student();p.rels.warden.trust=0;expect(darkBlocked(move(p,'library'),'dark:read')).toContain('wieczorem');
  for(let i=0;i<3;i++)p=run(night({...move(p,'library'),time:p.time+DAY}),'dark:read');expect(darkOf(p)).toMatchObject({knowledge:30,trace:0,uses:0});expect(p.spells.veil).toBeUndefined();expect(darkOf(p).suspicion).toBeGreaterThan(0);
  expect(darkBlocked(move(p,'crypt'),'dark:learn')).toContain('nie jest dostępne dla uczniów');expect(act(move(p,'crypt'),'dark:learn').spells.veil).toBeUndefined();p=rested(move(p,'crypt'));p.spells.veil=0;const t=darkOf(p).trace;p=run(p,'dark:practice');expect(darkOf(p).trace).toBeGreaterThan(t);expect(darkOf(p).uses).toBe(0);expect(validateSave(p)).toBe(true);
  const allowed=student();expect(darkOf(run(night(move(allowed,'library')),'dark:read')).suspicion).toBe(0);
 });
 it('świat reaguje na świadków, a nie na samo użycie',()=>{
  const p=student();darkUsed(p,'sentinel');darkUsed(p,'echo');darkUsed(p,'shadow');expect(darkOf(p).suspicion).toBe(0);expect(inquiryOpen(act(move(p,'dorm'),'rest'))).toBe(false);
  darkUsed(p,'acromantula');darkUsed(p,'books');expect(darkOf(p).suspicion).toBeGreaterThanOrEqual(INQUIRY_AT);const q=act(move(p,'dorm'),'rest');expect(inquiryOpen(q)).toBe(true);expect(mentorBlocked(move(q,'court'),'mentor:rook:talk')).toContain('Lupinem');
 });
 it('kara nie sumuje się przy kolejnych dochodzeniach',()=>{
  const caught=(p:Player)=>{darkUsed(p,'acromantula');darkUsed(p,'acromantula');return move(act(move(p,'dorm'),'rest'),'hall')};
  let p=student();const base=schoolStatus(p).housePoints;p=run(caught(p),'dark:confess');expect(schoolStatus(p).housePoints).toBe(base-10);expect(darkOf(p)).toMatchObject({trace:0,suspicion:0});expect(act(p,'dark:confess')).toBe(p);
  p=run(caught(p),'dark:confess');expect(schoolStatus(p).housePoints).toBe(base-10);p=run(caught(p),'dark:lie');expect(schoolStatus(p).housePoints).toBe(base-20);
 });
 it('rozdział II i dochodzenie nie karzą dwa razy za to samo',()=>{
  const p=student();p.stage=5;p.route='shadow';p.flags=['crypt-open','dark-used'];darkUsed(p,'shadow');const q=run(move(p,'crypt'),'chapter2-start');expect(q.flags).toContain('dark-exposed');expect(darkOf(q)).toMatchObject({trace:0,suspicion:0,inquiry:'punished'});
  const r=structuredClone(p);r.dark={knowledge:0,uses:2,trace:0,suspicion:0,day:Math.floor(r.time/DAY),inquiry:'punished'};expect(run(move(r,'crypt'),'chapter2-start').flags).not.toContain('dark-exposed');
 });
 it('ślad słabnie z czasem gry i po oczyszczeniu, nigdy poniżej zera',()=>{const p=student();darkUsed(p,'echo');expect(darkOf({...p,time:p.time+4*DAY}).trace).toBe(2);expect(darkOf({...p,time:p.time+90*DAY}).trace).toBe(0);expect(darkOf(run(rested(move(p,'dorm')),'dark:cleanse')).trace).toBe(0)});
});

describe('0.4 turniej',()=>{
 it('zaczyna się w lutym, daje jedno podejście dziennie i pozwala powtórzyć przegraną rundę',()=>{
  expect(tournamentBlocked(move(make('aster',0),'court'))).toContain('w lutym');let p=run(move(student(),'court'),'tour:fight');expect(p.combat!.encounter).toBe('tournament');expect(validateSave(p)).toBe(true);
  p=battle(p,'flee');expect(roundOf(p)).toBe(0);expect(tournamentBlocked(p)).toContain('jutro');expect(tournamentBlocked({...p,time:p.time+DAY})).toBeNull();
 });
 it('da się wygrać, a punkty domu nie sumują się ponad tabelę',()=>{
  let p=student();p.level=5;Object.assign(p.attrs,{power:7,control:6,resolve:6,mind:4,perception:5});p.spells={spark:60,ward:60,dispel:60,bind:60,flame:60,mend:40,petrify:40};const base=schoolStatus(p).housePoints;
  for(let i=0;i<20&&roundOf(p)<ROUNDS.length;i++){p=rested(move({...p,time:p.time+DAY},'court'));p=run(p,'tour:fight');for(let t=0;p.combat&&t<80;t++)p=battle(p,thinking(p))}
  expect(p.flags).toContain('tour-won');expect(schoolStatus(p).housePoints).toBe(base+18);expect(act(move({...p,time:p.time+DAY},'court'),'tour:fight').combat).toBeNull();expect(p.flags).not.toContain('duel-win');
 });
});

describe('0.4 Puchar Domów',()=>{
 it('zakończone Puchary z 0.3.0 pozostają bez zmian',()=>{const p=load(settled);expect(p.school!.cup!.rule).toBeUndefined();const own=cupTable(p).find(r=>r.house===p.house)!;expect(own.player).toBe(p.school!.cup!.contribution);expect(own.others).toBe(othersScore([p.name,p.origin,p.wand,p.portrait].join('|'),p.house,YEAR,1));expect((own.place===1)).toBe(p.school!.cup!.won);expect(act(move(p,'dorm'),'rest').school!.cup).toEqual(p.school!.cup)});
 it('udział ucznia rośnie zawsze, ale coraz wolniej',()=>{let last=-99;for(let n=-30;n<=300;n++){const s=cupShare(n);expect(s).toBeGreaterThanOrEqual(last);last=s}expect(cupShare(-25)).toBe(-25);expect(cupShare(40)).toBe(40);expect(cupShare(100)).toBe(70);expect(cupShare(200)).toBe(90)});
 it('aktywność pomaga, lecz nie gwarantuje zwycięstwa, a domy są równe',()=>{
  const keys=Object.keys(HOUSES) as House[],n=3000,schools=Array.from({length:n},(_,i)=>keys.map(k=>othersScore('Uczeń '+i+'|ordinary|ash|0',k,YEAR)));
  const rate=(h:House,points:number)=>{let w=0;for(const base of schools){const s=base.map((v,k)=>v+(keys[k]===h?cupShare(points):0));if(s[keys.indexOf(h)]===Math.max(...s))w++}return w/n};
  for(const h of keys){expect(rate(h,0)).toBeGreaterThan(.2);expect(rate(h,0)).toBeLessThan(.31);const top=rate(h,200);expect(top).toBeGreaterThan(.55);expect(top).toBeLessThan(.85);expect(rate(h,60)).toBeGreaterThan(rate(h,0)+.08)}
 });
});

describe('0.4 zgodność i całość',()=>{
 it('powtarzanie samej osłony z talentem Odbicie nie wygrywa z bossem',()=>{expect(series('defender','sentinel',spam('ward'),20).win).toBeLessThan(.2)});
 it.each([['0.1.0',old1],['0.2.0',old2],['0.3.0',old3]] as const)('zapis %s przechodzi do drugiego semestru bez niekontrolowanych punktów',(_,f)=>{
  const p=load(f);expect(validateSave(p)).toBe(true);expect(p.mentors??p.dark??p.tournament).toBeUndefined();const q=structuredClone(p);q.time=Math.max(q.time,FEB);q.combat=null;expect(earnedPoints(q)).toBe(earnedPoints(p));expect(openScenes(q).length).toBeGreaterThanOrEqual(3);
  const r=run(rested(move(q,'classroom')),'sc:rafters:2');expect(validateSave(JSON.parse(JSON.stringify(r)))).toBe(true);
 });
 it('odrzuca uszkodzone nowe pola',()=>{const p=student();expect(validateSave({...p,dark:{} as never})).toBe(false);expect(validateSave({...p,mentors:{gandalf:{}} as never})).toBe(false);expect(validateSave({...p,tournament:{round:9,day:0}})).toBe(false);expect(validateSave({...p,tournament:{round:4,day:3}})).toBe(true)});
 it('puste kliknięcia i czekanie nie dają nagród',()=>{let p=student();const before=[p.level,p.xp,schoolStatus(p).housePoints,earnedPoints(p)];for(let i=0;i<40;i++)p=run(p,'school:wait');expect([p.level,p.xp,schoolStatus(p).housePoints,earnedPoints(p)]).toEqual(before)});
 it('kamienie milowe mają niepowtarzalne identyfikatory, a żaden wzór biegłości nie zna domu',()=>{expect(new Set(MILESTONES.map(m=>m.id)).size).toBe(MILESTONES.length);for(const s of SPEC_IDS)expect(new Set((Object.keys(HOUSES) as House[]).map(h=>affinity({...student(h),attrs:student('aster').attrs},s))).size).toBe(1)});
 it('pojedynek treningowy nadal nie wpływa na turniej',()=>{const p=startCombat(move(student(),'court'),'cato');expect(p.combat!.encounter).toBeUndefined();expect(ENCOUNTER_IDS.every(i=>!doneEncounter(p,i))).toBe(true);expect(encounterBlocked(p,'enc:echo:0')).not.toBeNull();expect(encounterOf('nic')).toBeUndefined()});
});
