// Audyt przed 1.9.0: ta sama postać z talentami jednej ścieżki. `node scripts/lives-duels.mjs <plik z lives-audit, KEEP=1> <lata> [N]`. HOW=przeciętny zmienia sposób gry, a SHAPE=połowa albo SHAPE=całość oddaje połowę albo prawie wszystkie punktów cech głównej cesze ścieżki.
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const load=f=>server.ssrLoadModule('/src/'+f+'.ts'),{thinking,spam}=await load('combatSim'),{beginCombat,battle,moveBlocked,usableSpells,focusNeed,fightAttrs}=await load('combat'),{treeOf,TALENTS}=await load('talents'),{SPEC_IDS,SPECIALIZATIONS}=await load('specializations'),{roundsOf}=await load('tournament'),{maxHP,maxMana}=await load('engine'),{SPELLS}=await load('data'),{expected}=await load('duelAdapt'),{ENEMIES,SPELL_TAG}=await load('enemies');
 const average=process.env.HOW==='przeciętny';
 const [file,years,n]=process.argv.slice(2),N=+(n??12),base=JSON.parse(readFileSync(file)).find(x=>x.id==='study');
 /** Przeciętny gracz z `duel-audit.mjs`: czyta zapowiedź i opis czaru, ale nie liczy skutków ruchu. */
 const DMG={spark:[6,'power'],flame:[6,'power'],reducto:[8,'power'],expulso:[12,'power'],bombarda:[11,'power'],confringo:[15,'power'],everte:[10,'power'],baubillious:[16,'power'],diffindo:[6,'control'],glacius:[5,'control'],depulso:[5,'control'],piertotum:[5,'control'],descendo:[6,'control'],defodio:[8,'control'],ventus:[5,'control'],levitate:[4,'control'],avis:[4,'mind'],oppugno:[6,'mind'],evanesco:[6,'mind'],immobulus:[4,'mind'],solem:[11,'mind'],bind:[3],silence:[2]};
 const worth=(p,k)=>DMG[k]?(DMG[k][0]+(DMG[k][1]?fightAttrs(p,p.combat)[DMG[k][1]]:0))*(focusNeed(p,k)>(p.combat.focus??0)?.75:1)*expected(p.combat,k)*(p.path?.talents.includes('insight')||p.combat.known?ENEMIES[p.combat.kind].weak.includes(SPELL_TAG[k])?(p.path?.talents.includes('insight')?1.9:1.5):ENEMIES[p.combat.kind].resist.includes(SPELL_TAG[k])?.5:1:1):0;
 const habit=p=>{const c=p.combat,ok=usableSpells(p).filter(k=>moveBlocked(p,k)===null),by=g=>ok.filter(k=>SPELLS[k].category===g&&k!==c.last).sort((a,b)=>SPELLS[b].cost-SPELLS[a].cost)[0],hit=ok.filter(k=>worth(p,k)&&k!==c.last).sort((a,b)=>worth(p,b)-worth(p,a))[0];
  if(p.hp<maxHP(p)*.4){const h=by('Leczenie');if(h)return h;if(moveBlocked(p,'tonic')===null)return 'tonic'}
  if(c.intent==='charge'){const s=ok.filter(k=>SPELLS[k].category==='Obrona'&&k!==c.last&&k!=='riddikulus').sort((a,b)=>SPELLS[b].cost-SPELLS[a].cost)[0]??(moveBlocked(p,'dodge')===null?'dodge':null);if(s)return s}
  if(c.intent==='counter'||p.mana<6)return 'focus';return hit??'focus'};
 const shape=(p,s)=>{const keys=Object.keys(p.attrs),sum=keys.reduce((n,k)=>n+p.attrs[k],0),main=process.env.ATTR?s:SPECIALIZATIONS[s]?.source.attr,most=process.env.SHAPE==='całość'?sum-20:Math.floor(sum/2);keys.forEach((k,i)=>p.attrs[k]=main?Math.floor((sum-most)/5):Math.floor(sum/6)+(i<sum%6?1:0));if(main)p.attrs[main]=most};
 const pick=s=>{const used=new Set();return treeOf(s).filter(t=>{const x=TALENTS[t].excludes;if(x&&used.has(x))return false;used.add(t);return true})};
 const one=(p,foe,k,policy)=>{let q=structuredClone(p),turns=0;beginCombat(q,foe,'tournament');/* TRY: które to podejście do tego samego rywala, od zera. */if(+process.env.TRY){q.combat.known=true;q.combat.power=Math.max(0,q.combat.power-2*Math.min(3,+process.env.TRY))}q.combat.max=q.combat.hp=Math.round(q.combat.hp*(1+.1*k));const casts={};while(q.combat&&turns<60){const a=policy(q);casts[a]=(casts[a]??0)+1;const m=q.mana;q=battle(q,a);turns++}return {win:q.duel?.end==='won',turns,casts}};
 for(const y of years.split(',').map(Number)){
  const src=base.years[y-1].p;for(const s of process.env.ATTR?Object.keys(src.attrs):['none',...SPEC_IDS,'all']){
   const p=structuredClone(src);p.combat=null;p.location='court';p.path={talents:s==='none'||process.env.ATTR==='bez'?[]:s==='all'||process.env.ATTR?SPEC_IDS.flatMap(pick):pick(s)};if(process.env.SHAPE)shape(p,s);/* ATTR: ta sama postać z połową punktów w każdej cesze po kolei. FLAT: wszystkie znane czary na 80. */if(process.env.FLAT)for(const k of Object.keys(p.spells))p.spells[k]=80;let win=0,turns=0,total=0;const cast={},by={};
   for(const [k,r] of roundsOf(p).entries())for(let i=0;i<N;i++){p.time=src.time+i;p.hp=maxHP(p);p.mana=maxMana(p);const r1=one(p,r.enemy,k,average?habit:thinking);win+=+r1.win;by[r.enemy]=(by[r.enemy]??0)+ +r1.win;turns+=r1.turns;total++;for(const [a,c] of Object.entries(r1.casts))cast[a]=(cast[a]??0)+c}
   const top=Object.entries(cast).sort((a,b)=>b[1]-a[1]);console.log(JSON.stringify({y,s,win:Math.round(100*win/total),by,turns:+(turns/total).toFixed(1),top:top.slice(0,7).map(([a,c])=>a+' '+Math.round(100*c/turns)),kinds:top.length}));
  }
 }
}finally{await server.close()}
