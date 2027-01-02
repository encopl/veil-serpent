/** Postacie spaceru rysowane kodem: duża głowa, szata, szalik w barwach domu. Kafel ma 48 pikseli świata. */
import type {House} from './data';
import type {PersonId} from './people';
export type Dir='up'|'down'|'left'|'right';
type Hair='messy'|'curly'|'short'|'braid'|'long'|'bushy';
export type Look={hair:string;skin?:string;robe?:string;style:Hair;size?:number;scarf?:readonly [string,string];beard?:boolean;fur?:boolean;ghost?:boolean;/** Unosi się nad podłogą. */float?:boolean;/** Kapelusz z piórem. */hat?:boolean;ruff?:boolean;/** Spiczasty kapelusz. */cap?:string;glasses?:string;ears?:boolean};
export const SCARF:Record<House,readonly [string,string]>={veyr:['#2f7a56','#c9d2cf'],aster:['#34539e','#b98a52'],thorn:['#9c2b2b','#e0b04a'],sol:['#dcae3c','#2a261f']};
/** Cztery wyglądy bohatera, w kolejności portretów. */
export const HERO:readonly Look[]=[{hair:'#1c1815',skin:'#e6c0a2',style:'messy'},{hair:'#17120f',skin:'#8a5a3c',style:'curly'},{hair:'#0f0f12',skin:'#e0b48f',style:'short'},{hair:'#a8481f',skin:'#edc4a8',style:'braid'}];
const red=SCARF.thorn,blue=SCARF.aster,fox='#b5501f',pale='#eec6a6';
export const LOOKS:Record<PersonId,Look>={
 mira:{hair:'#8a5f38',skin:pale,style:'short',scarf:red},dorian:{hair:'#e9dfb8',skin:'#f0d8c4',style:'short',scarf:SCARF.veyr},harry:{hair:'#17130f',skin:pale,style:'messy',scarf:red,glasses:'#2a2622'},
 hermione:{hair:'#7a4a26',skin:pale,style:'bushy',scarf:red},ron:{hair:fox,skin:pale,style:'short',scarf:red,size:1.08},ginny:{hair:fox,skin:pale,style:'long',scarf:red,size:.95},fred:{hair:'#c05a22',skin:pale,style:'messy',scarf:red,size:1.06},percy:{hair:'#a84c20',skin:pale,style:'short',scarf:red,size:1.1,glasses:'#4a3018'},
 cho:{hair:'#15131a',skin:'#edc9a6',style:'long',scarf:blue},cedric:{hair:'#4a3423',skin:pale,style:'short',scarf:SCARF.sol,size:1.1},luna:{hair:'#e6cf94',skin:'#f0d2b6',style:'long',scarf:blue},
 rook:{hair:'#8d7355',skin:'#e6c2a4',style:'short',robe:'#6a5a44',size:1.15},marrin:{hair:'#e8e6e0',skin:pale,style:'short',robe:'#2b3a68',beard:true,size:.78},wray:{hair:'#1f1c1c',skin:'#ecccb2',style:'short',robe:'#1f6a50',cap:'#17483a',glasses:'#2a2622',size:1.13},brant:{hair:'#c9c3b4',skin:'#e2b492',style:'curly',robe:'#7a6238',cap:'#6b5a34'},crewe:{hair:'#0e0d10',skin:'#dcc7a8',style:'long',robe:'#131216',size:1.15},
 quill:{hair:'#dde6ec',skin:'#e6eef4',robe:'#b9cad6',style:'short',ghost:true,float:true,glasses:'#8fa3b0'},nick:{hair:'#cfdbe4',skin:'#e6eef4',robe:'#b9cad6',style:'long',ghost:true,float:true,hat:true,ruff:true},
 pomfrey:{hair:'#b9b1a6',skin:pale,style:'short',robe:'#7d2f3c',ruff:true},dumbledore:{hair:'#e9e8e4',skin:pale,style:'long',robe:'#5b3f86',beard:true,cap:'#4a3270',glasses:'#c9a24e',size:1.18},hagrid:{hair:'#4a372b',skin:'#d9a888',robe:'#5a4029',style:'bushy',beard:true,fur:true,size:1.5},dobby:{hair:'#b89a72',skin:'#c9a47e',style:'short',robe:'#d8d0ba',ears:true,size:.66}};
/** Nocne patrole. Filch nie daje questów, więc nie ma go wśród osób spaceru. */
export const GUARD_LOOK={filch:{hair:'#8a8378',skin:'#d9b79a',style:'long',robe:'#5a4a38',size:1.08},snape:LOOKS.crewe,wray:LOOKS.wray,hagrid:LOOKS.hagrid} as const satisfies Record<string,Look>;
/** Pani Norris. */
export function cat(c:CanvasRenderingContext2D,x:number,y:number,side:number,step:number,t:number):void{c.save();c.translate(x,y);c.scale(side,1);const f=(col:string,a:number,b:number,r:number,s:number)=>{c.fillStyle=col;c.beginPath();c.ellipse(a,b,r,s,0,0,7);c.fill()},w=Math.sin(step*1.6)*3;
 f('#0006',0,0,17,5);c.strokeStyle='#77706a';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-13,-13);c.quadraticCurveTo(-25,-18,-22+Math.sin(t*2)*3,-31);for(const a of [-9,-4,6,10]){c.moveTo(a,-7);c.lineTo(a+(a%2?w:-w),-1)}c.stroke();f('#8a827a',-1,-12,14,7.5);f('#968e86',13,-20,8,7.5);c.fillStyle='#8a827a';c.beginPath();c.moveTo(7,-24);c.lineTo(8,-33);c.lineTo(13,-26);c.lineTo(18,-33);c.lineTo(20,-23);c.fill();f('#ffcf5a',11,-21,1.9,2.2);f('#ffcf5a',17,-21,1.9,2.2);c.restore()}
export const shade=(hex:string,k:number)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('');
export function person(c:CanvasRenderingContext2D,x:number,y:number,dir:Dir,step:number,o:Look&{walk?:boolean;wand?:boolean}):void{
 const k=o.size||1,swing=Math.sin(step),bob=Math.abs(Math.cos(step))*(o.walk?2:0)+(o.float?Math.sin(step*.5)*4+8:0),side=dir==='left'?-1:dir==='right'?1:0,back=dir==='up';
 const robe=o.robe||'#23272b',skin=o.skin||'#e6c0a2',hair=o.hair||'#333';
 const fill=(col:string,path:()=>void)=>{c.fillStyle=col;c.beginPath();path();c.fill()},ell=(a:number,b:number,r:number,s:number)=>c.ellipse(a,b,r,s,0,0,7);
 c.save();c.translate(x,y);c.scale(k,k);if(o.ghost)c.globalAlpha=.62;
 fill('#00000055',()=>ell(0,0,o.float?11:15,5.5));c.translate(0,-bob);
 if(!o.float)for(const s of[-1,1])fill('#15110f',()=>ell(s*5+side*swing*s*5,-3+(side?0:swing*s*2.5),4.5,3.6));
 // szata
 const hem=o.walk?swing*2:0;
 fill(shade(robe,.62),()=>{c.moveTo(-9,-34);c.quadraticCurveTo(-17,-16,-15+hem,-4);c.quadraticCurveTo(0,1,15+hem,-4);c.quadraticCurveTo(17,-16,9,-34)});
 fill(robe,()=>{c.moveTo(-9,-34);c.quadraticCurveTo(-16,-16,-13+hem,-5);c.quadraticCurveTo(-2,-1,8+hem,-4);c.quadraticCurveTo(10,-18,7,-34)});
 // ręce
 for(const s of[-1,1]){const a=side?0:s*11.5,w=o.walk?swing*s*4:0;if(side&&s!==side&&!o.walk)continue;fill(shade(robe,s<0?1.18:.8),()=>c.ellipse(a+side*w,-22+(side?0:w*.5),4,9,side*w*.06,0,7));fill(skin,()=>ell(a+side*w*1.6,-14+(side?0:w*.5),2.8,2.8))}
 if(!back&&!side){c.strokeStyle=shade(robe,.5);c.lineWidth=1.4;c.beginPath();c.moveTo(0,-32);c.lineTo(hem*.5,-3);c.stroke()}
 if(o.fur)fill('#b59f78',()=>ell(0,-33,13,5));
 if(o.scarf){fill(o.scarf[0],()=>ell(0,-34,10,4.5));if(!back){c.fillStyle=o.scarf[0];c.fillRect(side*3+2,-33,5.5,15);c.fillStyle=o.scarf[1];c.fillRect(side*3+2,-28,5.5,2.5);c.fillRect(side*3+2,-22,5.5,2.5)}}
 // głowa
 const long=o.style==='long'||o.style==='curly'||o.style==='bushy',R=o.style==='bushy'?17:o.style==='curly'?16:14;
 if(long&&!back){fill(shade(hair,.75),()=>{ell(-side*3,-47,R,R);if(o.style!=='curly')c.rect(-12-side*3,-47,24,17)})}
 if(o.style==='braid'&&!back)fill(shade(hair,.8),()=>c.ellipse(side?-side*9:10,-36,3.6,10,0,0,7));
 fill(skin,()=>ell(0,-46,12,12.5));if(!back)fill(shade(skin,.88),()=>{c.ellipse(-side*1,-38.5,7,3,0,0,7)});
 if(back)fill(hair,()=>{ell(0,-47,R-1,R-.5);if(long&&o.style!=='curly')c.rect(-11,-47,22,17)});
 else{
  fill(hair,()=>{c.moveTo(-13.5,-45);c.quadraticCurveTo(-15,-62,0,-62);c.quadraticCurveTo(15,-62,13.5,-45);c.quadraticCurveTo(10+side*3,-54,3+side*6,-53);c.quadraticCurveTo(-5+side*6,-51,-9+side*3,-53);c.quadraticCurveTo(-12,-50,-13.5,-45)});
  if(side)fill(hair,()=>ell(-side*8,-48,6.5,10));
  fill('#1d1512',()=>{if(side){ell(side*6.5,-45,1.7,2.5)}else{ell(-4.6,-45,1.8,2.6);ell(4.6,-45,1.8,2.6)}});
  fill('#ffffffcc',()=>{if(side)ell(side*6.9,-46,.7,.8);else{ell(-4.1,-46,.7,.8);ell(5.1,-46,.7,.8)}});
  if(o.beard)fill(shade(hair,1.15),()=>{c.moveTo(-12,-42);c.quadraticCurveTo(side*4,-37,12,-42);c.quadraticCurveTo(12,-28,0,-25);c.quadraticCurveTo(-12,-28,-12,-42)});
  else{c.strokeStyle='#8a4a3c';c.lineWidth=1.2;c.beginPath();c.arc(side*5,-40.5,2,.3,2.8);c.stroke()}
 }
 if(o.style==='messy')fill(hair,()=>{for(const[a,b,r]of[[-9,-58,5],[-1,-62,5],[8,-59,5.5],[13,-52,4]])ell(a,b,r,r*.8)});
 if(o.style==='curly'||o.style==='bushy'||o.beard)fill(shade(hair,1.25),()=>{for(const[a,b]of[[-10,-57],[-3,-61],[5,-61],[11,-56],[-13,-50],[13,-49]])ell(a,b,3.6,3.2)});
 if(back&&o.style==='braid')fill(shade(hair,.8),()=>c.ellipse(0,-32,4,11,0,0,7));
 if(o.glasses&&!back){c.strokeStyle=o.glasses;c.lineWidth=1.3;c.beginPath();for(const e of side?[side*6.5]:[-4.6,4.6]){c.moveTo(e+3.6,-45);ell(e,-45,3.6,3.6)}c.stroke()}
 if(o.cap)fill(o.cap,()=>{c.ellipse(0,-56,16,4,0,0,7);c.moveTo(-10,-56);c.lineTo(3,-78);c.lineTo(10,-56)});
 if(o.ears)for(const s of[-1,1])fill(skin,()=>c.ellipse(s*16,-48,8,4,s*-.35,0,7));
 if(o.hat)fill('#dfe8ee',()=>{ell(0,-58,15,5);c.ellipse(9,-66,3.5,10,.6,0,7)});
 if(o.ruff)fill('#f4f8fb',()=>ell(0,-34,13,4.5));
 if(o.wand){const d=side||1;c.strokeStyle='#6a4526';c.lineWidth=2.2;c.beginPath();c.moveTo(d*12,-16);c.lineTo(d*19,-25);c.stroke();c.fillStyle='#fffbe0';c.beginPath();ell(d*20,-26,3,3);c.fill()}
 c.restore();
}
