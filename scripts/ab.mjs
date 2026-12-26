// Eksperyment z nauką na lekcjach: `npm run sim:ab`. Wariant A to gra bez zmian w nauce, wariant B zalicza pierwszą sesję na lekcji.
// Ten sam bot, te same domy i strategie. `node scripts/ab.mjs A` liczy tylko jeden wariant.
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const load=f=>server.ssrLoadModule('/src/'+f+'.ts');
 const {playYear,ACTIVITIES}=await load('campaignSim'),{HOUSES}=await load('data'),{questsWith}=await load('quests'),{schoolStatus}=await load('school'),{schoolOf}=await load('education'),{cupTable}=await load('cup'),{experiments}=await load('spellcraft');
 const houses=Object.keys(HOUSES),avg=v=>v.reduce((a,b)=>a+b,0)/v.length,span=v=>{const a=Math.min(...v),b=Math.max(...v);return a===b?String(a):a+'–'+b};
 const main=['name','memories','mark','surname','sealed','shared','kept','v6-draco-promise','v6-headmaster'];
 const styles=[['Fabuła','calm'],['Uczeń','learning'],['Eksplorator','explorer']],modes=[['wszystko',{}],['tylko Lumos',{noMagic:true}],['bez questów',{quests:'none'}],['bez rozwoju cech',{raw:true}]];
 const wanted=process.argv[2]?[process.argv[2]]:['A','B'];
 for(const variant of wanted){
  if(experiments)experiments.lessonSession=variant==='B';
  const rows=styles.flatMap(([style,pace])=>modes.map(([mode,limits])=>({name:style+', '+mode,y:houses.map(h=>playYear(h,pace,limits))})));
  console.log('## Wariant '+variant+': pory według zajęć (średnia czterech domów, 280 pór, 70 dni)\n\n| Styl | '+ACTIVITIES.join(' | ')+' | walki (liczba) |\n|'+' --- |'.repeat(ACTIVITIES.length+2));
  for(const {name,y} of rows)console.log('| '+[name,...ACTIVITIES.map(a=>avg(y.map(r=>r.time[a])).toFixed(0)),avg(y.map(r=>r.fights)).toFixed(0)].join(' | ')+' |');
  console.log('\n## Wariant '+variant+': wynik roku ('+houses.map(h=>HOUSES[h].name).join(' / ')+')\n\n| Styl | Zaklęcia w każdym domu | Średnie opanowanie | Poziom | Egzaminy (teoria, praktyka) | Wygrany Puchar | Questy | w tym główne (9, z czego 4 wykluczają się nawzajem) | Koniec rozdziału II (dzień) | Otwarte opcje rozwojowe |\n|'+' --- |'.repeat(10));
  for(const {name,y} of rows){const seen=y.reduce((n,r)=>n+r.gates.seen,0),open=y.reduce((n,r)=>n+r.gates.open,0),exam=e=>span(y.map(r=>schoolOf(r.p).exams[e].best??0));
   console.log('| '+[name,y.map(r=>Object.keys(r.p.spells).length).join(' / '),span(y.map(r=>Math.round(avg(Object.values(r.p.spells))))),span(y.map(r=>r.p.level)),exam('theory')+', '+exam('practical'),y.filter(r=>cupTable(r.p)[0].house===r.p.house).length+' z 4',span(y.map(r=>questsWith(r.p,'finished').length)),span(y.map(r=>questsWith(r.p,'finished').filter(q=>main.includes(q.id)).length)),span(y.map(r=>r.storyDay||'brak')),seen?Math.round(100*open/seen)+'% z '+seen:'brak'].join(' | ')+' |')}
  console.log('');
 }
}finally{await server.close()}
