// Symulacje balansu: `npm run sim [liczba walk]`. Wypisuje tabele w Markdown, niczego nie zapisuje.
import {createServer} from 'vite';
const n=Number(process.argv[2])||60,server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 const sim=await server.ssrLoadModule('/src/combatSim.ts'),cup=await server.ssrLoadModule('/src/cup.ts'),{ENEMIES,ENEMY_IDS}=await server.ssrLoadModule('/src/enemies.ts'),{SPELLS,HOUSES}=await server.ssrLoadModule('/src/data.ts'),{YEAR}=await server.ssrLoadModule('/src/calendar.ts');
 console.log('## Specjalizacje a przeciwnicy ('+n+' walk; wygrane / tury / pozostałe zdrowie)\n\n'+sim.table(n));
 console.log('\n## Powtarzanie jednego zaklęcia (najlepszy wynik ze wszystkich postaci)\n\n| Zaklęcie | '+ENEMY_IDS.map(e=>ENEMIES[e].name).join(' | ')+' |\n|'+' --- |'.repeat(ENEMY_IDS.length+1));
 for(const k of ['spark','flame','bind','veil','petrify','reducto','glacius','levitate','ward','silence','confundo'])console.log('| '+SPELLS[k].name+' | '+ENEMY_IDS.map(e=>{const owners=Object.keys(sim.BUILDS).filter(b=>sim.makeBuild(b,0).spells[k]!==undefined);let best=0,stalled=0;for(const b of owners){const r=sim.series(b,e,sim.spam(k),20);best=Math.max(best,r.win);stalled=Math.max(stalled,r.stalled)}return Math.round(best*100)+'%'+(stalled?' (pat '+Math.round(stalled*100)+'%)':'')}).join(' | ')+' |');
 const keys=Object.keys(HOUSES),N=4000,rolls=r=>Array.from({length:N},(_,i)=>keys.map(k=>cup.othersScore('Uczeń '+i+'|ordinary|ash|0',k,YEAR,r)));
 const rate=(s,h,x)=>s.filter(v=>{const t=v.map((q,i)=>q+(i===h?x:0));return t[h]===Math.max(...t)}).length/N,pct=x=>(100*x).toFixed(1)+'%';
 const old=rolls(1),now=rolls(2);console.log('\n## Puchar Domów: szansa wygranej ('+N+' losowych szkół)\n\n| Punkty gracza | 0.3.0 | 0.4.0 | '+keys.map(k=>'0.4.0 '+HOUSES[k].name).join(' | ')+' |\n|'+' --- |'.repeat(3+keys.length));
 for(const x of [0,30,60,90,120,160,200,250]){const a=keys.map((_,h)=>rate(old,h,x)),b=keys.map((_,h)=>rate(now,h,cup.cupShare(x))),avg=v=>v.reduce((p,q)=>p+q,0)/v.length;console.log('| '+x+' | '+pct(avg(a))+' | '+pct(avg(b))+' | '+b.map(pct).join(' | ')+' |')}
}finally{await server.close()}
