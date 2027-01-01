// Audyt przed 1.6.0: osiem stylów gry przez siedem lat. `node scripts/personas.mjs <styl,…> <plik.json>` zapisuje wyniki i postacie z lutego każdego roku.
import {writeFileSync} from 'node:fs';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const load=f=>server.ssrLoadModule('/src/'+f+'.ts'),{playYear,PERSONAS}=await load('campaignSim'),{HOUSES}=await load('data'),{WEEK}=await load('calendar'),{yearOf,yearTime,certificates}=await load('year'),{QUESTS}=await load('quests'),{alliesOf,mightOf,shadowOf}=await load('legacy'),{SPELL_IDS}=await load('spellcraft'),{affinity,SPEC_IDS}=await load('specializations');
 const out=[],styles=(process.argv[2]||Object.keys(PERSONAS).join()).split(',');
 for(const id of styles)for(const house of (process.env.HOUSES??Object.keys(HOUSES).join()).split(',')){
  const {pace,limits:own}=PERSONAS[id],limits={...own,...(process.env.SLIPS?{slips:+process.env.SLIPS}:{})},years=[];/* NOLIFE=1: ta sama postać pomija wydarzenia dodane w 1.8.0. */if(process.env.NOLIFE){const {LIFE_SCENES}=await load('lifeTerm'),{TEMPTATIONS}=await load('temptations'),old=limits.persona?.scene;limits.persona={...limits.persona,scene:id=>id in LIFE_SCENES||id in TEMPTATIONS?[]:old?.(id)??[0,1,2]}}let p,error=null;
  for(let year=1;year<=7;year++){
   let february=null;
   try{const y=playYear(house,pace,limits,q=>{if(!february&&yearOf(q)===year&&yearTime(q)>=5*WEEK&&!q.combat&&!q.school?.active&&!q.craft?.brew&&!q.travel?.now)february=structuredClone(q)},p);p=y.p;
    const extra=QUESTS.filter(q=>(q.start.year??1)===year&&q.size!=='chapter');
    years.push({year,level:p.level,time:y.time,fights:y.fights,repeats:y.repeats,spells:SPELL_IDS.filter(k=>p.spells[k]!==undefined).length,mastered:SPELL_IDS.filter(k=>(p.spells[k]??0)>=60).length,theory:p.school?.exams.theory.best??0,practical:p.school?.exams.practical.best??0,tournament:p.tournament?.round??0,quests:extra.filter(q=>p.quests?.[q.id]?.ending).length,of:extra.length,coins:p.coins,allies:alliesOf(p).length,might:mightOf(p),shadow:shadowOf(p).length,cup:!!p.school?.cup.won,february})}
   catch(e){error='rok '+year+': '+e.message;break}
  }
  out.push({id,house,error,years,endings:Object.fromEntries(Object.entries(p.quests??{}).filter(([k])=>/^ch\d/.test(k)).map(([k,v])=>[k,v.ending??'w toku'])),allies:alliesOf(p),deeds:shadowOf(p),attrs:p.attrs,morals:p.morals,talents:p.path?.talents??[],affinity:Object.fromEntries(SPEC_IDS.map(s=>[s,affinity(p,s)])),degrees:p.degrees??{},certificates:certificates(p).length});
  console.log(id,house,error??'ok',years.map(y=>y.level+'/'+y.allies+'/'+y.might+'/'+y.shadow+'/t'+y.tournament).join(' '),out.at(-1).endings.ch14);
  writeFileSync(process.argv[3],JSON.stringify(out));
 }
}finally{await server.close()}
