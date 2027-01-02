// Chodzenie, rozmowy, światło. Teksty są próbkami do prototypu i nie wchodzą do gry bez zgody Enco.
const $=s=>document.querySelector(s),cv=$('#view'),c=cv.getContext('2d'),lightCv=document.createElement('canvas'),lc=lightCv.getContext('2d');
const DAY=[['Rano','206,202,190','226,218,196'],['Południe','232,226,210','255,250,236'],['Popołudnie','186,160,134','238,186,138'],['Wieczór','70,76,104','58,72,118']];
let pick={hero:0,house:'thorn'},me={x:8*T,y:19.6*T,dir:'down',walk:false,step:0},cam={x:me.x,y:me.y},time=0,lumos=false,quest=0,path=[],running=false,talking=null,near=null,t=0,vw=0,vh=0,q=1,zoom=1;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,key={},stick={id:null,x0:0,y0:0,x:0,y:0,at:0};
const red=[HOUSE.thorn[1],HOUSE.thorn[2]];
const NPC=[
 {id:'hermione',name:'Hermiona Granger',x:29.2,y:11.5,look:{hair:'#7a4a26',skin:'#eec6a6',style:'bushy',scarf:red},face:'down',say:()=>[time===3?'Pani Pince zamyka za kwadrans. Zdążę jeszcze jeden rozdział. Może dwa.':'Cicho, bo nas wyproszą. Trzeci regał od okna, tam jest wszystko o osłonach.']},
 {id:'neville',name:'Neville Longbottom',x:19.8,y:22.2,look:{hair:'#8a5f38',skin:'#eec6a6',style:'short',scarf:red},face:'down',mark:()=>quest!==3,say:()=>quest===0?['Hiperion znowu uciekł. To ropucha, nie olbrzym, ale daleko nie zajdzie.','Lubi wodę i wysoką trawę. Zerkniesz na Dziedziniec?']:quest===1?['Fontanna. Albo krzaki obok fontanny. On myśli, że jest sprytny.']:quest===2?['Hiperion! Mówiłem, że lubi wodę. Dziękuję.','Jeśli kiedyś zgubisz coś, co skacze, przyjdź do mnie.']:['Siedzi w kieszeni. Na razie.'],end(){if(quest===0)quest=1;if(quest===2)quest=3;goal()}},
 {id:'nick',name:'Prawie Bezgłowy Nick',x:19.5,y:10,look:{hair:'#cfdbe4',skin:'#e6eef4',robe:'#b9cad6',style:'long',ghost:true,float:true,hat:true,ruff:true},face:'down',roam:[[19.5,8],[19.5,28]],say:()=>['Dobrego dnia! Albo wieczoru. Po pięciuset latach trudno za tym nadążyć.','Drzwi do lekcji są w bocznym korytarzu. Ja zwykle używam ściany.']},
 {id:'hagrid',name:'Rubeus Hagrid',x:25.5,y:44.2,look:{hair:'#33271f',skin:'#d9a888',robe:'#5a4029',style:'bushy',beard:true,fur:true,size:1.55},face:'left',say:()=>[quest===1?'Ropucha? Ano, widziałem. Siedziała przy fontannie i patrzyła na mnie z góry. Z dołu, znaczy.':'Dobrze cię widzieć! Trawa mokra, niebo całe. Ładny dzień, co?']},
 {id:'luna',name:'Luna Lovegood',x:30.5,y:41.9,look:{hair:'#e6cf94',skin:'#f0d2b6',style:'long',scarf:['#34539e','#b98a52']},face:'up',say:()=>['Drzewa dziś szepczą. Nie do nas, więc nie wypada słuchać.']}
].map(n=>({...n,x:n.x*T,y:n.y*T,dir:n.face,step:0,leg:0}));
const toad={x:15.2*T,y:42*T,hop:0,wait:1,fx:0,fy:0};
const THINGS=[...WALL.filter(w=>w.k==='door').map(w=>({x:w.x,y:w.y+14,label:'Drzwi',name:w.a,say:['W prototypie zamknięte. W grze te drzwi prowadzą na zajęcia i zużywają porę dnia tak jak dziś.']})),
 {x:28.5*T,y:23.4*T,label:'Obejrzyj',name:'Gobelin',say:['Wąż goni własny ogon. Kiedy odwracasz wzrok, gonić zaczyna szybciej.']},{x:8*T,y:8.5*T,label:'Obejrzyj',name:'Stół nauczycielski',say:['Dwa złote krzesła stoją wyżej. Na jednym leżą okruszki cytrynowych dropsów.']},
 {x:12.7*T,y:43.1*T,label:'Obejrzyj',name:'Fontanna',say:['Woda jest lodowata. Na dnie leży siedem knutów i jeden guzik.']},...[26,29.5,33].flatMap(x=>[10,15.6].map(y=>({x:(x+1.25)*T,y:(y+.3)*T,label:'Czytaj',name:'Regał',say:[['„Tysiąc magicznych ziół i grzybów”. Ktoś zasuszył liść jako zakładkę.','Książka mruczy, gdy dotykasz grzbietu. Lepiej odłożyć ją powoli.','„Historia Hogwartu”. Wypożyczona ostatnio przez tę samą osobę. Jedenaście razy.'][Math.round(x+y)%3]]})))];
const heroLook=()=>({...HERO[pick.hero],scarf:HOUSE[pick.house].slice(1),wand:lumos});
const goal=()=>{$('#goal').textContent=['Porozmawiaj z Neville’em w korytarzu','Znajdź Hiperiona na Dziedzińcu','Zanieś Hiperiona Neville’owi','Zwiedzaj, gdzie chcesz'][quest]};
function resize(){vw=innerWidth;vh=innerHeight;q=Math.min(2,devicePixelRatio||1);zoom=Math.max(1,Math.min(1.7,Math.min(vw/430,vh/430)));cv.width=vw*q;cv.height=vh*q;lightCv.width=Math.ceil(vw/3);lightCv.height=Math.ceil(vh/3);chunks.clear()}
addEventListener('resize',resize);
// Sterowanie: przeciągnięcie to drążek, krótkie dotknięcie to droga do miejsca albo rozmowa.
const world=(x,y)=>[(x-vw/2)/zoom+cam.x,(y-vh/2)/zoom+cam.y];
cv.onpointerdown=e=>{if(!running||talking){if(talking)advance();return}if(stick.id!==null)return;cv.setPointerCapture(e.pointerId);Object.assign(stick,{id:e.pointerId,x0:e.clientX,y0:e.clientY,x:0,y:0,at:performance.now()})};
cv.onpointermove=e=>{if(e.pointerId!==stick.id)return;let dx=e.clientX-stick.x0,dy=e.clientY-stick.y0,d=Math.hypot(dx,dy);if(d<9&&$('#stick').hidden)return;path=[];if(d>50){stick.x0+=dx*(1-50/d);stick.y0+=dy*(1-50/d);dx*=50/d;dy*=50/d}stick.x=dx/50;stick.y=dy/50;const s=$('#stick');s.hidden=false;s.style.left=stick.x0+'px';s.style.top=stick.y0+'px';s.firstChild.style.transform=`translate(${dx}px,${dy}px)`};
const release=()=>{stick.id=null;stick.x=stick.y=0;$('#stick').hidden=true};
cv.onpointerup=e=>{if(e.pointerId!==stick.id)return;const tap=$('#stick').hidden&&performance.now()-stick.at<350;release();if(tap){const[x,y]=world(e.clientX,e.clientY),hit=[...NPC,toadThing()].filter(Boolean).find(n=>Math.hypot(n.x-x,n.y-28-y)<34);walkTo(hit?hit.x:x,hit?hit.y+(hit.id?38:0):y,hit)}};
cv.onpointercancel=release;
addEventListener('keydown',e=>{if(!running)return;if(e.key.startsWith('Arrow')||e.key===' ')e.preventDefault();if(e.repeat)return;key[e.key]=1;if(talking){if((e.key===' '||e.key==='Enter')&&e.target.tagName!=='BUTTON')advance();return}if(e.key===' ')use();if(e.key==='l'||e.key==='L')$('#lumos').click();if(e.key==='Escape')$('#map').hidden=true});
addEventListener('keyup',e=>{delete key[e.key]});addEventListener('blur',()=>{for(const k in key)delete key[k];release()});
/** Najkrótsza droga po połówkach kafla. */
function walkTo(x,y,then){const S=24,cols=W*2,node=(a,b)=>b*cols+a,sx=Math.floor(me.x/S),sy=Math.floor(me.y/S),free=(a,b)=>!solid(a*S+12,b*S+12)&&!NPC.some(n=>!n.look.ghost&&Math.hypot(n.x-a*S-12,(n.y-b*S-12)*1.1)<(n.look.size?40:28));let ex=Math.floor(x/S),ey=Math.floor(y/S),best=node(sx,sy),bd=1e9;const from=new Map([[best,-1]]),line=[[sx,sy]];
 for(let i=0;i<line.length&&i<9000;i++){const[a,b]=line[i],d=Math.hypot(a-ex,b-ey);if(d<bd){bd=d;best=node(a,b)}if(!d)break;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=node(a+u,b+v);if(from.has(n)||!free(a+u,b+v)||(u&&v&&(!free(a+u,b)||!free(a,b+v))))continue;from.set(n,node(a,b));line.push([a+u,b+v])}}
 path=[];for(let n=best;n!==-1;n=from.get(n))path.unshift([n%cols*S+12,Math.floor(n/cols)*S+12]);path.shift();path.then=then||null}
function toadThing(){return quest===1?{x:toad.x,y:toad.y,label:'Złap',name:'Hiperion',toad:1,say:['Hiperion kumka z godnością i daje się włożyć do kieszeni.'],end(){quest=2;goal()}}:null}
const all=()=>[...NPC.map(n=>({...n,label:'Rozmawiaj',src:n})),...THINGS,toadThing()].filter(Boolean);
function use(){if(near&&!talking)meet(near)}
function meet(n){path=[];release();me.walk=false;if(n.src){n.src.dir=Math.abs(me.x-n.x)>Math.abs(me.y-n.y)?me.x<n.x?'left':'right':me.y<n.y?'up':'down'}me.dir=Math.abs(me.x-n.x)>Math.abs(me.y-n.y)?me.x<n.x?'right':'left':me.y<n.y?'down':'up';
 talking={n,lines:typeof n.say==='function'?n.say():n.say,i:0,shown:0};$('#talk').hidden=false;$('#pad').hidden=true;const im=$('#talk img');im.hidden=!n.src;if(n.src)im.src=n.id+'.webp';$('#talk b').textContent=n.name;line()}
function line(){const k=talking;k.shown=still?1e4:0;$('#talk p').textContent='';const nav=$('#talk nav');nav.replaceChildren();const b=document.createElement('button');b.textContent=k.i<k.lines.length-1?'Dalej':'Do zobaczenia';if(!k.n.src&&k.i===k.lines.length-1)b.textContent='Zamknij';b.onclick=advance;nav.append(b);b.focus({preventScroll:true})}
function advance(){const k=talking;if(!k)return;if(k.shown<k.lines[k.i].length){k.shown=1e4;return}if(k.i<k.lines.length-1){k.i++;line();return}talking=null;$('#talk').hidden=true;$('#pad').hidden=false;if(k.n.src)k.n.src.dir=k.n.src.face;(k.n.src||k.n).end?.()}
$('#act').onclick=use;$('#lumos').onclick=()=>{lumos=!lumos;$('#lumos').setAttribute('aria-pressed',lumos)};
$('#time').onclick=()=>{time=(time+1)%4;$('#time').textContent=DAY[time][0]};$('#time').textContent=DAY[0][0];
$('#mapbtn').onclick=()=>{if(talking)return;$('#map').hidden=false};$('#closemap').onclick=()=>{$('#map').hidden=true};
for(const p of PLACES){const b=document.createElement('button');b.textContent=p.name;b.onclick=()=>{me.x=p.to[0]*T;me.y=p.to[1]*T;cam.x=me.x;cam.y=me.y;path=[];$('#map').hidden=true};$('#map div').append(b)}
const group=(box,list,cur,make,set)=>{for(const[k,v]of list){const b=document.createElement('button');make(b,v,k);b.setAttribute('aria-pressed',String(k)===String(cur));b.onclick=()=>{set(k);for(const o of box.querySelectorAll('button'))o.setAttribute('aria-pressed',o===b)};box.append(b)}};
group($('#heroes'),[0,1,2,3].map(i=>[i,i]),0,(b,i)=>{const im=new Image();im.src='portrait-'+i+'.webp';im.alt='Postać '+(i+1);b.append(im)},k=>pick.hero=k);
group($('#houses'),Object.entries(HOUSE),'thorn',(b,v)=>{b.textContent=v[0];b.style.borderLeft='8px solid '+v[1]},k=>pick.house=k);
$('#go').onclick=()=>{$('#start').hidden=true;for(const s of['#hud','#pad'])$(s).hidden=false;running=true;goal()};
const turn=(o,dx,dy)=>{if(Math.hypot(dx,dy)>.1)o.dir=Math.abs(dx)>Math.abs(dy)*1.1?dx<0?'left':'right':dy<0?'up':'down'};
function update(dt){
 for(const n of NPC){n.step+=dt*(n.look.float?3:2);if(n.roam&&talking?.n.src!==n){const[a,b]=n.roam[n.leg],dx=a*T-n.x,dy=b*T-n.y,d=Math.hypot(dx,dy);if(d<4)n.leg=1-n.leg;else{n.x+=dx/d*42*dt;n.y+=dy/d*42*dt;turn(n,dx,dy)}}}
 if(quest<2){toad.wait-=dt;if(toad.hop>0){toad.hop-=dt*2.2;const nx=toad.x+toad.fx*dt*90,ny=toad.y+toad.fy*dt*90;if(!solid(nx,ny,8)&&Math.hypot(nx-14.5*T,ny-42.5*T)<150){toad.x=nx;toad.y=ny}}else if(toad.wait<0){const a=Math.random()*7;toad.fx=Math.cos(a);toad.fy=Math.sin(a);toad.hop=1;toad.wait=1.6+Math.random()*2}}
 if(talking){talking.shown+=dt*48;const s=talking.lines[talking.i].slice(0,Math.floor(talking.shown)),p=$('#talk p');if(p.textContent!==s)p.textContent=s;return}
 if(!running||!$('#map').hidden){me.walk=false;return}
 let dx=stick.x+(key.ArrowRight||key.d?1:0)-(key.ArrowLeft||key.a?1:0),dy=stick.y+(key.ArrowDown||key.s?1:0)-(key.ArrowUp||key.w?1:0),m=Math.hypot(dx,dy);
 if(m>.15)path=[];else if(path.length){dx=path[0][0]-me.x;dy=path[0][1]-me.y;m=Math.hypot(dx,dy);if(m<5){const then=path.then;[me.x,me.y]=path[0];path.shift();if(path.length)path.then=then;else if(then){look();if(near&&near.name===then.name)meet(near)}}dx/=m||1;dy/=m||1;m=1}else m=0;
 me.walk=m>.15;if(me.walk){const sp=168*Math.min(1,m)*dt,ux=dx/Math.max(m,1e-6)*sp,uy=dy/Math.max(m,1e-6)*sp,hit=(x,y)=>!path.length&&(solid(x,y)||NPC.some(n=>!n.look.ghost&&Math.hypot(n.x-x,(n.y-y)*1.1)<(n.look.size?38:26)&&Math.hypot(n.x-x,n.y-y)<Math.hypot(n.x-me.x,n.y-me.y)));
  const ox=me.x,oy=me.y;if(!hit(me.x+ux,me.y))me.x+=ux;if(!hit(me.x,me.y+uy))me.y+=uy;if(Math.hypot(me.x-ox,me.y-oy)<sp*.1)path=[];turn(me,dx,dy);me.step+=sp/9}
 look()}
function look(){near=null;let best=72;const f={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[me.dir];for(const n of all()){const dx=n.x-me.x,dy=n.y-me.y,d=Math.hypot(dx,dy)-(dx*f[0]+dy*f[1]>0?10:0)-(n.toad?24:0);if(d<best){best=d;near=n}}
 const a=$('#act'),l=near?near.label:'…';if(a.textContent!==l)a.textContent=l;a.disabled=!near;const n=placeAt(me.x/T,me.y/T).name;if($('#place').textContent!==n)$('#place').textContent=n}
function render(){
 const k=still?1:.14;cam.x+=(me.x-cam.x)*k;cam.y+=(me.y-34-cam.y)*k;const s=zoom*q,x0=cam.x-vw/2/zoom,y0=cam.y-vh/2/zoom,x1=x0+vw/zoom,y1=y0+vh/zoom;
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#0c0f10';c.fillRect(0,0,cv.width,cv.height);c.setTransform(s,0,0,s,Math.round(-x0*s),Math.round(-y0*s));
 const CP=CH*T;for(let b=Math.max(0,Math.floor(y0/CP));b*CP<y1&&b*CH<H;b++)for(let a=Math.max(0,Math.floor(x0/CP));a*CP<x1&&a*CH<W;a++)c.drawImage(chunk(a,b,Math.min(2,s)),a*CP,b*CP,CP+.4,CP+.4);
 const see=(x,y,r)=>x>x0-r&&x<x1+r&&y>y0-r&&y<y1+r*1.6;
 const items=[...PROPS.filter(p=>see(p.x+p.w/2,p.y-p.d/2,260)).map(p=>({y:p.y,f:()=>prop(c,p,still?0:t)})),...NPC.filter(n=>see(n.x,n.y,90)).map(n=>({y:n.y,f:()=>{person(c,n.x,n.y,n.dir,n.step,n.look);if(n.mark?.()){const b=still?0:Math.sin(t*4)*3,h=n.y-82+b;c.fillStyle='#ddc18d';c.beginPath();c.arc(n.x,h,11,0,7);c.fill();c.fillStyle='#1b150a';c.font='700 16px Georgia';c.textAlign='center';c.fillText(quest===1?'…':'!',n.x,h+5.5)}}})),{y:me.y,f:()=>person(c,me.x,me.y,me.dir,me.step,{...heroLook(),walk:me.walk})}];
 if(quest<2)items.push({y:toad.y,f:()=>{const h=Math.sin(Math.max(0,toad.hop)*Math.PI)*15,e=(col,a,b,r,u)=>{c.fillStyle=col;c.beginPath();c.ellipse(a,b,r,u,0,0,7);c.fill()};e('#0005',toad.x,toad.y,10,4);e('#5c6b2f',toad.x-7,toad.y-4-h,5,4);e('#5c6b2f',toad.x+7,toad.y-4-h,5,4);e('#8a9a45',toad.x,toad.y-8-h,10,8);for(const d of[-5,5]){e('#a9b85a',toad.x+d,toad.y-15-h,3.6,3.6);e('#1b1b10',toad.x+d,toad.y-15-h,1.6,2)}}});
 items.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
 for(const w of WALL)if(w.k==='torch'&&see(w.x,w.y,80))flame(c,w.x,w.y-53,still?0:t,1.1);
 for(const[x,y]of SIDE)if(see(x*T,y*T,80)){c.fillStyle='#2b2723';c.fillRect(x*T-4,y*T,8,8);flame(c,x*T,y*T,still?0:t,.9)}
 for(const k of CANDLES)if(see(k.x,k.y-k.z,40)){const y=k.y-k.z+(still?0:Math.sin(t+k.p)*4);c.globalAlpha=.85;c.fillStyle='#efe6cf';c.fillRect(k.x-2.5,y,5,13);flame(c,k.x,y,still?0:t,.55);c.globalAlpha=1}
 // Światło: barwa pory dnia i ciepłe plamy, mnożone przez obraz.
 const L=zoom/3;lc.setTransform(1,0,0,1,0,0);lc.globalCompositeOperation='source-over';lc.fillStyle=`rgb(${DAY[time][1].split(',').map(v=>v*.72|0)})`;lc.fillRect(0,0,lightCv.width,lightCv.height);lc.setTransform(L,0,0,L,-x0*L,-y0*L);
 const g=lc.createLinearGradient(0,37*T,0,38.4*T);g.addColorStop(0,`rgba(${DAY[time][2]},0)`);g.addColorStop(1,`rgb(${DAY[time][2]})`);lc.fillStyle=g;lc.fillRect(0,37*T,W*T,H*T);
 lc.globalCompositeOperation='lighter';const glow=(x,y,r,col,a)=>{if(!see(x,y,r))return;const g=lc.createRadialGradient(x,y,4,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);lc.fillStyle=g;lc.fillRect(x-r,y-r,r*2,r*2)};
 const dim=[.34,.24,.42,.72][time];for(const l of LIGHTS)glow(l.x,l.y,l.r,l.c,dim+(still?0:Math.sin(t*7+l.x)*.035*l.f));
 if(time<3)for(const w of WALL)if(w.k==='window'&&w.y<37*T)glow(w.x,w.y+34,150,time===2?'255,170,95':'190,215,225',.34);
 if(lumos)glow(me.x,me.y-26,250,'235,240,215',.85);
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.imageSmoothingEnabled=true;c.drawImage(lightCv,0,0,cv.width,cv.height);c.globalCompositeOperation='source-over'}
let last=0;function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;t+=dt;update(dt);render();requestAnimationFrame(frame)}
resize();goal();requestAnimationFrame(frame);
