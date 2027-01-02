/**
 * Tło spaceru od 2.8.0: uczniowie bez imion, posiłki i ozdoby. Zależy tylko od daty i domu, więc nic nie trafia do zapisu.
 * Uczniowie nie zagradzają drogi i nie mają czynności. Osoby z imieniem są w walk.ts.
 */
import type {House} from './data';
import {CHAT,type Topic} from './crowdTexts';
import {T,type Walk} from './walk';
import {SCARF,type Dir,type Look} from './walkPeople';
export type Moment={period:number;weekday:number;month:number;day:number;house:House};
/** Październik i grudzień, tak jak wydarzenia roku. */
export type Feast='halloween'|'yule'|null;
export const feastOf=(month:number):Feast=>month===1?'halloween':month===3?'yule':null;
/** Nakryte stoły: w południe i wieczorem. */
export const served=(period:number)=>period===1||period===3;
export type Pupil={id:number;at:Walk|null;x:number;y:number;dir:Dir;look:Look;/** Siedzi przy stole w Wielkiej Sali. */seat?:boolean;/** Droga tam i z powrotem, w kaflach. */path?:readonly (readonly [number,number])[];leg:number;wait:number;step:number;walk:boolean;say:string};
type Plan={at:Walk|null;when:(m:Moment)=>boolean;spots?:readonly (readonly [number,number,Dir])[];path?:readonly (readonly [number,number])[];/** Ile osób z listy albo na drodze. */n:number;own?:boolean};
const free=(m:Moment)=>m.weekday>4,lessons=(m:Moment)=>!free(m)&&(m.period===0||m.period===2),p=(...of:number[])=>(m:Moment)=>of.includes(m.period);
export const PLANS:readonly Plan[]=[
 {at:null,when:()=>true,path:[[18.3,7],[18.3,31]],n:1},{at:null,when:p(0,1,2),path:[[20.6,30.6],[20.6,7]],n:2},{at:null,when:p(0,2),path:[[20.4,24.5],[33.6,24.5]],n:2},{at:null,when:p(0,1),path:[[19.2,21],[19.2,18],[15,18]],n:1},
 {at:null,when:p(0,1,2),spots:[[17.7,26,'right'],[18.6,26.1,'left']],n:2},{at:null,when:p(2,3),spots:[[20.8,13,'right'],[21.6,13.1,'left']],n:2},
 {at:'hall',when:p(0,3),path:[[8,19.4],[8,10]],n:1},
 {at:'library',when:p(0,2,3),spots:[[26.5,10.6,'up'],[30.1,16.2,'up'],[34.8,10.6,'up'],[28.3,13.6,'up']],n:3},
 {at:'court',when:m=>m.period===2||(free(m)&&m.period===0),path:[[8,44.1],[31,44.1]],n:3},{at:'court',when:p(1,2),spots:[[23.6,43.2,'right'],[24.5,43.2,'left'],[13.9,45.6,'up'],[11.6,46,'up']],n:4},{at:'court',when:p(0,1,2),path:[[19.2,34.6],[19.2,42.3]],n:1},
 {at:'dorm',when:p(0,3),spots:[[28.5,33.6,'right'],[29.6,33.7,'left'],[31.2,33.1,'up'],[27,31.2,'down'],[33.9,32.3,'left']],n:4,own:true},
 {at:'classroom',when:lessons,spots:[[54.3,12.8,'up'],[55.5,12.8,'up'],[60.7,12.8,'up'],[61.9,12.8,'up'],[54.3,15.1,'up'],[61.9,15.1,'up']],n:5},
 {at:'dungeon',when:lessons,spots:[[75.3,13,'right'],[84.7,13,'left'],[75.3,15.7,'right'],[84.7,15.7,'left']],n:3},
 {at:'greenhouse',when:lessons,spots:[[54.2,36.2,'up'],[61.5,35.8,'up'],[62.8,35.6,'up']],n:3},
 {at:'village',when:p(0,1,2),path:[[7,68.3],[25,68.3]],n:3},{at:'village',when:p(0,1,2),spots:[[8.2,70.9,'right'],[9.3,70.9,'left'],[19,71.6,'right'],[22.8,71.1,'up']],n:3},
 {at:'lake',when:p(1,2),path:[[80.5,66.4],[67,65.9]],n:2},{at:'lake',when:p(1,2),spots:[[78,68.9,'up'],[66.2,68.2,'down']],n:2}];
/** Stoły domów od lewej. Siada się po obu stronach. */
export const TABLES:readonly {house:House;x:number}[]=[{house:'thorn',x:3.2},{house:'sol',x:5.6},{house:'aster',x:9.1},{house:'veyr',x:11.5}];
const HOUSES_ALL:readonly House[]=['thorn','sol','aster','veyr'],HAIR=['#1c1815','#3a2517','#6b4426','#a8481f','#d9bd7a','#0f0f12','#8a5f38'],SKIN=['#eec6a6','#e6c0a2','#c9966e','#8a5a3c','#f0d8c4'],STYLE=['messy','short','long','curly','braid','bushy'] as const;
/** Liczba od 0 do 1 z ziarna. Ten sam dzień i pora dają tych samych uczniów. */
export const dice=(a:number,b:number):number=>{let h=Math.imul(a+1,374761393)^Math.imul(b+7,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const pick=<X,>(list:readonly X[],r:number):X=>list[Math.min(list.length-1,Math.floor(r*list.length))];
/** Przy stole mówi się o jedzeniu, a o śniegu pod gołym niebem. */
export function topics(m:Moment,at:Walk|null):Topic[]{const f=feastOf(m.month),out=at==='court'||at==='village'||at==='lake';return [m.period===1?at==='hall'?'noon':'afternoon':(['morning','','afternoon','evening'] as const)[m.period] as Topic,...(free(m)?['weekend' as const]:[]),...(f?[f]:[]),...(m.month>=8?['exams' as const]:[]),...(m.month>=3&&m.month<=5&&m.period<3&&out?['snow' as const]:[])]}
/** Uczniowie na daną porę. */
export function crowd(m:Moment):Pupil[]{
 const out:Pupil[]=[],seed=m.day*4+m.period,said=new Map<Walk|null,number>();
 const add=(at:Walk|null,x:number,y:number,dir:Dir,house:House|null,more:Partial<Pupil>={})=>{const id=out.length,lines=topics(m,at).flatMap(k=>[...CHAT[k]]),nth=said.get(at)??0;said.set(at,nth+1);const r=(n:number)=>dice(seed*31+n,id*17+n);out.push({id,at,x:x*T,y:y*T,dir,look:{hair:pick(HAIR,r(1)),skin:pick(SKIN,r(2)),style:pick(STYLE,r(3)),scarf:SCARF[house??pick(HOUSES_ALL,r(4))],size:.84+r(5)*.16},leg:0,wait:0,step:r(6)*6,walk:false,say:lines[(nth+seed)%lines.length],...more})};
 for(const [i,q] of PLANS.entries()){
  if(!q.when(m))continue;const own=q.own?m.house:null;
  if(q.path)for(let j=0;j<q.n;j++){const back=j%2===1,way=back?[...q.path].reverse():q.path,a=way[0],b=way[1],k=(j+dice(seed+i,j))/q.n;add(q.at,a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,'down',own,{path:way,leg:1})}
  else{const from=Math.floor(dice(seed,i)*q.spots!.length),pair=q.n===2&&q.spots!.length===2;for(let j=0;j<q.n;j++){const [x,y,dir]=q.spots![pair?j:(from+j)%q.spots!.length];add(q.at,x,y,dir,own)}}
 }
 // Śniadanie i kolacja zbierają mniej osób niż obiad.
 if(m.period!==2)for(const [i,t] of TABLES.entries())for(let j=0;j<(m.period===1?6:3);j++){const left=j%2===0,y=11.5+((j*1.13+dice(seed+i,j+40)*.5)%6);add('hall',left?t.x-.27:t.x+1.3+.27,y,left?'right':'left',t.house,{seat:true})}
 return out;
}
/** Krok ucznia w tle. Ustępuje graczowi, zamiast na niego wchodzić. */
export function stroll(n:Pupil,dt:number,x:number,y:number):void{
 n.walk=false;if(!n.path)return;if(n.wait>0){n.wait-=dt;return}
 const [a,b]=n.path[n.leg],dx=a*T-n.x,dy=b*T-n.y,d=Math.hypot(dx,dy);if(d<4){if(++n.leg>=n.path.length){n.path=[...n.path].reverse();n.leg=1}n.wait=.8+(n.id%4)*.5;return}
 const ux=dx/d,uy=dy/d,ahead=(x-n.x)*ux+(y-n.y)*uy,side=Math.abs((x-n.x)*uy-(y-n.y)*ux);if(ahead>14&&ahead<52&&side<24)return;
 n.x+=ux*56*dt;n.y+=uy*56*dt;n.step+=dt*8;n.walk=true;n.dir=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
}
