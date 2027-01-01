import {describe,it,expect} from 'vitest';
import golden from '../tests/fixtures/duels-1.5.0.json';
import {act,validateSave,type Player} from './engine';
import {battle,beginCombat,focusNeed,spellCost,tired,moveBlocked,usableSpells,type BattleAction,type Combat} from './combat';
import {ENEMIES,ENEMY_IDS,type EnemyId} from './enemies';
import {SPELLS,type SpellId} from './data';
import {habit,isAttack,lessons,PLAN_TURNS} from './duelAdapt';
import {STYLE_IDS,rivalOf} from './duelStyles';
import {ROUNDS,roundsOf} from './tournament';
import {hash} from './hash';
import {fight,makeBuild,thinking} from './combatSim';
import {reviewOf,validateDuel} from './duelReview';
const plain=(x:unknown)=>JSON.parse(JSON.stringify(x));
describe('1.6 walki rozpoczęte w 1.5.0',()=>{
 it.each(golden.map(g=>[g.enemy,g] as const))('%s kończy się dokładnie jak dawniej',(_,g)=>{
  let p=plain(g.start) as Player;expect(validateSave(p)).toBe(true);
  g.moves.forEach((m,i)=>{p=battle(p,m as BattleAction);expect([p.hp,p.mana,p.combat?.hp??0,p.combat?.intent??''].join(' ')).toBe(g.track[i]);expect(validateSave(plain(p))).toBe(true)});
  expect(p.location).toBe(g.location);expect(p.journal[0]).toBe(g.journal);expect(p.duel).toBeUndefined();
 });
});
describe('1.6 analiza po pojedynku',()=>{
 const end=(enemy:'cato'|'moody')=>{let p=makeBuild(enemy==='cato'?'duelist':'none',3);beginCombat(p,enemy);while(p.combat)p=battle(p,enemy==='cato'?thinking(p):'spark'===p.combat.lastMove?'focus':'spark');return p};
 it('opisuje wygraną i przegraną, przechodzi walidację i zamyka się bez śladu',()=>{
  const w=end('cato'),l=end('moody');expect(w.duel?.end).toBe('won');expect(l.duel?.end).toBe('lost');
  for(const p of [w,l]){expect(validateSave(plain(p))).toBe(true);const r=reviewOf(p.duel!);expect(r.good.length).toBeLessThanOrEqual(2);const q=act(p,'duel:close');expect(q.duel).toBeUndefined();expect({...q,duel:p.duel}).toEqual(p);expect(act(q,'duel:close')).toBe(q)}
  expect(reviewOf(w.duel!).cause).toBeNull();expect(reviewOf(l.duel!).cause).not.toBeNull();expect(reviewOf(l.duel!).tip).not.toBeNull();
 });
 it('poddany pojedynek też ma analizę, a uszkodzona jest odrzucana',()=>{
  const p=makeBuild('none',1);beginCombat(p,'cato');const q=battle(p,'flee');expect(q.duel?.end).toBe('left');
  for(const bad of [null,{},{...q.duel,kind:'smok'},{...q.duel,tally:{n:{fake:1}}},{...q.duel,tally:{n:{block:-1}}},{...q.duel,turns:1.5}])expect(validateDuel(bad)).toBe(false);
 });
 it('analiza zajmuje mniej niż 2 KB',()=>{let big=0;for(let i=0;i<20;i++){let p=makeBuild('scholar',i);beginCombat(p,'echo');while(p.combat&&p.combat.turn<80)p=battle(p,thinking(p));big=Math.max(big,JSON.stringify(p.duel??'').length)}expect(big).toBeLessThan(2000);expect(fight(makeBuild('none',1),'cato',thinking).stalled).toBe(false)});
});

const all=Object.keys(SPELLS) as SpellId[],big={hp:400,max:400};
const ready=(enemy:EnemyId,set:Partial<Combat>={}):Player=>{const p=makeBuild('none',1);p.spells=Object.fromEntries(all.map(k=>[k,40]));beginCombat(p,enemy);Object.assign(p.combat!,{hidden:false,...set});return p};
/** Gracz losowy, ale powtarzalny: sprawdza zasady, a nie taktykę. */
const random=(p:Player,seed:number):BattleAction=>{const m=[...usableSpells(p),'focus','dodge','step'].filter(k=>k!=='veil'&&moveBlocked(p,k as BattleAction)===null) as BattleAction[];return m[hash(seed+'|'+p.combat!.turn)%m.length]};
describe('1.6 style',()=>{
 it('każdy rywal z turnieju ma styl, znak i własną zapowiedź',()=>{const seen=new Set<string>();for(const e of ENEMY_IDS){const r=rivalOf(ready(e),ready(e).combat!);if(ENEMIES[e].tier===3){expect(r).toBeNull();continue}expect(r,e).not.toBeNull();expect(r!.sign.length).toBeGreaterThan(10);seen.add(r!.style);if(ENEMIES[e].tier===1&&e!=='armour')expect(r!.tell,e).toBeTruthy()}expect([...seen].sort()).toEqual([...STYLE_IDS].sort())});
 it('w żadnym roku cztery rundy nie są grane jednym stylem',()=>{expect(new Set(ROUNDS.map(r=>rivalOf(ready(r.enemy),ready(r.enemy).combat!)!.style)).size).toBeGreaterThanOrEqual(3);expect(roundsOf(ready('duel'))).toBe(ROUNDS)});
});
describe('1.6 adaptacja',()=>{
 it('każdy nawyk daje własny plan',()=>{
  const plan=(e:EnemyId,trail:BattleAction[])=>habit(ready(e,{trail}).combat!)?.id;
  expect(plan('cedric',['ward','spark','ward','flame','ward'])).toBe('breach');expect(plan('cedric',['dodge','spark','dodge','flame','dodge'])).toBe('sweep');expect(plan('cedric',['focus','spark','focus','flame','focus'])).toBe('press');
  expect(plan('hermione',['spark','flame','spark'])).toBe('ready');expect(plan('cedric',['spark','flame','spark'])).toBeUndefined();expect(plan('cedric',['spark','depulso','reducto','expulso'])).toBe('ward');expect(plan('cedric',['spark','flame','glacius','diffindo','avis'])).toBe('riposte');
  expect(plan('hermione',['ward','spark','focus','dodge'])).toBeUndefined();
 });
 it('istota bez rozumu nie uczy się, a w pierwszym roku rywal uczy się najwyżej raz',()=>{for(const e of ['armour','snare','books','cato','voldemort','sentinel'] as const)expect(lessons(ready(e),ready(e).combat!)).toBe(0);for(const r of ROUNDS)expect(lessons(ready(r.enemy),ready(r.enemy).combat!)).toBeLessThanOrEqual(1)});
 it('zapowiedź jest zawsze przed skutkiem, żaden ruch nie jest zerowany i każda walka się kończy',()=>{
  let plans=0;for(const e of ENEMY_IDS)for(let i=0;i<30;i++){let p=ready(e,{seed:i*7919});
   while(p.combat&&p.combat.turn<120){const c=p.combat,m=random(p,i),q=battle(p,m),d=q.combat;expect(q).not.toBe(p);if(!d){p=q;break}
    if(d.plan&&!c.plan){plans++;expect(d.log[0]).toMatch(/Widzi|Zna już|Spodziewa/);expect(d.plan.left).toBe(PLAN_TURNS)}
    if(!d.plan&&!c.plan)expect(d.tally!.n.plan??0).toBe(c.tally!.n.plan??0);
    if(isAttack(m)&&e!=='sentinel'&&!d.log.slice(0,8).some(x=>x.includes('pancerz')||x.includes('zdrowia')))expect(d.hp).toBeLessThan(c.hp);
    if(d.intent==='rest')expect(d.foe!.open).toBe(1);p=q}
   expect(p.combat).toBeNull()}
  expect(plans).toBeGreaterThan(100);
 },20_000);
 it('ponowne wczytanie w każdej turze daje ten sam przebieg',()=>{for(const e of ['hermione','dumbledore','tonks','mirror'] as const){let a=ready(e),b=structuredClone(a);for(let i=0;i<40&&a.combat;i++){const m=random(a,3);a=battle(a,m);b=battle(plain(b) as Player,m);expect(validateSave(plain(b))).toBe(true);expect({...plain(b),updated:0}).toEqual({...plain(a),updated:0})}}});
 it('plan osłabia, ale najwyżej do 60%, i nie łączy się z powtórką',()=>{
  const hit=(set:Partial<Combat>)=>400-battle(ready('hermione',{...big,intent:'strike',...set}),'glacius').combat!.hp,base=hit({}),plan=hit({plan:{id:'ready',of:'glacius',left:2}}),same=hit({history:['glacius']}),both=hit({history:['glacius'],plan:{id:'ready',of:'glacius',left:2}});
  expect(plan).toBeLessThan(base);expect(plan).toBeGreaterThanOrEqual(Math.floor(base*.6));expect(both).toBe(same);
 });
 it('osłona zatrzymująca impuls odsłania rywala, a proste zaklęcie korzysta z tego najwięcej',()=>{
  const p=ready('cato',{...big,intent:'charge',power:0});p.attrs.control=20;expect(battle(p,'ward').combat!.foe!.open).toBe(1);
  const gain=(k:SpellId)=>{const f=(open:boolean)=>400-battle(ready('cedric',{...big,focus:2,intent:'strike',foe:open?{open:1}:{}}),k).combat!.hp;return f(true)/f(false)};expect(gain('diffindo')).toBeGreaterThan(gain('bombarda'));
 });
 it('odrzuca uszkodzone nowe pola',()=>{for(const bad of [{plan:{id:'x',left:1}},{plan:{id:'ready',left:2}},{plan:{id:'breach',left:9}},{breath:99},{trail:['x']},{trail:Array(7).fill('ward')},{rules:3},{wait:-1}])expect(validateSave({...ready('cato'),combat:{...ready('cato').combat,...bad}})).toBe(false)});
});
describe('1.6 koncentracja',()=>{
 it('proste i obronne zaklęcia nie wymagają koncentracji, mocne tak',()=>{const p=ready('cedric');for(const k of all)if(SPELLS[k].category!=='Magia zakazana'&&(SPELLS[k].cost<9||!isAttack(k)))expect(focusNeed(p,k),k).toBe(0);expect(focusNeed(p,'bombarda')).toBe(1);expect(focusNeed(p,'baubillious')).toBe(2);
  p.spells.bombarda=75;p.spells.baubillious=75;expect(focusNeed(p,'bombarda')).toBe(0);expect(focusNeed(p,'baubillious')).toBe(1);p.path={talents:['first-move','riposte','rhythm']};expect(focusNeed(p,'baubillious')).toBe(1);p.spells.baubillious=40;expect(focusNeed(p,'baubillious')).toBe(1)});
 it('brak koncentracji osłabia czar do 75%, ale go nie blokuje',()=>{const f=(focus:number)=>battle(ready('cedric',{...big,focus,intent:'strike'}),'bombarda').combat!;expect(f(0).hp).toBeGreaterThan(f(1).hp);expect(400-f(0).hp).toBeGreaterThanOrEqual(Math.floor((400-f(1).hp)*.75)-1);expect(f(1).tally!.n.thin).toBeUndefined();expect(f(0).tally!.n.thin).toBe(1)});
 it('trzecie mocne zaklęcie z rzędu męczy, a stara walka nie zna tej zasady',()=>{const p=ready('cedric',{trail:['bombarda','spark','expulso']});expect(tired(p)).toBe(true);expect(spellCost(p,'bombarda')).toBe(SPELLS.bombarda.cost+2);expect(spellCost(p,'spark')).toBe(SPELLS.spark.cost);delete p.combat!.rules;expect(tired(p)).toBe(false);expect(focusNeed(p,'bombarda')).toBe(0)});
 it('gracz ma ruch w każdej sytuacji, także bez energii i ze zmęczeniem',()=>{const p={...ready('moody',{trail:['bombarda','expulso'],focus:0}),mana:0};expect(moveBlocked(p,'focus')).toBeNull();expect(battle(p,'focus')).not.toBe(p)});
});
describe('1.6 bossowie',()=>{
 it('Strażnik i Voldemort walczą na dawnych zasadach, ale zostawiają analizę',()=>{for(const e of ['sentinel','voldemort'] as const){let p=ready(e);const old=golden.find(g=>g.enemy===e)!.start as unknown as Player,level=structuredClone(old);level.combat=null;beginCombat(level,e);expect(level.combat!.max).toBe(old.combat!.max);expect(p.combat!.rules).toBeUndefined();expect(focusNeed(p,'baubillious')).toBe(0);while(p.combat)p=battle(p,random(p,1));expect(p.duel?.kind).toBe(e)}});
});
describe('1.6 synergie',()=>{
 const hit=(k:SpellId,foe:object,set:Partial<Combat>={})=>{const c=battle(ready('cedric',{...big,intent:'strike',foe,...set}),k).combat!;return {hp:400-c.hp,foe:c.foe!,c}};
 it('każde nowe połączenie działa i jest liczone w analizie',()=>{
  expect(hit('diffindo',{slow:2}).hp).toBe(hit('diffindo',{}).hp+4);expect(hit('ventus',{burn:2}).hp).toBe(hit('ventus',{}).hp+4+3);
  const cold=hit('ventus',{wet:2});expect(cold.foe.slow).toBeGreaterThan(0);expect(cold.foe.wet).toBeUndefined();
  const a=hit('accio',{disarm:1});expect(a.foe.disarm).toBe(1);expect(hit('accio',{disarm:1},{once:['wand']}).foe.disarm).toBeUndefined();
  const f=hit('dispel',{},{plan:{id:'breach',left:3}});expect(f.c.plan!.left).toBe(1);for(const x of [cold,a,f])expect(x.c.tally!.n.synergy).toBeGreaterThan(0);
 });
 it('żadne dwa zaklęcia na przemian nie pokonują rywali późnych lat',()=>{
  const pairs:[SpellId,SpellId][]=[['impede','diffindo'],['aguamenti','ventus'],['aguamenti','baubillious'],['flame','ventus'],['bind','accio'],['avis','oppugno']];
  for(const pair of pairs){let wins=0,n=0;for(const e of ['lupin','malfoy','snape','moody','mirror'] as const)for(let i=0;i<4;i++){n++;wins+=+fight(Object.assign(makeBuild('duelist',i),{spells:Object.fromEntries(all.map(k=>[k,60]))}),e,p=>{const k=pair[(p.combat!.turn-1)%2];return moveBlocked(p,k)===null?k:'focus'}).win}expect(wins/n,pair.join()).toBeLessThan(.5)}
 });
});
