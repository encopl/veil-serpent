/** Rysowanie meczu 2D na płótnie. Wszystko jest liczone z kształtów, bez plików graficznych, a symulacja o niczym tu nie wie. */
import type {House} from './data';
import {AREA,DUSK,GROUND,HOOPS,RING,W,ahead,goalOf,hoopAt,meOf,topSpeed,type Flyer,type Side,type Sim} from './pitch';
export const KIT:Record<House,{robe:string;dark:string;trim:string}>={veyr:{robe:'#2c8a61',dark:'#15492f',trim:'#dfe8ea'},aster:{robe:'#3d63c4',dark:'#1d3270',trim:'#d79a62'},thorn:{robe:'#c0333d',dark:'#6b1620',trim:'#f2c255'},sol:{robe:'#efc03a',dark:'#2b241c',trim:'#2b241c'}};
export type Spark={x:number;y:number;vx:number;vy:number;life:number;max:number;color:string;size:number};
export type View={w:number;h:number;/** Skala świata. */k:number;/** Ekranowe y trawy. */ground:number;cx:number;cy:number;shake:number;calm:boolean;sparks:Spark[];time:number;trail:{x:number;y:number}[]};
type C=CanvasRenderingContext2D;
const TAU=Math.PI*2;
const mix=(a:string,b:string,t:number)=>{const p=(s:string,i:number)=>parseInt(s.slice(i,i+2),16);return '#'+[1,3,5].map(i=>Math.round(p(a,i)+(p(b,i)-p(a,i))*t).toString(16).padStart(2,'0')).join('')};
const seeded=(n:number)=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
export const screenX=(v:View,x:number)=>v.w/2+(x-v.cx)*v.k;
export const screenY=(v:View,y:number)=>v.ground+(y-GROUND-v.cy)*v.k;
/** Dobiera skalę do ekranu. `controls` to wysokość dolnej części na przyciski. */
export function fit(v:View,w:number,h:number,controls:number){const wide=w>h;v.w=w;v.h=h;v.ground=h-(wide?46:controls);v.k=Math.min(1.25,Math.max(wide?.62:.66,Math.min(w/(wide?900:500),(v.ground-96)/560)))}
let layers:{key:string;far:HTMLCanvasElement;mid:HTMLCanvasElement}|null=null;
function canvas(w:number,h:number,ratio:number,draw:(c:C)=>void){const e=document.createElement('canvas');e.width=Math.ceil(w*ratio);e.height=Math.ceil(h*ratio);const c=e.getContext('2d')!;c.scale(ratio,ratio);draw(c);return e}
const FAR=.16,MID=.62;
function tower(c:C,x:number,y:number,w:number,h:number,roof:number){c.fillRect(x-w/2,y-h,w,h);c.beginPath();c.moveTo(x-w/2-2,y-h);c.lineTo(x,y-h-roof);c.lineTo(x+w/2+2,y-h);c.fill()}
function build(v:View,us:House,them:House){
 const ratio=Math.min(2,window.devicePixelRatio||1),key=[v.w,v.h,v.k,us,them,ratio].join();if(layers?.key===key)return layers;const k=v.k,fw=v.w+W*k*FAR+40+(v.w>v.h?60:0),mw=v.w+W*k*MID+80+(v.w>v.h?180:0),fh=330*k,mh=250*k;
 const far=canvas(fw,fh,ratio,c=>{
  const ridge=(base:number,amp:number,color:string,seed:number)=>{c.fillStyle=color;c.beginPath();c.moveTo(0,fh);for(let x=0;x<=fw;x+=14)c.lineTo(x,base-amp*(.5+.3*Math.sin(x*.011/k+seed)+.2*Math.sin(x*.031/k+seed*3)+.1*seeded(Math.floor(x/14)+seed)));c.lineTo(fw,fh);c.fill()};
  ridge(fh*.72,110*k,'#5d5468',1);ridge(fh*.86,80*k,'#433f55',4);
  /* Zamek na skale. */
  c.save();c.translate(fw*.5,fh*.68);c.scale(k,k);c.fillStyle='#2b2a3c';c.beginPath();c.moveTo(-210,120);c.quadraticCurveTo(-150,10,-110,0);c.lineTo(130,0);c.quadraticCurveTo(180,20,240,120);c.fill();
  for(const [x,w,h,r] of [[-96,20,70,34],[-66,34,46,22],[-34,18,104,44],[-8,40,62,30],[28,24,128,52],[58,36,54,26],[88,18,88,38],[114,22,44,26]] as const)tower(c,x,2,w,h,r);c.fillRect(-96,-34,210,40);
  c.fillStyle='#ffce7a';for(let i=0;i<46;i++){if(seeded(i+9)<.35)continue;const x=-100+i*4.8,y=-8-Math.floor(seeded(i)*5)*9;c.globalAlpha=.55+.45*seeded(i+40);c.fillRect(x,y,2,3.6)}c.globalAlpha=1;c.restore();
  ridge(fh*1.02,50*k,'#2c3040',9);
 });
 const mid=canvas(mw,mh,ratio,c=>{
  /* Las, a przed nim trybuny domów: wieże obite tkaniną. */
  c.fillStyle='#232c33';for(let x=-10;x<mw;x+=9*k){const h=(46+38*seeded(x))*k;c.beginPath();c.moveTo(x-9*k,mh);c.lineTo(x,mh-h);c.lineTo(x+9*k,mh);c.fill()}
  const all:House[]=['thorn','sol','aster','veyr'],step=168*k;let i=0;for(let x=70*k;x<mw;x+=step,i++){const kit=KIT[i%3===0?us:i%3===1?them:all[i%4]],w=92*k,h=(118+34*seeded(i+2))*k,y=mh-h;
   c.fillStyle='#1d1b20';c.fillRect(x-w*.36,y+20*k,5*k,h);c.fillRect(x+w*.36-5*k,y+20*k,5*k,h);
   for(let n=0;n<7;n++){c.fillStyle=n%2?kit.dark:mix(kit.robe,'#3a3340',.34);c.beginPath();const a=x-w/2+n*w/7;c.moveTo(a,y+26*k);c.lineTo(a+w/7+.5,y+26*k);c.lineTo(a+w/7+.5,y+h*.78);c.lineTo(a+w/14,y+h*.86);c.lineTo(a,y+h*.78);c.fill()}
   c.fillStyle='#17161b';c.fillRect(x-w/2-3*k,y+19*k,w+6*k,8*k);
   for(let n=0;n<13;n++){c.fillStyle=['#e7c9a9','#b98a6a','#8c6149'][n%3];const a=x-w/2+5*k+n*w/13.4;c.beginPath();c.arc(a,y+16*k-3*k*seeded(n+i*7),2.9*k,0,TAU);c.fill();c.fillStyle=seeded(n+i)<.5?kit.robe:kit.trim;c.fillRect(a-3*k,y+17.5*k,6*k,3*k)}
   c.fillStyle=mix(kit.robe,'#2b2530',.25);c.beginPath();c.moveTo(x-w/2-8*k,y+2*k);c.lineTo(x,y-26*k);c.lineTo(x+w/2+8*k,y+2*k);c.fill();c.fillStyle=kit.trim;c.fillRect(x-.8*k,y-46*k,1.6*k,22*k);c.beginPath();c.moveTo(x,y-46*k);c.lineTo(x+18*k,y-41*k);c.lineTo(x,y-35*k);c.fill()}
 });
 return layers={key,far,mid};
}
function sky(c:C,v:View,late:number){
 const g=c.createLinearGradient(0,0,0,v.ground);g.addColorStop(0,mix('#3d5f86','#10182c',late));g.addColorStop(.5,mix('#8b9bb0','#39405f',late));g.addColorStop(.8,mix('#f0b98a','#a5607a',late));g.addColorStop(1,mix('#f6d3a0','#d98a63',late));c.fillStyle=g;c.fillRect(0,0,v.w,v.ground+2);
 if(late>.35){c.fillStyle='#fff';for(let i=0;i<34;i++){c.globalAlpha=(late-.35)*(.5+.5*Math.sin(v.time*1.5+i));c.fillRect(seeded(i)*v.w,seeded(i+50)*v.ground*.5,1.5,1.5)}c.globalAlpha=1}
 c.fillStyle='#fff';for(let i=0;i<6;i++){const w=130+90*seeded(i),x=((seeded(i+5)*1400-v.cx*.06+v.time*3)%(v.w+500)+v.w+500)%(v.w+500)-250,y=60+seeded(i+11)*v.ground*.42;c.globalAlpha=.13;for(const q of [1,.72]){c.beginPath();for(let n=0;n<5;n++){const a=x+(n*w*.19-w*.38)*q,b=(9+12*seeded(n+i*3))*q;c.moveTo(a+w*.16*q,y);c.ellipse(a,y-(n%4?b*.5:0),w*.16*q,b,0,0,TAU)}c.fill()}}c.globalAlpha=1;
}
function grass(c:C,v:View){
 const y=screenY(v,GROUND),h=Math.max(0,v.h-y);if(h<=0)return;const g=c.createLinearGradient(0,y,0,v.h);g.addColorStop(0,'#5d7f4c');g.addColorStop(.3,'#35563a');g.addColorStop(1,'#15261d');c.fillStyle=g;c.fillRect(0,y,v.w,h);
 c.save();c.beginPath();c.rect(0,y,v.w,h);c.clip();c.fillStyle='#ffffff0d';for(let x=0;x<W;x+=160){const a=screenX(v,x),b=screenX(v,x+80),m=v.w/2;c.beginPath();c.moveTo(a,y);c.lineTo(b,y);c.lineTo(m+(b-m)*1.9,v.h);c.lineTo(m+(a-m)*1.9,v.h);c.fill()}
 c.strokeStyle='#f3ecd28c';c.lineWidth=2;const ring=(x:number,rx:number)=>{c.beginPath();c.ellipse(screenX(v,x),y+15*v.k,rx*v.k,9*v.k,0,0,TAU);c.stroke()};ring(W/2,46);ring(goalOf(0),AREA);ring(goalOf(1),AREA);c.restore();
}
/** Obręcz z boku: tylna połowa za piłką, przednia przed nią. */
function hoop(c:C,v:View,side:Side,n:number,front:boolean,mark:number){
 const o=hoopAt(side,n),x=screenX(v,o.x),y=screenY(v,o.y),k=v.k,ground=screenY(v,GROUND);if(x<-80||x>v.w+80)return;
 if(!front){c.strokeStyle='#8d6a2f';c.lineWidth=5*k;c.beginPath();c.moveTo(x,y+RING*k);c.lineTo(x,ground+8*k);c.stroke();c.strokeStyle='#e8c56d';c.lineWidth=1.6*k;c.beginPath();c.moveTo(x-1.2*k,y+RING*k);c.lineTo(x-1.2*k,ground+8*k);c.stroke()}
 if(mark>0&&!front){c.fillStyle=`rgba(255,226,140,${.28*mark})`;c.beginPath();c.ellipse(x,y,15*k,RING*k,0,0,TAU);c.fill()}
 c.beginPath();c.ellipse(x,y,15*k,RING*k,0,front===(side===0)?-Math.PI/2:Math.PI/2,front===(side===0)?Math.PI/2:Math.PI*1.5);c.strokeStyle=mark>0?'#fff1bd':'#9c742f';c.lineWidth=(mark>0?7.5:6.5)*k;c.stroke();c.strokeStyle='#f4d67f';c.lineWidth=3*k;c.stroke();
}
const SKIN=['#f0cfae','#d9a67f','#a8714f','#7b4d36'],HAIR=['#2a1c17','#5b3722','#b7803e','#141216','#8c2f1c','#d9c08c'];
function flyer(c:C,v:View,f:Flyer,house:House,s:Sim,me:boolean){
 const x=screenX(v,f.x),y=screenY(v,f.y),k=v.k*1.34;if(x<-70||x>v.w+70)return;const kit=KIT[house],speed=Math.hypot(f.vx,f.vy),tilt=f.stun>0?Math.sin(v.time*9+f.id)*.5:Math.max(-.6,Math.min(.6,f.vy/Math.max(200,Math.abs(f.vx)+140)))*(f.vx*f.face<0?-1:1),wave=v.calm?0:Math.sin(v.time*11+f.id*2)*(1+speed/160);
 if(me){c.save();c.globalAlpha=.9;const g=c.createRadialGradient(x,y,4,x,y,38*k);g.addColorStop(0,'#fff4c855');g.addColorStop(1,'#fff4c800');c.fillStyle=g;c.fillRect(x-40*k,y-40*k,80*k,80*k);c.restore()}
 c.save();c.translate(x,y);c.scale(f.face*k,k);c.rotate(tilt);if(f.safe>0&&f.stun<=0)c.globalAlpha=.72+.2*Math.sin(v.time*14);
 /* Miotła. */
 c.lineCap='round';c.strokeStyle='#3c2615';c.lineWidth=3.6;c.beginPath();c.moveTo(-17,6);c.quadraticCurveTo(4,7.5,25,2);c.stroke();c.strokeStyle='#9a6638';c.lineWidth=1.8;c.stroke();
 c.fillStyle='#a87436';c.beginPath();c.moveTo(-15,3);c.quadraticCurveTo(-27,-3+wave*.3,-37,1+wave*.5);c.lineTo(-34,5);c.lineTo(-38,8+wave*.4);c.quadraticCurveTo(-27,13,-15,9);c.fill();c.strokeStyle='#6c4320';c.lineWidth=.9;c.beginPath();for(const a of [1,5,8]){c.moveTo(-16,6);c.lineTo(-35,a+wave*.4)}c.stroke();c.fillStyle=kit.trim;c.fillRect(-18,2.6,3,7);
 /* Peleryna. */
 const back=-15-Math.min(13,speed/30);c.fillStyle=kit.dark;c.beginPath();c.moveTo(4,-12);c.quadraticCurveTo(-8,-13,back,-6+wave);c.quadraticCurveTo(back+3,0,back-2,5-wave*.6);c.quadraticCurveTo(-6,7,1,3);c.fill();
 /* Nogi i tułów pochylone do przodu. */
 c.strokeStyle='#e9e0cc';c.lineWidth=4.4;c.beginPath();c.moveTo(-3,2);c.lineTo(2,8);c.lineTo(-8,12);c.stroke();c.strokeStyle='#3a2617';c.lineWidth=4.8;c.beginPath();c.moveTo(-6,11.4);c.lineTo(-13,12);c.stroke();
 c.fillStyle=kit.robe;c.beginPath();c.moveTo(-7,4);c.quadraticCurveTo(-8,-7,3,-14);c.quadraticCurveTo(11,-14,11,-7);c.quadraticCurveTo(7,2,3,5);c.fill();c.strokeStyle=kit.trim;c.lineWidth=1.8;c.beginPath();c.moveTo(3,-13);c.quadraticCurveTo(-1,-4,0,4);c.stroke();
 /* Ramiona. */
 const have=s.q.holder===f.id,bat=f.pos==='beater';c.strokeStyle=kit.robe;c.lineWidth=4.6;c.beginPath();c.moveTo(6,-9);c.lineTo(15,2);c.stroke();c.fillStyle=f.pos==='keeper'?'#8a5a2e':SKIN[f.id*7%4];c.beginPath();c.arc(16,2.4,f.pos==='keeper'?4:2.5,0,TAU);c.fill();
 if(bat){const swing=f.cool>.75?-1.9+(f.cool-.75)*3:-.5;c.save();c.translate(7,-8);c.rotate(swing);c.strokeStyle=kit.robe;c.lineWidth=4.4;c.beginPath();c.moveTo(0,0);c.lineTo(9,0);c.stroke();c.strokeStyle='#5d3a1d';c.lineWidth=5.6;c.beginPath();c.moveTo(14,0);c.lineTo(25,0);c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(9,0);c.lineTo(14,0);c.stroke();c.restore()}
 else if(have||f.wind>0||f.dash>0){c.strokeStyle=kit.robe;c.lineWidth=4.4;c.beginPath();c.moveTo(6,-10);c.lineTo(f.wind>0?-3:14,f.wind>0?-19:-6);c.stroke()}
 else if(f.pos==='seeker'&&s.snitch?.on){c.strokeStyle=kit.robe;c.lineWidth=4.2;c.beginPath();c.moveTo(7,-10);c.lineTo(20,-9);c.stroke();c.fillStyle=SKIN[f.id*7%4];c.beginPath();c.arc(21.5,-9,2.4,0,TAU);c.fill()}
 /* Głowa. */
 c.fillStyle=SKIN[f.id*7%4];c.beginPath();c.arc(10,-19,5.9,0,TAU);c.fill();c.fillStyle=HAIR[f.id*5%6];c.beginPath();c.arc(8.8,-20.6,6.2,Math.PI*.75,Math.PI*1.98);c.quadraticCurveTo(11,-19,7,-17);c.quadraticCurveTo(0-speed/90,-15+wave*.3,3-speed/60,-20);c.fill();
 c.fillStyle='#20161a';c.beginPath();c.arc(13.2,-19,.95,0,TAU);c.fill();if(f.pos==='seeker'||f.pos==='keeper'){c.strokeStyle='#4b3526';c.lineWidth=1.4;c.beginPath();c.moveTo(5,-21);c.lineTo(15,-20);c.stroke()}
 c.restore();
 if(f.stun>0){c.fillStyle='#ffe28a';for(let i=0;i<3;i++){const a=v.time*5+i*TAU/3;star(c,x+Math.cos(a)*15*k,y-30*k+Math.sin(a)*4*k,3.4*k)}}
 if(me){c.fillStyle='#ffe9a8';c.strokeStyle='#1a1410aa';c.lineWidth=3;const t=y-38*k;c.beginPath();c.moveTo(x-6,t-7);c.lineTo(x+6,t-7);c.lineTo(x,t);c.closePath();c.stroke();c.fill();
  if(f.boost){c.strokeStyle='#fff6';c.lineWidth=1.5;for(let i=0;i<3;i++){const o=(i-1)*9*k;c.beginPath();c.moveTo(x-f.face*34*k,y+o);c.lineTo(x-f.face*(54+14*seeded(i+Math.floor(v.time*12)))*k,y+o);c.stroke()}}}
 if(f.wind>0&&f.side===1){c.strokeStyle='#ff9b7d';c.lineWidth=2.5;c.beginPath();c.arc(x,y-4,26*k,-Math.PI/2,-Math.PI/2+TAU*Math.max(0,1-f.wind/.74));c.stroke()}
}
function star(c:C,x:number,y:number,r:number){c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()}
/** Strzałka przy krawędzi, gdy coś ważnego jest poza ekranem. */
function pointer(c:C,v:View,x:number,y:number,color:string,label:string){const sx=screenX(v,x),sy=screenY(v,y);if(sx>6&&sx<v.w-6)return;const left=sx<=6,px=left?16:v.w-16,py=Math.max(150,Math.min(v.ground-20,sy)),d=left?-1:1;c.fillStyle='#0d1613c8';c.beginPath();c.arc(px,py,13,0,TAU);c.fill();c.fillStyle=color;c.beginPath();c.moveTo(px+d*8,py);c.lineTo(px-d*4,py-7);c.lineTo(px-d*4,py+7);c.fill();c.font='600 11px system-ui';c.textAlign=left?'left':'right';c.fillStyle='#fff';c.strokeStyle='#0009';c.lineWidth=3;c.strokeText(label,px-d*18,py+4);c.fillText(label,px-d*18,py+4)}
export type Marks={/** Podświetlona obręcz rywali. */hoop:number;/** Cel tłuczka. */foe:number;/** Kto dostanie podanie. */mate:number};
export function draw(c:C,v:View,s:Sim,marks:Marks){
 const late=Math.min(1,s.t/(s.set.snitch?210:DUSK)),{far,mid}=build(v,s.set.us,s.set.them),me=meOf(s);c.save();if(v.shake>0&&!v.calm)c.translate((Math.random()-.5)*v.shake*14,(Math.random()-.5)*v.shake*10);
 sky(c,v,late);const gy=screenY(v,GROUND),r=Math.min(2,window.devicePixelRatio||1);c.drawImage(far,-20-v.cx*v.k*FAR,gy-330*v.k-30*v.k+v.cy*v.k*.5,far.width/r,far.height/r);c.drawImage(mid,-40-v.cx*v.k*MID,gy-246*v.k,mid.width/r,mid.height/r);
 if(late>.4){c.fillStyle=`rgba(16,20,44,${(late-.4)*.32})`;c.fillRect(-20,-20,v.w+40,gy+20)}grass(c,v);
 /* Cienie na trawie pokazują, gdzie kto jest. */
 c.fillStyle='#0b171233';for(const f of s.flyers){const x=screenX(v,f.x),q=1-(GROUND-f.y)/900;c.beginPath();c.ellipse(x,gy+14*v.k,20*v.k*q,4*v.k*q,0,0,TAU);c.fill()}
 const shooter=s.flyers.find(f=>f.side===1&&f.wind>0);for(const side of [0,1] as const)for(let n=0;n<3;n++)hoop(c,v,side,n,false,side===1&&marks.hoop===n?1:side===0&&shooter?.aim===n&&me.pos==='keeper'?.8:0);
 const q=s.q;if(q.holder<0&&!v.calm){v.trail.push({x:q.x,y:q.y});if(v.trail.length>14)v.trail.shift();v.trail.forEach((p,i)=>{c.fillStyle=`rgba(232,110,82,${i/44})`;c.beginPath();c.arc(screenX(v,p.x),screenY(v,p.y),i*.6*v.k,0,TAU);c.fill()})}else v.trail.length=0;
 for(const f of s.flyers)if(f!==me)flyer(c,v,f,f.side?s.set.them:s.set.us,s,false);
 const mate=s.flyers[marks.mate];if(mate)ring(c,v,mate,'#bfe8c6',26);const foe=s.flyers[marks.foe];if(foe)cross(c,v,foe);
 flyer(c,v,me,s.set.us,s,true);
 /* Kafel. */
 const qx=screenX(v,q.x),qy=screenY(v,q.y),k=v.k;ball(c,qx,qy,8.4*k,'#e0553c','#7e1f1a');c.strokeStyle='#5c1513';c.lineWidth=1.2*k;c.beginPath();c.arc(qx-3*k,qy,7*k,-1,1);c.stroke();
 for(const b of s.bludgers){const x=screenX(v,b.x),y=screenY(v,b.y);if(!v.calm)for(let i=1;i<5;i++){c.globalAlpha=.2-.04*i;c.fillStyle=b.by===0?'#9fe0b0':'#20151a';c.beginPath();c.arc(x-b.vx*.018*i*k,y-b.vy*.018*i*k,(9-i)*k,0,TAU);c.fill()}c.globalAlpha=1;ball(c,x,y,9.5*k,'#6d6570','#131015');if(b.target===s.me&&b.by!==0&&s.phase==='play'){c.strokeStyle='#ff7b5e';c.lineWidth=2;c.beginPath();c.arc(x,y,(14+2*Math.sin(v.time*12))*k,0,TAU);c.stroke()}}
 if(s.snitch&&s.phase!=='penalty')snitch(c,v,s);
 for(const side of [0,1] as const)for(let n=0;n<3;n++)hoop(c,v,side,n,true,side===1&&marks.hoop===n?1:0);
 for(const p of v.sparks){c.globalAlpha=Math.max(0,p.life/p.max);c.fillStyle=p.color;c.beginPath();c.arc(screenX(v,p.x),screenY(v,p.y),p.size*k,0,TAU);c.fill()}c.globalAlpha=1;
 if(me.pos==='beater'){const b=[...s.bludgers].sort((a,z)=>Math.abs(a.x-me.x)-Math.abs(z.x-me.x))[0];pointer(c,v,b.x,b.y,'#c9bfd0','tłuczek')}else pointer(c,v,q.x,q.y,'#ff8c6e','kafel');if(s.snitch?.on)pointer(c,v,s.snitch.x,s.snitch.y,'#ffd75e','znicz');else if(me.pos==='seeker'&&s.snitch&&s.snitch.glint>1.7&&s.t>45)pointer(c,v,s.snitch.x,s.snitch.y,'#ffd75e','błysk');
 c.restore();
}
function ball(c:C,x:number,y:number,r:number,light:string,dark:string){const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,light);g.addColorStop(1,dark);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle='#0a0808aa';c.lineWidth=1;c.stroke()}
function ring(c:C,v:View,f:{x:number;y:number},color:string,r:number){c.strokeStyle=color;c.lineWidth=2;c.setLineDash([5,5]);c.beginPath();c.arc(screenX(v,f.x),screenY(v,f.y)-4,r*v.k,v.time*2,v.time*2+TAU);c.stroke();c.setLineDash([])}
function cross(c:C,v:View,f:Flyer){const x=screenX(v,f.x),y=screenY(v,f.y)-4,r=25*v.k;c.strokeStyle='#ff9b7d';c.lineWidth=2.4;for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;c.beginPath();c.arc(x,y,r,a,a+.8);c.stroke()}}
function snitch(c:C,v:View,s:Sim){
 const n=s.snitch!,x=screenX(v,n.x),y=screenY(v,n.y),me=meOf(s),k=v.k;
 if(!n.on){if(me.pos!=='seeker'||n.glint<1.7||s.t<45)return;const a=Math.sin((n.glint-1.7)/2*Math.PI);c.globalAlpha=Math.max(0,a);c.strokeStyle='#ffeaa0';c.lineWidth=2;for(let i=0;i<4;i++){const q=i*Math.PI/4;c.beginPath();c.moveTo(x-Math.cos(q)*13*k,y-Math.sin(q)*13*k);c.lineTo(x+Math.cos(q)*13*k,y+Math.sin(q)*13*k);c.stroke()}c.globalAlpha=1;return}
 const g=c.createRadialGradient(x,y,1,x,y,26*k);g.addColorStop(0,'#ffe78ccc');g.addColorStop(1,'#ffd75e00');c.fillStyle=g;c.beginPath();c.arc(x,y,26*k,0,TAU);c.fill();c.fillStyle='#fffbe6d0';const flap=Math.sin(v.time*48)*.6;for(const d of [-1,1]){c.save();c.translate(x,y);c.scale(d,1);c.rotate(-.35+flap);c.beginPath();c.ellipse(11*k,-2*k,10*k,3*k,0,0,TAU);c.fill();c.restore()}ball(c,x,y,5.4*k,'#fff2b0','#c98d1e');
 for(const side of [0,1] as const)if(n.got[side]>0){const a=-Math.PI/2;c.lineWidth=4.5;c.strokeStyle='#0008';c.beginPath();c.arc(x,y,(20+side*8)*k,0,TAU);c.stroke();c.strokeStyle=side?'#ff8c6e':'#a8f0b4';c.beginPath();c.arc(x,y,(20+side*8)*k,a,a+TAU*Math.min(1,n.got[side]));c.stroke()}
}
/** Mapa całego boiska. */
export function radar(c:C,w:number,h:number,v:View,s:Sim){
 c.clearRect(0,0,w,h);const x=(a:number)=>6+(w-12)*a/W,y=(a:number)=>4+(h-8)*a/GROUND;c.fillStyle='#0c1814cc';c.beginPath();c.roundRect(0,0,w,h,h/2.6);c.fill();c.save();c.clip();const half=v.w/v.k/2;c.fillStyle='#ffffff14';c.fillRect(x(v.cx-half),0,x(v.cx+half)-x(v.cx-half),h);c.strokeStyle='#ffffff30';c.lineWidth=1;c.beginPath();c.moveTo(w/2,2);c.lineTo(w/2,h-2);c.stroke();
 for(const side of [0,1] as const){c.fillStyle='#e8c56d';for(const o of HOOPS)c.fillRect(x(goalOf(side)+ahead(side)*o.dx)-1,y(o.y)-2.5,2,5)}
 for(const f of s.flyers){const kit=KIT[f.side?s.set.them:s.set.us];c.fillStyle=f.id===s.me?'#fff3bf':kit.robe;c.beginPath();c.arc(x(f.x),y(f.y),f.id===s.me?4:2.7,0,TAU);c.fill();c.strokeStyle=f.side?'#ffffffb0':'#000a';c.lineWidth=.8;c.stroke()}
 const dot=(p:{x:number;y:number},color:string,r:number)=>{c.fillStyle=color;c.beginPath();c.arc(x(p.x),y(p.y),r,0,TAU);c.fill()};for(const b of s.bludgers)dot(b,'#0b0a0c',2.2);dot(s.q,'#ff6a48',3);if(s.snitch?.on)dot(s.snitch,'#ffe26a',3.2);c.restore();
}
export function burst(v:View,x:number,y:number,color:string,n:number,power=160){if(v.calm)return;for(let i=0;i<n;i++){const a=Math.random()*TAU,p=power*(.3+Math.random()),m=.4+Math.random()*.6;v.sparks.push({x,y,vx:Math.cos(a)*p,vy:Math.sin(a)*p-40,life:m,max:m,color,size:1.5+Math.random()*2.5})}}
export function advance(v:View,s:Sim,dt:number){
 v.time+=dt;v.shake=Math.max(0,v.shake-dt*2.6);v.sparks=v.sparks.filter(p=>(p.life-=dt)>0);for(const p of v.sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt}
 const me=meOf(s),half=v.w/v.k/2,n=s.snitch,focus=s.phase==='goal'||(s.phase==='penalty'&&me.id!==s.pen?.taker&&!(me.pos==='keeper'&&s.pen?.side===1))?s.q:null;let x:number,y:number;
 if(focus){x=focus.x;y=focus.y}else{const look=n?.on&&me.pos==='seeker'?n:me.pos==='beater'?[...s.bludgers].sort((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)-Math.hypot(b.x-me.x,b.y-me.y))[0]:me.pos==='chaser'&&s.q.holder===me.id?{x:me.x+me.face*half,y:me.y}:s.q,reach=half*.52,d=look.x-me.x;x=me.x+Math.max(-reach,Math.min(reach,d*(Math.abs(d)>half*3?.25:.55)))+me.vx/topSpeed(s,me)*half*.14;y=me.y}
 const edge=Math.min(W/2,half-26);x=Math.max(edge,Math.min(W-edge+(v.w>v.h?190/v.k:0),x))/* w poziomie przyciski nie zasłaniają obręczy */;v.cx+=(x-v.cx)*Math.min(1,dt*4.2);
 /* Na niskim ekranie kamera podąża także w pionie. */
 const room=(v.ground-70)/v.k,lift=Math.max(0,GROUND-room),want=Math.max(-lift,Math.min(0,y-GROUND+room*.5));v.cy+=(want-v.cy)*Math.min(1,dt*4);
}
