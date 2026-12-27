// Audyt walk przed 1.6.0. Czyta postacie z lutego zapisane przez scripts/personas.mjs i mierzy turniej każdego roku dla czterech sposobów grania.
// `node scripts/duel-audit.mjs <personas.json> <lata> [wariant]`; wariant zmienia przeciwników tylko w pamięci: hp, hit, wits.
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
// Próby zmian bez dotykania gry: SOFT=8:0.4 osłabia przyrost cech powyżej progu, HPSCALE=0.1 zmienia wzrost zdrowia przeciwnika na poziom.
const [knee,slope]=(process.env.SOFT??'').split(':').map(Number),scale=process.env.HPSCALE;
const trial={name:'proba',enforce:'pre',transform(code,id){if(!id.endsWith('/src/combat.ts'))return;let out=code;const swap=(a,b)=>{if(!out.includes(a))throw Error('brak wzorca: '+a);out=out.replace(a,b)};
 if(slope)swap('at=q.attrs;',`at=Object.fromEntries(Object.entries(q.attrs).map(([k,v])=>[k,v<=${knee}?v:Math.floor(${knee}+(v-${knee})*${slope})]));`);if(scale)swap('.15*threat(q)',scale+'*threat(q)');return out}};
const server=await createServer({plugins:[trial],server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
try{
 await server.ssrLoadModule('/src/engine.ts');const load=f=>server.ssrLoadModule('/src/'+f+'.ts');
 const {thinking}=await load('combatSim'),{battle,beginCombat,moveBlocked,usableSpells,incoming}=await load('combat'),{ENEMIES}=await load('enemies'),{SPELLS}=await load('data'),{maxHP,maxMana}=await load('engine'),{roundsOf}=await load('tournament');
 const variant=process.argv[4];if(variant)for(const e of Object.values(ENEMIES)){if(variant==='hp')e.hp=Math.round(e.hp*1.5);if(variant==='hit'){e.strike=Math.round(e.strike*1.5);e.charge=Math.round(e.charge*1.5)}if(variant==='wits')e.wits=3}
 const SHIELD=['Obrona'];
 /** Podstawa i cecha z combat.ts: tyle widzi gracz, który czyta opisy. */
 const DMG={spark:[6,'power'],flame:[6,'power'],reducto:[8,'power'],expulso:[12,'power'],bombarda:[11,'power'],confringo:[15,'power'],everte:[10,'power'],baubillious:[16,'power'],diffindo:[6,'control'],glacius:[5,'control'],depulso:[5,'control'],piertotum:[5,'control'],descendo:[6,'control'],defodio:[8,'control'],ventus:[5,'control'],avis:[4,'mind'],oppugno:[6,'mind'],evanesco:[6,'mind'],immobulus:[4,'mind'],solem:[11,'mind'],bind:[3],silence:[2]};
 const worth=(p,k)=>DMG[k]?DMG[k][0]+(DMG[k][1]?p.attrs[DMG[k][1]]:0):0;
 /** Rozdanie punktów cech: jak w kampanii, po równo, albo połowa w jedną cechę i reszta po równo. Suma się nie zmienia. */
 const build=(p,kind)=>{if(kind==='kampania')return;const keys=Object.keys(p.attrs),sum=keys.reduce((n,k)=>n+p.attrs[k],0);if(kind==='równo')keys.forEach((k,i)=>p.attrs[k]=Math.floor(sum/6)+(i<sum%6?1:0));else{const main=Math.floor(sum/2),rest=sum-main;keys.forEach(k=>p.attrs[k]=Math.floor(rest/5));p.attrs[{moc:'power',kontrola:'control',intelekt:'mind',determinacja:'resolve'}[kind]]=main}};
 /** Przeciętny gracz: osłania się przed silnym ciosem, leczy się poniżej 40% i poza tym bije najmocniejszym według opisu czarem innym niż ostatni. Nie liczy skutków. */
 const habit=p=>{const c=p.combat,ok=usableSpells(p).filter(k=>moveBlocked(p,k)===null),by=g=>ok.filter(k=>g.includes(SPELLS[k].category)&&k!==c.last).sort((a,b)=>SPELLS[b].cost-SPELLS[a].cost),hit=ok.filter(k=>worth(p,k)&&k!==c.last).sort((a,b)=>worth(p,b)-worth(p,a))[0];
  if(p.hp<maxHP(p)*.4){const h=by(['Leczenie'])[0];if(h)return h;if(moveBlocked(p,'tonic')===null)return 'tonic'}
  if(c.intent==='charge'){const s=by(SHIELD).filter(k=>k!=='riddikulus')[0]??(moveBlocked(p,'dodge')===null?'dodge':null);if(s)return s}
  if(c.intent==='counter'||p.mana<6)return 'focus';return hit??'focus'};
 /** Jeden ulubiony czar: najmocniejszy według opisu. */
 const one=p=>{const k=usableSpells(p).filter(k=>worth(p,k)).sort((a,b)=>worth(p,b)-worth(p,a))[0];return k&&moveBlocked(p,k)===null?k:'focus'};
 /** Dwa ulubione czary na zmianę: sprawdza, czy przeciwnik zauważa cokolwiek poza dosłowną powtórką. */
 const two=p=>{const k=usableSpells(p).filter(k=>worth(p,k)&&k!==p.combat.last).sort((a,b)=>worth(p,b)-worth(p,a))[0];return k&&moveBlocked(p,k)===null?k:'focus'};
 const N=Number(process.env.N??8),data=JSON.parse(readFileSync(process.argv[2],'utf8')),out=[];
 for(const year of process.argv[3].split(',').map(Number))for(const id of (process.env.STYLES??'study,duel,explore,social,grey,dark,story,all').split(','))for(const shape of (process.env.BUILD??'kampania').split(','))for(const [how,policy] of [['ekspert',thinking],['przeciętny',habit],['jeden czar',one],['dwa czary',two]]){
  if(process.env.HOW&&!process.env.HOW.split(',').includes(how))continue;
  const boss=process.env.BOSS;for(let round=0;round<(boss?1:4);round++){
   const t={mana:0,moves:{},win:0,turns:0,left:0,threat:0,taken:0,idle:0,all:0,seen:{},n:0};
   for(const run of data.filter(d=>d.id===id)){const base=structuredClone(run.years[year-1]?.february);if(!base)continue;build(base,shape);const enemy=boss??roundsOf(base)[round].enemy;
    for(let i=0;i<N;i++){let p={...structuredClone(base),combat:null,location:'court',time:base.time+i,hp:maxHP(base),mana:maxMana(base)},turns=0;beginCombat(p,enemy,'audyt');p.combat.max=p.combat.hp=Math.round(p.combat.hp*(1+.1*round));t.n++;const used=new Set();
     while(p.combat&&turns<80){const c=p.combat,m=policy(p),hits=!['guard','counter','mend'].includes(c.intent),power=hits?incoming(p):0,q=battle(p,m);used.add(m);turns++;const log=q.combat?.log??[],fresh=log.slice(0,Math.max(0,log.length-(c.log.length>=10?0:c.log.length)));t.moves[c.intent]=(t.moves[c.intent]??0)+1;if(hits){t.all++;t.threat+=power}
      const text=q.combat?q.combat.log.slice(0,8):[];const cut=text.findIndex((x,j)=>x===c.log[0]&&j>0);const mine=cut<0?text:text.slice(0,cut);const hit=mine.map(x=>/^Przeciwnik zadaje (\d+)/.exec(x)?.[1]).find(x=>x!==undefined);if(hit)t.taken+=+hit;if(hits&&q.combat&&!(+hit>0))t.idle++;p=q}
     const lost=p.journal.slice(0,2).some(x=>/^(Porażka|Kolana uginają)/.test(x));if(!p.combat&&!lost){t.win++;t.left+=p.hp/maxHP(p)}t.turns+=turns;t.mana+=p.mana/maxMana(p);for(const u of used)t.seen[u]=(t.seen[u]??0)+1}
    t.enemy=enemy}
   if(!t.n)continue;out.push({year,id,shape,how,round,enemy:t.enemy,win:t.win/t.n,turns:t.turns/t.n,mana:t.mana/t.n,moves:t.moves,left:t.win?t.left/t.win:0,hitRate:1-t.idle/t.all,power:t.threat/t.all,through:t.taken/t.threat,used:Object.fromEntries(Object.entries(t.seen).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>[k,+(v/t.n).toFixed(2)]))});
  }}
 console.log(JSON.stringify(out));
}finally{await server.close()}
