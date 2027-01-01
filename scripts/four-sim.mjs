// Czwórka na arenie: wygrane z całą księgą i z czterema zaklęciami. Gra przeciętny gracz: czyta zapowiedź, broni się przed impulsem i zmienia czary, ale nie liczy skutków. `node scripts/four-sim.mjs <rok 1–7> [prób] [dom]`.
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const load=f=>server.ssrLoadModule('/src/'+f+'.ts'),{playYear}=await load('campaignSim'),{SPELLS}=await load('data'),{battle,beginCombat,moveBlocked,usableSpells}=await load('combat'),{roundsOf}=await load('tournament'),{maxHP,maxMana}=await load('engine'),{suggestKit}=await load('kit'),{ENEMIES}=await load('enemies');
 const habit=p=>{const c=p.combat,ok=usableSpells(p).filter(k=>moveBlocked(p,k)===null&&k!=='riddikulus'&&k!=='repair'),by=(g,near)=>ok.filter(k=>g.includes(SPELLS[k].category)&&k!==c.last&&k!==c.lastMove).sort((a,b)=>SPELLS[b].cost-SPELLS[a].cost)[near??0];
  if(p.hp<maxHP(p)*.4){const h=by(['Leczenie']);if(h)return h;if(moveBlocked(p,'tonic')===null)return 'tonic'}
  if(c.intent==='charge')return by(['Obrona'])??(moveBlocked(p,'dodge')===null?'dodge':'focus');if(c.intent==='counter'||p.mana<6)return 'focus';return by(['Ofensywa'])??by(['Kontrola'])??'focus'};
 const year=+(process.argv[2]??1),N=+(process.argv[3]??24),house=process.argv[4]??'thorn',row={};
 for(const pace of (process.argv[5]??'learning,ambitious').split(',')){let base;for(let y=0;y<year;y++)base=playYear(house,pace,year>6?{travel:true}:{},undefined,base).p;base.combat=null;
  for(const [n,r] of roundsOf({...base,years:base.years&&{...base.years}}).entries())for(const mode of ['księga','czwórka']){let win=0;
   for(let i=0;i<N;i++){let p={...structuredClone(base),location:'court',time:base.time+i,hp:maxHP(base),mana:maxMana(base)};beginCombat(p,r.enemy,'tournament');p.combat.max=p.combat.hp=Math.round(p.combat.hp*(1+.1*n));if(mode==='czwórka'){const k=suggestKit(p);p.spells=Object.fromEntries(Object.entries(p.spells).filter(([x])=>k.includes(x)))}
    let t=0;while(p.combat&&t++<80)p=battle(p,habit(p));const w=p.duel?.end==='won'&&!p.combat;win+=w}
   (row[pace+' '+mode]??=[]).push(ENEMIES[r.enemy].name+' '+Math.round(100*win/N)+'%')}}
 console.log('Rok '+year+'\n'+Object.entries(row).map(([k,v])=>k+': '+v.join(', ')).join('\n'));
}finally{await server.close()}
