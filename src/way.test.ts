import {describe,expect,it} from 'vitest';
import {DAY,WEEK,YEAR} from './calendar';
import {gatherYield,payOf,priceOf} from './craft';
import {triesOf} from './clubs';
import {darkOf} from './darkArts';
import {ensureSchool,focusOf} from './education';
import {act,createPlayer,maxHP,maxMana,validateSave,type Player} from './engine';
import {eveningFree} from './evenings';
import {foresee} from './foresight';
import {penalty,penaltyText} from './regulations';
import {SUBJECT_IDS} from './curriculum';
import {QUESTS,choiceVisible,questBlocked,questStatus,wayEcho,wayFateTraces} from './quests';
import {WAY_ECHO} from './wayEcho';
import {WAY_FATE} from './wayFate';
import {TERM_IDS,openScenes,termScene} from './secondTerm';
import {PERKS,SKILLS,SKILL_IDS,type Perk} from './skills';
import {SPEC_IDS,affinity,type SpecId} from './specializations';
import {TALENTS,TALENT_IDS,freePoints,pathBlocked,tierLimit,treeOf,type TalentId} from './talents';
import {teaCost,tripCost} from './travel';
import {TRIPS} from './trips';
import {SKILL_COST,WAYS,fieldCost,hasPerk,pairOf,validWay,wayOf,wayTraces} from './way';
import {WAY_SCENES} from './wayTerm';
import {yearOf} from './year';
const CERT={subjects:Object.fromEntries(SUBJECT_IDS.map(s=>[s,{knowledge:50,practice:40,lessons:5}])),exams:{theory:60,practical:60},points:50,won:false,tournament:0};
/** Postać w podanej chwili podanego roku. */
function date(p:Player,year:number,time=0){p.time=(year-1)*YEAR+time;if(year>1)p.years={year,start:(year-1)*YEAR,base:0,...Object.fromEntries(['first','second','third','fourth','fifth','sixth'].slice(0,year-1).map(k=>[k,structuredClone(CERT)]))} as unknown as Player['years'];return p}
/** Uczeń w podanym roku, biegły we wszystkim. */
function pupil(year:number):Player{
 const p=createPlayer({name:'Droga',portrait:0,house:'sol',origin:'ordinary',wand:'ash',trait:'mind'});p.stage=10;date(p,year);p.location='dorm';p.level=30;p.coins=100;
 p.attrs={power:8,control:8,mind:8,resolve:8,empathy:8,perception:8};p.morals={...p.morals,ambition:12,compassion:12,loyalty:12,power:12};ensureSchool(p);for(const k of ['spark','bind','flame','reducto','ward','dispel','impede','patronum','mend','aguamenti','vulnera','ferula','repair','levitate','unlock','accio','diffindo','glacius','light','silence','confundo','revelio'] as const)p.spells[k]=100;return p;
}
const withSkill=(k:Perk,year=7):Player=>{const p=pupil(year),id=SKILL_IDS.find(s=>SKILLS[s].perk===k)!;p.path={talents:[],way:SKILLS[id].spec,since:3,skills:[id]};return p};
describe('główna droga',()=>{
 it('wybiera się ją od roku III, w pokoju wspólnym, i nic nie nagli',()=>{
  expect(pathBlocked(pupil(2),'path:way:healer')).toContain('od trzeciego roku');const p=pupil(3);p.location='hall';expect(pathBlocked(p,'path:way:healer')).toContain('Pokój wspólny');p.location='dorm';
  const q=act(p,'path:way:healer');expect(wayOf(q)).toBe('healer');expect(q.time-p.time).toBe(1);expect(act(q,'path:way:healer')).toBe(q);p.time+=5*WEEK;expect(pathBlocked(p,'path:way:healer')).toBeNull();
 });
 it('zmiana raz w roku, we wrześniu: talenty zostają, punkty za umiejętności wracają, kronika pamięta',()=>{
  let p=act(pupil(4),'path:way:healer');p=act(p,'path:skill:he4-pocket');p=act(p,'path:learn:'+treeOf('healer')[0]);
  expect(pathBlocked(p,'path:way:scholar')).toContain('raz w roku');date(p,5,5*WEEK);expect(pathBlocked(p,'path:way:scholar')).toContain('wrześniu');date(p,5);const free=freePoints(p);
  const q=act(p,'path:way:scholar');expect(q.time-p.time).toBe(2);expect(wayOf(q)).toBe('scholar');expect(q.path!.talents).toEqual(p.path!.talents);expect(q.path!.skills).toBeUndefined();expect(freePoints(q)).toBe(free+SKILL_COST);
  expect(wayTraces(q)).toEqual(['Główna droga: uzdrowiciel, a w końcu badacz magii.']);expect(validateSave(structuredClone(q))).toBe(true);
 });
 it('Mistrz jest jeden, Znawca w głównej drodze i jednej drugiej, a dawne talenty zostają',()=>{
  const tier=(s:SpecId,n:number)=>treeOf(s).find(t=>TALENTS[t].tier===n)!,p=pupil(3);p.path={talents:[]};expect(tierLimit(p,tier('duelist',3))).toBeNull();
  p.path={talents:[tier('duelist',3)]};expect(tierLimit(p,tier('healer',3))).toContain('Jeden talent Mistrza');p.path={talents:[],way:'healer',since:3};
  expect(tierLimit(p,tier('duelist',3))).toContain('głównej drodze');expect(tierLimit(p,tier('healer',3))).toBeNull();
  p.path.talents=[tier('duelist',2)];expect(tierLimit(p,tier('scholar',2))).toContain('jednej drugiej');expect(tierLimit(p,tier('healer',2))).toBeNull();expect(tierLimit(p,treeOf('scholar')[0])).toBeNull();
  const old=pupil(6);old.path={talents:TALENT_IDS.filter(t=>!TALENTS[t].excludes) as TalentId[]};expect(validateSave(old)).toBe(true);
 });
 it('Czarnoksiężnika nie trzeba okupić okrucieństwem',()=>{const p=pupil(4);p.morals=Object.fromEntries(Object.keys(p.morals).map(k=>[k,0])) as Player['morals'];p.dark={knowledge:40,uses:0,trace:0,suspicion:0,day:0,inquiry:'none'};p.flags.push('dark-scholar');expect(affinity(p,'dark')).toBeGreaterThanOrEqual(40)});
 it('każda droga ma zdolność, ciężar i pytanie',()=>{for(const s of SPEC_IDS)for(const t of Object.values(WAYS[s]))expect(t.length).toBeGreaterThan(20)});
 it('zepsuty zapis drogi jest odrzucany',()=>{expect(validWay({talents:[]})).toBe(true);for(const x of [{way:'x',since:3},{way:'healer'},{since:3},{way:'healer',since:2},{way:'healer',since:4,skills:['du4-read']},{way:'healer',since:4,skills:['he4-pocket','he4-pain']},{way:'healer',since:4,past:['x']}])expect(validWay(x)).toBe(false)});
});
describe('umiejętności drogi',()=>{
 it('po dwie do wyboru w każdym roku każdej drogi, z różnymi skutkami',()=>{expect(SKILL_IDS).toHaveLength(48);for(const s of SPEC_IDS){const perks=[4,5,6,7].flatMap(y=>{const pair=pairOf(s,y as 4);expect(pair).toHaveLength(2);return pair.map(x=>SKILLS[x].perk)});expect(new Set(perks).size).toBe(8)}expect(new Set(SKILL_IDS.map(x=>SKILLS[x].perk)).size).toBe(Object.keys(PERKS).length)});
 it('jedna na rok, tylko z własnej drogi i za punkty',()=>{let p=act(pupil(5),'path:way:duelist');const free=freePoints(p);expect(pathBlocked(p,'path:skill:he4-pocket')).toContain('innej drogi');expect(pathBlocked(p,'path:skill:du6-breath')).toContain('Od roku VI');p=act(p,'path:skill:du4-read');expect(freePoints(p)).toBe(free-SKILL_COST);expect(pathBlocked(p,'path:skill:du4-bow')).toContain('drugą');p=act(p,'path:skill:du5-reflex');expect(p.path!.skills).toHaveLength(2);const poor=act(pupil(5),'path:way:duelist');poor.path!.talents=[...TALENT_IDS];poor.level=1;poor.stage=2;expect(freePoints(poor)).toBeLessThan(SKILL_COST);expect(pathBlocked(poor,'path:skill:du4-read')).toContain('Brakuje')});
 it('gather, market, pay, retry, tea, trip, thrift',()=>{const p=pupil(7);
  expect(gatherYield(withSkill('gather'))).toBe(gatherYield(p)+1);expect(priceOf(withSkill('market'),45)).toBe(34);expect(priceOf(p,45)).toBe(45);expect(payOf(withSkill('pay'),10)).toBe(14);expect(triesOf(withSkill('retry'))).toBe(triesOf(p)+2);
  expect(teaCost(withSkill('tea'))).toBe(0);const t=TRIPS.find(x=>x.cost>0)!;expect(tripCost(withSkill('trip'),t)).toBe(Math.ceil(t.cost/2));expect(fieldCost(withSkill('thrift'),'reducto')).toBe(Math.ceil(fieldCost(p,'reducto')/2))});
 it('guard i penance łagodzą kary, ale nie pozwalają na wszystko',()=>{const r={level:3,guard:'',caught:'',warden:'filch'} as unknown as Parameters<typeof penalty>[1],p=pupil(7);expect(penalty(p,r)).toBe(3);expect(penalty(withSkill('guard'),r)).toBe(2);expect(penalty(withSkill('guard'),{...r,level:1})).toBe(1);expect(penaltyText(withSkill('penance'),2)).toContain('bez straty');expect(penaltyText(p,2)).toContain('punktów domu')});
 it('evening daje dwa wieczory w miesiącu, a nie trzy',()=>{const q=withSkill('evening');q.evenings={v:1,seen:{},last:Math.floor(q.time/WEEK)};expect(eveningFree(q)).toBe(true);q.evenings.twice=true;expect(eveningFree(q)).toBe(false);const p=pupil(7);p.evenings={v:1,seen:{},last:Math.floor(p.time/WEEK)};expect(eveningFree(p)).toBe(false)});
 it('focus i rest pomagają odpocząć, trace sprząta szybciej',()=>{const p=withSkill('focus');p.hp=1;p.mana=0;expect(focusOf(p)).toBe(8);const r=withSkill('rest');r.hp=10;r.mana=1;const n=act(r,'school:wait');expect(n.hp).toBeGreaterThanOrEqual(22);expect(n.mana).toBeGreaterThanOrEqual(13);expect(n.hp).toBeLessThanOrEqual(maxHP(n));expect(n.mana).toBeLessThanOrEqual(maxMana(n));
  const d=withSkill('trace'),now=Math.floor(d.time/DAY)+1;d.dark={knowledge:0,uses:1,trace:10,suspicion:8,day:now-5,inquiry:'none'};expect(darkOf(d).trace).toBe(6);const e=pupil(7);e.dark=d.dark;expect(darkOf(e).trace).toBe(8)});
 it('see i weigh dopowiadają przy wyborach, nie zdradzając liczb',()=>{let who=0,say=0;for(const q of QUESTS)for(const s of q.steps)for(const c of s.choices){const a=foresee(withSkill('see'),q,c),b=foresee(withSkill('weigh'),q,c);expect(a).toHaveLength(1);expect(b).toHaveLength(1);expect((a[0]+b[0]).match(/\d/)).toBeNull();who+=+a[0].startsWith('Zapamięta');say+=+b[0].startsWith('O Tobie')}expect(who).toBeGreaterThan(300);expect(say).toBeGreaterThan(300);expect(foresee(pupil(7),QUESTS[0],QUESTS[0].steps[0].choices[0])).toEqual([])});
 it('pozostałe umiejętności są podpięte w silniku',()=>{for(const k of ['prime','team','clubtrust','brew','errand'] as const)expect(hasPerk(withSkill(k),k)).toBe(true)});
});
describe('sceny drogi',()=>{
 it('dwadzieścia cztery: po jednej w latach III, IV, VI i VII każdej drogi',()=>{const ids=Object.keys(WAY_SCENES);expect(ids).toHaveLength(24);
  for(const s of SPEC_IDS)for(const y of [3,4,6,7]){const id='w'+y+'-'+s,scene=termScene(id)!;expect(TERM_IDS).toContain(id);expect(scene.year).toBe(y);const p=pupil(y);p.time+=9*WEEK;expect(openScenes(p)).not.toContain(id);p.path={talents:[],way:s,since:3};expect(openScenes(p)).toContain(id);expect(openScenes(p).filter(x=>x.startsWith('w'+y+'-'))).toEqual([id]);
   p.location=scene.location;for(let i=0;i<3;i++){const q=act(p,'sc:'+id+':'+i);expect(q).not.toBe(p);expect(yearOf(q)).toBe(y);expect(openScenes(q)).not.toContain(id)}
   for(const c of scene.choices){expect(c.need).toBeUndefined();expect(c.title.length).toBeLessThanOrEqual(60);expect(c.result.length).toBeGreaterThan(100);expect(c.effect.xp).toBe(scene.choices[0].effect.xp)}}});
 it('teksty nie zdradzają płci gracza i nie wstawiają romansów',()=>{const all=JSON.stringify(WAY_SCENES)+JSON.stringify(SKILLS)+JSON.stringify(WAYS);expect(all).not.toMatch(/(ałeś|ałaś|iłeś|iłaś|yłeś|yłaś|łbyś|łabyś)/);expect(all).not.toMatch(/pocał|zakochan|randk/i)});
});
describe('questy głównej drogi',()=>{
 const own=QUESTS.flatMap(q=>q.steps.flatMap(s=>s.choices.map((c,i)=>({q,s,c,i})))).filter(x=>x.c.need?.way&&!x.q.id.startsWith('y5-way-'));
 it('48 wyborów, po osiem na drogę, zawsze na końcu listy, ze śladem w następnej scenie, jeśli po wyborze jest jeszcze scena',()=>{
  expect(own).toHaveLength(48);for(const w of SPEC_IDS)expect(own.filter(x=>x.c.need!.way!.includes(w)),w).toHaveLength(8);
  for(const {q,s,i} of own){expect(s.choices.slice(i).every(c=>c.need?.way),q.id+'/'+s.id).toBe(true);if(!s.choices[i].next!.startsWith('end:'))expect(WAY_ECHO[q.id+':'+s.id+':'+i],q.id+'/'+s.id+'/'+i).toBeTruthy()}
  expect(Object.keys(WAY_ECHO)).toHaveLength(45);
 });
 it('wybór innej drogi jest ukryty, a własnej widoczny',()=>{
  for(const {c} of own){const w=c.need!.way![0],p=pupil(5);expect(choiceVisible(p,{...c,need:{way:[w]}})).toBe(false);p.path={talents:[],way:w,since:3};expect(choiceVisible(p,{...c,need:{way:[w]}})).toBe(true)}
 });
 it.each(SPEC_IDS)('quest drogi: %s ma trzy zakończenia, a każde wraca w siódmym roku i w kronice',w=>{
  const q=QUESTS.find(x=>x.id==='y5-way-'+w)!,p=pupil(5);date(p,5,24*WEEK);expect(questStatus(p,q)).toBe('hidden');p.path={talents:[],way:w,since:3};expect(questStatus(p,q)).toBe('available');
  expect(q.endings).toHaveLength(3);const found=new Set<string>();
  const walk=(x:Player,depth:number)=>{if(depth>6)throw Error('pętla');const r=x.quests?.[q.id],e=r?.ending;if(e){found.add(e);expect(wayFateTraces(x)).toEqual([WAY_FATE[q.id+':'+e].after]);expect(WAY_FATE[q.id+':'+e].supper).toBeTruthy();expect(validateSave(structuredClone(x))).toBe(true);return}
   const s=q.steps.find(y=>y.id===(r?.step??q.first))!;s.choices.forEach((_,i)=>{const y=structuredClone(x);y.location=s.location;const a='q:'+q.id+':'+s.id+':'+i;if(!questBlocked(y,a))walk(act(y,a),depth+1)})};
  walk(p,0);expect(found.size).toBe(3);
 });
 it('w ostatniej kolacji odzywa się tylko przeżyta historia',()=>{const q=QUESTS.find(x=>x.id==='ch14')!,p=pupil(7);p.quests={ch14:{step:'s4',choices:['s3:0']}} as unknown as Player['quests'];expect(wayEcho(p,q)).toBeUndefined();p.quests!['y5-way-healer']={choices:['s1:0'],ending:'walk'} as never;expect(wayEcho(p,q)).toBe(WAY_FATE['y5-way-healer:walk'].supper)});
});
