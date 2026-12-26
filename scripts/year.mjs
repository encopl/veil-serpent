// Symulacja roku szkolnego: `npm run sim:year`. Trzy style, cztery domy, z nowymi questami i bez nich. Wypisuje tabele w Markdown.
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const {playYear,ACTIVITIES}=await server.ssrLoadModule('/src/campaignSim.ts'),{HOUSES}=await server.ssrLoadModule('/src/data.ts'),{questsWith}=await server.ssrLoadModule('/src/quests.ts'),{schoolStatus}=await server.ssrLoadModule('/src/school.ts');
 const houses=Object.keys(HOUSES),avg=v=>v.reduce((a,b)=>a+b,0)/v.length,span=v=>{const a=Math.min(...v),b=Math.max(...v);return a===b?String(a):a+'–'+b};
 const styles=[['Fabuła','calm'],['Uczeń','learning'],['Eksplorator','explorer']],modes=[['questy z 0.5.0',{quests:'old'}],['wszystkie questy',{}],['bez zaklęć',{noMagic:true}],['bez questów',{quests:'none'}],['z alchemią',{craft:{errors:0}}],['z alchemią i błędami',{craft:{errors:1}}]];
 const rows=styles.flatMap(([style,pace])=>modes.map(([mode,limits])=>{const y=houses.map(h=>playYear(h,pace,limits));return {name:style+', '+mode,y}}));
 console.log('## Pory roku szkolnego według zajęć (średnia czterech domów, rok ma 280 pór)\n\n| Styl | '+ACTIVITIES.join(' | ')+' |\n|'+' --- |'.repeat(ACTIVITIES.length+1));
 for(const {name,y} of rows)console.log('| '+name+' | '+ACTIVITIES.map(a=>avg(y.map(r=>r.time[a])).toFixed(0)).join(' | ')+' |');
 console.log('\n## Handel i alchemia (zakres czterech domów)\n\n| Styl | Sykle na koniec | Zamówienia | Kupione rzeczy |\n| --- | --- | --- | --- |');for(const {name,y} of rows)console.log('| '+[name,span(y.map(r=>r.p.coins)),span(y.map(r=>Object.keys(r.p.craft?.orders??{}).length)),span(y.map(r=>r.p.craft?.gear.length??0))].join(' | ')+' |');
 console.log('\n## Wynik roku (zakres czterech domów)\n\n| Styl | Koniec rozdziału II (dzień) | Poziom | Zaklęcia | Średnie opanowanie | Punkty domu | Questy | w tym nowe | Otwarte opcje rozwojowe |\n|'+' --- |'.repeat(9));
 for(const {name,y} of rows){const done=y.map(r=>questsWith(r.p,'finished')),mastery=y.map(r=>Math.round(avg(Object.values(r.p.spells)))),seen=y.reduce((n,r)=>n+r.gates.seen,0),open=y.reduce((n,r)=>n+r.gates.open,0);
  console.log('| '+[name,span(y.map(r=>r.storyDay)),span(y.map(r=>r.p.level)),span(y.map(r=>Object.keys(r.p.spells).length)),span(mastery),span(y.map(r=>schoolStatus(r.p).housePoints)),span(done.map(d=>d.length)),span(done.map(d=>d.filter(q=>q.id.startsWith('v6-')).length)),seen?Math.round(100*open/seen)+'%':'brak'].join(' | ')+' |')}
}finally{await server.close()}
