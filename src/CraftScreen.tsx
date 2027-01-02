/** Kociołek, kram, zbiór i plecak. Ekrany czytają stan i wysyłają akcje `craft:`; reguły są w craft.ts. */
import React from 'react';
import {ITEMS,WANDS,type Item} from './data';
import {personArt} from './art';
import {payOf,priceOf,GEAR,GEAR_IDS,INGREDIENTS,INGREDIENT_IDS,PHASES,POTION_IDS,POTIONS,RECIPES,SLOTS,craftBlocked,craftOf,doneOrders,gatherYield,gatherable,openOrders,phaseOf,potionCount,recipeGaps,stockOf,wears,type IngredientId,type PotionId,type Slot} from './craft';
import type {Order} from './orders';
import {ShopBag} from './ShopScreen';
import {Keepsakes} from './TravelScreen';
import {PEOPLE,type PersonId} from './people';
import {nameOf} from './social';
import type {Player} from './engine';
type Run=(a:string)=>void;
export const sykle=(n:number)=>{const d=n%10,h=n%100;return n+' '+(n===1?'sykl':d>=2&&d<=4&&(h<12||h>14)?'sykle':'sykli')};
function Act({title,desc,why,onClick}:{title:string;desc:string;why:string|null;onClick:()=>void}){return <button className="choice" disabled={why!==null} onClick={onClick}><span><b>{title}</b><small>{desc}</small>{why&&<small className="why">{why}</small>}</span><i>›</i></button>}
const needText=(p:Player,k:PotionId)=>(Object.entries(RECIPES[k].need) as [IngredientId,number][]).map(([i,n])=>INGREDIENTS[i].name.toLowerCase()+' '+stockOf(p,i)+'/'+n).join(', ');
/** Trwające warzenie zajmuje cały ekran, jak walka i lekcja. */
export function BrewScreen({p,run}:{p:Player;run:Run}){
 const b=craftOf(p).brew;if(!b)return null;const n=b.moves.length,f=phaseOf(n),q=RECIPES[b.recipe].quirk;
 return <><div className="eyebrow">KOCIOŁEK · {POTIONS[b.recipe].name.toUpperCase()}</div><ol className="stages three">{PHASES.map((x,i)=><li key={x.name} className={i<n?'done':i===n?'now':''} aria-current={i===n?'step':undefined}>{x.name}</li>)}</ol>
  <h2>{f.signs[b.signs[n]]}</h2>{wears(p,'lens')&&q.phase===n&&<p className="source">Lupa: {q.note}</p>}
  {Object.entries(f.moves).map(([k,title])=><button className="choice" key={k} onClick={()=>run('craft:move:'+k+':'+n)}><span><b>{title}</b></span><i>›</i></button>)}
  <Rules/><button className="secondary" onClick={()=>run('craft:drop')}>Wylej wywar</button><p className="fine">Składniki przepadną, a pora dnia minie.</p></>;
}
/** Zwykłe reguły są zawsze pod ręką. Wyjątku receptury trzeba nauczyć się z jej karty. */
const Rules=()=><details className="training"><summary>Notatki z lekcji</summary>{PHASES.map(f=><dl className="brew-rules" key={f.name}><dt>{f.name}</dt>{Object.entries(f.rule).map(([s,m])=><dd key={s}>{(f.signs as Record<string,string>)[s]} <b>{(f.moves as Record<string,string>)[m]}.</b></dd>)}</dl>)}<p className="fine">Każda receptura ma jeden wyjątek. Przeczytaj go, zanim zapalisz ogień.</p></details>;
function Cauldron({p,run}:{p:Player;run:Run}){
 const known=POTION_IDS.filter(k=>!recipeGaps(p,k).length),later=POTION_IDS.filter(k=>recipeGaps(p,k).length);
 return <details className="training craft"><summary>Kociołek ({known.length} z {POTION_IDS.length} receptur)</summary>
  {known.map(k=><div className="recipe" key={k}><p className="source">Wyjątek: {RECIPES[k].quirk.note}</p><Act title={'Uwarz: '+POTIONS[k].name} desc={needText(p,k)+' · 1 pora · masz '+potionCount(p,k)} why={craftBlocked(p,'craft:brew:'+k)} onClick={()=>run('craft:brew:'+k)}/></div>)}
  {later.length>0&&<><h4>Jeszcze nieznane</h4>{later.map(k=><p className="fine left" key={k}><b>{POTIONS[k].name}</b>: {recipeGaps(p,k).join(', ')}</p>)}</>}<Rules/></details>;
}
function OrderCard({p,o,run}:{p:Player;o:Order;run:Run}){
 const why=craftBlocked(p,'craft:order:'+o.id+':paid'),what=POTIONS[o.potion].name+(o.n>1?' ×'+o.n:'');
 return <details className="school-event quest"><summary className="quest-head"><img src={personArt(o.who as PersonId)} alt={'Portret: '+(PEOPLE[o.who as PersonId]??nameOf(o.who))} loading="lazy"/><span><small className="eyebrow">ZAMÓWIENIE</small><b>{o.title}</b><small>{what} · masz {potionCount(p,o.potion)}</small></span><i>›</i></summary><p>{o.text}</p>
  <Act title={'Sprzedaj za '+sykle(payOf(p,o.pay))} desc={'Oddajesz: '+what} why={why} onClick={()=>run('craft:order:'+o.id+':paid')}/><Act title={o.gift.label} desc="Bez zapłaty" why={why} onClick={()=>run('craft:order:'+o.id+':gift')}/></details>;
}
function Stall({p,run}:{p:Player;run:Run}){
 const orders=openOrders(p) as readonly Order[];
 return <>{orders.length>0&&<details className="training more-quests"><summary>Zamówienia na eliksiry ({orders.length})</summary>{orders.map(o=><OrderCard key={o.id} p={p} o={o} run={run}/>)}</details>}
  <details className="training craft"><summary>Kram w Wielkiej Sali</summary><Act title="Napój regeneracyjny" desc={'12 sykli · masz '+potionCount(p,'tonic')} why={p.coins<12?'Wymaga 12 sykli.':null} onClick={()=>run('buy-tonic')}/>
   <h4>Wyposażenie</h4>{GEAR_IDS.map(g=><Act key={g} title={GEAR[g].name} desc={GEAR[g].desc+' '+SLOTS[GEAR[g].slot]+' · '+sykle(priceOf(p,GEAR[g].price))} why={craftBlocked(p,'craft:gear:'+g)} onClick={()=>run('craft:gear:'+g)}/>)}
   <h4>Składniki</h4>{INGREDIENT_IDS.map(k=><Act key={k} title={INGREDIENTS[k].name} desc={sykle(priceOf(p,INGREDIENTS[k].price))+' · masz '+stockOf(p,k)} why={craftBlocked(p,'craft:buy:'+k)} onClick={()=>run('craft:buy:'+k)}/>)}</details></>;
}
function Gather({p,run}:{p:Player;run:Run}){
 const list=gatherable(p.location),why=craftBlocked(p,'craft:gather:'+list[0]);
 return <details className="training craft"><summary>{p.location==='dungeon'?'Szafka ze składnikami':'Zbiór składników'}{why?' · jutro':''}</summary>{why?<p className="fine left">{why}</p>:list.map(k=><Act key={k} title={INGREDIENTS[k].name+' +'+gatherYield(p)} desc={'1 pora · masz '+stockOf(p,k)} why={null} onClick={()=>run('craft:gather:'+k)}/>)}</details>;
}
export function LocationCraft({p,run}:{p:Player;run:Run}){
 if(p.stage<1)return null;return <>{p.location==='hall'&&<Stall p={p} run={run}/>}{p.location==='dungeon'&&<Cauldron p={p} run={run}/>}{gatherable(p.location).length>0&&<Gather p={p} run={run}/>}</>;
}
/** Plecak: rzeczy noszone, eliksiry, składniki i przedmioty fabularne. */
export function Bag({p,run}:{p:Player;run:Run}){
 const c=craftOf(p),herbs=INGREDIENT_IDS.filter(k=>stockOf(p,k)>0),potions=POTION_IDS.filter(k=>potionCount(p,k)>0),story=(Object.keys(p.items) as Item[]).filter(k=>k!=='tonic'&&k!=='robe'&&(p.items[k]??0)>0),done=doneOrders(p) as readonly Order[];
 return <><h2>Wyposażenie</h2><div className="item"><b>{WANDS[p.wand].name}</b><small>Różdżka</small></div>
  {(Object.keys(SLOTS) as Slot[]).map(s=>{const own=c.gear.filter(g=>GEAR[g].slot===s);return <div className="item gear" key={s}><small>{SLOTS[s]}</small>{own.length?own.map(g=><button key={g} className={'choice'+(c.worn[s]===g?' worn':'')} aria-pressed={c.worn[s]===g} onClick={()=>run('craft:wear:'+g)}><span><b>{GEAR[g].name}</b><small>{GEAR[g].desc}</small></span><i>{c.worn[s]===g?'✓':'Załóż'}</i></button>):<b className="muted">{s==='robe'?ITEMS.robe.name:'Puste'}</b>}</div>})}
  <h2>Eliksiry</h2>{c.ready&&<p className="source">Gotowe do walki: {POTIONS[c.ready].name}.</p>}{!potions.length&&<p className="muted">Nie masz żadnego eliksiru. Warzy się je w Sali Eliksirów.</p>}
  {potions.map(k=>{const why=k==='tonic'?null:craftBlocked(p,'craft:use:'+k),usable=k!=='boils'&&k!=='sleep';return <div className="item" key={k}><b>{POTIONS[k].name} ×{potionCount(p,k)}</b><small>{POTIONS[k].desc}</small>{usable&&<button className="secondary" disabled={why!==null} onClick={()=>run(k==='tonic'?'drink':'craft:use:'+k)}>{why??'Wypij'}</button>}</div>})}
  <h2>Składniki</h2>{herbs.length?<div className="chips">{herbs.map(k=><span key={k}>{INGREDIENTS[k].name} ×{stockOf(p,k)}</span>)}</div>:<p className="muted">Pusto. Zbieraj w Szklarniach, na Dziedzińcu, w Sali Eliksirów, na skraju Lasu i nad jeziorem.</p>}
  <ShopBag p={p}/><Keepsakes p={p}/>{story.length>0&&<><h2>Pozostałe rzeczy</h2>{story.map(k=><div className="item" key={k}><b>{ITEMS[k].name}</b><small>{ITEMS[k].desc}</small></div>)}</>}
  {done.length>0&&<details className="training"><summary>Zrealizowane zamówienia ({done.length})</summary>{done.map(o=>{const way=c.orders[o.id as keyof typeof c.orders];return <p className="fine left" key={o.id}><b>{o.title}</b> · {way==='paid'?'sprzedane':'podarowane'}<br/>{way==='paid'?o.paid.result:o.gift.result}</p>})}</details>}</>;
}
