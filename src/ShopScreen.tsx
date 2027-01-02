/** Sklepy w Hogsmeade. Ekrany czytają stan i wysyłają akcje `shop:`; reguły są w shops.ts. */
import React from 'react';
import {personArt} from './art';
import {sykle} from './CraftScreen';
import {priceOf} from './craft';
import type {Player} from './engine';
import type {PersonId} from './people';
import {BOMB_TEXT,CARDS,GOODS,PARCELS,type GoodId} from './shopTexts';
import {BOMB_PRICE,BOMBS,FROG_PRICE,GOOD_IDS,bombsOf,frogCard,frogsLeft,shopBlocked,shopsOf} from './shops';
import {ACQUAINTANCES,nameOf,type Acquaintance} from './social';
type Props={p:Player;run:(a:string)=>void;/** W sklepie na planie lista jest od razu otwarta. */open?:boolean};
const face=(who:Acquaintance)=>personArt((who==='warden'?'rook':who) as PersonId);
function Act({title,desc,why,onClick}:{title:string;desc:string;why:string|null;onClick:()=>void}){return <button className="choice" disabled={why!==null} onClick={onClick}><span><b>{title}</b><small>{desc}</small>{why&&<small className="why">{why}</small>}</span><i>›</i></button>}
const here=(p:Player)=>p.location==='village'&&p.stage>0;
const Purse=({p}:{p:Player})=><p className="fine left">Masz {sykle(p.coins)}.</p>;
const Goods=({p,run,shop}:Props&{shop:'honey'|'joke'})=><><h4>Na prezent</h4>{GOOD_IDS.filter(k=>GOODS[k].shop===shop).map(k=><Act key={k} title={GOODS[k].name} desc={GOODS[k].desc+' '+sykle(priceOf(p,GOODS[k].price))+' · masz '+(shopsOf(p).bag[k]??0)} why={shopBlocked(p,'shop:buy:'+k)} onClick={()=>run('shop:buy:'+k)}/>)}<p className="fine left">Prezenty wysyła sowia poczta.</p></>;
export function Sweets({p,run,open}:Props){
 if(!here(p))return null;const n=shopsOf(p).cards;
 return <details className="training craft" open={open}><summary>Miodowe Królestwo: słodycze</summary><Purse p={p}/>{frogCard(p)?<Act title="Czekoladowa Żaba" desc={sykle(priceOf(p,FROG_PRICE))+' · w środku nowa karta · w tym miesiącu zostało: '+frogsLeft(p)} why={shopBlocked(p,'shop:frog')} onClick={()=>run('shop:frog')}/>:<p className="fine left">Masz już wszystkie karty z Czekoladowych Żab.</p>}<Cards n={n}/><Goods p={p} run={run} shop="honey"/></details>;
}
export function Jokes({p,run,open}:Props){
 if(!here(p))return null;
 return <details className="training craft" open={open}><summary>Zonko: żarty i psikusy</summary><Purse p={p}/><Act title={BOMB_TEXT.name} desc={BOMB_TEXT.desc+' '+sykle(priceOf(p,BOMB_PRICE))+' · masz '+bombsOf(p)+' z '+BOMBS} why={shopBlocked(p,'shop:bomb')} onClick={()=>run('shop:bomb')}/><Goods p={p} run={run} shop="joke"/></details>;
}
export function Post({p,run,open}:Props){
 if(!here(p))return null;const r=shopsOf(p),own=GOOD_IDS.filter(k=>r.bag[k]),left=ACQUAINTANCES.filter(w=>!r.sent[w]),sent=ACQUAINTANCES.filter(w=>r.sent[w]);
 return <details className="training craft" open={open}><summary>Sowia poczta: paczki ({sent.length} z {ACQUAINTANCES.length})</summary><p className="fine left">Jedna paczka w miesiącu, a każda osoba dostaje jedną w całej grze. Trafiony prezent: zaufanie +2, każdy inny: +1.</p>{!own.length&&left.length>0&&<p className="why">Najpierw kup prezent w Miodowym Królestwie albo u Zonka.</p>}
  {left.map(w=><details className="school-event quest" key={w}><summary className="quest-head"><img src={face(w)} alt={'Portret: '+nameOf(w)} loading="lazy"/><span><b>{nameOf(w)}</b><small>{PARCELS[w].hint}</small></span><i>›</i></summary>{own.length?own.map(k=><Act key={k} title={'Wyślij: '+GOODS[k].name} desc={'masz '+r.bag[k]} why={shopBlocked(p,'shop:send:'+w+':'+k)} onClick={()=>run('shop:send:'+w+':'+k)}/>):<p className="fine left">Nie masz nic do wysłania.</p>}</details>)}
  {sent.length>0&&<><h4>Odpowiedzi</h4>{sent.map(w=><p className="fine left" key={w}><b>{nameOf(w)}</b>, {GOODS[r.sent[w]!].name.toLowerCase()}: {PARCELS[w].like===r.sent[w]?PARCELS[w].best:PARCELS[w].fine}</p>)}</>}</details>;
}
const Cards=({n}:{n:number})=>n?<details className="training"><summary>Karty z Czekoladowych Żab ({n} z {CARDS.length})</summary>{CARDS.slice(0,n).map(c=><p className="fine left" key={c.id}><b>{c.name}</b>: {c.text}</p>)}</details>:null;
/** Zakupy w plecaku. */
export function ShopBag({p}:{p:Player}){
 const r=shopsOf(p),own=GOOD_IDS.filter((k):k is GoodId=>!!r.bag[k]);if(!r.cards&&!r.bombs&&!own.length)return null;
 return <><h2>Z Hogsmeade</h2>{r.bombs>0&&<div className="item"><b>{BOMB_TEXT.name} ×{r.bombs}</b><small>{BOMB_TEXT.desc}</small></div>}{own.map(k=><div className="item" key={k}><b>{GOODS[k].name} ×{r.bag[k]}</b><small>Na prezent. Wyślesz go sowią pocztą.</small></div>)}<Cards n={r.cards}/></>;
}
