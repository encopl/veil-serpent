import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {act,validateSave,type Player} from './engine';
import {WEEK} from './calendar';
import {WARDEN,guardsFor,nightBlocked,nightOf,riskOf} from './night';
import {HOME,NightRun,PACE} from './nightRun';
import {FINDS} from './nightTexts';
import {FINE,penalty,rulesOf} from './regulations';
import {H,MAINLAND,T,W,route,solid} from './walk';
const hero=():Player=>{const q=JSON.parse(readFileSync('tests/fixtures/save-1.6.0-tournament.json','utf8')).player as Player;if(q.school)q.school.report=null;q.location='dorm';q.time=Math.floor(q.time/4)*4+3;return q};
describe('nocny spacer: zasady',()=>{
 it('raz w miesiącu, wieczorem, z pokoju wspólnego',()=>{const p=hero();expect(nightBlocked(p,'night:go')).toBeNull();expect(nightBlocked({...p,location:'hall'},'night:go')).toContain('Udaj się');expect(nightBlocked({...p,time:p.time-1},'night:go')).toBe('Dopiero wieczorem.');const q=act(p,'night:go');expect(q.night).toEqual({v:1,last:Math.floor(p.time/WEEK),found:0,out:true});expect(q.time).toBe(p.time);expect(validateSave(q)).toBe(true);expect(act(q,'rest')).toBe(q);const back=act(q,'night:back');expect(back.time).toBe(p.time+1);expect(nightOf(back)).toMatchObject({found:0});expect(back.night!.out).toBeUndefined();expect(nightBlocked({...back,time:p.time},'night:go')).toContain('przyszłym miesiącu')});
 it('znalezisko daje stałą nagrodę, a zapis jest poprawny przez wszystkie dziesięć nocy',()=>{let p=hero();for(let i=0;i<FINDS.length;i++){p={...p,time:p.time-p.time%4+3,location:'dorm',night:p.night&&{...p.night,last:-1}};p=act(p,'night:go');const was=p.time;p=act(p,'night:won');expect(p.time).toBe(was+1);expect(p.school!.report!.title).toBe(FINDS[i].name);expect(validateSave(p)).toBe(true)}expect(nightBlocked({...p,time:p.time-1,night:{...p.night!,last:-1}},'night:go')).toContain('wszystkie')});
 it('kara zgadza się z zapowiedzią z regulaminu',()=>{const p=act(hero(),'night:go'),n=penalty(p,riskOf('filch'));expect(n).toBe(2);const q=act(p,'night:caught:filch');expect(rulesOf(q).log.at(-1)).toMatchObject({id:'noc',level:2});expect(q.school!.ledger['regulamin:noc']).toBe(-FINE);expect(act(p,'night:caught:snape')).toBe(p);expect(validateSave(q)).toBe(true)});
 it('kartoteka nigdy nie przekracza limitu zapisu',()=>{const p=hero();p.rules={v:1,log:Array.from({length:40},()=>({id:'x',year:2,level:1 as const})),due:null,last:-1,repaired:0};const q=act(act(p,'night:go'),'night:caught:filch');expect(q.rules!.log).toHaveLength(40);expect(validateSave(q)).toBe(true)});
});
/** Zalewanie planu w czasie: pola, na których da się stać w danej chwili i nikt ich nie widzi. */
function escape(index:number,lumos=false):{out:number;home:number}{
 const S=24,cols=MAINLAND*2,rows=52*2,free=new Uint8Array(cols*rows);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)free[y*cols+x]=solid(x*S+12,y*S+12)?0:1;
 const run=new NightRun(index),hides=new Set(run.spots.filter(s=>s.kind==='hide').map(s=>Math.floor(s.y/S)*cols+Math.floor(s.x/S))),cell=(x:number,y:number)=>Math.floor(y/S)*cols+Math.floor(x/S),find=run.spots[0],dt=S/PACE*1.15;
 const reached=(set:Set<number>,x:number,y:number)=>[...set].some(c=>Math.hypot(c%cols*S+12-x,Math.floor(c/cols)*S+12-y)<46);
 let now=new Set([cell(HOME[0]*T,HOME[1]*T)]),out=0;
 for(let t=0;t<240;t+=dt){
  for(let i=0;i<5;i++)run.step(dt/5,-999,-999,false);
  const next=new Set<number>();for(const c of now)for(const d of [0,1,-1,cols,-cols]){const n=c+d;if(!free[n]||next.has(n))continue;const x=n%cols*S+12,y=Math.floor(n/cols)*S+12;if(!(d===0&&hides.has(n))&&run.watch.some(w=>run.spies(w,x,y,lumos)))continue;next.add(n)}
  now=next;if(!now.size)break;
  if(!out&&reached(now,find.x,find.y)){out=t;now=new Set([...now].filter(c=>Math.hypot(c%cols*S+12-find.x,Math.floor(c/cols)*S+12-find.y)<46))}
  else if(out&&reached(now,HOME[0]*T,HOME[1]*T))return {out,home:t};
 }
 return {out,home:0};
}
describe('nocny spacer: plan',()=>{
 it('patrole i kryjówki leżą na wolnych polach, a drogi nie wchodzą w meble',()=>{for(let i=0;i<FINDS.length;i++){const r=new NightRun(i);expect(r.watch.map(w=>w.id).filter(w=>w!=='cat')).toEqual(guardsFor(i));for(const s of r.spots){const e=route(HOME[0]*T,HOME[1]*T,s.x,s.y).at(-1)??[HOME[0]*T,HOME[1]*T];expect(Math.hypot(e[0]-s.x,e[1]-s.y),s.id+s.name).toBeLessThan(46)}for(let t=0;t<120;t+=.1){r.step(.1,-999,-999,false);for(const w of r.watch)expect(solid(w.x,w.y,6),w.id+' '+(w.x/T).toFixed(1)+','+(w.y/T).toFixed(1)).toBe(false)}}expect(WARDEN).toHaveLength(FINDS.length);expect(H*W).toBeGreaterThan(0)});
 it('każdą noc da się przejść niezauważenie, nawet wolniejszym krokiem',()=>{const all=FINDS.map((f,i)=>({id:f.id,...escape(i)}));for(const r of all){if(process.env.NIGHT)throw Error(JSON.stringify(all));expect(r.out,JSON.stringify(all)).toBeGreaterThan(0);expect(r.home,JSON.stringify(all)).toBeGreaterThan(r.out);expect(r.home,r.id).toBeLessThan(150)}},60000);
 it('stanie na drodze Filcha kończy spacer, a kryjówka chroni',()=>{const a=new NightRun(0);for(let t=0;t<40&&!a.caught;t+=.05)a.step(.05,19.5*T,20*T,false);expect(a.caught).toBe('filch');const b=new NightRun(0);b.hidden='hide0';for(let t=0;t<60;t+=.05)b.step(.05,19.5*T,20*T,false);expect(b.caught).toBeNull()});
 it('Lumos widać z daleka',()=>{const r=new NightRun(0),w=r.watch[0];w.a=-Math.PI/2;expect(r.spies(w,w.x,w.y-5.5*T,false)).toBe(false);expect(r.spies(w,w.x,w.y-5.5*T,true)).toBe(true)});
 it('kotka wzywa Filcha, a Filch wraca potem na swoją drogę',()=>{const r=new NightRun(0);for(let t=0;t<2;t+=.05)r.step(.05,33.2*T,24.2*T,false);expect(r.watch[0].call).not.toBeNull();for(let t=0;t<90;t+=.05)r.step(.05,-999,-999,false);expect(r.caught).toBeNull();expect(r.watch[0].call).toBeNull();expect(Math.abs(r.watch[0].x-19.5*T)).toBeLessThan(10)});
});
