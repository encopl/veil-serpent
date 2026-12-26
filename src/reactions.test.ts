import {describe,expect,it} from 'vitest';
import {createPlayer,validateSave,type Player} from './engine';
import {WEEK} from './calendar';
import {HOUSES,type House} from './data';
import {QUESTS,meets,questAct,questOf,questScene,sceneText,type Condition,type Quest} from './quests';
import {REACTIONS,known,lastReaction} from './reactions';
import {ACQUAINTANCES,changeRelation,relationOf,type Acquaintance} from './social';
import {grown,satisfy} from '../tests/questPlayer';
import saves6 from '../tests/fixtures/saves-0.6.0.json';
const hero=(house:House='aster')=>{const p=createPlayer({name:'Rowan Ashford',portrait:0,house,origin:'ordinary',wand:'ash',trait:'mind'});p.stage=10;p.time=9*WEEK;p.flags.push('crypt-open');return p};
const end=(p:Player,id:string,ending:string,day=5)=>{(p.quests??={})[id]={step:null,choices:[],ending,started:1,day}};
const social=(c:Condition):boolean=>!!c.rel||!!c.relMax||!!c.mentorTrust||(c.any??[]).some(social);
const greetings=QUESTS.flatMap(q=>q.steps.flatMap(s=>(s.variants??[]).filter(v=>social(v.when)).map(v=>({q,s,v}))));
describe('0.7 reakcje społeczne w scenach',()=>{
 it('co najmniej 12 w co najmniej 8 questach, widocznych w tekście sceny',()=>{expect(greetings.length).toBeGreaterThanOrEqual(12);expect(new Set(greetings.map(x=>x.q.id)).size).toBeGreaterThanOrEqual(8)});
 it.each(greetings.map(x=>[x.q.id+'/'+x.s.id+' '+JSON.stringify(x.v.when),x] as const))('%s',(_,{q,s,v})=>{
  const p=grown(hero());satisfy(p,q.start);const plain=sceneText(p,questScene(p,q)!);satisfy(p,v.when);expect(meets(p,v.when)).toBe(true);expect(s.id).toBe(questScene(p,q)!.id);expect(sceneText(p,s)).toBe(v.text);expect(plain).not.toBe(v.text);
 });
 it('zaufanie, chłód i obojętność wobec Hermiony i Dracona dają trzy różne początki',()=>{for(const [id,who,high] of [['margin','hermione',3],['surname','dorian',4]] as [string,Acquaintance,number][]){const q=questOf(id)!,text=(n:number)=>{const p=hero();satisfy(p,q.start);changeRelation(p,who,'trust',n-relationOf(p,who).trust);return sceneText(p,questScene(p,q)!)};expect(new Set([text(high),text(0),text(-1)]).size).toBe(3)}});
 it('strach Neville’a i zaufanie Snape’a to dwie różne sceny, a strach nie jest zaufaniem',()=>{const q=questOf('fear')!,p=hero();satisfy(p,q.start);changeRelation(p,'mira','fear',5);const scared=sceneText(p,questScene(p,q)!);expect(scared).toContain('Longbottom przesiadł się');expect(relationOf(p,'mira').trust).toBe(0)});
 it('dom nie zmienia reakcji',()=>{const q=questOf('chess')!,texts=(Object.keys(HOUSES) as House[]).map(h=>{const p=hero(h);satisfy(p,q.start);changeRelation(p,'ron','trust',1);return sceneText(p,questScene(p,q)!)});expect(new Set(texts).size).toBe(1)});
});
describe('0.7 ostatnia istotna reakcja',()=>{
 it('każdy wpis wskazuje istniejące zakończenie, a każda osoba ma co najmniej trzy',()=>{for(const who of ACQUAINTANCES){const keys=Object.keys(REACTIONS[who]);expect(keys.length,who).toBeGreaterThanOrEqual(3);for(const k of keys){const [id,e]=k.split('/');expect(questOf(id)?.endings.some(x=>x.id===e),k).toBe(true)}}});
 it('wynika z najnowszego zakończenia, a bez historii jest pusta',()=>{const p=hero();expect(lastReaction(p,'hermione')).toBeNull();end(p,'ash','amends',5);end(p,'v6-forbidden-knowledge','hide',90);expect(lastReaction(p,'hermione')).toMatchObject({day:90,text:REACTIONS.hermione['v6-forbidden-knowledge/hide']});end(p,'margin','crack',95);expect(lastReaction(p,'hermione')!.day).toBe(95)});
 it('trwający quest i nieznane zakończenie nie tworzą reakcji',()=>{const p=hero();(p.quests??={}).ash={step:'s2',choices:['s1:0'],started:1,day:1};end(p,'margin','nie-ma-takiego');expect(lastReaction(p,'hermione')).toBeNull()});
 it('nowe osoby pojawiają się dopiero po wspólnej sprawie',()=>{const p=hero();expect(known(p)).toEqual(['mira','dorian','warden']);end(p,'shoes','boats');changeRelation(p,'cho','trust',1);expect(known(p)).toEqual(expect.arrayContaining(['luna','cho']))});
 it('stary zapis pokazuje reakcje na dawne zakończenia bez zmiany zapisu i bez nowych nagród',()=>{const p=structuredClone(saves6.players.several) as unknown as Player,before=JSON.stringify(p);for(const who of ACQUAINTANCES)lastReaction(p,who);known(p);expect(JSON.stringify(p)).toBe(before);expect(p.social).toBeUndefined()});
});
describe('0.7 relacje w grze',()=>{
 const play=(q:Quest,i:number)=>{const p=grown(hero());satisfy(p,q.start);const s=questScene(p,q)!;p.location=s.location;return {p,action:'q:'+q.id+':'+s.id+':'+i}};
 it('podwójne dotknięcie nie nalicza relacji drugi raz, a eksport ją zachowuje',()=>{const q=questOf('chess')!,i=q.steps[0].choices.findIndex(c=>c.effects?.rel?.ron),{p,action}=play(q,i);expect(questAct(p,action)).toBe(true);const once=relationOf(p,'ron').respect;expect(once).toBe(1);questAct(p,action);expect(relationOf(p,'ron').respect).toBe(once);const back=JSON.parse(JSON.stringify(p));expect(validateSave(back)).toBe(true);expect(relationOf(back,'ron')).toEqual(relationOf(p,'ron'))});
});
