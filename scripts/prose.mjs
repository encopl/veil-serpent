// Audyt stylu: jak często wracają te same zwroty, na 100 tysięcy znaków, osobno dla każdego roku. `node scripts/prose.mjs [katalog z questami]`
import {readFileSync,readdirSync} from 'node:fs';
const dir=process.argv[2]??'content/quests/';
const PHRASES={'jak ktoś, kto':/jak ktoś, k(to|omu|ogo)/g,'pierwszy raz':/pierwszy raz/gi,'jakby':/\bjakby/gi,'„To jest…” jako puenta':/(?<=[.”] )To (jest|był|była|było) /g,'odkąd':/odkąd/gi,'nikt':/\bnikt/gi,'milczenie':/(nic nie mówi|nie mówi nic|milczy)/gi};
const years={};
for(const f of readdirSync(dir))for(const q of JSON.parse(readFileSync(dir+f,'utf8')).quests){
 const text=[...q.steps.flatMap(s=>[s.text,...(s.variants??[]).map(v=>v.text),...s.choices.map(c=>c.result)]),...q.endings.map(e=>e.text)].join('\n'),row=years[q.start.year??1]??={size:0,hits:{}};
 row.size+=text.length;for(const [name,re] of Object.entries(PHRASES))row.hits[name]=(row.hits[name]??0)+(text.match(re)??[]).length;
}
console.log('| Rok | Znaków | '+Object.keys(PHRASES).join(' | ')+' |\n|'+'---|'.repeat(Object.keys(PHRASES).length+2));
for(const [year,{size,hits}] of Object.entries(years))console.log('| '+[year,size,...Object.values(hits).map(n=>n+' ('+(n/size*1e5).toFixed(0)+')')].join(' | ')+' |');
