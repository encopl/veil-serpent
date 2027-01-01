// Balans walk drugiego roku: `npm run sim:duels2`. Absolwenci czterech domów walczą z przeciwnikami drugiego roku rozsądnie i jednym czarem w kółko.
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const load=f=>server.ssrLoadModule('/src/'+f+'.ts'),{playYear}=await load('campaignSim'),{fight,thinking,spam}=await load('combatSim'),{HOUSES,ENEMIES}=await load('data'),{maxHP,maxMana}=await load('engine');
 const foes=(process.env.FOES??'linnea,ginny,cedric,hermione,echo,acromantula,sentinel').split(','),houses=(process.env.HOUSES??Object.keys(HOUSES).join()).split(','),N=24;
 console.log('Każde pole: wygrane rozsądnego gracza / średnia liczba tur / wygrane przy powtarzaniu Stupefy.\n\n| Absolwent | '+foes.map(f=>ENEMIES?.[f]?.name??f).join(' | ')+' |\n|'+' --- |'.repeat(foes.length+1));
 for(const h of houses)for(const [name,pace] of [['fabuła','calm'],['uczeń','learning'],['ambitny','ambitious']]){
  const base=playYear(h,pace,{},undefined,playYear(h,pace).p).p;const cells=foes.map(f=>{let win=0,turns=0,one=0;for(let i=0;i<N;i++){const p={...structuredClone(base),combat:null,/** Symulator poznaje porażkę po powrocie do dormitorium. */location:'court',time:base.time+i,hp:maxHP(base),mana:maxMana(base)},r=fight(p,f,thinking);win+=+r.win;turns+=r.turns;one+=+fight(p,f,spam('spark')).win}return Math.round(100*win/N)+'% / '+(turns/N).toFixed(0)+' / '+Math.round(100*one/N)+'%'});
  console.log('| '+HOUSES[h].name+', '+name+', poziom '+base.level+' | '+cells.join(' | ')+' |')}
}finally{await server.close()}
