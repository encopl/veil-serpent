import {describe,expect,it} from 'vitest';
import {act,createPlayer,move,validateSave,type Player} from './engine';
import {WEEK,YEAR} from './calendar';
import type {House} from './data';
import {yearOf,type SchoolYear} from './year';
import {FAN_WAYS,GAME_MONTHS,PLANS,PLAYS,POSITIONS,ROLES,TURNS,captainOf,catchChance,fixtures,friendly,gameNow,keepsSeat,matchNow,oddsOf,planOf,plays,positionIn,quidBlocked,quidditchTraces,scoreOf,seasonOf,seasons,snitchless,table,teamOf,validateQuidditch,type Role} from './quidditch';
import {TEAMS} from './quidditchTexts';
const HOUSES:House[]=['veyr','aster','thorn','sol'];
const none={theory:null,practical:null},learned={knowledge:0,practice:0,lessons:0},cert={subjects:Object.fromEntries(['charms','transfiguration','defence','potions','herbology','history'].map(k=>[k,learned])),exams:none,points:0,won:false,tournament:0};
const ORD=['first','second','third','fourth','fifth','sixth'];
function at(year:SchoolYear,time:number,house:House='sol',name='Test'):Player{
 const p=createPlayer({name,portrait:0,house,origin:'ordinary',wand:'ash',trait:'mind'});p.stage=10;p.location='court';p.time=YEAR*(year-1)+time;
 if(year>1)p.years={year,start:YEAR*(year-1),base:0,...Object.fromEntries(ORD.slice(0,year-1).map(k=>[k,structuredClone(cert)]))} as unknown as Player['years'];return p;
}
const slot=(g:number)=>GAME_MONTHS[g]*WEEK+21;
const joined=(year:SchoolYear,role:Role,house:House='sol',name='Test')=>act(at(year,0,house,name),'quid:join:'+role);
const jump=(p:Player,g:number)=>({...p,time:p.years!.start+slot(g)});
function playMatch(p:Player,pick=(q:Player)=>{const {plan,told}=planOf(q,matchNow(q)!);return told?plan as number:3}){
 p=act(p,'quid:match');expect(matchNow(p)).not.toBeNull();const seen:number[]=[];
 for(let n=0;matchNow(p);n++){expect(n).toBeLessThan(12);const m=matchNow(p)!;expect(validateSave(JSON.parse(JSON.stringify(p)))).toBe(true);const q=act(p,m.sight?(n%2&&!m.waited?'quid:hold':'quid:dive'):'quid:play:'+m.turn+':'+pick(p));expect(q).not.toBe(p);seen.push(m.turn);p=q}
 return {p,actions:new Set(seen).size};
}
describe('quidditch: dane',()=>{
 it('każda drużyna ma pełny skład w każdym roku, a gracz zajmuje dokładnie jedno miejsce',()=>{for(const h of HOUSES)for(const y of [2,3,4,5,6,7] as SchoolYear[]){const t=teamOf(h,y),n=(k:string)=>t.filter(m=>m.pos===k).length;expect([h,y,n('chaser')>=3,n('keeper'),n('beater'),n('seeker')]).toEqual([h,y,true,1,2,1]);expect(captainOf(h,y)).toBeTruthy();for(const pos of ['chaser','keeper','beater','seeker'] as const)expect(teamOf(h,y,pos)).toHaveLength(t.length-1)}});
 it('szukający zgadzają się z dotychczasową fabułą',()=>{const s=(h:House,y:SchoolYear)=>teamOf(h,y).find(m=>m.pos==='seeker')!.name;expect(s('thorn',6)).toBe('Harry Potter');expect(s('sol',4)).toBe('Cedrik Diggory');expect(s('sol',5)).not.toBe('Cedrik Diggory');expect(s('aster',3)).toBe('Cho Chang');expect(s('veyr',7)).toBe('Draco Malfoy');expect(captainOf('sol',5)).toBe('Hana Abbott')});
 it('każda pozycja ma po jednym zagraniu na każde ustawienie i jedno spokojne',()=>{for(const x of Object.values(PLAYS)){expect(x.map(k=>k.fit)).toEqual([0,1,2,-1]);expect(x[3].c).toBe(-1)}expect(PLANS).toHaveLength(3);expect(Object.keys(POSITIONS)).toHaveLength(4)});
 it('żadne zdanie nie zdradza płci gracza',()=>{const text=JSON.stringify([PLAYS,TEAMS]);expect(text).not.toMatch(/\p{L}+(łeś|łaś)(?!\p{L})/u)});
});
describe('quidditch: sezon',()=>{
 it('każdy gra z każdym dokładnie raz',()=>{for(const h of HOUSES)for(const y of [2,3,4,5,6,7] as SchoolYear[]){const f=fixtures(at(y,0,h)),pairs=f.map(x=>[x.home,x.away].sort().join());expect(new Set(pairs).size).toBe(6);expect(f.every((x,i)=>(x.home===h||x.away===h)===(i%2===0))).toBe(true)}});
 it('pierwszy rok zostaje bez zmian',()=>{const p=at(1,slot(0));for(const a of ['quid:join:chaser','quid:fan:lee','quid:wait','quid:match'])expect(act(p,a)).toBe(p)});
 it('nabór kosztuje jedną porę i działa raz',()=>{const p=at(3,0),q=act(p,'quid:join:keeper');expect(q.time).toBe(p.time+1);expect(seasonOf(q).role).toBe('keeper');expect(act({...q,school:{...q.school!,report:null}},'quid:join:beater')).toMatchObject({time:q.time});expect(quidBlocked(at(3,5*WEEK),'quid:join:keeper')).toMatch(/wrześniu/)});
 it('miejsce szukającego: od piątego roku, w Gryffindorze od siódmego',()=>{for(const h of HOUSES){const from=h==='thorn'?7:5;expect(quidBlocked(at((from-1) as SchoolYear,0,h),'quid:join:seeker:race')).toMatch(/od roku/);expect(quidBlocked(at(from as SchoolYear,0,h),'quid:join:seeker:race')).toBeNull();expect(quidBlocked(at(from as SchoolYear,0,h),'quid:join:seeker:ask')).toMatch(/zaufanie 8/);expect(quidBlocked(at(from as SchoolYear,0,h),'quid:join:seeker')).toBe('Wybierz sposób.')}});
 it('wywalczone miejsce zostaje na następny rok, a zgranie wraca w połowie',()=>{
  let p=act(at(5,0,'veyr'),'quid:join:seeker:behind');expect(seasonOf(p).role).toBe('seeker');expect(p.rels.dorian.trust).toBe(-3);p.quidditch!.season.team=8;
  const next=at(6,0,'veyr');next.quidditch=p.quidditch;expect(keepsSeat(next)).toBe(true);p=act(next,'quid:join:seeker');expect(seasonOf(p)).toMatchObject({year:6,role:'seeker',team:6});expect(p.rels.dorian.trust).toBe(0)});
 it('przegrana próba daje miejsce zmiennika, a wynik nie zależy od ponowienia',()=>{const ends=new Set<Role|null>();for(let i=0;i<40;i++){const p=at(5,0,'aster','Próba '+i),a=act(p,'quid:join:seeker:race'),b=act(p,'quid:join:seeker:race');expect(seasonOf(a).role).toBe(seasonOf(b).role);ends.add(seasonOf(a).role)}expect(ends).toEqual(new Set(['seeker','reserve']))});
 it('zmiennik gra tylko w lutym',()=>{const p=joined(3,'reserve');expect([0,2,4].map(g=>plays(p,g))).toEqual([false,true,false]);expect(positionIn(p,2)).toBe('seeker')});
 it('treningi: najwyżej jeden w miesiącu i cztery w sezonie',()=>{let p=joined(3,'chaser');const t=p.time;p=act(p,'quid:train:drill');expect(p.time).toBe(t+1);expect(seasonOf(p).team).toBe(4);expect(act(p,'quid:train:scout')).toBe(p);for(const m of [1,2,3])p=act({...p,time:p.years!.start+m*WEEK},'quid:train:drill');expect(seasonOf(p).trained).toHaveLength(4);expect(quidBlocked({...p,time:p.years!.start+4*WEEK},'quid:train:drill')).toMatch(/wystarczą/)});
});
describe('quidditch: mecz',()=>{
 const roles=ROLES.filter(r=>r!=='reserve');
 it.each(roles)('%s: mecz trwa 4–7 kwadransów, kosztuje jedną porę i nagradza raz',role=>{
  for(let i=0;i<30;i++)for(const house of HOUSES){const base=joined(role==='seeker'?(house==='thorn'?7:5):3,role==='seeker'?'keeper':role,house,'Mecz '+i);if(role==='seeker')base.quidditch!.season.role='seeker';
   const before=jump(base,0),{p,actions}=playMatch(before);expect(actions).toBeGreaterThanOrEqual(4);expect(actions).toBeLessThanOrEqual(TURNS+1);expect(p.time).toBe(before.time+1);const s=scoreOf(p,0)!;expect(s.snitch).toBeTypeOf('boolean');
   expect(p.school!.ledger['quidditch:0']).toBe(s.us>s.them?8:3);expect(act(p,'quid:match')).toBe(p);expect(act(p,'quid:fan:lee')).toBe(p);expect(p.points).toBeLessThanOrEqual(before.points+2);expect(validateSave(p)).toBe(true)}});
 it('w trakcie meczu nie da się zrobić nic innego, a powtórzone dotknięcie nic nie zmienia',()=>{const p=act(jump(joined(3,'keeper'),0),'quid:match');expect(move(p,'hall')).toBe(p);for(const a of ['school:wait','rest','craft:gather:mint','trip:permit:home','quid:train:drill'])expect(act(p,a)).toBe(p);const q=act(p,'quid:play:0:3');expect(act(q,'quid:play:0:3')).toBe(q)});
 it('wczytanie zapisu niczego nie losuje od nowa, także po imporcie z nowym id',()=>{const p=act(jump(joined(4,'beater'),2),'quid:match'),q={...structuredClone(p),id:'inne'};expect(matchNow(act(q,'quid:play:0:1'))).toEqual(matchNow(act(p,'quid:play:0:1')))});
 it('pokazana szansa to ta sama, której używa mecz',()=>{const wins=[0,0],told:number[]=[];for(let i=0;i<900;i++){const p=act(jump(joined(3,'chaser','sol','Szansa '+i),0),'quid:match'),m=matchNow(p)!,o=oddsOf(p,m,0);told.push(o.chance);wins[0]+=o.chance/100;wins[1]+=matchNow(act(p,'quid:play:0:0'))!.hits}expect(Math.abs(wins[0]-wins[1])/900).toBeLessThan(.04)});
 it('powtórka, brak sił i złe ustawienie obniżają szansę',()=>{const p=act(jump(joined(3,'chaser'),0),'quid:match'),m={...matchNow(p)!},c=(x:object,n=0)=>oddsOf(p,{...m,...x},n).chance;expect(c({last:0})).toBe(c({})-12);expect(c({st:0})).toBe(c({})-20)});
 it('prowadzenie zwiększa szansę na znicz',()=>{const p=act(jump(joined(3,'chaser'),0),'quid:match'),m=matchNow(p)!;expect(catchChance(p,{...m,us:100})).toBeGreaterThan(catchChance(p,m)+10)});
 it('kwiecień siódmego roku: siedem kwadransów bez znicza, szukający gra w ataku',()=>{const base=joined(7,'keeper','thorn');base.quidditch!.season.role='seeker';const p=jump(base,4);expect(snitchless(p,4)).toBe(true);expect(positionIn(p,4)).toBe('chaser');const r=playMatch(p);expect(r.actions).toBe(7);expect(scoreOf(r.p,4)!.snitch).toBeUndefined()});
});
describe('quidditch: tabela, trybuny i historia',()=>{
 it('spóźnienie o jedną porę jest dozwolone, o dwie już nie',()=>{const p=joined(3,'chaser');expect(gameNow({...p,time:p.years!.start+slot(0)+1})?.game).toBe(0);const late={...p,time:p.years!.start+slot(0)+2};expect(gameNow(late)).toBeNull();expect(scoreOf(late,0)).not.toBeNull()});
 it('kibic: trzy sposoby w roku, wynik zgodny z tabelą',()=>{let p=at(4,0);for(const [i,w] of FAN_WAYS.entries()){p=act({...p,time:p.years!.start+slot(i),location:'court'},'quid:fan:'+w);const s=scoreOf(p,i)!;expect(p.school!.report!.lines.join()).toContain(s.us+' : '+s.them)}expect(quidBlocked(jump(p,3),'quid:fan:lee')).toMatch(/już było/)});
 it('czekanie dochodzi dokładnie do południa w dniu meczu',()=>{const p=act({...at(2,3),location:'hall'},'quid:wait');expect(p.time-p.years!.start).toBe(slot(0))});
 it('mistrzostwo liczy się raz i tylko dla kogoś, kto grał',()=>{let champion=0;for(let i=0;i<60;i++){let p=joined(3,'keeper','sol','Sezon '+i);for(const g of [0,2,4])p=playMatch(jump(p,g)).p;p={...p,time:p.years!.start+slot(5)+2,location:'court'};expect(table(p).every(r=>r.played===3)).toBe(true);const q=act(p,'school:wait');expect(q.quidditch!.season.settled).toBe(table(p)[0].house==='sol');const again=act(q,'school:wait');expect(again.school!.ledger['quidditch:mistrzostwo']).toBe(q.school!.ledger['quidditch:mistrzostwo']);champion+=+q.quidditch!.season.settled!;if(q.quidditch!.season.settled)expect(quidditchTraces(q)[0]).toMatch(/mistrzostwo/)}expect(champion).toBeGreaterThan(10);expect(champion).toBeLessThan(45);
  const idle=act({...at(3,0),time:YEAR*2+slot(5)+4},'school:wait');expect(idle.quidditch).toBeUndefined()});
 it('stary sezon przechodzi do historii i trafia do kroniki',()=>{const p=playMatch(jump(joined(3,'beater'),0)).p,next=at(4,0);next.quidditch=p.quidditch;expect(seasonOf(next).role).toBeNull();const q=act(next,'quid:join:keeper');expect(q.quidditch!.past).toHaveLength(1);expect(seasons(q)).toHaveLength(1);expect(yearOf(q)).toBe(4);expect(validateSave(q)).toBe(true)});
 it('uszkodzony zapis meczu jest odrzucany',()=>{const good=act(jump(joined(3,'chaser'),0),'quid:match').quidditch!;expect(validateQuidditch(good,3)).toBe(true);expect(validateQuidditch(good,2)).toBe(false);const bad=(f:(x:any)=>void)=>{const x=structuredClone(good);f(x);return validateQuidditch(x,3)};
  for(const f of [(x:any)=>x.match.game=1,(x:any)=>x.match.turn=9,(x:any)=>x.season.role='kapitan',(x:any)=>x.season.team=99,(x:any)=>x.season.played={'0':{us:1,them:2}},(x:any)=>x.match.sight=true,(x:any)=>x.season.fan=['x'],(x:any)=>x.past=[{}],(x:any)=>x.v=2])expect(bad(f)).toBe(false)});
 it('zaufanie do ludzi z drużyny daje najwyżej dwa punkty zgrania',()=>{const p=at(3,0,'thorn');expect(friendly(p)).toBe(0);p.social={v:1,people:{ginny:{trust:20,respect:0,fear:0},harry:{trust:20,respect:0,fear:0},ron:{trust:20,respect:0,fear:0}}};expect(friendly(p)).toBe(2)});
});
