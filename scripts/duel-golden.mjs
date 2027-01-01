// Zamraża przebieg walk rozpoczętych w danej wersji: `node scripts/duel-golden.mjs > tests/fixtures/duels-1.5.0.json`.
// Uruchomione raz na 1.5.0-beta.1. Test sprawdza, że taka walka po aktualizacji kończy się dokładnie tak samo.
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const {makeBuild,thinking}=await server.ssrLoadModule('/src/combatSim.ts'),{battle,beginCombat}=await server.ssrLoadModule('/src/combat.ts'),{ENEMY_IDS}=await server.ssrLoadModule('/src/enemies.ts');
 const out=[],builds=['none','duelist','defender','healer','transmuter','scholar','dark'];
 ENEMY_IDS.forEach((enemy,i)=>{let p=makeBuild(builds[i%builds.length],i+1);p.level=9;for(const k of ['confringo','baubillious','ventus','accio','impede','diffindo','expulso','aguamenti'])p.spells[k]=40;p.id='golden-'+enemy;p.updated=0;beginCombat(p,enemy);
  for(let t=0;t<i%4&&p.combat;t++)p=battle(p,thinking(p));if(!p.combat)return;p.updated=0;const start=structuredClone(p),moves=[],track=[];
  while(p.combat&&moves.length<60){const m=thinking(p);p=battle(p,m);moves.push(m);track.push([p.hp,p.mana,p.combat?.hp??0,p.combat?.intent??''].join(' '))}
  out.push({enemy,start,moves,track,location:p.location,journal:p.journal[0]})});
 console.log(JSON.stringify(out));
}finally{await server.close()}
