// Audyt przed 1.9.0: czym różnią się dwa przejścia gry. `node scripts/lives-audit.mjs <dom> <plik.json>` zapisuje dla ośmiu stylów biegłości, talenty i odwiedzone sceny.
import {writeFileSync} from 'node:fs';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const load=f=>server.ssrLoadModule('/src/'+f+'.ts'),{playYear,PERSONAS}=await load('campaignSim'),{affinity,SPEC_IDS,earnedPoints}=await load('specializations'),{TALENTS,freePoints}=await load('talents'),{alliesOf,shadowOf}=await load('legacy');
 const [house,file]=process.argv.slice(2),out=[];
 for(const id of (process.env.STYLES??Object.keys(PERSONAS).join()).split(',')){
  const {pace,limits}=PERSONAS[id],years=[];let p;
  for(let year=1;year<=7;year++){p=playYear(house,pace,limits,()=>{},p).p;years.push({affinity:Object.fromEntries(SPEC_IDS.map(s=>[s,affinity(p,s)])),earned:earnedPoints(p),free:freePoints(p),trees:[...new Set((p.path?.talents??[]).map(t=>TALENTS[t].spec))],level:p.level,p:year===7||process.env.KEEP?structuredClone(p):undefined})}
  out.push({id,house,years,morals:p.morals,attrs:p.attrs,allies:alliesOf(p),shadow:shadowOf(p).length,scenes:p.flags.filter(f=>f.startsWith('sc:')),quests:p.quests});
  console.log(id,house,years.map(y=>y.earned+'/'+Math.max(...Object.values(y.affinity))).join(' '));writeFileSync(file,JSON.stringify(out));
 }
}finally{await server.close()}
