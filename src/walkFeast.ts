/** Ozdoby i goście z powietrza w spacerze: dynie i nietoperze w październiku, choinki, girlandy i śnieg spod sufitu w grudniu, sowy rano. */
import type {Feast} from './crowd';
import {T,WALL} from './walk';
import {lantern,rnd} from './walkDraw';
type Ctx=CanvasRenderingContext2D;
/** Choinki stoją pod ścianą za stołem nauczycieli i w pokoju wspólnym. */
const FIRS=[[3,5.75,1],[13,5.75,1],[34.4,29.65,.72]] as const;
function fir(c:Ctx,x:number,y:number,s:number,t:number){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#0005';c.beginPath();c.ellipse(0,0,30,8,0,0,7);c.fill();c.fillStyle='#4b3521';c.fillRect(-5,-16,10,16);
 for(let i=0;i<4;i++){const w=34-i*7,b=-12-i*23;c.fillStyle=i%2?'#2f5f3e':'#28523a';c.beginPath();c.moveTo(-w,b);c.quadraticCurveTo(0,b+9,w,b);c.lineTo(0,b-38);c.fill()}
 for(let i=0;i<15;i++){const h=rnd(i,3)*88,w=(1-h/112)*27,g=.55+.45*Math.sin(t*2.2+i*1.7);c.globalAlpha=Math.max(.35,g);c.fillStyle=['#ffd98a','#d9503f','#8ad0e0','#e9e4d0'][i%4];c.beginPath();c.arc((rnd(i,4)-.5)*2*w,-16-h,2.7,0,7);c.fill()}c.globalAlpha=1;
 c.fillStyle='#ffe08a';c.beginPath();for(let i=0;i<10;i++){const r=i%2?4:9,a=-Math.PI/2+i*Math.PI/5;c.lineTo(Math.cos(a)*r,-122+Math.sin(a)*r)}c.fill();c.restore()}
function bat(c:Ctx,x:number,y:number,f:number){c.fillStyle='#17131a';c.beginPath();c.moveTo(x,y-3);c.quadraticCurveTo(x-7,y-9-f*6,x-16,y-f*9);c.quadraticCurveTo(x-10,y-f*2,x-7,y+2);c.lineTo(x,y+5);c.lineTo(x+7,y+2);c.quadraticCurveTo(x+10,y-f*2,x+16,y-f*9);c.quadraticCurveTo(x+7,y-9-f*6,x,y-3);c.fill()}
function owl(c:Ctx,x:number,y:number,f:number,i:number){const col=['#8a6a48','#e9e6dc','#6b5a4a'][i%3];c.fillStyle=col;c.beginPath();c.moveTo(x-4,y);c.quadraticCurveTo(x-16,y-10-f*9,x-27,y-f*12);c.quadraticCurveTo(x-15,y+5,x-3,y+6);c.moveTo(x+4,y);c.quadraticCurveTo(x+16,y-10-f*9,x+27,y-f*12);c.quadraticCurveTo(x+15,y+5,x+3,y+6);c.fill();c.beginPath();c.ellipse(x,y+2,8,10,0,0,7);c.fill();c.fillStyle='#ffcf5a';for(const s of[-3,3]){c.beginPath();c.arc(x+s,y-2,2,0,7);c.fill()}c.fillStyle='#efe3c0';c.fillRect(x-6,y+13,12,8);c.fillStyle='#9c2b2b';c.fillRect(x-1.5,y+15,3,3)}
export function festive(c:Ctx,o:{t:number;see:(x:number,y:number,r:number)=>boolean;feast:Feast;owls:boolean;candles:readonly {x:number;y:number;z:number;p:number}[]}):void{
 const {t,see,feast}=o;
 if(feast==='halloween'){for(const [i,k] of o.candles.entries())if(i%3===0&&see(k.x,k.y-k.z,40))lantern(c,k.x,k.y-k.z-4+Math.sin(t*.9+k.p)*6,12+rnd(i,9)*6,t);
  for(let i=0;i<8;i++){const a=t*(.35+rnd(i,21)*.3)+i*2.1,x=(8+Math.cos(a)*(3+rnd(i,22)*2))*T,y=(11+Math.sin(a*1.3)*4)*T-60;if(see(x,y,30))bat(c,x,y,Math.sin(t*11+i*2))}}
 if(feast==='yule'){for(const [x,y,s] of FIRS)if(see(x*T,y*T,130))fir(c,x*T,y*T,s,t);
  for(const w of WALL)if((w.k==='window'||w.k==='door'||w.k==='hearth')&&w.y<37*T&&w.x<40*T&&see(w.x,w.y,90)){const r=w.k==='hearth'?58:w.big?30:36,b=w.k==='hearth'?-86:w.big?-100:-84;c.lineWidth=7;c.strokeStyle='#2f5f3e';c.beginPath();c.moveTo(w.x-r,w.y+b);c.quadraticCurveTo(w.x,w.y+b+26,w.x+r,w.y+b);c.stroke();for(let i=0;i<5;i++){const q=i/4,x=w.x-r+2*r*q,y=w.y+b+52*q*(1-q);c.fillStyle=i%2?'#d9503f':'#ffd98a';c.beginPath();c.arc(x,y,3,0,7);c.fill()}}
  // Sufit Wielkiej Sali też sypie śniegiem, ale żaden płatek nie dolatuje do podłogi.
  for(let i=0;i<46;i++){const q=(rnd(i,31)+t*.07*(.6+rnd(i,32)*.6))%1,x=(2.3+rnd(i,33)*11.4)*T+Math.sin(t+i)*6,y=(5+rnd(i,34)*13)*T-90+q*90;if(!see(x,y,4))continue;c.globalAlpha=Math.sin(q*Math.PI)*.9;c.fillStyle='#f4f8fb';c.beginPath();c.arc(x,y,1.9,0,7);c.fill()}c.globalAlpha=1}
 if(o.owls)for(let i=0;i<4;i++){const q=(t*.045+i*.27)%1.3;if(q>1&&t)continue;const x=(1.5+q*13)*T,y=(9+i*2.4)*T-70+Math.sin(q*9+i)*16;if(see(x,y,40))owl(c,x,y,Math.sin(t*8+i*1.3),i)}
}
