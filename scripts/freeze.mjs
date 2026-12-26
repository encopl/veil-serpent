// Zamraża kontrakt questów przy wydaniu: `npm run freeze:quests`. Plik z bieżącą wersją trafia do tests/fixtures i nigdy się potem nie zmienia.
import {existsSync,writeFileSync,readFileSync} from 'node:fs';
import {createServer} from 'vite';
const {version}=JSON.parse(readFileSync('package.json','utf8')),file='tests/fixtures/contract-'+version+'.json';if(existsSync(file)){console.error(file+' już istnieje.');process.exit(1)}
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{await server.ssrLoadModule('/src/engine.ts');const {QUESTS}=await server.ssrLoadModule('/src/quests.ts'),{freeze}=await server.ssrLoadModule('/src/questContract.ts');writeFileSync(file,'{"version":"'+version+'","quests":[\n'+QUESTS.map(q=>JSON.stringify(freeze(q))).join(',\n')+'\n]}\n');console.log(file+': '+QUESTS.length+' questów.')}finally{await server.close()}
