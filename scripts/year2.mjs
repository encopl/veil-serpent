// Symulacja drugiego roku: `npm run sim:year2`. Każdy bot najpierw kończy pierwszy rok, a potem gra drugi tym samym stylem.
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const load=f=>server.ssrLoadModule('/src/'+f+'.ts'),{playYear,ACTIVITIES}=await load('campaignSim'),{HOUSES}=await load('data'),{schoolStatus}=await load('school'),{SPELL_IDS,RULES}=await load('spellcraft'),{SUBJECT_IDS}=await load('curriculum');
 const avg=v=>v.reduce((a,b)=>a+b,0)/v.length,span=v=>{const a=Math.min(...v),b=Math.max(...v);return a===b?String(a):a+'–'+b};
 const rows=[['Fabuła','calm'],['Uczeń','learning'],['Ambitny','ambitious'],['Eksplorator','explorer']].map(([name,pace])=>({name,y:Object.keys(HOUSES).map(h=>playYear(h,pace,{},undefined,playYear(h,pace).p))}));
 console.log('## Pory drugiego roku według zajęć (średnia czterech domów, rok ma 280 pór)\n\n| Styl | '+ACTIVITIES.join(' | ')+' |\n|'+' --- |'.repeat(ACTIVITIES.length+1));
 for(const {name,y} of rows)console.log('| '+name+' | '+ACTIVITIES.map(a=>avg(y.map(r=>r.time[a])).toFixed(0)).join(' | ')+' |');
 console.log('\n## Wynik drugiego roku (zakres czterech domów)\n\n| Styl | Poziom | Lekcje | Teoria | Praktyka | Zaklęcia pierwszego roku | Zaklęcia drugiego roku | Punkty domu | Puchar | Turniej |\n|'+' --- |'.repeat(10));
 const known=(p,year)=>SPELL_IDS.filter(k=>RULES[k].yearMin===year&&p.spells[k]!==undefined).length;
 for(const {name,y} of rows){const p=y.map(r=>r.p);console.log('| '+[name,span(p.map(x=>x.level)),span(p.map(x=>SUBJECT_IDS.reduce((n,s)=>n+x.school.subjects[s].lessons,0))),span(p.map(x=>x.school.exams.theory.best??0)),span(p.map(x=>x.school.exams.practical.best??0)),span(p.map(x=>known(x,1))),span(p.map(x=>known(x,2))),span(p.map(x=>schoolStatus(x).housePoints)),p.filter(x=>x.school.cup.won).length+' z 4',span(p.map(x=>x.tournament?.round??0))].join(' | ')+' |')}
}finally{await server.close()}
