// Czy wszystkie dziewięć finałów da się osiągnąć w pełnej rozgrywce i czy dwie życzliwe postacie z innymi decyzjami mają innych sojuszników.
// `node scripts/finales.mjs [dom] <plik.json>`: sześć lat raz, a potem siódmy rok osobno do każdego finału.
import {writeFileSync} from 'node:fs';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const load=f=>server.ssrLoadModule('/src/'+f+'.ts'),{playYear,PERSONAS}=await load('campaignSim'),{alliesOf,shadowOf,mightOf}=await load('legacy'),{TONE}=await load('finales');
 const house=process.argv[2]||'thorn',which=(process.argv[4]||'social,dark,kindA,kindB,kindGrey').split(','),out=[],kind=PERSONAS.social;
 const with_=(base,goals)=>({...base,limits:{...base.limits,persona:{...base.limits.persona,goals:{...base.limits.persona.goals,...goals}}}});
 const plans={social:kind,dark:PERSONAS.dark,
  // Sama fabuła, ale o pukaniu Lupin dowiaduje się od razu.
  kindStory:with_(PERSONAS.story,{ch3:['teacher'],ch14:['dawn']}),duel:PERSONAS.duel,
  // Podwójna gra bez dwóch najcięższych krzywd: Hilda i Rhys zostają sobą.
  kindGrey:with_(PERSONAS.grey,{ch8:['returned','named','together'],ch12:['chair','gate','letters']}),
  kindA:with_(kind,{'y2-promise':['given'],'y3-burn':['week'],'y4-owl':['silence'],'y5-ticket':['go'],'y6-letters':['write'],'y6-oath':['mine']}),
  kindB:with_(kind,{'y2-promise':['limit'],'y3-burn':['told'],'y4-owl':['told'],'y5-ticket':['stay'],'y6-letters':['home'],'y6-oath':['truth']})};
 for(const id of which){const {pace,limits}=plans[id];let p;for(let y=1;y<=6;y++)p=playYear(house,pace,limits,undefined,p).p;
  for(const f of id==='kindGrey'?['mask']:id==='kindStory'?['dawn','morning','price']:id.startsWith('kind')?['dawn']:Object.keys(TONE)){const goal=with_({limits},{ch14:[f]}).limits,q=playYear(house,pace,goal,undefined,p).p,got=q.quests?.ch14?.ending;
   const row={id,house,goal:f,got,allies:alliesOf(q),shadow:shadowOf(q).length,might:mightOf(q)};out.push(row);console.log(id,house,f,'→',got,row.allies.length,row.shadow,row.might,id.startsWith('kind')?row.allies.join():'');writeFileSync(process.argv[3],JSON.stringify(out))}}
}finally{await server.close()}
