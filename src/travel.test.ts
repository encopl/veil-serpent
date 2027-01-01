import {describe,expect,it} from 'vitest';
import {act,createPlayer,maxHP,maxMana,move,startCombat,battle,validateSave,type Player} from './engine';
import {DAY,WEEK} from './calendar';
import {ACQUAINTANCES,changeRelation,relationOf} from './social';
import {questBlocked} from './quests';
import {TEA,TRIPS,type Trip,type TripId} from './trips';
import {keepsakes,mood,placeShut,teaGuests,travelBlocked,travelOf,tripsAhead,tripsNow} from './travel';
import saves8 from '../tests/fixtures/saves-0.8.0.json';
import {grown,second,third,fourth,fifth,sixth,seventh} from '../tests/questPlayer';
const all=TRIPS as readonly (Trip&{id:TripId})[];
/** Uczeń po rozmowie z Lupinem. Miesiąc liczony od września, dzień od poniedziałku. */
const at=(month:number,day=0,period=0):Player=>{const p=createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});p.stage=1;p.coins=60;p.time=month*WEEK+day*DAY+period;return p};
/** Ten sam dzień w roku, do którego należy wyjazd. */
const on=(t:Trip,month:number,day=0)=>t.year?({2:second,3:third,4:fourth,5:fifth,6:sixth,7:seventh}[t.year])(at(0),month*WEEK+day*DAY):at(month,day);
const free=(p:Player)=>{p.flags.push('permit-home');return p};
const go=(t:Trip,who=t.who[0])=>act(on(t,t.month,5),'trip:go:'+t.id+':'+who);
describe('miejsca poza zamkiem',()=>{
 it('Hogsmeade otwiera się w weekendy od października i wymaga zgody',()=>{
  expect(placeShut(free(at(0,5)),'village')).toMatch(/październiku/);expect(placeShut(at(1,5),'village')).toMatch(/zgody/);expect(placeShut(free(at(1,4)),'village')).toMatch(/soboty/);
  for(const d of [5,6])expect(placeShut(free(at(1,d,3)),'village')).toBeNull();const p=at(1,5);expect(move(p,'village')).toBe(p);expect(move(free(at(1,5)),'village').location).toBe('village')});
 it('Las zamyka się wieczorem, jezioro nie, a krypta działa po staremu',()=>{expect(placeShut(at(0,0,2),'forest')).toBeNull();expect(placeShut(at(0,0,3),'forest')).toMatch(/Hagrid/);expect(placeShut(at(0,0,3),'lake')).toBeNull();const p=at(0);p.stage=0;for(const l of ['forest','lake','village'] as const)expect(placeShut(p,l)).not.toBeNull();expect(placeShut(p,'crypt')).not.toBeNull();p.flags.push('crypt-open');expect(placeShut(p,'crypt')).toBeNull()});
 it('kto zostanie po zamknięciu, wraca do zamku, i to tylko raz w dzienniku',()=>{
  const v=act(move(free(at(1,6,3)),'village'),'school:wait');expect(v.location).toBe('hall');expect(v.journal[0]).toContain('Hogsmeade');
  const f=act(move(at(0,0,2),'forest'),'craft:gather:nettle');expect(f.location).toBe('court');expect(f.craft!.stock.nettle).toBe(2);expect(act(f,'school:wait').journal).toEqual(f.journal)});
 it('trwająca walka nie urywa się przy zamknięciu miejsca',()=>{let p=move(at(0,0,2),'court');p=startCombat(p,'duel');expect(p.combat).toBeTruthy();p.location='forest';p.time++;const n=battle(p,'focus');if(n.combat)expect(n.location).toBe('forest')});
 it('quest poza zamkiem mówi, dokąd iść',()=>{const p=free(at(2,0));expect(questBlocked(p,'q:v7-lost:s1:0')).toBe('Udaj się: Hogsmeade.')});
});
describe('zgoda na wyjścia',()=>{
 it('droga przez dom jest otwarta dla każdego, pozostałe mają cenę',()=>{
  const p=at(1);expect(travelBlocked(at(0),'trip:permit:home')).toMatch(/październiku/);expect(travelBlocked(p,'trip:permit:home')).toBeNull();expect(travelBlocked(p,'trip:permit:teacher')).toMatch(/Lupina/);expect(travelBlocked({...p,coins:4},'trip:permit:secret')).toMatch(/sykli/);
  const home=act(p,'trip:permit:home'),secret=act(p,'trip:permit:secret');expect(home.time).toBe(p.time+1);expect(home.flags).toContain('permit-home');expect(secret.coins).toBe(55);expect(secret.morals.law).toBe(-2);expect(act(home,'trip:permit:secret')).toBe(home);
  const t=at(1);t.rels.warden.trust=3;expect(act(t,'trip:permit:teacher').flags).toContain('permit-teacher')});
});
describe('herbata',()=>{
 it('raz na weekend, raz z każdą osobą i tylko z kimś znajomym',()=>{
  let p=free(at(1,5));p.rels.mira={trust:0,respect:0,fear:0};p.rels.dorian={trust:0,respect:0,fear:0};p.rels.warden={trust:0,respect:0,fear:0};expect(teaGuests(p)).toEqual([]);changeRelation(p,'luna','trust',1);changeRelation(p,'ron','respect',2);p=move(p,'village');expect(travelBlocked(p,'trip:tea:harry')).toMatch(/razem/);
  const n=act(p,'trip:tea:luna');expect(n.coins).toBe(55);expect(relationOf(n,'luna').trust).toBe(3);expect(travelBlocked(n,'trip:tea:ron')).toMatch(/miesiącu/);
  const later=move({...n,location:'hall',time:2*WEEK+5*DAY},'village');expect(travelBlocked(later,'trip:tea:luna')).toMatch(/była/);expect(travelBlocked(later,'trip:tea:ron')).toBeNull();changeRelation(later,'ron','fear',5);expect(teaGuests(later)).not.toContain('ron')});
 it('każda osoba ma własną scenę',()=>{expect(Object.keys(TEA).sort()).toEqual([...ACQUAINTANCES].sort());expect(new Set(Object.values(TEA)).size).toBe(ACQUAINTANCES.length)});
});
describe('wyjazdy: treść',()=>{
 it.each(all.map(t=>[t.id,t] as const))('%s: teksty mieszczą się w limitach, a każdy odcinek ma drogę bez wymagań',(_,t)=>{
  const len=(s:string,a:number,b:number)=>{const n=[...s].length;expect(n,s.slice(0,60)).toBeGreaterThanOrEqual(a);expect(n,s.slice(0,60)).toBeLessThanOrEqual(b)};
  for(const b of t.beats){len(b.title,1,40);len(b.text,150,600);expect(Object.keys(b.asides).sort()).toEqual([...t.who].sort());for(const a of Object.values(b.asides))len(a,20,220);expect([3,4]).toContain(b.choices.length);expect(new Set(b.choices.map(c=>c.mood)).size).toBe(3);expect(b.choices.some(c=>!c.need&&!c.spell&&!c.potion&&!c.coins)).toBe(true);for(const c of b.choices){len(c.title,1,45);len(c.desc,1,60);len(c.result,100,350)}}
  for(const e of Object.values(t.endings)){len(e.title,1,40);len(e.text,100,350);len(e.keepsake,1,40);len(e.about,1,80)}});
 it('żaden tekst nie zdradza płci gracza',()=>{const s=JSON.stringify([TRIPS,TEA]);expect(s.match(/(?<![\p{L}])(zrobiłeś|zrobiłaś|byłeś|byłaś|jesteś (gotowy|gotowa|sam|sama)|powinieneś|powinnaś)(?![\p{L}])/iu)).toBeNull()});
});
describe('wyjazdy: przebieg',()=>{
 it('można wyruszyć od piątku do niedzieli właściwego miesiąca, z Wielkiej Sali',()=>{
  for(const t of all){expect(tripsNow(on(t,t.month,3))).not.toContain(t);for(const d of [4,5,6])expect(tripsNow(on(t,t.month,d))).toContain(t);expect(tripsNow(on(t,t.month+1,5))).not.toContain(t);expect(tripsAhead(on(t,0))).toContain(t);const p=move(on(t,t.month,5),'library');expect(travelBlocked(p,'trip:go:'+t.id+':'+t.who[0])).toMatch(/Wielka Sala/);expect(travelBlocked(on(t,t.month,5),'trip:go:'+t.id+':dumbledore')).toMatch(/towarzysz/)}});
 it('każda z 27 dróg każdego wyjazdu kończy się pamiątką, trwa cztery pory i wraca do zamku',()=>{
  for(const t of all){const ends=new Set<string>();for(let k=0;k<27;k++){const picks=[k%3,Math.floor(k/3)%3,Math.floor(k/9)];let p=on(t,t.month,5);const start=p.time;p=grown(p);p.coins=60;p=act(p,'trip:go:'+t.id+':'+t.who[k%t.who.length]);expect(p.travel?.now?.picks).toEqual([]);expect(p.coins).toBe(60-t.cost);
   picks.forEach((n,i)=>{const a='trip:pick:'+i+':'+n;expect(travelBlocked(p,a)).toBeNull();const next=act(p,a);expect(next.time).toBe(p.time+1);expect(act(next,a)).toBe(next);expect(validateSave(JSON.parse(JSON.stringify(next)))).toBe(true);p=next});
   expect(p.travel!.now).toBeUndefined();expect(p.time-start).toBe(4);expect(p.location).toBe('hall');expect([p.hp,p.mana]).toEqual([maxHP(p),maxMana(p)]);const d=travelOf(p).done[t.id]!;expect(d.end).toBe(mood(t,picks));ends.add(d.end);expect(keepsakes(p)[0].keepsake).toBe(t.endings[d.end].keepsake);expect(tripsNow({...p,time:start})).not.toContain(t)}
   expect(ends.size).toBe(3)}});
 it('ferie wyklucza się nawzajem, pozostałych wyjazdów nie',()=>{let p=go(all[0]);for(let i=0;i<3;i++)p=act(p,'trip:pick:'+i+':0');const back={...p,time:3*WEEK+5*DAY};expect(tripsNow(back)).toEqual([]);expect(tripsNow({...p,time:7*WEEK+5*DAY}).map(t=>t.id)).toEqual(['alley'])});
 it('w trakcie wyjazdu nic innego nie działa, a stan przetrwa zapis',()=>{const p=go(all[1]);for(const a of ['school:wait','rest','drink','craft:gather:mallow','trip:tea:luna','spell:ward','q:ash:s1:0'])expect(act(p,a),a).toBe(p);expect(move(p,'library')).toBe(p);const back=JSON.parse(JSON.stringify(p)) as Player;expect(validateSave(back)).toBe(true);expect(act(back,'trip:pick:0:1').travel!.now!.picks).toEqual([1])});
 it('zaklęcie w wyjeździe kosztuje energię raz i wymaga znajomości',()=>{let p=act(go(all[0]),'trip:pick:0:0');expect(travelBlocked(p,'trip:pick:1:0')).toMatch(/Nie znasz/);p.spells.flame=20;const n=act(p,'trip:pick:1:0');expect(p.mana-n.mana).toBe(6);expect(n.spells.flame).toBe(30)});
});
describe('zapisy',()=>{
 it('zapisy z 0.8.0 wczytują się bez zmian',()=>{for(const p of Object.values(saves8.players) as unknown as Player[]){const copy=structuredClone(p);expect(validateSave(p)).toBe(true);expect(p.travel).toBeUndefined();travelOf(p);keepsakes(p);teaGuests(p);expect(p).toEqual(copy)}
  expect((saves8.players.brew as unknown as Player).craft!.brew).toBeTruthy();expect(act(saves8.players.brew as unknown as Player,'craft:move:wait:1').craft!.brew!.moves).toHaveLength(2)});
 it('uszkodzony rekord wyjazdów jest odrzucany',()=>{const p=at(3);const bad=(t:unknown)=>validateSave({...p,travel:t});expect(bad({v:1,done:{},tea:{}})).toBe(true);
  for(const t of [null,[],{v:2,done:{},tea:{}},{v:1,done:{}},{v:1,done:{},tea:{obcy:1}},{v:1,done:{},tea:{luna:-1}},{v:1,done:{},tea:{},now:{id:'burrow',who:'ron',picks:[0,0,0]}},{v:1,done:{},tea:{},now:{id:'burrow',who:'cho',picks:[]}},{v:1,done:{},tea:{},now:{id:'x',who:'ron',picks:[]}},{v:1,done:{burrow:{who:'ron',picks:[0,1],end:'warm',day:3}},tea:{}},{v:1,done:{burrow:{who:'ron',picks:[0,1,9],end:'warm',day:3}},tea:{}},{v:1,done:{burrow:{who:'ron',picks:[0,1,2],end:'zły',day:3}},tea:{}}])expect(bad(t),JSON.stringify(t)).toBe(false)});
});
