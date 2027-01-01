// Mecze 2D rozegrane prawdziwą symulacją przez bota. `node scripts/pitch-sim.mjs [mecze] [pozycja]`
import {createServer} from 'vite';
const N=+(process.argv[2]??120),only=process.argv[3],server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 const P=await server.ssrLoadModule('/src/pitch.ts'),HOUSES=['veyr','aster','thorn','sol'],seats=me=>{let used=false;return ['chaser','chaser','chaser','keeper','beater','beater','seeker'].map((pos,i)=>({name:pos+i,pos,...(!used&&pos===me&&(used=true)?{me:true}:{})}))};
 function game(i,pos,wit,skill,team,level,snitch){const us=HOUSES[i%4],them=HOUSES[(i+1+(i>>2)%3)%4],s=P.createSim({seed:i*7717+13,pos,us,them,names:[seats(pos),seats()],skill,team,level,snitch});let n=0;while(s.phase!=='end'&&n++<60*900)P.stepSim(s,P.botInput(s,wit));if(s.phase!=='end')console.log('BEZ KOŃCA',pos,i);return s}
 const label=[['bot 0 (stoi)',0,.4,.5],['bot słaby',.35,.4,.5],['bot średni',.7,.4,.5],['bot dobry',1,.4,.5],['bot dobry, mistrz',1,1,1]];
 for(const pos of ['chaser','keeper','beater','seeker'])if(!only||only===pos){console.log('\n'+pos);for(const [name,wit,skill,team] of label)for(const snitch of pos==='seeker'?[true]:[true,false]){if(!snitch&&wit!==.7)continue;let w=0,z=0,us=0,them=0,t=0,tx=0;const st={};for(let i=0;i<N;i++){const s=game(i,pos,wit,skill,team,.5,snitch);w+=s.score[0]>s.score[1]?1:s.score[0]===s.score[1]?.5:0;z+=s.caught===0;us+=s.score[0]-(s.caught===0?150:0);them+=s.score[1]-(s.caught===1?150:0);t+=s.t;tx=Math.max(tx,s.t);for(const k in s.stats)st[k]=(st[k]??0)+s.stats[k]/N}
  console.log((name+(snitch?'':', bez znicza')).padEnd(26),'wygrane',Math.round(100*w/N)+'%','znicz',Math.round(100*z/N)+'%','bramki',(us/N).toFixed(0)+':'+(them/N).toFixed(0),'czas',Math.round(t/N)+'s, max',Math.round(tx),Object.entries(st).filter(x=>x[1]>.05).map(([k,v])=>k+' '+v.toFixed(1)).join(', '))}}
}finally{await server.close()}
