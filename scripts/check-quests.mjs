// Sprawdza pakiety questów przed budowaniem. Błąd w danych zatrzymuje build.
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 // Silnik jako pierwszy, bo jego moduły importują się wzajemnie.
 await server.ssrLoadModule('/src/engine.ts');const {QUESTS}=await server.ssrLoadModule('/src/quests.ts'),{questProblems}=await server.ssrLoadModule('/src/questCheck.ts');const problems=questProblems(QUESTS);
 if(problems.length){console.error('Błędy w questach ('+problems.length+'):\n'+problems.join('\n'));process.exitCode=1}else console.log('Questy: '+QUESTS.length+', dane poprawne.');
}finally{await server.close()}
