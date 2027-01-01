/** Symulator do strojenia walki. Używany przez testy i `npm run sim`, nie trafia do buildu gry. */
import {act,createPlayer,maxHP,maxMana,type Player} from './engine';
import {battle,beginCombat,moveBlocked,usableSpells,MOVES,type BattleAction} from './combat';
import {ENEMIES,ENEMY_IDS,type EnemyId} from './enemies';
import type {Attribute,SpellId} from './data';
import type {SpecId} from './specializations';
import type {TalentId} from './talents';
export type Build={attrs:Partial<Record<Attribute,number>>;spells:readonly SpellId[];talents:readonly TalentId[]};
const BASE:readonly SpellId[]=['spark','ward','dispel','bind'];
/** Postacie z końca pierwszego semestru: 10 punktów atrybutów z poziomów i 7 punktów talentów. */
export const BUILDS:Record<SpecId|'none',Build>={
 none:{attrs:{power:5,control:5,resolve:5,mind:4,perception:4},spells:['flame','mend'],talents:[]},
 duelist:{attrs:{power:7,control:4,perception:5,resolve:4},spells:['flame','tickle','petrify','reducto'],talents:['first-move','riposte','rhythm','initiative']},
 defender:{attrs:{resolve:7,control:6,power:4},spells:['impede','mend','flame'],talents:['bulwark','steady-guard','reflect','unbroken']},
 healer:{attrs:{empathy:7,resolve:5,control:5},spells:['mend','aguamenti','flame','glacius'],talents:['soothing','cleanse','field-medic','lifegift']},
 transmuter:{attrs:{control:7,power:4,resolve:4,perception:4},spells:['levitate','repair','glacius','aguamenti','diffindo'],talents:['matter-sense','animate','barrier','grand-change']},
 scholar:{attrs:{mind:7,control:5,power:4,perception:4},spells:['silence','confundo','flagrate','flame'],talents:['insight','quick-notes','lecturer','synthesis']},
 dark:{attrs:{power:7,resolve:5,control:4,mind:4},spells:['veil','flame','confundo','silence'],talents:['menace','blood-price','drain','dread']}
};
export function makeBuild(id:SpecId|'none',seed:number):Player{
 const b=BUILDS[id],p=act(createPlayer({name:'Sim '+seed,portrait:0,house:'sol',origin:'ordinary',wand:'ash',trait:'mind'}),'welcome');
 p.level=5;for(const k of Object.keys(p.attrs) as Attribute[])p.attrs[k]=b.attrs[k]??3;
 p.spells={light:0};for(const k of [...BASE,...b.spells])p.spells[k]=40;p.spells.riddikulus=20;p.path={talents:[...b.talents]};p.time=seed;p.hp=maxHP(p);p.mana=maxMana(p);return p;
}
/** Przegrana odsyła do komnaty, a w finale zostawia na miejscu, więc rozpoznaje się ją po wpisie w dzienniku. */
const lost=(before:Player,q:Player)=>q.journal.slice(0,Math.max(0,q.journal.indexOf(before.journal[0]))).some(x=>/^(Porażka\.|Kolana uginają)/.test(x));
/** Rozsądny gracz: porównuje skutek każdego ruchu w bieżącej turze. Nie zna następnych zamiarów. */
export function thinking(p:Player):BattleAction{
 const c=p.combat!,moves=[...usableSpells(p),...MOVES.filter(m=>m!=='flee')].filter(m=>moveBlocked(p,m)===null);let best:BattleAction='focus',top=-Infinity;
 for(const m of moves){
  const q=battle(p,m),d=q.combat;let score:number;
  if(!d)score=lost(p,q)?-1000:1000;
  else{const danger=q.hp<maxHP(q)*.4?2:1;const push=1.2+c.turn*.06;score=((c.hp-d.hp)+((c.shell??0)-(d.shell??0)))*push+(q.hp-p.hp)*danger+(q.mana-p.mana)*(q.mana<8?.55:.25)+((d.focus??0)-(c.focus??0))*1.5
   +(Object.keys(d.foe??{}).filter(s=>s!=='steady'&&s!=='wet').length)*2+(d.foe?.wet&&p.spells.glacius!==undefined?3:0)-Object.keys(d.me??{}).filter(s=>s!=='steady').length*2+(d.dread?5:0)+(ENEMIES[d.kind].melee&&d.far?2:0)}
  if(score>top){top=score;best=m}
 }return best;
}
/** Gracz powtarzający jedno zaklęcie, z odpoczynkiem dopiero przy braku energii. */
export const spam=(k:SpellId)=>(p:Player):BattleAction=>moveBlocked(p,k)===null?k:'focus';
export type Result={win:boolean;turns:number;hp:number;stalled:boolean};
export function fight(p:Player,enemy:EnemyId,policy:(p:Player)=>BattleAction,limit=80):Result{
 let q=structuredClone(p),turns=0,beaten=false;beginCombat(q,enemy);while(q.combat&&turns<limit){const n=battle(q,policy(q));if(n===q)throw Error('Zablokowany ruch');if(!n.combat)beaten=lost(q,n);q=n;turns++}
 return {win:!q.combat&&!beaten,turns,hp:q.hp/maxHP(q),stalled:!!q.combat};
}
export function series(id:SpecId|'none',enemy:EnemyId,policy:(p:Player)=>BattleAction,n:number){
 let wins=0,turns=0,hp=0,stalled=0;for(let i=0;i<n;i++){const r=fight(makeBuild(id,i),enemy,policy);wins+=+r.win;turns+=r.turns;hp+=r.win?r.hp:0;stalled+=+r.stalled}
 return {win:wins/n,turns:turns/n,hp:wins?hp/wins:0,stalled:stalled/n};
}
export function table(n=60){
 const ids=Object.keys(BUILDS) as (SpecId|'none')[],pct=(x:number)=>Math.round(x*100)+'%';
 const head='| Postać | '+ENEMY_IDS.map(e=>ENEMIES[e].name).join(' | ')+' |\n|'+' --- |'.repeat(ENEMY_IDS.length+1);
 return head+'\n'+ids.map(b=>'| '+b+' | '+ENEMY_IDS.map(e=>{const r=series(b,e,thinking,n);return pct(r.win)+' / '+r.turns.toFixed(0)+' / '+pct(r.hp)}).join(' | ')+' |').join('\n');
}
