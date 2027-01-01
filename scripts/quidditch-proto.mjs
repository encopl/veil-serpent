// Prototyp liczb do PLAN-1.8.0. Nie jest częścią gry. `node scripts/quidditch-proto.mjs [mecze]`
const N=+(process.argv[2]??6000);let s=1;const rnd=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
/** Zagranie: koszt sił, punkty dla nas, punkty odebrane rywalom, inicjatywa, i plan rywala (0–2), na który działa najlepiej (−1: żaden, 0 premii i kary). */
const PLAYS={
 ścigający:[{c:1,us:30,them:0,i:0,fit:0},{c:1,us:20,them:0,i:1,fit:1},{c:2,us:30,them:0,i:1,fit:2},{c:-1,us:0,them:10,i:0,fit:-1}],
 obrońca:[{c:1,us:0,them:30,i:0,fit:0},{c:1,us:0,them:20,i:1,fit:1},{c:2,us:20,them:20,i:1,fit:2},{c:-1,us:0,them:10,i:0,fit:-1}],
 pałkarz:[{c:1,us:0,them:30,i:0,fit:0},{c:1,us:20,them:0,i:1,fit:1},{c:2,us:0,them:20,i:1.5,fit:2},{c:-1,us:0,them:10,i:0,fit:-1}],
 szukający:[{c:1,us:0,them:0,i:1.5,fit:0},{c:1,us:0,them:20,i:.5,fit:1},{c:2,us:0,them:10,i:1.5,fit:2},{c:-1,us:0,them:10,i:0,fit:-1}]};
/** Prowadząca drużyna może oddać szukającemu drugiego pałkarza, dlatego punkty też pomagają złapać znicza. */
const LEAD=.0016;
const APPEAR=[0,0,0,.2,.35,.55,1],TURNS=7;
/** Szansa pokazana graczowi: dopasowanie ±, cechy do +15, zgranie do +10, zmęczenie do −20. */
const chance=(pl,plan,skill,team,st,again)=>clamp(50+(pl.fit<0?25:pl.fit===plan?20:-20)-(again&&pl.fit>=0?12:0)+clamp((skill-3)*3,0,15)+team-(st<=0?20:0),10,92);
function match(pos,skill,team,how,rival=0){
 let us=0,them=0,ini=0,st=4,last=-1;const ps=PLAYS[pos];
 for(let t=0;t<TURNS;t++){
  const plan=Math.floor(rnd()*3),told=rnd()<.8,seen=told?plan:-1,cost=x=>st-x.c<0?0:st-x.c;
  let k;if(how==='losowo')k=Math.floor(rnd()*4);else if(how.startsWith('jedno'))k=+how[5];
  else if(how==='dopasowanie')k=seen<0?1:seen;
  else{const v=ps.map(x=>{const ch=chance(x,seen<0?-9:seen,skill,team,st-Math.max(0,x.c),last===ps.indexOf(x))/100,left=st-x.c;return ch*(x.us+x.them+x.i*20)+Math.min(4,left)*5-(left<0?14:0)});k=v.indexOf(Math.max(...v))}
  const x=ps[k],ok=rnd()*100<chance(x,plan,skill,team,st-Math.max(0,x.c)<0?0:1,last===k);last=k;st=clamp(st-x.c,0,5);
  // Reszta drużyny i rywale grają swoje: 0, 10, 20, 30 albo 40.
  const side=b=>10*[0,1,2,3].reduce(n=>n+(rnd()<b),0);
  us+=side(.45+team/200)+(ok?x.us:0);them+=Math.max(0,side(.52+rival)+10-(ok?x.them:0));
  ini=clamp(ini+(ok?x.i:-.6)+(rnd()<.5+rival?-.5:.2),-4,4);
  if(rnd()<APPEAR[t]){const c=clamp(.5+ini*.05+(us-them)*LEAD-rival,.12,.88);const mine=rnd()<c;if(mine)us+=150;else them+=150;return {win:us>them,tie:us===them,us,them,mine,t:t+1,raw:mine?us-150>them:us>them-150}}
 }
}
const cell=(pos,sk,tm,how,r)=>{let w=0,us=0,them=0,up=0,t=0,sn=0;for(let i=0;i<N;i++){const m=match(pos,sk,tm,how,r);w+=m.win+m.tie/2;us+=m.us;them+=m.them;t+=m.t;sn+=m.mine;up+=(m.win!==m.mine)}return {w:Math.round(100*w/N),us:Math.round(us/N),them:Math.round(them/N),sn:Math.round(100*sn/N),up:Math.round(100*up/N),t:(t/N).toFixed(1)}};
const hows=['losowo','jedno0','jedno1','jedno2','jedno3','dopasowanie','rozwaga'];
for(const pos of Object.keys(PLAYS)){console.log('\n'+pos+'  (wygrane % | cechy 3 bez zgrania, 5 ze zgraniem 5, 8 ze zgraniem 10)');
 for(const h of hows){const a=[[3,0],[5,5],[8,10]].map(([k,m])=>cell(pos,k,m,h,0));console.log(h.padEnd(12),a.map(x=>String(x.w).padStart(3)).join(' '),'| środek: punkty',a[1].us+':'+a[1].them,'znicz',a[1].sn+'%','wygrana bez znicza lub przegrana ze zniczem',a[1].up+'%','tur',a[1].t)}
}
console.log('\nsilniejszy rywal (+6%), rozwaga:',Object.keys(PLAYS).map(p=>p+' '+[[3,0],[5,5],[8,10]].map(([k,m])=>cell(p,k,m,'rozwaga',.06).w).join('/')).join(', '));
