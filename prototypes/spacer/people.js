// Postacie rysowane kodem: duża głowa, szata, szalik w barwach domu. Jednostka: piksel świata, kafel ma 48.
const HOUSE={veyr:['Slytherin','#2f7a56','#c9d2cf'],aster:['Ravenclaw','#34539e','#b98a52'],thorn:['Gryffindor','#9c2b2b','#e0b04a'],sol:['Hufflepuff','#dcae3c','#2a261f']};
const HERO=[{hair:'#1c1815',skin:'#e6c0a2',style:'messy'},{hair:'#17120f',skin:'#8a5a3c',style:'curly'},{hair:'#0f0f12',skin:'#e0b48f',style:'short'},{hair:'#a8481f',skin:'#edc4a8',style:'braid'}];
const shade=(hex,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('');
function person(c,x,y,dir,step,o){
 const k=o.size||1,swing=Math.sin(step),bob=Math.abs(Math.cos(step))*(o.walk?2:0)+(o.float?Math.sin(step*.5)*4+8:0),side=dir==='left'?-1:dir==='right'?1:0,back=dir==='up';
 const robe=o.robe||'#23272b',skin=o.skin||'#e6c0a2',hair=o.hair||'#333';
 const fill=(col,path)=>{c.fillStyle=col;c.beginPath();path();c.fill()},ell=(a,b,r,s)=>c.ellipse(a,b,r,s,0,0,7);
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
 if(o.hat)fill('#dfe8ee',()=>{ell(0,-58,15,5);c.ellipse(9,-66,3.5,10,.6,0,7)});
 if(o.ruff)fill('#f4f8fb',()=>ell(0,-34,13,4.5));
 if(o.wand){const d=side||1;c.strokeStyle='#6a4526';c.lineWidth=2.2;c.beginPath();c.moveTo(d*12,-16);c.lineTo(d*19,-25);c.stroke();c.fillStyle='#fffbe0';c.beginPath();ell(d*20,-26,3,3);c.fill()}
 c.restore();
}
