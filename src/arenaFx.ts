/** Efekty zaklęć na płótnie areny: lecący czar, trafienie, osłona, leczenie i zbieranie koncentracji. Tylko obraz. */
import type {FxKind} from './arena';
type P={x:number;y:number};
type Dot=P&{vx:number;vy:number;g:number;t:number;life:number;size:number;color:string;shape:'dot'|'shard'|'ring'|'line';a:number};
const COLORS:Record<FxKind,readonly string[]>={impact:['#ff7b5c','#ffd2b8','#e2452f'],fire:['#ffb13d','#ff6a1f','#ffe9a8'],water:['#5cb8ff','#bfe6ff','#2f7fe0'],ice:['#c9f4ff','#8fd8f5','#ffffff'],cut:['#e9efe6','#b8d8c0','#ffffff'],mind:['#c99bff','#f0dcff','#8d5be0'],dark:['#7dff8f','#2f6b3b','#d8ffd0'],charm:['#ffd36b','#fff1c4','#f29ad0'],shield:['#9fd0ff','#ffffff','#5f9be8'],heal:['#8fe6a5','#e4ffe0','#53b873'],focus:['#ddc18d','#fff3cf','#b99a5c'],blow:['#ff5a4a','#ffe0c0','#a81f2c'],burst:['#ffd9a0','#ffffff','#d98a4a']};
export const colorOf=(k:FxKind)=>COLORS[k][0];
const TRAVEL=340,AFTER=520;
/** Czas od rzucenia do trafienia. Ekran w tej chwili przesuwa pasek i potrząsa postacią. */
export const hitAt=(kind:FxKind,fly:boolean)=>!fly?260:kind==='burst'?120:TRAVEL;
/** Rysuje jeden efekt i zwraca funkcję, która go przerywa. */
export function runFx(canvas:HTMLCanvasElement,kind:FxKind,from:P,to:P,fly:boolean):()=>void{
 const box=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),ctx=canvas.getContext('2d');if(!ctx||!box.width)return()=>{};
 canvas.width=box.width*dpr;canvas.height=box.height*dpr;ctx.scale(dpr,dpr);
 const col=COLORS[kind],dots:Dot[]=[],unit=box.width/393,R=(a:number,b:number)=>a+Math.random()*(b-a),hit=hitAt(kind,fly),end=hit+AFTER,big=kind==='blow'?1.7:1;
 const dot=(p:P,o:Partial<Dot>)=>dots.push({x:p.x,y:p.y,vx:0,vy:0,g:0,t:0,life:400,size:3,color:col[Math.floor(Math.random()*col.length)],shape:'dot',a:Math.random()*6.3,...o});
 const shape=kind==='ice'||kind==='cut'||kind==='blow'?'shard' as const:'dot' as const;
 const dir=Math.atan2(to.y-from.y,to.x-from.x),path=(k:number):P=>{const bend=kind==='mind'||kind==='charm'||kind==='dark'?Math.sin(k*Math.PI*2)*18*unit:kind==='fire'||kind==='water'?-Math.sin(k*Math.PI)*34*unit:0;return {x:from.x+(to.x-from.x)*k-Math.sin(dir)*bend,y:from.y+(to.y-from.y)*k+Math.cos(dir)*bend}};
 let raf=0,start=0,prev=0,burst=false;
 const impact=()=>{
  const at=fly?to:from,n=Math.round(26*big);
  if(kind==='heal'||kind==='focus'){for(let i=0;i<22;i++){const a=R(0,6.3),d=R(30,70)*unit;dot({x:at.x+Math.cos(a)*d*(kind==='heal'?.7:1),y:at.y+(kind==='heal'?R(0,50)*unit:Math.sin(a)*d)},kind==='heal'?{vy:-R(.06,.14)*unit,life:R(350,520),size:R(2,4.5)}:{vx:-Math.cos(a)*d/420,vy:-Math.sin(a)*d/420,life:420,size:R(2,4)})}return}
  if(kind==='shield')return;
  dot(at,{shape:'ring',size:54*unit*big,life:380,color:col[0]});if(big>1)dot(at,{shape:'ring',size:90*unit,life:480,color:col[1]});
  if(kind==='cut')for(let i=0;i<3;i++)dot({x:at.x+R(-14,14)*unit,y:at.y+R(-18,18)*unit},{shape:'line',size:R(60,90)*unit,life:260,a:-.9+R(-.25,.25),color:'#fff'});
  for(let i=0;i<n;i++){const a=R(0,6.3),v=R(.05,.26)*unit*big;dot(at,{vx:Math.cos(a)*v,vy:Math.sin(a)*v-(kind==='fire'?.08:0),g:kind==='water'||kind==='ice'?.0006:kind==='fire'?-.0002:0,life:R(260,500),size:R(2,6)*unit*big,shape})}
 };
 const frame=(now:number)=>{
  if(!start){start=prev=now}const t=now-start,dt=Math.min(40,now-prev);prev=now;ctx.clearRect(0,0,box.width,box.height);ctx.globalCompositeOperation='lighter';
  if(fly&&t<hit&&kind!=='burst'){
   const k=t/hit,p=path(k);for(let i=0;i<3;i++)dot({x:p.x+R(-5,5)*unit,y:p.y+R(-5,5)*unit},{life:R(160,320),size:R(2,6)*unit*big,shape,vy:kind==='fire'?-.04:0});
   const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,24*unit*big);g.addColorStop(0,'#fff');g.addColorStop(.3,col[0]);g.addColorStop(1,'transparent');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(p.x-40*big,p.y-40*big,80*big,80*big);
   if(kind==='impact'||kind==='blow'){const q=path(Math.max(0,k-.28));ctx.lineCap='round';ctx.strokeStyle=col[0];ctx.lineWidth=5*unit*big;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.8*unit*big;ctx.stroke()}
  }
  if(!burst&&t>=(fly?hit:0)){burst=true;impact()}
  if(kind==='shield'){const k=Math.min(1,t/220),fade=Math.max(0,1-Math.max(0,t-360)/380),r=86*unit*(.8+.2*k);ctx.globalAlpha=fade*k;const g=ctx.createRadialGradient(from.x,from.y,r*.55,from.x,from.y,r);g.addColorStop(0,'transparent');g.addColorStop(.85,col[2]+'88');g.addColorStop(1,col[0]);ctx.fillStyle=g;ctx.beginPath();ctx.arc(from.x,from.y,r,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()}
  for(const d of dots){d.t+=dt;if(d.t>d.life)continue;const k=d.t/d.life;d.vy+=d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;ctx.globalAlpha=1-k;ctx.fillStyle=ctx.strokeStyle=d.color;
   if(d.shape==='ring'){ctx.lineWidth=5*(1-k)+1;ctx.beginPath();ctx.arc(d.x,d.y,d.size*Math.sqrt(k),0,7);ctx.stroke()}
   else if(d.shape==='line'){ctx.lineWidth=4*(1-k);const l=d.size*Math.min(1,k*3)/2;ctx.beginPath();ctx.moveTo(d.x-Math.cos(d.a)*l,d.y-Math.sin(d.a)*l);ctx.lineTo(d.x+Math.cos(d.a)*l,d.y+Math.sin(d.a)*l);ctx.stroke()}
   else if(d.shape==='shard'){const s=d.size*1.5;ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a+k*2);ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(s*.4,0);ctx.lineTo(0,s);ctx.lineTo(-s*.4,0);ctx.fill();ctx.restore()}
   else{ctx.beginPath();ctx.arc(d.x,d.y,d.size*(1-k*.5),0,7);ctx.fill()}}
  ctx.globalAlpha=1;if(t<end)raf=requestAnimationFrame(frame);else ctx.clearRect(0,0,box.width,box.height);
 };
 raf=requestAnimationFrame(frame);return()=>{cancelAnimationFrame(raf);ctx.clearRect(0,0,box.width,box.height)};
}
