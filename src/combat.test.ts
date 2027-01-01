import {describe,it,expect} from 'vitest';
import {castSpell} from './testTools';
import {act,createPlayer,maxHP,maxMana,move,validateSave,type Player} from './engine';
import {adapted,battle,beginCombat,incoming,moveBlocked,sentinelPhase,startCombat,momentum,type BattleAction,type Combat} from './combat';
import {CONTROL,STATUS_IDS,applyStatus,tick,type Statuses} from './combatEffects';
import {ENEMIES,ENEMY_IDS,INTENTS,type EnemyId} from './enemies';
import {chooseIntent,forbidden} from './enemyAI';
import {ENCOUNTERS,ENCOUNTER_IDS,TRAINING,encounterBlocked,encounterOf} from './encounters';
import {RULES,studyBlocked,studyPath,studyPlace} from './spellcraft';
import {DAY,WEEK} from './calendar';
import {HOUSES,SPELLS,type House,type SpellId} from './data';
import {BUILDS,makeBuild,series,spam,thinking,fight} from './combatSim';
import {emptySchool} from './education';
const all=Object.keys(SPELLS) as SpellId[];
const ready=(enemy:EnemyId='cato',set:Partial<Combat>={}):Player=>{const p=makeBuild('none',1);p.spells=Object.fromEntries(all.map(k=>[k,40]));beginCombat(p,enemy);Object.assign(p.combat!,{hidden:false,...set});return p};
const after=(p:Player,...m:BattleAction[])=>m.reduce((q,a)=>{expect(moveBlocked(q,a)).toBeNull();return battle(q,a)},p);
const big={hp:500,max:500};

describe('0.4 zaklęcia',()=>{
 it('jest co najmniej 24 zaklęć, każde z kompletnym opisem',()=>{expect(all.length).toBeGreaterThanOrEqual(24);for(const k of all){const s=SPELLS[k];for(const t of [s.name,s.desc,studyPath(k),s.counter,s.links])expect(t.length).toBeGreaterThan(3);expect(s.cost).toBeGreaterThan(0)}});
 it.each(all.filter(k=>SPELLS[k].combat))('%s zmienia stan walki',k=>{const p=ready(k==='riddikulus'?'boggart':'shadow',{...big,intent:'strike'});if(k==='mend')p.hp=10;const q=battle(p,k),f=battle(p,'focus');expect(q).not.toBe(p);expect(q.spells[k]).toBe(46);
  const mark=(x:Player)=>[x.hp,x.combat!.hp,JSON.stringify(x.combat!.foe),x.combat!.far].join();expect(mark(q)).not.toBe(mark(f))});
 it('nie odblokowuje silnych czarów początkującemu',()=>{let p=act(createPlayer({name:'A',portrait:0,house:'sol',origin:'ordinary',wand:'ash',trait:'mind'}),'welcome');for(const k of all){if(k==='light')continue;p=move(p,studyPlace(k));expect(studyBlocked(p,k)).toMatch(/Wymaga|(drugiego|trzeciego|czwartego|piątego|szóstego|siódmego) roku|nie jest dostępne/);expect(act(p,'spell:'+k)).toBe(p)}});
 it('nauka czaru jest jednorazowa, a każde ćwiczenia kosztują porę dnia',()=>{const p=makeBuild('none',4);p.location='classroom';const s=p.school=emptySchool();s.subjects.charms={knowledge:60,practice:60,lessons:3,studies:0,drills:0};s.subjects.charms.knowledge=60;p.spells.levitate=40;p.time=5*WEEK;let q=p;for(let i=0;i<RULES.accio.sessions;i++){const n=castSpell({...q,mana:20},'accio');expect(n.time).toBe(q.time+1);expect(n.spells.accio).toBeUndefined();if(i<RULES.accio.sessions-1)expect(act(n,'spell:accio')).toBe(n);q=i<RULES.accio.sessions-1?{...n,time:n.time+DAY}:n}q=castSpell(q,'accio');expect(q.spells.accio).toBe(0);expect(act(q,'spell:accio')).toBe(q)});
 it('interakcje: woda i mróz, mróz i Reducto, ogień i woda',()=>{
  const wet=after(ready('cato',big),'aguamenti');expect(wet.combat!.foe!.wet).toBeGreaterThan(0);const ice=after(wet,'glacius');expect(ice.combat!.foe!.root).toBeGreaterThan(0);expect(after(ready('cato',big),'glacius').combat!.foe!.root).toBeUndefined();
  const hit=(p:Player,k:BattleAction)=>p.combat!.hp-battle({...p,mana:40},k).combat!.hp;ice.combat!.intent='strike';const plain=structuredClone(ice);plain.combat!.foe={};expect(hit(ice,'reducto')).toBe(hit(plain,'reducto')+5);
  const fire=after(ready('cato',{...big,intent:'strike'}),'flame');expect(fire.combat!.foe!.burn).toBeGreaterThan(0);expect(battle(fire,'aguamenti').combat!.foe!.burn).toBeUndefined();expect(battle(wet,'flame').combat!.foe!.burn).toBeUndefined();
 });
});
describe('0.4 efekty statusowe',()=>{
 it('osiem efektów działa na przeciwnika i na gracza',()=>{
  const base=incoming(ready('cato',{intent:'strike'}));for(const s of ['stun','root','disarm','confuse','slow'] as const)expect(incoming(ready('cato',{intent:'strike',foe:{[s]:2}}))).toBeLessThan(base);
  for(const s of ['silence','unfocus'] as const){expect(forbidden(ready('cato',{foe:{[s]:2}}).combat!,'charge')).toBe(true)}
  expect(battle(ready('cato',{...big,intent:'strike',foe:{burn:2}}),'focus').combat!.hp).toBe(497);
  const me=(m:Statuses)=>ready('cato',{me:m});expect(moveBlocked(me({stun:1}),'spark')).not.toBeNull();expect(moveBlocked(me({stun:1}),'ward')).toBeNull();expect(moveBlocked(me({root:1}),'dodge')).not.toBeNull();expect(moveBlocked(me({slow:1}),'dodge')).not.toBeNull();expect(moveBlocked(me({silence:1}),'reducto')).not.toBeNull();expect(moveBlocked(me({silence:1}),'spark')).toBeNull();
  const dmg=(m:Statuses)=>{const p=ready('cato',{...big,intent:'strike',me:m});return 500-battle(p,'spark').combat!.hp};expect(dmg({disarm:2})).toBeLessThan(dmg({}));expect(battle(me({unfocus:2}),'spark').mana).toBe(battle(me({}),'spark').mana-2);expect(battle({...me({burn:2}),hp:30},'ward').hp).toBeLessThan(battle({...me({}),hp:30},'ward').hp);
 });
 it('gracz ma ruch w każdym możliwym stanie',()=>{for(const s of STATUS_IDS){const p={...ready('cato',{me:{[s]:2}}),mana:0};expect(moveBlocked(p,'focus')).toBeNull();expect(battle(p,'focus')).not.toBe(p)}});
 it('kontrola nie nakłada się i zostawia opanowanie',()=>{const m:Statuses={};expect(applyStatus(m,'stun',1)).toBe(true);expect(applyStatus(m,'root',2)).toBe(false);tick(m);expect(m.stun).toBeUndefined();expect(m.steady).toBe(2);expect(applyStatus(m,'silence',2)).toBe(false);tick(m);tick(m);expect(applyStatus(m,'silence',2)).toBe(true)});
 it('żadna sekwencja kontroli nie blokuje przeciwnika bez końca',()=>{
  const ctl:SpellId[]=['petrify','bind','silence','confundo','tickle','glacius','aguamenti'];let p=ready('cato',{hp:5000,max:5000}),free=0;
  for(let i=0;i<60;i++){p={...p,mana:40,hp:50};p.combat!.hp=5000;const m=ctl.find(k=>moveBlocked(p,k)===null&&!CONTROL.some(s=>p.combat!.foe![s]))??ctl[i%ctl.length];p=battle(p,m);if(!CONTROL.some(s=>p.combat!.foe![s]))free++}
  expect(free).toBeGreaterThan(20);
 });
});
describe('0.4 mechanika starcia',()=>{
 it('unik, dystans i koncentracja działają i mają ograniczenia',()=>{
  const p=ready('cato',{intent:'strike',...big});expect(battle(p,'dodge').hp).toBe(p.hp);expect(battle(p,'dodge').combat!.focus).toBe(p.combat!.focus!+1);expect(moveBlocked(battle(p,'dodge'),'dodge')).toContain('z rzędu');
  const c=ready('cato',{intent:'charge',...big});expect(battle(c,'dodge').hp).toBeLessThan(c.hp);
  const spider=ready('acromantula',{intent:'strike',far:false,...big});expect(battle(spider,'step').hp).toBe(spider.hp);expect(battle(spider,'step').combat!.intent).toBe('close');
  const full=ready('cato',{focus:3,intent:'strike',...big}),low=ready('cato',{focus:0,intent:'strike',...big}),q=battle(full,'spark');expect(500-q.combat!.hp).toBeGreaterThan(500-battle(low,'spark').combat!.hp);expect(q.combat!.focus).toBe(0);
 });
 it('inicjatywa zależy od percepcji i kontroli',()=>{const slow=makeBuild('none',1);slow.attrs.perception=1;slow.attrs.control=1;beginCombat(slow,'cato');expect(slow.combat!.hidden).toBe(true);const fast=makeBuild('none',1);fast.attrs.perception=9;beginCombat(fast,'cato');expect(fast.combat!.hidden).toBe(false);expect(fast.combat!.focus).toBe(1)});
 it('kontrzaklęcie odbija ofensywę, ale nie skupienie',()=>{const p=ready('duel',{intent:'counter',...big});expect(battle(p,'spark').hp).toBeLessThan(p.hp);expect(battle(p,'focus').hp).toBe(p.hp)});
 it('bystry przeciwnik uczy się powtórzeń, prosty nie',()=>{const h={history:['spark','spark'] as SpellId[],intent:'strike' as const,...big};expect(adapted(ready('duel',h).combat!,'spark')).toBe(true);expect(adapted(ready('cato',h).combat!,'spark')).toBe(false);expect(battle(ready('duel',h),'spark').combat!.hp).toBeGreaterThan(battle(ready('duel',{...h,history:[]}),'spark').combat!.hp)});
 it('sama obrona nie trwa bez końca',()=>{expect(momentum(ready('cato',{turn:10}).combat!)).toBe(0);expect(momentum(ready('cato',{turn:30}).combat!)).toBeGreaterThan(8);const turtle=(p:Player):BattleAction=>moveBlocked(p,'dodge')===null?'dodge':moveBlocked(p,'ward')===null?'ward':'focus';for(const e of ENEMY_IDS)expect(fight(makeBuild('none',3),e,turtle,150).stalled).toBe(false)});
 it('ucieczka nie nagradza, a z bossem jest niemożliwa',()=>{const p=ready('snare');const q=battle(p,'flee');expect(q.combat).toBeNull();expect(q.xp).toBe(p.xp);expect(moveBlocked(ready('sentinel'),'flee')).not.toBeNull()});
 it('zapis w połowie walki wraca bez zmian i daje ten sam przebieg',()=>{let p=ready('echo');p=after(p,'spark','ward');const copy=JSON.parse(JSON.stringify(p)) as Player;expect(validateSave(copy)).toBe(true);expect({...battle(copy,'flame'),updated:0}).toEqual({...battle(p,'flame'),updated:0})});
 it('odrzuca uszkodzoną walkę',()=>{for(const bad of [{kind:'smok'},{intent:'x'},{foe:{fake:1}},{me:{stun:99}},{focus:9},{history:['x']}])expect(validateSave({...ready(),combat:{...ready().combat,...bad}})).toBe(false)});
});
describe('0.4 AI przeciwników',()=>{
 it('nie zna ruchu gracza: zamiar jest ustalony i jawny przed turą',()=>{for(const e of ENEMY_IDS){const p=ready(e,big),i=p.combat!.intent;expect(INTENTS).toContain(i);const q=battle(p,'ward');expect(battle(q,'focus').combat!.past![0]).toBe(q.combat!.intent)}});
 it('reaguje na osłabienie, energię i własne zdrowie',()=>{
  const count=(e:EnemyId,f:(p:Player)=>void,want:string[])=>{let n=0;for(let i=0;i<400;i++){const p=ready(e,{turn:i+1});p.combat!.seed=i;f(p);if(want.includes(chooseIntent(p,p.combat!,50)))n++}return n};
  expect(count('duel',p=>{p.mana=0},['charge'])).toBeGreaterThan(count('duel',p=>{p.mana=40},['charge']));expect(count('linnea',p=>{p.combat!.hp=5},['mend','guard'])).toBeGreaterThan(count('linnea',()=>{},['mend','guard']));expect(count('duel',p=>{p.combat!.history=['spark','spark']},['counter'])).toBeGreaterThan(count('duel',()=>{},['counter']));
 });
 it('przeciwnicy różnią się zachowaniem',()=>{const sig=new Set(ENEMY_IDS.map(e=>{const p=ready(e,{far:false});return Array.from({length:12},(_,i)=>{p.combat!.turn=i+2;return chooseIntent(p,p.combat!,50)[0]}).join('')+JSON.stringify(ENEMIES[e].weak)}));expect(sig.size).toBe(ENEMY_IDS.length);expect(ENEMY_IDS.length).toBeGreaterThanOrEqual(8)});
});
describe('0.4 boss',()=>{
 it('ma trzy oblicza i nie da się ich przeskoczyć',()=>{const p=ready('sentinel',{shell:0});p.combat!.hp=p.combat!.max;p.combat!.empowered=true;p.combat!.focus=3;const q=battle(p,'expulso');expect(sentinelPhase(q.combat!)).toBe(1);expect(q.combat!.hp).toBe(Math.round(q.combat!.max*2/3))});
 it('każde oblicze wymaga innej odpowiedzi',()=>{
  const s=ready('sentinel');expect(battle(s,'dispel').combat!.shell).toBeLessThan(battle(s,'spark').combat!.shell!);
  const mirror=ready('sentinel',{shell:0,intent:'guard'});mirror.combat!.hp=Math.round(mirror.combat!.max*2/3);mirror.combat!.history=['spark'];expect(battle(mirror,'spark').combat!.hp).toBe(mirror.combat!.hp);expect(battle(mirror,'diffindo').combat!.hp).toBeLessThan(mirror.combat!.hp);
  const end=ready('sentinel',{shell:0,intent:'strike',turn:3});end.combat!.hp=Math.round(end.combat!.max/3);const d=(k:SpellId)=>end.combat!.hp-(battle(end,k).combat?.hp??0);expect(d('glacius')).toBeGreaterThan(d('reducto'));expect(d('glacius')).toBeGreaterThan(d('flame'));
 });
 it('jednym zaklęciem nie da się go pokonać',()=>{for(const k of ['spark','flame','reducto','diffindo','dispel','expulso','veil'] as SpellId[]){let wins=0;for(let i=0;i<10;i++){const p=makeBuild('duelist',i);p.spells[k]=100;wins+=+fight(p,'sentinel',spam(k)).win}expect(wins,k).toBeLessThanOrEqual(1)}});
});
describe('0.4 spotkania',()=>{
 it.each(ENCOUNTER_IDS)('%s ma rozwiązania bez walki i nagradza raz',id=>{
  const e=encounterOf(id)!;expect(e.alternatives.length).toBeGreaterThanOrEqual(2);
  e.alternatives.forEach((_,i)=>{const p=makeBuild('healer',2);Object.assign(p,{stage:10,level:7,location:e.location,flags:['runes-read','enc:echo:won'].filter(f=>f!=='enc:'+id+':won'),spells:Object.fromEntries(all.map(k=>[k,50]))});p.attrs.mind=p.attrs.empathy=8;p.morals.honesty=8;p.rels.mira.trust=8;p.path={talents:['peacemaker']};p.school=emptySchool();for(const s of Object.values(p.school.subjects))Object.assign(s,{knowledge:90,practice:90,lessons:3});
   const q=act(p,'enc:'+id+':'+i);expect(encounterBlocked(p,'enc:'+id+':'+i)).toBeNull();expect(q.flags).toContain('enc:'+id+':peace');expect(act(q,'enc:'+id+':'+i)).toBe(q);expect(act(q,'enc:'+id+':fight')).toBe(q);
   const f=act(p,'enc:'+id+':fight');expect(f.combat?.kind).toBe(ENCOUNTERS[id].enemy);expect(move(f,'hall')).toBe(f)});
 });
 it('trening nagradza pierwsze zwycięstwo i niczego więcej',()=>{for(const e of TRAINING){let p=move(makeBuild('duelist',5),'court');const once=(q:Player)=>{q={...q,hp:40,mana:maxMana(q)};q=startCombat(move(q,'court'),e);while(q.combat)q=battle(q,thinking(q));return q};p=once(p);const total=p.level*1e4+p.xp,coins=p.coins;const q=once(p);expect(q.level*1e4+q.xp).toBe(total);expect(q.coins).toBe(coins)}});
});
describe('0.4 symulacje balansu',()=>{
 /** Rywale turnieju siódmego roku są dla kogoś, kto ma za sobą sześć lat nauki. Sprawdza ich year7.test.ts. */
 const SEVENTH:readonly EnemyId[]=['tonks','bill','moody','mirror'];
 /** Z tymi rywalami walczy się dopiero od czwartego roku, więc postać dostaje punkty cech z dwunastu dalszych poziomów, rozdane po równo, i sześć zaklęć z dwóch pierwszych lat. */
 const LATE:readonly EnemyId[]=['ron','luna','neville','lupin','percy','malfoy','mcgonagall','flitwick','hagrid','sprout','snape','dumbledore'];
 const grown=(b:keyof typeof BUILDS,e:EnemyId)=>{let win=0,stalled=0;for(let i=0;i<8;i++){const p=makeBuild(b,i);p.level=17;for(const k of Object.keys(p.attrs) as (keyof typeof p.attrs)[])p.attrs[k]+=4;for(const k of ['reducto','diffindo','glacius','aguamenti','depulso','impede'] as const)p.spells[k]=60;p.hp=maxHP(p);p.mana=maxMana(p);const r=fight(p,e,thinking);win+=+r.win/8;stalled+=+r.stalled}return {win,stalled}};
 it('każda specjalizacja radzi sobie z każdym zwykłym przeciwnikiem',()=>{const bad:string[]=[];for(const b of Object.keys(BUILDS) as (keyof typeof BUILDS)[])for(const e of ENEMY_IDS.filter(x=>ENEMIES[x].tier<3&&!SEVENTH.includes(x))){const r=LATE.includes(e)?grown(b,e):series(b,e,thinking,8);expect(r.stalled,b+' '+e).toBe(0);bad.push(...(r.win<.6?[b+' '+e+' '+r.win]:[]))}expect(bad).toEqual([])},30_000);
 it('powtarzanie jednego czaru nie pokonuje wszystkich',()=>{for(const k of ['spark','flame','reducto','levitate','veil','silence','petrify'] as SpellId[]){const b=k==='levitate'?'transmuter':k==='veil'?'dark':'duelist',list=ENEMY_IDS.filter(e=>k!=='veil'||ENEMIES[e].tier>1);const beaten=list.filter(e=>series(b,e,spam(k),6).win>.5);expect(beaten.length,k).toBeLessThan(list.length-1)}});
 it('nowicjusz z każdego domu może wygrać pierwszy pojedynek',()=>{for(const h of Object.keys(HOUSES) as House[]){let p=move(createPlayer({name:'N',portrait:0,house:h,origin:'ordinary',wand:'ash',trait:'power'}),'court');p=startCombat(p,'duel');while(p.combat)p=battle(p,thinking(p));expect(p.location).toBe('court')}});
});
