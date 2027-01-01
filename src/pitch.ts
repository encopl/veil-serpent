/**
 * Mecz quidditcha w 2D, od 2.1.0: czysta symulacja bez ekranu, więc liczą ją także testy i `scripts/pitch-sim.mjs`.
 * Zasady pochodzą z książek: siedem osób w drużynie, trzy obręcze, kafel za 10, znicz za 150, a mecz kończy dopiero znicz.
 * Boisko widać z boku. Drużyna gracza (strona 0) broni lewej bramki i atakuje prawą. `y` rośnie w dół.
 */
import type {House} from './data';
import type {Position} from './quidditchTexts';
export type Side=0|1;
export const W=2000,H=620,GROUND=600,GOAL_X=150,AREA=330,RING=40,STEP=1/60,TOP=30;
/** Trzy obręcze na różnych wysokościach, środkowa najwyżej. `dx` to miejsce słupka, liczone w stronę środka boiska. */
export const HOOPS=[{dx:0,y:235},{dx:34,y:350},{dx:-34,y:465}] as const;
/** Mecz bez znicza (rok VII) kończy zmierzch. */
export const DUSK=180;
export type Flyer={id:number;side:Side;pos:Position;name:string;x:number;y:number;vx:number;vy:number;face:1|-1;stun:number;st:number;boost:boolean;cool:number;lane:number;think:number;wind:number;aim:number;feint:boolean;near:number;dash:number;bait:number;/** Po trafieniu tłuczki przez chwilę szukają kogoś innego. */safe:number};
export type Quaffle={x:number;y:number;vx:number;vy:number;holder:number;/** Kto ostatnio trzymał. */last:number;/** Do kogo leci podanie. */to:number;shot:null|{side:Side;hoop:number;by:number;t:number;tried:boolean};/** Kto podał do obecnego posiadacza. */from:number;held:number};
export type Bludger={x:number;y:number;vx:number;vy:number;target:number;timer:number;/** Odbity przez pałkarza tej drużyny. */by:Side|null;byMe:boolean};
export type Snitch={x:number;y:number;vx:number;vy:number;on:boolean;left:number;next:number;seen:number;got:[number,number];dart:number;wx:number;wy:number;glint:number};
export type Phase='intro'|'play'|'goal'|'penalty'|'end';
export type PitchEvent=
 |{k:'goal';side:Side;by:string;mine:boolean;assist:boolean}|{k:'save';side:Side;by:string;mine:boolean}|{k:'miss';side:Side}|{k:'steal';side:Side;by:string;mine:boolean}
 |{k:'hit';side:Side;who:string;me:boolean;mine:boolean}|{k:'bat';mine:boolean;x:number;y:number}|{k:'foul';side:Side;what:Foul;who:string;mine:boolean}|{k:'penalty';side:Side}
 |{k:'seen'}|{k:'lost'}|{k:'snitch';side:Side;by:string;mine:boolean}|{k:'feint'}|{k:'crash'}|{k:'throw'}|{k:'dusk'}|{k:'bump'};
/** Faule opisane w „Quidditchu przez wieki”, które da się popełnić w tej grze. */
export const FOULS={ram:'taranowanie',crowd:'tłok w polu bramkowym',carry:'kafel wniesiony przez obręcz',snitch:'dotknięcie znicza'} as const;
export type Foul=keyof typeof FOULS;
export type Stats={goals:number;assists:number;steals:number;saves:number;let:number;hits:number;covers:number;feints:number};
export type Input={x:number;y:number;/** Przytrzymany zryw. */boost:boolean;/** Dotknięcia od ostatniego kroku. */act:boolean;pass:boolean};
export type Setup={seed:number;pos:Position;/** Nasz dom i dom rywali. */us:House;them:House;names:readonly [readonly NamedSeat[],readonly NamedSeat[]];/** Cechy gracza 0–1. */skill:number;/** Zgranie 0–1. */team:number;/** Poziom rywali 0–1. */level:number;scouted?:boolean;snitch:boolean;/** Spokojniejsza gra. */slow?:boolean;from?:{t:number;us:number;them:number}};
export type NamedSeat={name:string;pos:Position;me?:boolean};
export type Sim={set:Setup;t:number;phase:Phase;hold:number;score:[number,number];flyers:Flyer[];me:number;q:Quaffle;bludgers:Bludger[];snitch:Snitch|null;events:PitchEvent[];stats:Stats;rng:number;pen:null|{side:Side;taker:number;t:number};restart:Side;caught?:Side;crowd:number;call:number;feintAt:number;low:number};

/** Jak gra każdy dom: zasięg rzutu, chęć podania, faule, zmyłki, obrona. */
const STYLE:Record<House,{range:number;pass:number;foul:number;fake:number;keep:number;bat:number}>={
 veyr:{range:250,pass:.45,foul:.2,fake:.1,keep:0,bat:1.12},aster:{range:245,pass:.75,foul:.03,fake:.38,keep:.02,bat:1},
 sol:{range:235,pass:.7,foul:.03,fake:.1,keep:.08,bat:1},thorn:{range:330,pass:.4,foul:.07,fake:.15,keep:0,bat:1.05}};
const SPEED:Record<Position,number>={chaser:250,keeper:285,beater:265,seeker:285};
const BOOST=1.48,CATCH=26,TACKLE=46,BAT=58,REACH=32,SNITCH_REACH=36,CATCH_BONUS=18;
export const clampTo=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const dist=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
export function rand(s:Sim){s.rng=(s.rng+0x6d2b79f5)>>>0;let t=Math.imul(s.rng^s.rng>>>15,1|s.rng);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/2**32}
const other=(s:Side):Side=>s?0:1;
/** Bramka, której broni ta strona. */
export const goalOf=(side:Side)=>side?W-GOAL_X:GOAL_X;
/** W którą stronę atakuje. */
export const ahead=(side:Side)=>side?-1:1;
export const hoopAt=(side:Side,n:number)=>({x:goalOf(side)+ahead(side)*HOOPS[n].dx,y:HOOPS[n].y});
const inArea=(p:{x:number},defends:Side)=>Math.abs(p.x-goalOf(defends))<AREA;
const keeperOf=(s:Sim,side:Side)=>s.flyers.find(f=>f.side===side&&f.pos==='keeper')!;
const seekerOf=(s:Sim,side:Side)=>s.flyers.find(f=>f.side===side&&f.pos==='seeker');
const holderOf=(s:Sim):Flyer|undefined=>s.flyers[s.q.holder];
export const meOf=(s:Sim)=>s.flyers[s.me];

export function createSim(set:Setup):Sim{
 const flyers:Flyer[]=[];let me=0;
 set.names.forEach((list,side)=>{const n={chaser:0,keeper:0,beater:0,seeker:0};for(const m of list){if(!set.snitch&&m.pos==='seeker')continue;const i=n[m.pos]++,dir=side?-1:1;if(m.me)me=flyers.length;
  const back={chaser:150+(i===1?0:70),keeper:W/2-GOAL_X-44,beater:330+i*40,seeker:240}[m.pos],y={chaser:[170,320,470][i%3],keeper:350,beater:[230,420][i%2],seeker:90}[m.pos];
  flyers.push({id:flyers.length,side:side as Side,pos:m.pos,name:m.name,x:W/2-dir*back,y,vx:0,vy:0,face:dir as 1|-1,stun:0,st:1,boost:false,cool:0,lane:i,think:0,wind:0,aim:0,feint:false,near:0,dash:0,bait:0,safe:0})}});
 const s:Sim={set,t:set.from?.t??0,phase:'intro',hold:2.6,score:[set.from?.us??0,set.from?.them??0],flyers,me,q:{x:W/2,y:GROUND-20,vx:0,vy:0,holder:-1,last:-1,to:-1,shot:null,from:-1,held:0},
  bludgers:[-1,1].map(k=>({x:W/2+k*16,y:GROUND-16,vx:k*120,vy:-260,target:-1,timer:2.5,by:null,byMe:false})),snitch:null,events:[],stats:{goals:0,assists:0,steals:0,saves:0,let:0,hits:0,covers:0,feints:0},rng:(set.seed+Math.round((set.from?.t??0)*7919))>>>0,pen:null,restart:0,crowd:0,call:0,feintAt:-99,low:0};
 if(set.snitch){const first=(set.pos==='seeker'?82:96)+rand(s)*30,next=Math.max(first,s.t+12+rand(s)*12);s.snitch={x:W/2,y:260,vx:0,vy:0,on:false,left:0,next,seen:Math.max(0,Math.floor((s.t-first)/32)),got:[0,0],dart:0,wx:W/2,wy:200,glint:3}}
 return s;
}
/** Która obręcz jest teraz na celowniku gracza: najbliższa temu, w co celuje drążek. */
export function aimed(s:Sim,input:{y:number}):number{const m=meOf(s),y=m.y+input.y*150;let best=0;for(let i=1;i<3;i++)if(Math.abs(HOOPS[i].y-y)<Math.abs(HOOPS[best].y-y))best=i;return best}
/** Z tej odległości rzut ma sens. */
export const inRange=(s:Sim)=>{const m=meOf(s);return Math.abs(m.x-goalOf(1))<480};
function steer(s:Sim,f:Flyer,x:number,y:number,rate=1,boost=false){const dx=x-f.x,dy=y-f.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/50)*rate;f.boost=boost;move(s,f,dx/d*k,dy/d*k)}
export function topSpeed(s:Sim,f:Flyer){const mine=f.id===s.me;return SPEED[f.pos]*(mine?1+.07*s.set.skill:f.side===0?1+.04*s.set.team:(.97+.06*s.set.level)*(s.set.slow?.9:1))}
function move(s:Sim,f:Flyer,wx:number,wy:number){
 if(f.stun>0)return;const go=f.boost&&f.st>.03&&Math.hypot(wx,wy)>.3;if(go)f.st=Math.max(0,f.st-.5*STEP);else{f.st=Math.min(1,f.st+.2*STEP);f.boost=false}
 const max=topSpeed(s,f)*(go?BOOST:1)*(s.q.holder===f.id&&f.pos==='chaser'?.94:1),k=Math.min(1,STEP*(f.dash>0?1:5.5));f.vx+=(wx*max-f.vx)*k;f.vy+=(wy*max-f.vy)*k;
}
function drop(s:Sim,f:Flyer){if(s.q.holder!==f.id)return;s.q.holder=-1;s.q.last=f.id;s.q.to=-1;s.q.from=-1;s.q.vx=f.vx*.4;s.q.vy=-60;s.q.held=0;f.wind=0}
function give(s:Sim,f:Flyer,from=-1){const q=s.q;q.holder=f.id;q.from=from;q.to=-1;q.shot=null;q.held=0;f.wind=0;f.near=0;f.think=.35+rand(s)*.4}
function launch(s:Sim,f:Flyer,x:number,y:number,speed:number){const q=s.q,d=Math.hypot(x-f.x,y-f.y)||1;q.x=f.x+f.face*6;q.y=f.y;q.vx=(x-f.x)/d*speed;q.vy=(y-f.y)/d*speed;q.holder=-1;q.last=f.id;q.held=0;f.wind=0;f.cool=Math.max(f.cool,.35);s.events.push({k:'throw'})}
function shoot(s:Sim,f:Flyer,n:number){
 const h=hoopAt(other(f.side),n),d=Math.hypot(h.x-f.x,h.y-f.y),mine=f.id===s.me,spread=(mine?(8+d*.055)*(1-.35*s.set.skill):12+d*.06),e=(rand(s)+rand(s)+rand(s)-1.5)*spread;
 launch(s,f,h.x,h.y+e,690);s.q.shot={side:f.side,hoop:n,by:f.id,t:0,tried:false};s.q.to=-1;
}
function pass(s:Sim,f:Flyer,to:Flyer){const d=dist(f,to),t=d/600;launch(s,f,to.x+to.vx*t*.8,clampTo(to.y+to.vy*t*.6,TOP,GROUND-20),600);s.q.to=to.id;s.q.shot=null}
/** Jak dobrze można do kogoś podać: bliżej bramki, bez rywala obok. */
function openness(s:Sim,f:Flyer,m:Flyer){
 if(m.stun>0||m.id===f.id)return -9;const d=dist(f,m);if(d>760)return -9;let v=ahead(f.side)*(m.x-f.x)/260-Math.max(0,d-420)/200;
 for(const r of s.flyers)if(r.side!==f.side&&r.stun<=0&&r.pos==='chaser'){const k=dist(r,m);if(k<90)v-=(90-k)/60;/* rywal na linii podania */const u=((r.x-f.x)*(m.x-f.x)+(r.y-f.y)*(m.y-f.y))/(d*d||1);if(u>.1&&u<.9){const o=Math.hypot(f.x+(m.x-f.x)*u-r.x,f.y+(m.y-f.y)*u-r.y);if(o<40)v-=.8}}
 return v;
}
/** Najlepszy adres podania. Drążek gracza ma pierwszeństwo. */
function bestMate(s:Sim,f:Flyer,dir?:{x:number;y:number}){
 let best:Flyer|null=null,top=-5;const aim=dir&&Math.hypot(dir.x,dir.y)>.3;
 for(const m of s.flyers)if(m.side===f.side&&m.pos==='chaser'&&m.id!==f.id){let v=openness(s,f,m);if(v<-8)continue;if(aim){const d=dist(f,m)||1;v+=2.2*((m.x-f.x)*dir.x+(m.y-f.y)*dir.y)/d}if(m.id===s.me)v+=.5+(s.call>0?3:0);if(v>top){top=v;best=m}}
 return best?{m:best,v:top}:null;
}
function stun(s:Sim,f:Flyer,t:number){drop(s,f);f.stun=t;f.boost=false;f.wind=0}
function foul(s:Sim,by:Flyer,what:Foul){s.events.push({k:'foul',side:by.side,what,who:by.name,mine:by.id===s.me});
 if(what==='carry'||what==='crowd'){if(s.pen){s.pen=null;s.phase='play'}toKeeper(s,other(by.side));return}
 const side=other(by.side),list=s.flyers.filter(f=>f.side===side&&f.pos==='chaser'),taker=list.find(f=>f.id===s.me)??list[Math.floor(rand(s)*list.length)];
 s.pen={side,taker:taker.id,t:0};s.phase='penalty';s.hold=1.6;s.events.push({k:'penalty',side});s.q.shot=null;
 for(const f of s.flyers){f.wind=0;f.stun=0;f.near=0;if(f.id===taker.id){f.x=W/2;f.y=330;f.vx=f.vy=0;f.face=ahead(side) as 1|-1;f.st=1}else if(f.pos==='keeper'&&f.side===by.side){f.x=goalOf(f.side)+ahead(f.side)*46;f.y=350;f.vx=f.vy=0}}
 give(s,taker);
}
function toKeeper(s:Sim,side:Side){const k=keeperOf(s,side);k.stun=0;give(s,k);s.q.x=k.x;s.q.y=k.y}
function score(s:Sim,by:Flyer){
 s.score[by.side]+=10;const mine=by.id===s.me,assist=!mine&&by.side===0&&s.q.from===s.me;if(mine)s.stats.goals++;if(assist)s.stats.assists++;if(by.side===1&&meOf(s).pos==='keeper')s.stats.let++;
 s.events.push({k:'goal',side:by.side,by:by.name,mine,assist});s.restart=other(by.side);s.pen=null;s.phase='goal';s.hold=1.3;s.q.shot=null;
}
function steal(s:Sim,f:Flyer,h:Flyer){drop(s,h);give(s,f);h.cool=1;s.events.push({k:'steal',side:f.side,by:f.name,mine:f.id===s.me});if(f.id===s.me)s.stats.steals++}

/** Jeden krok symulacji. */
export function stepSim(s:Sim,input:Input){
 if(s.phase==='end')return;const dt=STEP;s.hold=Math.max(0,s.hold-dt);s.call=Math.max(0,s.call-dt);
 if(s.phase==='intro'){if(s.hold>0){for(const f of s.flyers){f.vx*=.9;f.vy=Math.sin(s.hold*3+f.id)*8;f.y+=f.vy*dt}return}s.phase='play';s.q.vy=-700;s.q.vx=(rand(s)-.5)*80}
 if(s.phase==='goal'&&s.hold<=0){s.phase='play';toKeeper(s,s.restart)}
 if(s.phase==='play'){s.t+=dt;if(!s.set.snitch&&s.t>=DUSK&&!s.q.shot){s.phase='end';s.events.push({k:'dusk'});return}}
 for(const f of s.flyers){f.stun=Math.max(0,f.stun-dt);f.cool=Math.max(0,f.cool-dt);f.think=Math.max(0,f.think-dt);f.safe=Math.max(0,f.safe-dt);f.dash=Math.max(0,f.dash-dt);f.bait=Math.max(0,f.bait-dt)}
 const still=s.phase==='penalty'&&s.hold>0;
 for(const f of s.flyers){
  if(still){f.vx*=.9;f.vy*=.9;continue}
  if(f.stun>0){f.vx*=.97;f.vy+=(70-f.vy)*.05}
  else if(f.id===s.me)player(s,f,input);
  else if(s.pen&&f.id!==s.pen.taker&&!(f.pos==='keeper'&&f.side!==s.pen.side))steer(s,f,W/2-ahead(s.pen.side)*(160+f.id%7*40),120+(f.id%7)*60,.7);
  else AI[f.pos](s,f);
 }
 apart(s);
 for(const f of s.flyers){f.x=clampTo(f.x+f.vx*dt,36,W-36);const y=f.y+f.vy*dt,low=GROUND-14;
  if(y>low&&f.vy>300&&f.id===s.me&&f.stun<=0){f.vy=-90;stun(s,f,1.3);s.events.push({k:'crash'})}
  f.y=clampTo(y,TOP,low);if(Math.abs(f.vx)>25)f.face=f.vx>0?1:-1}
 if(s.pen&&!still){s.pen.t+=dt;if(s.pen.t>9&&!s.q.shot){const d=other(s.pen.side);s.pen=null;s.phase='play';toKeeper(s,d)}}
 quaffle(s);if(s.phase==='play'){bludgers(s);if(s.snitch)snitch(s)}else if(s.phase==='goal')bludgers(s);
}
function apart(s:Sim){for(let i=0;i<s.flyers.length;i++)for(let j=i+1;j<s.flyers.length;j++){const a=s.flyers[i],b=s.flyers[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(d<46&&(a.side===b.side||a.pos!==b.pos||a.pos==='beater')&&s.q.holder!==a.id&&s.q.holder!==b.id){const k=(46-d)*1.8;if(a.id!==s.me){a.vx-=dx/d*k;a.vy-=dy/d*k}if(b.id!==s.me){b.vx+=dx/d*k;b.vy+=dy/d*k}}}}

function player(s:Sim,f:Flyer,i:Input){
 const n=Math.hypot(i.x,i.y),k=n>1?1/n:1,x=i.x*k,y=i.y*k;f.boost=i.boost;
 if(s.pen&&f.id!==s.pen.taker&&!(f.pos==='keeper'&&f.side!==s.pen.side)){steer(s,f,W/2-ahead(s.pen.side)*160,200,.7);return}
 if(f.dash<=0)move(s,f,x,y);
 const q=s.q,have=q.holder===f.id,free=s.phase==='play'||s.phase==='penalty';if(!free)return;
 if(f.pos==='chaser'){
  if(have){
   if(i.act){shoot(s,f,aimed(s,i));return}
   if(i.pass&&!s.pen){const m=bestMate(s,f,i);if(m)pass(s,f,m.m);return}
  }else{
   if(i.pass)s.call=1.6;const h=holderOf(s);
   if(i.act&&f.cool<=0){f.cool=.7;
    if(h&&h.side===1&&h.pos==='chaser'&&dist(f,h)<TACKLE){const ram=f.boost&&Math.hypot(f.vx-h.vx,f.vy-h.vy)>330;if(ram){foul(s,f,'ram');return}if(rand(s)<.5+.2*s.set.skill)steal(s,f,h);else{h.near=0;s.events.push({k:'bump'})}}}
  }
 }else if(f.pos==='keeper'){
  if(have){if(i.act||i.pass||q.held>3.2){const m=bestMate(s,f,i);if(m)pass(s,f,m.m)}}
  else if(i.act&&f.cool<=0){f.cool=.85;f.dash=.24;let dx=x,dy=y;if(n<.25){const v=q.shot&&q.shot.side===1?{x:goalOf(0)+20,y:q.y+q.vy*Math.max(0,(q.x-f.x)/Math.max(1,-q.vx))}:q;const d=dist(v,f)||1;dx=(v.x-f.x)/d;dy=(v.y-f.y)/d}f.vx=dx*520;f.vy=dy*520}
 }else if(f.pos==='beater'){
  if(i.act&&f.cool<=0){f.cool=.4;const b=nearestBludger(s,f);if(b&&b.timer<=3.1&&dist(b,f)<BAT+10*s.set.skill)bat(s,f,b,victim(s,f,i))}
 }else{
  const r=seekerOf(s,1)!;if(i.act&&f.cool<=0){f.cool=1.6;if(dist(f,r)<58&&r.stun<=0){const d=dist(f,r)||1;r.vx+=(r.x-f.x)/d*420;r.vy+=(r.y-f.y)/d*420;r.cool=1.1;s.events.push({k:'bump'})}}
  /* Zwód Wrońskiego: strome nurkowanie, a tuż nad trawą w górę. Rywal, który uwierzył, zwykle nie zdąży. */
  if(f.vy>230&&s.t-s.feintAt>12&&r.bait<=0&&r.stun<=0&&dist(f,r)<380)r.bait=1.6;
  if(r.bait>0){s.low=Math.max(s.low,f.y);if(f.vy<60&&s.low>GROUND-190){s.feintAt=s.t;r.bait=0;if(rand(s)<.85-.25*s.set.level+.1*s.set.skill){stun(s,r,4.6);r.y=GROUND-16;s.stats.feints++;s.events.push({k:'feint'})}}}else s.low=0;
 }
}
/** Kogo ma trafić tłuczek: osoba w kierunku drążka, a bez niego ktoś z kaflem albo ich szukający, gdy widać znicza. */
function victim(s:Sim,f:Flyer,dir?:{x:number;y:number}):Flyer{
 const foes=s.flyers.filter(r=>r.side!==f.side&&r.pos!=='beater'&&r.stun<=0),aim=dir&&Math.hypot(dir.x,dir.y)>.35;let best=foes[0]??s.flyers.find(r=>r.side!==f.side)!,top=-1e9;
 for(const r of foes){const d=dist(f,r)||1;let v=-d/220;if(s.q.holder===r.id&&r.pos==='chaser')v+=2.4;if(r.pos==='seeker')v+=s.snitch?.on?2.6:-.5;if(r.pos==='keeper')v-=1.2;if(aim)v+=2.6*((r.x-f.x)*dir.x+(r.y-f.y)*dir.y)/d;if(v>top){top=v;best=r}}
 return best;
}
/** Cel, który podświetla ekran pałkarza. */
export const batTarget=(s:Sim,i:{x:number;y:number})=>victim(s,meOf(s),i);
export function nearestBludger(s:Sim,f:{x:number;y:number}){return [...s.bludgers].sort((a,b)=>dist(a,f)-dist(b,f))[0]}
function bat(s:Sim,f:Flyer,b:Bludger,to:Flyer){
 const mine=f.id===s.me,v=(mine?530+50*s.set.skill:470*STYLE[f.side?s.set.them:s.set.us].bat),d=dist(b,to)||1,t=d/v,x=to.x+to.vx*t*.8,y=to.y+to.vy*t*.8,e=Math.hypot(x-b.x,y-b.y)||1,guard=s.flyers[b.target];
 if(mine&&guard&&guard.side===0&&b.by!==0&&dist(guard,b)<130)s.stats.covers++;
 b.vx=(x-b.x)/e*v;b.vy=(y-b.y)/e*v;b.target=to.id;b.timer=1.2;b.by=f.side;b.byMe=mine;f.cool=Math.max(f.cool,mine?1.1:2);s.events.push({k:'bat',mine,x:b.x,y:b.y});
}
const AI:Record<Position,(s:Sim,f:Flyer)=>void>={
 chaser(s,f){
  const q=s.q,h=holderOf(s),dir=ahead(f.side),gx=goalOf(other(f.side)),st=STYLE[f.side?s.set.them:s.set.us],rival=f.side===1;
  if(h===f){
   const d=Math.abs(gx-f.x);
   if(f.wind>0){f.wind-=STEP;steer(s,f,f.x+dir*60,f.y,.45);if(f.wind<=0){if(f.feint)f.aim=(f.aim+1+Math.floor(rand(s)*2))%3;shoot(s,f,f.aim)}return}
   const foe=s.flyers.filter(r=>r.side!==f.side&&r.pos==='chaser'&&r.stun<=0).sort((a,b)=>dist(a,f)-dist(b,f))[0],near=foe?dist(foe,f):999,range=st.range*(.85+.3*((f.id*37+Math.floor(s.t/9))%10)/10);
   if(d<range||(s.pen&&d<230)){const k=keeperOf(s,other(f.side)),far=[0,1,2].sort((a,b)=>Math.abs(HOOPS[b].y-k.y)-Math.abs(HOOPS[a].y-k.y));f.aim=rand(s)<.5?far[0]:Math.floor(rand(s)*3);f.feint=rand(s)<st.fake;f.wind=rival?(s.set.scouted?.6:.48)+(s.set.slow?.14:0):.3;return}
   if(!s.pen&&f.think<=0){f.think=.45+rand(s)*.4;const m=bestMate(s,f);if(m&&((m.m.id===s.me&&(s.call>0&&m.v>.6||m.v>.5&&rand(s)<.55))||(near<100&&m.v>-.4&&rand(s)<st.pass)||m.v>1.4&&rand(s)<st.pass*.5)){pass(s,f,m.m);return}}
   const lane=[190,340,470][f.lane%3]+70*Math.sin(s.t*1.3+f.id*2);let y=lane;if(foe&&near<120)y+=foe.y<f.y?90:-90;
   steer(s,f,f.x+dir*200,clampTo(y,70,540),1,near<90&&f.st>.35);return;
  }
  if(!h||q.shot){
   /* Wolny kafel: leci po niego najbliższa dwójka. */
   const mates=s.flyers.filter(m=>m.side===f.side&&m.pos==='chaser'&&m.stun<=0).sort((a,b)=>dist(a,q)-dist(b,q));
   if(q.to===f.id){steer(s,f,q.x+q.vx*.12,q.y+q.vy*.12,1,true);return}
   if(!q.shot&&(q.to<0||s.flyers[q.to]?.side!==f.side)&&mates.indexOf(f)<(mates[0]?.id===s.me?2:1)){steer(s,f,q.x+q.vx*.25,Math.min(GROUND-20,q.y+q.vy*.25),1,true);return}
   steer(s,f,clampTo(q.x-dir*160,200,W-200),[180,320,460][f.lane%3],.8);return;
  }
  if(h.side===f.side){
   /* W polu bramkowym może być tylko jedna osoba, więc reszta czeka na jego granicy. */
   const line=gx-dir*(AREA+25),want=h.x+dir*(f.lane===1?40:150)-(f.id%2?dir*120:0),x=dir>0?Math.min(want,line):Math.max(want,line);steer(s,f,x,[150,330,500][f.lane%3]+40*Math.sin(s.t+f.id),1,Math.abs(x-f.x)>260&&f.st>.5);return;
  }
  /* Obrona: najbliższa osoba naciska, pozostałe stają między rywalami a bramką. */
  const def=s.flyers.filter(m=>m.side===f.side&&m.pos==='chaser'&&m.stun<=0&&m.id!==s.me).sort((a,b)=>dist(a,h)-dist(b,h));
  if(def[0]===f&&h.pos==='chaser'){
   steer(s,f,h.x+h.vx*.18,h.y+h.vy*.18,1,dist(f,h)<240&&f.st>.3);const d=dist(f,h);
   if(d<36&&f.cool<=0&&s.phase==='play'){
    const safe=h.id===s.me;if(safe){h.near+=STEP;if(h.near<.36)return}
    f.cool=1.1;h.near=0;if(s.t>10&&rand(s)<st.foul*.5){foul(s,f,'ram');return}
    const base=rival?(safe?.6:.34)+.12*s.set.level:.34+.12*s.set.team;if(rand(s)<base-(h.boost?.25:0))steal(s,f,h);
   }else if(h.id===s.me&&d>60&&h.near>0)h.near=Math.max(0,h.near-STEP*.5);
   return;
  }
  const mark=s.flyers.filter(r=>r.side!==f.side&&r.pos==='chaser'&&r!==h)[def.indexOf(f)%2]??h,own=goalOf(f.side);steer(s,f,mark.x+(own-mark.x)*.22,mark.y+(350-mark.y)*.15,.95);
 },
 keeper(s,f){
  const q=s.q,dir=ahead(f.side),gx=goalOf(f.side),st=STYLE[f.side?s.set.them:s.set.us],lvl=f.side?s.set.level:s.set.team;
  if(q.holder===f.id){steer(s,f,gx+dir*90,f.y,.5);if(q.held>.9){const m=bestMate(s,f);if(m&&(m.v>-.6||q.held>2))pass(s,f,m.m)}return}
  const shot=q.shot;if(shot&&shot.side!==f.side){
   if(shot.t<.17-.05*lvl-st.keep*.5){move(s,f,0,0);return}
   const t=Math.max(0,(gx-q.x)/(q.vx||1)),y=q.y+q.vy*t,d=y-f.y;f.boost=true;f.st=Math.max(f.st,.3);move(s,f,0,clampTo(d/16,-1,1)*.8);return;
  }
  if(!q.shot&&q.holder<0&&Math.abs(q.x-gx)<190&&q.to<0){steer(s,f,q.x,q.y,1,true);return}
  const h=holderOf(s),near=Math.abs(q.x-gx)<620&&h?.side!==f.side;let y=near?clampTo(350+(q.y-350)*.55,250,450):350;if(h&&h.wind>0&&h.side!==f.side)y+=(HOOPS[h.aim].y-y)*(.25+.2*lvl);steer(s,f,gx+dir*46,y+12*Math.sin(s.t*2+f.id),.85);
 },
 beater(s,f){
  const mine=s.flyers.filter(m=>m.side===f.side&&m.pos==='beater'),first=mine[0]===f,sorted=[...s.bludgers].sort((a,b)=>dist(a,f)-dist(b,f)),b=sorted[first||mine.length<2?0:1]??sorted[0],threat=s.flyers[b.target];
  if(dist(b,f)<BAT-10&&f.cool<=0&&b.timer<=3.1&&!(b.by===f.side&&b.timer>.3)){bat(s,f,b,victim(s,f));return}
  const lead=.25,home=ahead(f.side);if(threat&&threat.side!==f.side&&dist(b,f)>500){steer(s,f,clampTo(s.q.x-home*120,200,W-200),first?220:430,.8);return}
  steer(s,f,b.x+b.vx*lead,b.y+b.vy*lead,1,dist(b,f)<220&&f.st>.5);
 },
 seeker(s,f){
  const n=s.snitch!,lvl=f.side?s.set.level:s.set.team;
  if(f.bait>0){const m=meOf(s);steer(s,f,m.x,m.y+60,1,true);return}
  if(n.on){const d=dist(n,f),late=.12-.05*lvl;steer(s,f,n.x+n.vx*late,n.y+n.vy*late,1,d<330);return}
  const r=s.set.pos==='seeker'&&f.side===1?meOf(s):null;if(r&&s.t>40&&dist(r,f)>340){steer(s,f,r.x-120,r.y-60,.75);return}
  steer(s,f,W/2+(f.side?1:-1)*(260+220*Math.sin(s.t*.35+f.id)),130+70*Math.sin(s.t*.6+f.id*2),.55);
 }};

function quaffle(s:Sim){
 const q=s.q,h=holderOf(s);
 if(h){q.held+=STEP;const was=q.x;q.x=h.x+h.face*12;q.y=h.y+9;q.vx=h.vx;q.vy=h.vy;
  if(h.pos==='chaser'){const d=other(h.side);
   for(let i=0;i<3;i++){const o=hoopAt(d,i);if((was-o.x)*(q.x-o.x)<=0&&Math.abs(h.y-o.y)<RING-6&&Math.sign(h.vx)===ahead(h.side)){foul(s,h,'carry');return}}
   /* Ścigający nie może zostać za bramką. */
   if((h.x-goalOf(d))*ahead(h.side)>70){if(s.pen){s.pen=null;s.phase='play'}toKeeper(s,d);s.events.push({k:'miss',side:h.side});return}
   const me=meOf(s);if(h.side===0&&h!==me&&me.pos==='chaser'&&!s.pen&&me.stun<=0&&inArea(h,1)&&inArea(me,1)){s.crowd+=STEP;if(s.crowd>1.6){s.crowd=0;foul(s,me,'crowd')}}else s.crowd=Math.max(0,s.crowd-STEP)}
  return}
 const ox=q.x;q.x+=q.vx*STEP;q.y+=q.vy*STEP;if(!q.shot&&q.to<0)q.vy+=420*STEP;else q.vy+=40*STEP;
 if(q.shot){const sh=q.shot,d=other(sh.side),k=keeperOf(s,d);sh.t+=STEP;
  if(s.phase!=='goal'){
   const mine=k.id===s.me,reach=REACH+(mine?(k.dash>0?20:6)+8*s.set.skill:3+6*(d?s.set.level:s.set.team)+STYLE[d?s.set.them:s.set.us].keep*40),front=(k.x-goalOf(d))*ahead(d)>-38;
   if(!sh.tried&&k.stun<=0&&front&&dist(k,q)<reach){sh.tried=true;if(mine||rand(s)<.86){const pen=!!s.pen;s.events.push({k:'save',side:d,by:k.name,mine});if(mine)s.stats.saves++;give(s,k);if(pen){s.pen=null;s.phase='play'}return}}
   const o=hoopAt(d,sh.hoop);if((ox-o.x)*(q.x-o.x)<=0){if(Math.abs(q.y-o.y)<RING-4){score(s,s.flyers[sh.by]);return}}
   if((q.x-goalOf(d))*ahead(sh.side)>90||q.y>GROUND-8||q.y<4){const side=sh.side;s.events.push({k:'miss',side});if(s.pen){s.pen=null;s.phase='play'}toKeeper(s,d);return}}
  return}
 if(s.phase==='goal')return;
 if(q.y>GROUND-8){q.y=GROUND-8;q.vy*=-.45;q.vx*=.7;q.to=-1}if(q.y<8){q.y=8;q.vy=Math.abs(q.vy)}
 /* Kafel poza boiskiem dostaje drużyna, która go nie wyrzuciła. */
 if(q.x<12||q.x>W-12){const side=s.flyers[q.last]?.side??0;toKeeper(s,other(side));return}
 let best:Flyer|null=null,top=1e9;for(const f of s.flyers){if(f.stun>0||(f.pos!=='chaser'&&f.pos!=='keeper')||(f.id===q.last&&f.cool>0))continue;const d=dist(f,q),foe=q.to>=0&&s.flyers[q.to].side!==f.side,reach=foe?f.id===s.me?CATCH:15:f.id===s.me?CATCH+12:CATCH+6;if(d<reach&&d<top){top=d;best=f}}
 if(best){const from=q.last,same=from>=0&&s.flyers[from].side===best.side;if(!same&&from>=0&&best.id===s.me&&best.pos==='chaser'){s.stats.steals++;s.events.push({k:'steal',side:0,by:best.name,mine:true})}give(s,best,same?from:-1)}
}
function bludgers(s:Sim){for(const b of s.bludgers){
 b.timer-=STEP;if(b.timer<=0){b.by=null;b.byMe=false;const list=s.flyers.filter(f=>f.pos!=='beater'&&f.stun<=0&&f.safe<1);let best=list[0],top=1e9;for(const f of list){const d=dist(f,b)*(.6+rand(s)*.8)*(f.pos==='keeper'?1.7:f.pos==='seeker'&&!(f.id===s.me)?1.5:1)+(b.target===f.id?260:0);if(d<top){top=d;best=f}}b.target=best?.id??-1;b.timer=3.4}
 const t=s.flyers[b.target];if(t&&b.timer<3){const d=dist(b,t)||1,v=b.by===null?232*(s.set.slow?.9:1):Math.hypot(b.vx,b.vy),turn=b.by===null?2.3:b.byMe?1.5:1;b.vx+=((t.x-b.x)/d*v-b.vx)*turn*STEP;b.vy+=((t.y-b.y)/d*v-b.vy)*turn*STEP}
 b.x+=b.vx*STEP;b.y+=b.vy*STEP;if(b.x<20||b.x>W-20){b.vx*=-1;b.x=clampTo(b.x,20,W-20)}if(b.y<20||b.y>GROUND-10){b.vy*=-1;b.y=clampTo(b.y,20,GROUND-10)}
 if(s.phase!=='play'||b.timer>3.1)continue;
 for(const f of s.flyers)if(f.stun<=0&&f.pos!=='beater'&&f.safe<=0&&f.side!==b.by&&dist(f,b)<21){if(b.byMe)s.stats.hits++;s.events.push({k:'hit',side:f.side,who:f.name,me:f.id===s.me,mine:b.byMe});stun(s,f,f.pos==='seeker'?2.6:1.5);f.vx+=b.vx*.5;b.vx*=-.6;b.vy=-200;b.timer=6;f.safe=6;b.target=f.id;b.by=null;b.byMe=false;break}
}}
function snitch(s:Sim){
 const n=s.snitch!,me=meOf(s),hunter=me.pos==='seeker';n.glint-=STEP;if(n.glint<=0)n.glint=2.6+rand(s)*1.6;n.dart-=STEP;
 if(!n.on){
  if(Math.hypot(n.wx-n.x,n.wy-n.y)<50){n.wx=200+rand(s)*(W-400);n.wy=80+rand(s)*440}const d=Math.hypot(n.wx-n.x,n.wy-n.y)||1;n.vx+=((n.wx-n.x)/d*170-n.vx)*2*STEP;n.vy+=((n.wy-n.y)/d*170-n.vy)*2*STEP;
  const spotted=hunter&&s.t>55&&me.stun<=0&&dist(me,n)<110+40*s.set.skill;
  if(spotted||s.t>=n.next){n.on=true;n.left=12;n.seen++;n.got=[0,0];s.events.push({k:'seen'})}
 }else{
  n.left-=STEP;const tired=Math.max(.72,1-.07*(n.seen-1)),pair=[0,1].map(k=>seekerOf(s,k as Side)!);let fx=0,fy=0;for(const f of pair){const d=dist(f,n)||1;if(d<230){fx+=(n.x-f.x)/d*(230-d)/110;fy+=(n.y-f.y)/d*(230-d)/110}}
  if(n.dart<=0){n.dart=.45+rand(s)*.5;const a=rand(s)*Math.PI*2;n.wx=Math.cos(a);n.wy=Math.sin(a)}
  fx+=n.wx;fy+=n.wy;if(n.x<160)fx+=2;if(n.x>W-160)fx-=2;if(n.y<80)fy+=2;if(n.y>GROUND-80)fy-=2;const l=Math.hypot(fx,fy)||1,v=(hunter?325:375)*tired;n.vx+=(fx/l*v-n.vx)*4*STEP;n.vy+=(fy/l*v-n.vy)*4*STEP;
  for(const f of pair){const lead=s.score[f.side]-s.score[other(f.side)],mine=f.id===s.me,lvl=f.side?s.set.level:s.set.team;
   /* Prowadząca drużyna osłania swojego szukającego, dlatego bramki też łapią znicza. */
   if(f.stun<=0&&f.cool<=0&&dist(f,n)<SNITCH_REACH+(mine?CATCH_BONUS+8*s.set.skill:0))n.got[f.side]+=STEP*(mine?.95:(s.set.pos==='seeker'?.29:.85)*(.94+.12*lvl))*clampTo(1+lead*.011,.45,1.7);else n.got[f.side]=Math.max(0,n.got[f.side]-STEP*.22);
   if(n.got[f.side]>=1){s.score[f.side]+=150;s.caught=f.side;s.phase='end';s.events.push({k:'snitch',side:f.side,by:f.name,mine});return}}
  if(!hunter&&me.stun<=0&&dist(me,n)<11){n.on=false;n.next=s.t+14;n.wx=W/2;n.wy=120;foul(s,me,'snitch');return}
  if(n.left<=0){n.on=false;n.next=s.t+14+rand(s)*12;n.wx=200+rand(s)*(W-400);n.wy=100+rand(s)*400;n.x=clampTo(W-n.x,200,W-200);s.events.push({k:'lost'})}
 }
 n.x=clampTo(n.x+n.vx*STEP,60,W-60);n.y=clampTo(n.y+n.vy*STEP,40,GROUND-30);
}

/** Prosty gracz do testów i wyrównywania szans. `wit` od 0 (stoi w miejscu) do 1. */
export function botInput(s:Sim,wit=1):Input{
 const f=meOf(s),q=s.q,h=holderOf(s),out:Input={x:0,y:0,boost:false,act:false,pass:false};if(wit<=0)return out;const ready=Math.floor(s.t*60)%Math.max(1,Math.round(14-10*wit))===0,to=(x:number,y:number,b=false)=>{const d=Math.hypot(x-f.x,y-f.y)||1,k=Math.min(1,d/40);out.x=(x-f.x)/d*k;out.y=(y-f.y)/d*k;out.boost=b};
 if(f.pos==='chaser'){
  if(h===f){const k=keeperOf(s,1),d=goalOf(1)-f.x,foe=s.flyers.some(r=>r.side===1&&r.pos==='chaser'&&r.stun<=0&&dist(r,f)<70);to(f.x+200,[170,330,490][Math.floor(s.t/5)%3],foe);
   if(d<(s.pen?210:150+110*wit)){const n=[0,1,2].sort((a,b)=>Math.abs(HOOPS[b].y-k.y)-Math.abs(HOOPS[a].y-k.y))[0];out.y=clampTo((HOOPS[n].y-f.y)/150,-1,1);if(ready)out.act=true}else if(foe&&f.near>.15&&ready&&f.st<.3)out.pass=true}
  else if(h&&h.side===0){to(Math.min(h.x+170,goalOf(1)-AREA-20),h.y>330?180:480);if(ready&&rand(s)<.05)out.pass=true}
  else if(h&&h.pos==='chaser'){to(h.x+h.vx*.15,h.y+h.vy*.15,dist(f,h)>120);if(dist(f,h)<TACKLE-6&&ready){out.act=true;out.boost=false}}
  else if(!q.shot)to(q.x+q.vx*.2,q.y+q.vy*.2,true);else to(W/2,300);
 }else if(f.pos==='keeper'){
  const g=goalOf(0)+40;if(h===f)out.pass=q.held>.7;else if(q.shot&&q.shot.side===1){const t=Math.max(0,(f.x-q.x)/(q.vx||-1)),y=q.y+q.vy*t;if(q.shot.t>.34-.16*wit){to(g,y,true);if(Math.abs(y-f.y)>34&&ready)out.act=true}}
  else if(h&&h.side===1&&h.wind>0&&h.wind<.42-(.42-.2*wit))to(g,HOOPS[h.aim].y,true);else to(g,clampTo(350+(q.y-350)*.6,240,460));
 }else if(f.pos==='beater'){const b=nearestBludger(s,f);to(b.x+b.vx*.25,b.y+b.vy*.25,dist(b,f)<200);if(dist(b,f)<BAT-4&&ready&&!(b.by===0&&b.timer>.4)){out.act=true;out.x=out.y=0}}
 else{const n=s.snitch!,b=nearestBludger(s,f),late=.3-.18*wit;if(n.on)to(n.x-n.vx*late+(f.vx*late),n.y-n.vy*late+f.vy*late,dist(f,n)<300);else if(s.t>52&&n.glint>2.4-1.2*wit)to(n.x,n.y);else to(W/2+500*Math.sin(s.t*.3),200);if(dist(b,f)<70&&!n.on){out.x=-(b.y-f.y)/70;out.y=(b.x-f.x)/70}if(ready&&dist(f,seekerOf(s,1)!)<50)out.act=true}
 return out;
}
