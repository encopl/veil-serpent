import {describe,expect,it} from 'vitest';
import {PLANS,TABLES,crowd,feastOf,served,stroll,topics,type Moment} from './crowd';
import {CHAT} from './crowdTexts';
import {T,floorAt,solid,zoneAt} from './walk';
const at=(period:number,weekday=0,month=0,day=1):Moment=>({period,weekday,month,day,house:'thorn'});
const all=Array.from({length:280},(_,time)=>at(time%4,Math.floor(time/4)%7,Math.floor(time/28),Math.floor(time/4)+1));
describe('tło spaceru',()=>{
 it('stojący i chodzący uczniowie są na wolnych polach swoich miejsc',()=>{for(const [i,q] of PLANS.entries()){for(const [x,y] of q.spots??[]){expect(solid(x*T,y*T,6),i+': '+x+','+y).toBe(false);expect(zoneAt(x*T,y*T),i+': '+x+','+y).toBe(q.at)}for(const [k,a] of (q.path??[]).entries()){const b=q.path![k+1];if(!b)continue;for(let s=0;s<=1;s+=.02)expect(solid((a[0]+(b[0]-a[0])*s)*T,(a[1]+(b[1]-a[1])*s)*T,6),i+': '+a+' '+s.toFixed(2)).toBe(false)}expect(q.n).toBeLessThanOrEqual(q.spots?.length??9)}});
 it('o każdej porze roku ktoś jest w zamku, a tłum nie rośnie ponad miarę',()=>{for(const m of all){const c=crowd(m);expect(c.length).toBeGreaterThan(7);expect(c.length).toBeLessThan(48);expect(new Set(c.map(n=>n.id)).size).toBe(c.length);for(const n of c){expect(floorAt(Math.floor(n.x/T),Math.floor(n.y/T))).toBeGreaterThan(0);expect(Number.isFinite(n.x+n.y)).toBe(true)}}});
 it('ta sama pora daje ten sam tłum, następny dzień inny',()=>{expect(crowd(at(1))).toEqual(crowd(at(1)));expect(crowd(at(1))).not.toEqual(crowd(at(1,1,0,2)))});
 it('w południe stoły są pełne, po południu puste, a lekcje tylko w tygodniu',()=>{const seats=(m:Moment)=>crowd(m).filter(n=>n.seat).length,desk=(m:Moment)=>crowd(m).filter(n=>n.at==='classroom').length;expect([seats(at(1)),seats(at(2)),seats(at(3))]).toEqual([TABLES.length*6,0,TABLES.length*3]);expect([served(1),served(2)]).toEqual([true,false]);expect(desk(at(0))).toBeGreaterThan(0);expect(desk(at(0,5))).toBe(0)});
 it('uczeń chodzi tam i z powrotem, nie wchodzi w ściany i ustępuje graczowi',()=>{for(const p of [0,1,2,3]){const c=crowd(at(p)).filter(n=>n.path);for(const n of c){let far=0;const x=n.x,y=n.y;for(let t=0;t<90;t+=.05){stroll(n,.05,-999,-999);expect(solid(n.x,n.y,6)).toBe(false);far=Math.max(far,Math.hypot(n.x-x,n.y-y))}expect(far).toBeGreaterThan(60)}}
  const n=crowd(at(0)).find(n=>n.path)!,[a,b]=n.path![1],d=Math.hypot(a*T-n.x,b*T-n.y),x=n.x,y=n.y;stroll(n,.05,n.x+(a*T-n.x)/d*30,n.y+(b*T-n.y)/d*30);expect([n.x,n.y,n.walk]).toEqual([x,y,false])});
 it('ozdoby pojawiają się w październiku i grudniu, a rozmowy mieszczą się w dymku',()=>{expect(Array.from({length:10},(_,m)=>feastOf(m)).map(Boolean)).toEqual([0,1,0,1,0,0,0,0,0,0].map(Boolean));expect([topics(at(0,5,3),'court'),topics(at(1),'hall'),topics(at(1,0,3),'lake')]).toEqual([['morning','weekend','yule','snow'],['noon'],['afternoon','yule','snow']]);for(const t of Object.values(CHAT).flat())expect(t.length,t).toBeLessThanOrEqual(64)});
});
