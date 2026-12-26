// Sprawdza pakiety questów przed budowaniem. Błąd w danych zatrzymuje build.
import {readdirSync,readFileSync} from 'node:fs';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 // Silnik jako pierwszy, bo jego moduły importują się wzajemnie.
 await server.ssrLoadModule('/src/engine.ts');const {QUESTS}=await server.ssrLoadModule('/src/quests.ts'),{questProblems}=await server.ssrLoadModule('/src/questCheck.ts');const {contractProblems}=await server.ssrLoadModule('/src/questContract.ts');
 const contracts=readdirSync('tests/fixtures').filter(f=>f.startsWith('contract-')),problems=[...questProblems(QUESTS),...contracts.flatMap(f=>contractProblems(QUESTS,JSON.parse(readFileSync('tests/fixtures/'+f,'utf8'))))];
 if(problems.length){console.error('Błędy w questach ('+problems.length+'):\n'+problems.join('\n'));process.exitCode=1}else console.log('Questy: '+QUESTS.length+', dane poprawne, zgodne z: '+contracts.map(f=>f.slice(9,-5)).join(', ')+'.');
}finally{await server.close()}
