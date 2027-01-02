/** Ruch, obraz i światło spaceru. Plan i kolizje są w walk.ts, a czynności w WalkScreen.tsx. */
import type {House} from './data';
import type {PersonId} from './people';
import {festive} from './walkFeast';
import {CHUNK,Floor,drawProp,flame,rnd} from './walkDraw';
import {H,MAINLAND,PROPS,SPOTS,T,W,WALL,WILDS,ZONES,route,solid,zoneAt,type Block,type Spot,type Standing,type Walk} from './walk';
import {GUARD_LOOK,HERO,LOOKS,SCARF,cat,person,type Dir} from './walkPeople';
import {crowd,feastOf,served,stroll,type Moment,type Pupil} from './crowd';
import {HALF,PACE,SIGHT,type NightRun,type NightSpot} from './nightRun';
export type Target={kind:'person';who:PersonId;quest:boolean;x:number;y:number}|{kind:'spot';spot:Spot;x:number;y:number}|{kind:'night';spot:NightSpot;x:number;y:number};
export type Scene={house:House;hero:number;period:number;snow:boolean;lumos:boolean;calm:boolean;cryptOpen:boolean;folk:readonly Standing[];/** Znaki nad miejscami. */marks:ReadonlyMap<string,string>;/** Otwarty panel zatrzymuje ruch. */stop:boolean;/** Data, od której zależą uczniowie, posiłki i ozdoby. */now?:Moment;/** Nocny spacer: patrole zamiast rozmów, wolniejszy krok i ciemność. */night?:NightRun};
export type Hooks={near:(t:Target|null)=>void;zone:(z:Walk|null)=>void;stick:(s:{x:number;y:number;dx:number;dy:number}|null)=>void;use:(t:Target)=>void;/** Po każdym kroku nocy. */night?:(run:NightRun)=>void};
/** Gdzie stała postać, gdy gracz zajrzał do innej zakładki albo sali. Nie trafia do zapisu. */
export type Place={x:number;y:number;dir:Dir};
const DAY=[['206,202,190','226,218,196'],['232,226,210','255,250,236'],['186,160,134','238,186,138'],['70,76,104','58,72,118']] as const,DIM=[.34,.24,.42,.72];
const SIDE=[[17.15,13],[21.85,15.5],[17.15,20.5],[21.85,29],[17.15,27],[2.2,11],[13.8,11],[2.2,16],[13.8,15]] as const;
const LIGHTS:{x:number;y:number;r:number;c:string;f:number}[]=[...WALL.filter(w=>w.k==='torch').map(w=>({x:w.x,y:w.y-50,r:210,c:'255,170,80',f:1})),...SIDE.map(([x,y])=>({x:x*T,y:y*T,r:170,c:'255,165,80',f:1})),...[[5,11],[8,10],[11,11],[5,15],[8,14.5],[11,15],[8,18.5],[6.5,7.5],[9.5,7.5]].map(([x,y])=>({x:x*T,y:y*T,r:190,c:'255,200,120',f:.5})),...[[29.2,12],[33.2,12],[32.5,33.3]].map(([x,y])=>({x:x*T,y:y*T,r:170,c:'255,190,105',f:1})),{x:29.8*T,y:29.6*T,r:300,c:'255,160,80',f:1.4}];
/** Własne światła osobnych sal: pod ziemią świecą tak samo o każdej porze. */
const ROOMS:{x:number;y:number;r:number;c:string;a:number}[]=([[58,9.2,190,'255,195,115',.3],[55,12,170,'255,195,115',.2],[61,12,170,'255,195,115',.2],[80,9,190,'255,180,100',.5],[76.6,11.6,190,'120,235,150',.5],[83.3,11.6,190,'170,120,220',.5],[80,14,230,'150,190,165',.28],[80,34.8,290,'110,190,190',.6],[77.5,30.6,150,'255,180,100',.45],[82.5,30.6,150,'255,180,100',.45],[80,38.6,170,'150,170,205',.35],[58,31.6,230,'255,190,110',.16],[54.2,34,210,'255,190,110',.14],[61.8,36.4,210,'255,190,110',.14],[6.2,65.6,190,'255,190,100',.7],[11.6,65.6,270,'255,185,95',.85],[18.3,65.6,230,'255,180,130',.75],[24.5,65.6,220,'255,200,120',.7],[40.4,66.4,230,'255,180,90',.75],[72.6,71,130,'255,210,120',.7],[77.2,71.8,130,'255,210,120',.7]] as [number,number,number,string,number][]).map(([x,y,r,c,a])=>({x:x*T,y:y*T,r,c,a}));
const CANDLES=Array.from({length:30},(_,i)=>({x:(3+rnd(i,1)*10)*T,y:(8+rnd(i,2)*12)*T,z:92+rnd(i,3)*60,p:rnd(i,4)*7}));
const FLAKES=Array.from({length:70},(_,i)=>[rnd(i,11),rnd(i,12),.6+rnd(i,13)]);
export class WalkScene{
 me:Place&{walk:boolean;step:number};near:Target|null=null;
 private cam;private c:CanvasRenderingContext2D;private glow=document.createElement('canvas');private lc:CanvasRenderingContext2D;private floor:Floor;private path:[number,number][]=[];private then:Target|null=null;private pupils:Pupil[]=[];private crowdKey='';private folk:(Standing&{dir:Dir;step:number;leg:number})[]=[];
 private keys=new Set<string>();private stick={id:-1,x0:0,y0:0,x:0,y:0,at:0,on:false};private t=0;private last=0;private frame=0;private n=0;private vw=1;private vh=1;private q=1;private zoom=1;private dusk=0;private zone:Walk|null|undefined;private still:boolean;private marks=new Map<string,string>();
 constructor(private cv:HTMLCanvasElement,public s:Scene,start:Place,private hooks:Hooks){
  this.c=cv.getContext('2d')!;this.lc=this.glow.getContext('2d')!;this.me={...start,walk:false,step:0};this.cam={x:start.x,y:start.y-34};this.still=s.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;this.zone=zoneAt(start.x,start.y);this.floor=new Floor(s.house,s.snow,2);this.resize();this.set(s);
  cv.addEventListener('pointerdown',this.down);cv.addEventListener('pointermove',this.drag);cv.addEventListener('pointerup',this.up);cv.addEventListener('pointercancel',this.release);addEventListener('keydown',this.press);addEventListener('keyup',this.lift);addEventListener('blur',this.clear);this.frame=requestAnimationFrame(this.tick);
 }
 destroy(){cancelAnimationFrame(this.frame);removeEventListener('keydown',this.press);removeEventListener('keyup',this.lift);removeEventListener('blur',this.clear);this.floor.drop()}
 set(s:Scene){
  const fresh=s.snow!==this.s.snow||s.house!==this.s.house;if(s.stop&&!this.s.stop)this.clear();this.s=s;if(fresh){this.floor.drop();this.floor=new Floor(s.house,s.snow,this.q)}
  this.folk=s.folk.map(n=>{const old=this.folk.find(o=>o.who===n.who&&o.at===n.at&&o.quest===n.quest);return old??{...n,dir:'down',step:n.x%7,leg:0}});this.marks=new Map(s.marks);this.gather();
  // Nowa osoba nie może stanąć na graczu.
  if(this.hit(this.me.x,this.me.y)){const free=this.freeNear(this.me.x,this.me.y);if(free)[this.me.x,this.me.y]=free}this.look();
 }
 /** Uczniowie zmieniają się z porą dnia. Kto stoi na miejscu osoby z imieniem, ustępuje. */
 private gather(){const m=this.s.now;if(!m||this.s.night){this.pupils=[];this.crowdKey='';return}const key=[m.day,m.period,m.house].join();if(key!==this.crowdKey){this.crowdKey=key;this.pupils=crowd(m)}this.pupils=this.pupils.filter(n=>n.path||n.seat||!this.folk.some(f=>Math.hypot(f.x-n.x,f.y-n.y)<42))}
 private freeNear(x:number,y:number):[number,number]|null{for(let r=12;r<220;r+=12)for(let a=0;a<12;a++){const u=x+Math.cos(a*Math.PI/6)*r,v=y+Math.sin(a*Math.PI/6)*r;if(!solid(u,v)&&!this.blocks().some(b=>Math.hypot(b.x-u,b.y-v)<b.r)&&zoneAt(u,v)===zoneAt(x,y))return [u,v]}return null}
 /** Przejście przez drzwi: nowe miejsce wyłania się z ciemności. */
 go(to:Place){if(!this.still)this.dusk=.35;this.me={...this.me,...to};this.cam={x:to.x,y:to.y-34};this.path=[];this.zone=zoneAt(to.x,to.y);this.look()}
 resize(){const w=this.cv.clientWidth||1,h=this.cv.clientHeight||1,q=Math.min(2,devicePixelRatio||1);this.vw=w;this.vh=h;this.zoom=Math.max(1,Math.min(1.5,Math.min(w/430,h/430)));this.cv.width=w*q;this.cv.height=h*q;this.glow.width=Math.ceil(w/3);this.glow.height=Math.ceil(h/3);if(q!==this.q){this.q=q;this.floor.drop();this.floor=new Floor(this.s.house,this.s.snow,q)}this.render()}
 private blocks():Block[]{return this.folk.filter(n=>!LOOKS[n.who].ghost).map(n=>({x:n.x,y:n.y,r:(LOOKS[n.who].size??1)>1.3?38:27}))}
 // Przeciągnięcie to drążek, krótkie dotknięcie to droga do miejsca albo osoby.
 private down=(e:PointerEvent)=>{if(this.s.stop||this.stick.id!==-1)return;this.cv.setPointerCapture(e.pointerId);const b=this.cv.getBoundingClientRect();this.stick={id:e.pointerId,x0:e.clientX-b.left,y0:e.clientY-b.top,x:0,y:0,at:performance.now(),on:false}};
 private drag=(e:PointerEvent)=>{const s=this.stick;if(e.pointerId!==s.id)return;const b=this.cv.getBoundingClientRect();let dx=e.clientX-b.left-s.x0,dy=e.clientY-b.top-s.y0;const d=Math.hypot(dx,dy);if(d<9&&!s.on)return;s.on=true;this.path=[];if(d>50){s.x0+=dx*(1-50/d);s.y0+=dy*(1-50/d);dx*=50/d;dy*=50/d}s.x=dx/50;s.y=dy/50;this.hooks.stick({x:s.x0,y:s.y0,dx,dy})};
 private release=()=>{this.stick={...this.stick,id:-1,x:0,y:0,on:false};this.hooks.stick(null)};
 private up=(e:PointerEvent)=>{const s=this.stick;if(e.pointerId!==s.id)return;const tap=!s.on&&performance.now()-s.at<400,b=this.cv.getBoundingClientRect();this.release();if(tap&&!this.s.stop)this.tap((e.clientX-b.left-this.vw/2)/this.zoom+this.cam.x,(e.clientY-b.top-this.vh/2)/this.zoom+this.cam.y)};
 /** Dotknięcie w świecie gry. */
 tap(x:number,y:number){const all=this.targets(),who=all.filter(t=>t.kind==='person').find(t=>Math.hypot(t.x-x,t.y-28-y)<36),spot=who??all.filter(t=>t.kind!=='person').map(t=>({t,d:Math.hypot(t.x-x,t.y-30-y)})).filter(o=>o.d<46).sort((a,b)=>a.d-b.d)[0]?.t;
  if(spot&&this.reach(spot)<72){this.face(spot);this.hooks.use(spot);return}this.then=spot??null;this.path=route(this.me.x,this.me.y,spot?.x??x,spot?spot.y+(who?38:4):y,this.blocks())}
 private press=(e:KeyboardEvent)=>{if(this.s.stop||e.metaKey||e.ctrlKey||e.altKey||(e.target instanceof Element&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)))return;if(e.key.startsWith('Arrow')){e.preventDefault();this.keys.add(e.key)}else if(e.key===' '&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();if(!e.repeat&&this.near)this.use()}};
 private lift=(e:KeyboardEvent)=>{this.keys.delete(e.key)};
 private clear=()=>{this.keys.clear();this.path=[];this.me.walk=false;if(this.stick.id!==-1)this.release()};
 use(){if(this.near){this.face(this.near);this.hooks.use(this.near)}}
 private face(t:Target){const dx=t.x-this.me.x,dy=t.y-this.me.y,side=Math.abs(dx)>Math.abs(dy);this.me.dir=side?dx<0?'left':'right':dy<0?'up':'down';if(t.kind==='person'){const n=this.folk.find(f=>f.who===t.who&&f.x===t.x&&f.y===t.y);if(n)n.dir=side?dx<0?'right':'left':dy<0?'down':'up'}}
 private targets():Target[]{const night=this.s.night;if(night)return night.spots.filter(o=>o.kind!=='find'||!night.found).map(spot=>({kind:'night',spot,x:spot.x,y:spot.y}));return [...this.folk.map((n):Target=>({kind:'person',who:n.who,quest:n.quest,x:n.x,y:n.y})),...SPOTS.map((spot):Target=>({kind:'spot',spot,x:spot.x,y:spot.y}))]}
 private chatter(see:(x:number,y:number,r:number)=>boolean){if(this.s.stop||this.s.night)return;let best=86,who:Pupil|null=null;for(const n of this.pupils){const d=Math.hypot(n.x-this.me.x,n.y-this.me.y);const over=n.y>this.me.y+4&&n.y<this.me.y+130&&Math.abs(n.x-this.me.x)<96;if(d<best&&!over&&see(n.x,n.y,0)){best=d;who=n}}if(!who)return;const {x0,x1}=this.span,x=Math.max(x0+96,Math.min(x1-96,who.x));bubble(this.c,x,who.y-74*(who.look.size??1),who.say)}
 private reach(t:Target){return Math.hypot(t.x-this.me.x,t.y-this.me.y)}
 private hit(x:number,y:number){return solid(x,y)||this.blocks().some(b=>{const d=Math.hypot(b.x-x,b.y-y);return d<b.r-2&&d<=Math.hypot(b.x-this.me.x,b.y-this.me.y)})}
 private look(){
  const f={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[this.me.dir];let best=70,found:Target|null=null;
  for(const t of this.targets()){const dx=t.x-this.me.x,dy=t.y-this.me.y,view=t.kind==='spot'&&!t.spot.parts&&!t.spot.door,d=Math.hypot(dx,dy)-(dx*f[0]+dy*f[1]>0?12:0)+(view?10:0);if(d<best){best=d;found=t}}
  const same=found&&this.near&&found.kind===this.near.kind&&(found.kind==='night'?found.spot===(this.near as typeof found).spot:found.kind==='person'?found.who===(this.near as typeof found).who&&found.quest===(this.near as typeof found).quest:found.spot===(this.near as typeof found).spot);this.near=found;if(!same)this.hooks.near(found);
 }
 /** Krok czasu. Publiczny, żeby testy mogły przejść drogę bez czekania. */
 update(dt:number){
  for(const n of this.folk){n.step+=dt*(LOOKS[n.who].float?3:2);if(n.roam&&!this.s.stop&&!this.still){const [a,b]=n.roam[n.leg],dx=a*T-n.x,dy=b*T-n.y,d=Math.hypot(dx,dy);if(d<4)n.leg=1-n.leg;else{n.x+=dx/d*42*dt;n.y+=dy/d*42*dt;n.dir=dy<0?'up':'down'}}}
  if(!this.still&&!this.s.stop)for(const n of this.pupils)stroll(n,dt,this.me.x,this.me.y);
  if(this.s.stop){this.me.walk=false;return}
  const k=this.keys,me=this.me,s0=this.s;let dx=this.stick.x+(k.has('ArrowRight')?1:0)-(k.has('ArrowLeft')?1:0),dy=this.stick.y+(k.has('ArrowDown')?1:0)-(k.has('ArrowUp')?1:0),m=Math.hypot(dx,dy);const auto=m<=.15&&this.path.length>0;
  if(m>.15){this.path=[];this.then=null}
  if(auto){dx=this.path[0][0]-me.x;dy=this.path[0][1]-me.y;m=Math.hypot(dx,dy);if(m<5){if(s0.night&&!s0.night.caught){s0.night.hidden=null;s0.night.step(dt,me.x,me.y,s0.lumos);this.hooks.night?.(s0.night)}[me.x,me.y]=this.path.shift()!;if(!this.path.length){me.walk=false;const t=this.then;this.then=null;if(t){const now=t.kind==='person'?this.targets().find(o=>o.kind==='person'&&o.who===t.who):t;if(now&&this.reach(now)<84){this.near=now;this.face(now);this.hooks.near(now);this.hooks.use(now);return}}}this.enter();this.look();return}}
  const night=s0.night,top=night?PACE:170;me.walk=m>.15;if(me.walk&&night)night.hidden=null;
  if(night&&!night.caught){night.step(dt,me.x,me.y,s0.lumos);this.hooks.night?.(night)}
  if(!me.walk)return;
  const pace=auto?Math.min(top*dt,m):top*dt*Math.min(1,m),ux=dx/m*pace,uy=dy/m*pace;if(auto||!this.hit(me.x+ux,me.y))me.x+=ux;if(auto||!this.hit(me.x,me.y+uy))me.y+=uy;me.dir=Math.abs(dx)>Math.abs(dy)*1.1?dx<0?'left':'right':dy<0?'up':'down';me.step+=pace/9;this.enter();this.look();
 }
 private get span(){const w=this.vw/this.zoom;return {x0:this.cam.x-w/2,x1:this.cam.x+w/2}}
 get moving(){return this.path.length>0}
 private enter(){const z=zoneAt(this.me.x,this.me.y);if(z!==this.zone){this.zone=z;this.hooks.zone(z)}}
 private tick=(now:number)=>{this.frame=requestAnimationFrame(this.tick);const dt=Math.min(.05,(now-this.last)/1000||0);if(this.s.stop&&this.n++%4)return;this.last=now;this.t+=dt;this.dusk=Math.max(0,this.dusk-dt);this.update(dt);this.render()};
 render(){
  const {c,lc,s,me,cam,zoom,q,vw,vh}=this,t=this.still?0:this.t,k=this.still?1:.14;cam.x+=(me.x-cam.x)*k;cam.y+=(me.y-34-cam.y)*k;const z=zoom*q,x0=cam.x-vw/2/zoom,y0=cam.y-vh/2/zoom,x1=x0+vw/zoom,y1=y0+vh/zoom,see=(x:number,y:number,r:number)=>x>x0-r&&x<x1+r&&y>y0-r&&y<y1+r*1.6;
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.fillStyle='#0c0f10';c.fillRect(0,0,this.cv.width,this.cv.height);c.setTransform(z,0,0,z,Math.round(-x0*z),Math.round(-y0*z));
  const size=CHUNK*T;for(let b=Math.max(0,Math.floor(y0/size));b*size<y1&&b*CHUNK<H;b++)for(let a=Math.max(0,Math.floor(x0/size));a*size<x1&&a*CHUNK<W;a++)c.drawImage(this.floor.at(a,b),a*size,b*size,size+.4,size+.4);
  const at={house:s.house,snow:s.snow,open:s.cryptOpen,meal:!!s.now&&served(s.now.period),feast:s.now&&!s.night?feastOf(s.now.month):null},items:{y:number;f:()=>void}[]=[];
  for(const o of PROPS)if(see(o.x+o.w/2,o.y-o.d/2,200+o.w/2)){if(o.flat)drawProp(c,o,t,at);else items.push({y:o.y,f:()=>drawProp(c,o,t,at)})}
  for(const n of this.pupils)if(see(n.x,n.y,70))items.push({y:n.seat?18.01*T+n.y/1e4:n.y,f:()=>{if(!n.seat){person(c,n.x,n.y,n.dir,n.step,{...n.look,walk:n.walk});return}c.save();c.beginPath();c.rect(n.x-40,n.y-90,80,80);c.clip();person(c,n.x,n.y-4+(t?Math.sin(t*1.5+n.id)*.8:0),n.dir,0,n.look);c.restore()}});
  for(const n of this.folk)if(see(n.x,n.y,90))items.push({y:n.y,f:()=>person(c,n.x,n.y,n.dir,this.still?0:n.step,LOOKS[n.who])});
  const night=s.night,face=(a:number):Dir=>Math.abs(Math.cos(a))>Math.abs(Math.sin(a))?Math.cos(a)<0?'left':'right':Math.sin(a)<0?'up':'down';
  if(night)for(const w of night.watch)if(see(w.x,w.y,90))items.push({y:w.y,f:()=>w.id==='cat'?cat(c,w.x,w.y,Math.cos(w.a)<0?-1:1,w.walk?w.step:0,t):person(c,w.x,w.y,face(w.a),w.step,{...GUARD_LOOK[w.id],walk:w.walk})});
  items.push({y:me.y,f:()=>{c.save();if(night?.hidden)c.globalAlpha=.42;person(c,me.x,me.y,me.dir,me.step,{...(HERO[s.hero]??HERO[0]),scarf:SCARF[s.house],walk:me.walk,wand:s.lumos});c.restore()}});items.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
  for(const w of WALL)if(see(w.x,w.y,80)){if(w.k==='torch')flame(c,w.x,w.y-53,t,1.1);if(w.k==='hearth')for(const d of [-12,0,12])flame(c,w.x+d,w.y-9,t+d,d?1.3:1.9)}
  for(const [x,y] of SIDE)if(see(x*T,y*T,80)){c.fillStyle='#2b2723';c.fillRect(x*T-4,y*T,8,8);flame(c,x*T,y*T,t,.9)}
  for(const o of CANDLES)if(see(o.x,o.y-o.z,40)){const y=o.y-o.z+Math.sin(t+o.p)*4;c.globalAlpha=.85;c.fillStyle='#efe6cf';c.fillRect(o.x-2.5,y,5,13);flame(c,o.x,y,t,.55);c.globalAlpha=1}
  if(at.feast||s.now)festive(c,{t,see,feast:at.feast,owls:s.now?.period===0&&!s.night,candles:CANDLES});
  // Barwa pory dnia i ciepłe plamy światła, mnożone przez obraz.
  const L=zoom/3,[inside,outside]=night?(['58,66,100','62,80,128'] as const):DAY[s.period];lc.setTransform(1,0,0,1,0,0);lc.globalCompositeOperation='source-over';lc.fillStyle=`rgb(${inside.split(',').map(v=>+v*.72|0)})`;lc.fillRect(0,0,this.glow.width,this.glow.height);lc.setTransform(L,0,0,L,-x0*L,-y0*L);
  const g=lc.createLinearGradient(0,37*T,0,38.4*T);g.addColorStop(0,`rgba(${outside},0)`);g.addColorStop(1,`rgb(${outside})`);lc.fillStyle=g;lc.fillRect(0,37*T,MAINLAND*T,H*T);lc.fillStyle=`rgb(${outside})`;lc.fillRect(50*T,26*T,16*T,16*T);lc.fillRect(0,(WILDS-1)*T,W*T,H*T);lc.fillStyle='rgb(104,112,108)';lc.fillRect(70*T,0,20*T,23*T);lc.fillStyle='rgb(70,80,104)';lc.fillRect(70*T,24*T,20*T,30*T);lc.globalCompositeOperation='lighter';
  const shine=(x:number,y:number,r:number,col:string,a:number)=>{if(!see(x,y,r))return;const g=lc.createRadialGradient(x,y,4,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);lc.fillStyle=g;lc.fillRect(x-r,y-r,r*2,r*2)};
  for(const l of LIGHTS)shine(l.x,l.y,l.r,l.c,(night?.2:DIM[s.period])+Math.sin(t*7+l.x)*.035*l.f);
  for(const l of ROOMS)shine(l.x,l.y,l.r,l.c,l.a*(l.y>WILDS*T?[.12,0,.25,1][s.period]:l.x<70*T&&s.period===3?2.4:1)+Math.sin(t*2+l.x)*.03);
  if(s.period<3)for(const w of WALL)if(w.k==='window'&&w.y<37*T)shine(w.x,w.y+34,150,s.period===2?'255,170,95':'190,215,225',.34);
  if(night){for(const w of night.watch)if(w.id!=='cat'&&see(w.x,w.y,420)){const r=SIGHT*T,g=lc.createRadialGradient(w.x,w.y,6,w.x,w.y,r);g.addColorStop(0,'rgba(255,205,120,.95)');g.addColorStop(.75,'rgba(255,190,100,.55)');g.addColorStop(1,'rgba(255,180,90,0)');lc.fillStyle=g;lc.beginPath();lc.moveTo(w.x,w.y);lc.arc(w.x,w.y,r,w.a-HALF,w.a+HALF);lc.fill();shine(w.x,w.y-16,74,'255,200,120',.6)}
   for(const w of WALL)if(w.k==='window'&&w.y<37*T)shine(w.x,w.y+40,130,'120,150,225',.5);shine(me.x,me.y-20,130,'150,170,215',.34)}
  if(s.lumos)shine(me.x,me.y-26,250,'235,240,215',.85);
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.drawImage(this.glow,0,0,this.cv.width,this.cv.height);c.globalCompositeOperation='source-over';c.setTransform(z,0,0,z,Math.round(-x0*z),Math.round(-y0*z));
  // Śnieg pada tylko pod gołym niebem.
  if(s.snow&&y1>38*T&&(x0<MAINLAND*T||y1>WILDS*T)){c.fillStyle='#f4f8fbcc';for(const [a,b,r] of FLAKES){const x=x0+((a*vw/zoom+Math.sin(t*.6+b*9)*14+t*8*r)%(vw/zoom)),y=y0+((b*vh/zoom+t*38*r)%(vh/zoom));if(y>38*T){c.beginPath();c.arc(x,y,1.8*r,0,7);c.fill()}}}
  // Znaki są ponad światłem, żeby wieczorem też było je widać.
  const bob=Math.sin(t*4)*3,sign=(x:number,y:number,text:string)=>{if(!see(x,y,40))return;c.fillStyle='#1b150a';c.beginPath();c.arc(x,y+bob,13,0,7);c.fill();c.fillStyle='#ddc18d';c.beginPath();c.arc(x,y+bob,11,0,7);c.fill();c.fillStyle='#1b150a';c.font='700 16px Georgia,serif';c.textAlign='center';c.fillText(text,x,y+bob+5.5)};
  if(night){for(const o of night.spots)if(o.kind==='find'&&!night.found)sign(o.x,o.y-88,'✦');else if(o.kind==='home'&&night.found)sign(o.x,o.y-60,'✦');for(const w of night.watch)if(see(w.x,w.y,60)&&((w.id==='cat'&&night.time-night.meow<2)||(w.id!=='cat'&&night.alarm>0&&night.spies(w,me.x,me.y,s.lumos))))sign(w.x,w.y-(w.id==='cat'?40:88),w.id==='cat'?'!':'?')}
  if(night?.stink&&night.time-night.stink.at<6){const k=(night.time-night.stink.at)/6;for(let i=0;i<7;i++){const a=i*.9+(this.still?0:t*.5),r=10+i*4+k*26;c.fillStyle=`rgba(150,170,70,${.34*(1-k)})`;c.beginPath();c.arc(night.stink.x+Math.cos(a)*r,night.stink.y-16-k*22+Math.sin(a)*r*.5,13+k*12,0,7);c.fill()}}
  for(const n of this.folk)if(n.quest)sign(n.x,n.y-78*(LOOKS[n.who].size??1)-8,'!');if(!night)for(const o of SPOTS){const m=this.marks.get(o.id),flat=o.id==='ring'||o.id==='seal'||o.id==='pier';if(m&&!(flat&&this.reach({kind:'spot',spot:o,x:o.x,y:o.y})<36))sign(o.x,o.y-(o.door&&o.y>39*T?74:flat||o.door==='crypt'?34:100),m)}
  this.chatter(see);
  if(this.near){const n=this.near;c.strokeStyle=n.kind==='night'&&n.spot.kind==='hide'?'#9fc4e8cc':'#ddc18dcc';c.lineWidth=2;c.beginPath();c.ellipse(n.x,n.y+2,20,8,0,0,7);c.stroke()}
  if(this.dusk>0){c.fillStyle=`rgba(8,11,12,${Math.min(1,this.dusk/.3)})`;c.fillRect(x0-2,y0-2,x1-x0+4,y1-y0+4)}
 }
}
/** Dymek nad najbliższym uczniem. Jeden naraz, żeby nie zasłaniać planu. */
export function bubble(c:CanvasRenderingContext2D,x:number,y:number,text:string):void{
 c.font='600 13px system-ui,sans-serif';c.textAlign='center';const lines:string[]=[''];for(const w of text.split(' ')){const next=(lines.at(-1)+' '+w).trim();if(c.measureText(next).width>158&&lines.at(-1))lines.push(w);else lines[lines.length-1]=next}
 const w=Math.max(...lines.map(l=>c.measureText(l).width))+18,h=lines.length*17+11,top=y-h;c.fillStyle='#f3ecd6f2';c.beginPath();c.roundRect(x-w/2,top,w,h,9);c.moveTo(x-6,y-1);c.lineTo(x,y+8);c.lineTo(x+6,y-1);c.fill();c.fillStyle='#1b1a15';lines.forEach((l,i)=>c.fillText(l,x,top+18+i*17));
}
export const entryOf=(z:Walk):Place=>({x:ZONES[z].entry[0]*T,y:ZONES[z].entry[1]*T,dir:'down'});
