// Mecze rozegrane prawdziwymi zasadami gry. `node scripts/quidditch-sim.mjs [mecze]`
import {createServer} from 'vite';
const N=+(process.argv[2]??1500),server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const {act,createPlayer}=await server.ssrLoadModule('/src/engine.ts'),Q=await server.ssrLoadModule('/src/quidditch.ts');
 const HOUSES=['veyr','aster','thorn','sol'];
 function match(i,role,skill,team,how,year,game){
  let p=createPlayer({name:'Mecz '+i,portrait:i%4,house:HOUSES[i%4],origin:'ordinary',wand:'ash',trait:'mind'});for(const k in p.attrs)p.attrs[k]=skill;
  p.stage=10;p.location='court';p.time=280*(year-1)+Q.GAME_MONTHS[game]*28+21;p.years={year,start:280*(year-1),base:0,first:{}};
  p.quidditch={v:1,season:{year,role,team,trained:[],played:{},watched:[],fan:[]},past:[],match:null};p=act(p,'quid:match');
  for(let n=0;p.quidditch.match;n++){const m=p.quidditch.match;let a;
   if(m.sight)a=how==='rozwaga'&&!m.waited&&(Q.catchChance(p,m)<48||m.them-m.us>=150)?'quid:hold':'quid:dive';
   else{let k;if(how==='losowo')k=(i*7+n*13+m.us/10)%4;else if(how.startsWith('jedno'))k=+how[5];
    else{const P=Q.PLAYS[Q.positionIn(p,m.game)],{plan,told}=Q.planOf(p,m);
     if(how==='dopasowanie')k=told?plan:3;
     else{const v=P.map((x,j)=>{const o=Q.oddsOf(p,m,j),ch=(o.low+o.high)/200,left=m.st-x.c;return ch*(x.us+x.them+x.i*20)+Math.min(4,left)*5-(left<0?14:0)});k=v.indexOf(Math.max(...v))}}
    a='quid:play:'+m.turn+':'+k}
   const q=act(p,a);if(q===p)throw Error('zablokowane '+a);p=q}
  return p.quidditch.season.played[game];
 }
 const cell=(...x)=>{let w=0,sn=0;for(let i=0;i<N;i++){const r=match(i,...x);w+=r.us>r.them?1:r.us===r.them?.5:0;sn+=!!r.snitch}return [Math.round(100*w/N),Math.round(100*sn/N)]};
 for(const [year,game,label] of [[3,0,'zwykły mecz'],[7,4,'rok VII, bez znicza']])for(const role of (process.argv[3]??'chaser,keeper,beater,seeker').split(',')){console.log('\n'+label+' · '+role+'  wygrane %: cechy 3 bez zgrania, 5 ze zgraniem 5, 8 ze zgraniem 10');
  for(const how of ['losowo','jedno0','jedno1','jedno2','jedno3','dopasowanie','rozwaga']){const a=[[3,0],[5,5],[8,10]].map(([s,t])=>cell(role,s,t,how,year,game));console.log(how.padEnd(12),a.map(x=>String(x[0]).padStart(3)).join(' '),' znicz',a[1][1]+'%')}}
}finally{await server.close()}
