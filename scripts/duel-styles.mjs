// Udział zamiarów każdego przeciwnika: `node scripts/duel-styles.mjs`. Pokazuje, czy style naprawdę grają inaczej.
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const {makeBuild,thinking}=await server.ssrLoadModule('/src/combatSim.ts'),{battle,beginCombat}=await server.ssrLoadModule('/src/combat.ts'),{ENEMY_IDS,ENEMIES}=await server.ssrLoadModule('/src/enemies.ts'),{maxHP}=await server.ssrLoadModule('/src/engine.ts');
 for(const enemy of ENEMY_IDS){const n={};let all=0,plans=0,rests=0,fights=0;
  for(const b of ['none','duelist','defender','healer','scholar'])for(let i=0;i<8;i++){let p=makeBuild(b,i);p.level=8;beginCombat(p,enemy);fights++;let seen='';while(p.combat&&p.combat.turn<40){const c=p.combat;n[c.intent]=(n[c.intent]??0)+1;all++;const id=c.plan?.id??'';if(id&&id!==seen)plans++;seen=id;p.hp=Math.max(p.hp,maxHP(p)*.4|0);p=battle(p,thinking(p))}}
  console.log(ENEMIES[enemy].name.padEnd(26),Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+Math.round(100*v/all)+'%').join(', '),'· plany/walkę',(plans/fights).toFixed(1),'· tury',(all/fights).toFixed(0))}
}finally{await server.close()}
