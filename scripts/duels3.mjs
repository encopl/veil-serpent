// Balans walk od trzeciego do siódmego roku: `npm run sim:duels3` … `sim:duels7`. Uczniowie czterech domów po tylu latach nauki walczą rozsądnie i jednym czarem w kółko. `HOUSES` i `STYLES` zawężają zakres.
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const load=f=>server.ssrLoadModule('/src/'+f+'.ts'),{playYear}=await load('campaignSim'),{fight,thinking,spam}=await load('combatSim'),{HOUSES}=await load('data'),{ENEMIES}=await load('enemies'),{maxHP,maxMana}=await load('engine');
 const target=Number(process.argv[2]??3),foes=[...(target===7?['tonks','bill','moody','mirror']:target===6?['hagrid','sprout','snape','dumbledore']:target===5?['percy','malfoy','mcgonagall','flitwick']:target===4?['ron','luna','neville','lupin']:['cho','fred','hermione','harry']),'echo','acromantula','sentinel'],houses=(process.env.HOUSES??Object.keys(HOUSES).join()).split(','),styles=(process.env.STYLES??'calm,learning,ambitious').split(','),N=16;
 console.log('Każde pole: wygrane rozsądnego gracza / średnia liczba tur / wygrane przy powtarzaniu Stupefy.\n\n| Postać | '+foes.map(f=>ENEMIES[f].name).join(' | ')+' |\n|'+' --- |'.repeat(foes.length+1));
 for(const h of houses)for(const pace of styles){
  let base;for(let year=0;year<target;year++)base=playYear(h,pace,target>6?{travel:true}:{},undefined,base).p;
  const cells=foes.map(f=>{let win=0,turns=0,one=0;for(let i=0;i<N;i++){const p={...structuredClone(base),combat:null,location:'court',time:base.time+i,hp:maxHP(base),mana:maxMana(base)},r=fight(p,f,thinking);win+=+r.win;turns+=r.turns;if(p.spells.spark!==undefined)one+=+fight(p,f,spam('spark')).win}return Math.round(100*win/N)+'% / '+Math.round(turns/N)+' / '+Math.round(100*one/N)+'%'});
  console.log('| '+HOUSES[h].name+', '+({calm:'fabuła',learning:'uczeń',ambitious:'ambitny'})[pace]+', poziom '+base.level+' | '+cells.join(' | ')+' |')}
}finally{await server.close()}
