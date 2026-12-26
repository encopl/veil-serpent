// Symulacja drugiego, trzeciego albo czwartego roku: `npm run sim:year2`, `sim:year3`, `sim:year4`. Każdy bot najpierw kończy poprzednie lata tym samym stylem. `STYLES=calm,learning` zawęża zakres.
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
const target=Number(process.argv[2]??2),NAME={2:'drugiego',3:'trzeciego',4:'czwartego'}[target];if(!NAME)throw Error('Podaj rok: 2, 3 albo 4');
try{
 await server.ssrLoadModule('/src/engine.ts');const load=f=>server.ssrLoadModule('/src/'+f+'.ts'),{playYear,ACTIVITIES}=await load('campaignSim'),{HOUSES}=await load('data'),{schoolStatus}=await load('school'),{SPELL_IDS,RULES}=await load('spellcraft'),{SUBJECT_IDS}=await load('curriculum'),{QUESTS}=await load('quests'),{TRIPS}=await load('trips');
 const avg=v=>v.reduce((a,b)=>a+b,0)/v.length,span=v=>{const a=Math.min(...v),b=Math.max(...v);return a===b?String(a):a+'–'+b};
 const rows=[['Fabuła','calm'],['Uczeń','learning'],['Ambitny','ambitious'],['Eksplorator','explorer']].filter(([,x])=>!process.env.STYLES||process.env.STYLES.split(',').includes(x)).map(([name,pace])=>({name,y:Object.keys(HOUSES).map(h=>{let y=playYear(h,pace);for(let n=2;n<=target;n++)y=playYear(h,pace,{travel:true},undefined,y.p);return y})}));
 console.log('## Pory '+NAME+' roku według zajęć (średnia czterech domów, rok ma 280 pór)\n\n| Styl | '+ACTIVITIES.join(' | ')+' |\n|'+' --- |'.repeat(ACTIVITIES.length+1));
 for(const {name,y} of rows)console.log('| '+name+' | '+ACTIVITIES.map(a=>avg(y.map(r=>r.time[a])).toFixed(0)).join(' | ')+' |');
 console.log('\n## Wynik '+NAME+' roku (zakres czterech domów)\n\n| Styl | Poziom | Lekcje | Teoria | Praktyka | Zaklęcia pierwszego roku | Zaklęcia drugiego roku | Zaklęcia trzeciego roku |'+(target>3?' Zaklęcia czwartego roku |':'')+' Punkty domu | Puchar | Turniej |\n|'+' --- |'.repeat(target>3?12:11));
 const known=(p,year)=>SPELL_IDS.filter(k=>RULES[k].yearMin===year&&p.spells[k]!==undefined).length;
 for(const {name,y} of rows){const p=y.map(r=>r.p);console.log('| '+[name,span(p.map(x=>x.level)),span(p.map(x=>SUBJECT_IDS.reduce((n,s)=>n+x.school.subjects[s].lessons,0))),span(p.map(x=>x.school.exams.theory.best??0)),span(p.map(x=>x.school.exams.practical.best??0)),span(p.map(x=>known(x,1))),span(p.map(x=>known(x,2))),span(p.map(x=>known(x,3))),...(target>3?[span(p.map(x=>known(x,4)))]:[]),span(p.map(x=>schoolStatus(x).housePoints)),p.filter(x=>x.school.cup.won).length+' z 4',span(p.map(x=>x.tournament?.round??0))].join(' | ')+' |')}

 // Czwarty rok nie ma jeszcze rozdziałów, questów ani wypraw.
 if(target<4){
 const [one,two]=target===2?['ch3','ch4']:['ch5','ch6'],[I,II]=target===2?['III','IV']:['V','VI'],extra=QUESTS.filter(q=>q.start.year===target&&q.size!=='chapter'),trips=TRIPS.filter(t=>t.year===target);
 console.log('\n## Fabuła '+NAME+' roku (zakres czterech domów)\n\n| Styl | Rozdział '+I+' (dzień) | Rozdział '+II+' (dzień) | Zakończenia rozdziału '+II+' | Questy z '+extra.length+' | Rozpoczęte i porzucone | Wyprawy z '+trips.length+' | Czary '+NAME+' roku użyte w questach |\n|'+' --- |'.repeat(8));
 for(const {name,y} of rows){const p=y.map(r=>r.p),day=(x,id)=>x.quests?.[id]?.ending?x.quests[id].day-Math.floor(x.years.start/4):0;console.log('| '+[name,span(p.map(x=>day(x,one))),span(p.map(x=>day(x,two))),[...new Set(p.map(x=>x.quests?.[two]?.ending??'brak'))].join(', '),span(p.map(x=>extra.filter(q=>x.quests?.[q.id]?.ending).length)),span(p.map(x=>extra.filter(q=>x.quests?.[q.id]&&!x.quests[q.id].ending).length)),span(p.map(x=>trips.filter(t=>x.travel?.done[t.id]).length)),span(y.map(r=>Object.keys(r.cast).filter(k=>RULES[k].yearMin===target).length))].join(' | ')+' |')}}
}finally{await server.close()}
