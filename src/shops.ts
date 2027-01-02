/**
 * Sklepy w Hogsmeade od 2.7.0: Miodowe Królestwo, sklep Zonka i sowia poczta. Zakupy nie zajmują czasu, a niczego nie da się odsprzedać.
 * Limity trzymają równowagę: każda osoba dostaje jedną paczkę w całej grze, w miesiącu wychodzi jedna, a karty są bez powtórek.
 */
import {WEEK} from './calendar';
import {priceOf} from './craft';
import {LOCATIONS} from './data';
import {ensureSchool} from './education';
import {busy,note,xp,type Player} from './engine';
import {ALL_CARDS,CARDS,GOODS,PARCELS,type GoodId} from './shopTexts';
import {ACQUAINTANCES,changeRelation,nameOf,relationOf,type Acquaintance} from './social';
import {placeShut} from './travel';
export type ShopRecord={v:1;/** Ile kart już jest, w stałej kolejności. */cards:number;/** Miesiąc ostatniej żaby, licząc od początku gry, i ile ich wtedy kupiono. */frog:[number,number];bag:Partial<Record<GoodId,number>>;bombs:number;/** Miesiąc ostatniej paczki. */post:number;sent:Partial<Record<Acquaintance,GoodId>>};
export const FROG_PRICE=5,FROGS=2,BOMB_PRICE=8,BOMBS=3,BAG=5,SET_XP=20,LIKED=2,LIKED_LESS=1;
export const GOOD_IDS=Object.keys(GOODS) as GoodId[];
const EMPTY:ShopRecord={v:1,cards:0,frog:[-1,0],bag:{},bombs:0,post:-1,sent:{}};
export const shopsOf=(p:Player):ShopRecord=>p.shops??EMPTY;
const ensure=(q:Player):ShopRecord=>q.shops??=structuredClone(EMPTY);
const month=(p:Player)=>Math.floor(p.time/WEEK);
export const frogsLeft=(p:Player)=>{const [m,n]=shopsOf(p).frog;return FROGS-(m===month(p)?n:0)};
export const frogCard=(p:Player)=>CARDS[shopsOf(p).cards]??null;
const pay=(p:Player,n:number)=>p.coins<priceOf(p,n)?'Wymaga '+priceOf(p,n)+' sykli.':null;
/** Powód, dla którego czynność jest niedostępna, albo null. Wspólne źródło dla silnika i ekranów. */
export function shopBlocked(p:Player,action:string):string|null{
 const [,verb,a,b]=action.split(':'),r=shopsOf(p);
 if(busy(p))return 'Najpierw dokończ bieżącą czynność.';if(p.location!=='village')return 'Udaj się: '+LOCATIONS.village.name+'.';
 const shut=placeShut(p,'village');if(shut)return shut;
 const bag=(k:string):k is GoodId=>Object.hasOwn(GOODS,k);
 switch(verb){
  case 'frog':return !frogCard(p)?'Masz już wszystkie karty.':frogsLeft(p)<1?'Nowa dostawa w przyszłym miesiącu.':pay(p,FROG_PRICE);
  case 'bomb':return r.bombs>=BOMBS?'Więcej nie zmieści się do kieszeni.':pay(p,BOMB_PRICE);
  case 'buy':return !bag(a??'')?'Nieznany towar.':(r.bag[a as GoodId]??0)>=BAG?'Masz już pełny zapas.':pay(p,GOODS[a as GoodId].price);
  case 'send':{
   if(!ACQUAINTANCES.includes(a as Acquaintance)||!bag(b??''))return 'Nieznana przesyłka.';const who=a as Acquaintance;
   if(r.sent[who])return 'Paczka już doszła.';if(r.post===month(p))return 'Sowy wracają w przyszłym miesiącu.';
   if(relationOf(p,who).trust<0)return 'Ta paczka wróci nieotwarta. Potrzebne zaufanie co najmniej 0.';return r.bag[b as GoodId]?null:'Nie masz tej rzeczy.';}
  default:return 'Nieznana czynność.';
 }
}
export function shopAct(q:Player,action:string):boolean{
 if(shopBlocked(q,action)!==null)return false;const [,verb,a,b]=action.split(':'),r=ensure(q);q.updated=Date.now();if(q.school)q.school.report=null;
 switch(verb){
  case 'frog':{const c=CARDS[r.cards++],left=FROGS-frogsLeft(q);q.coins-=priceOf(q,FROG_PRICE);r.frog=[month(q),left+1];const all=r.cards===CARDS.length;if(all)xp(q,SET_XP);ensureSchool(q).report={title:'Karta: '+c.name,lines:[c.text,'Karty: '+r.cards+' z '+CARDS.length+'.',...(all?[ALL_CARDS+' Doświadczenie +'+SET_XP+'.']:[])]};note(q,'Karta z Czekoladowej Żaby: '+c.name+'.');break}
  case 'bomb':q.coins-=priceOf(q,BOMB_PRICE);r.bombs++;break;
  case 'buy':{const k=a as GoodId;q.coins-=priceOf(q,GOODS[k].price);r.bag[k]=(r.bag[k]??0)+1;break}
  case 'send':{const who=a as Acquaintance,k=b as GoodId,t=PARCELS[who],best=t.like===k,n=best?LIKED:LIKED_LESS;r.bag[k]!--;if(!r.bag[k])delete r.bag[k];r.sent[who]=k;r.post=month(q);changeRelation(q,who,'trust',n);ensureSchool(q).report={title:'Odpowiedź: '+nameOf(who),lines:[best?t.best:t.fine,GOODS[k].name+'. Zaufanie +'+n+'.']};note(q,'Sowia paczka: '+nameOf(who)+', '+GOODS[k].name.toLowerCase()+'.');break}
 }
 return true;
}
/** Nocny spacer zużywa jedną sztukę. */
export function takeBomb(q:Player):boolean{const r=q.shops;if(!r?.bombs)return false;r.bombs--;return true}
export const bombsOf=(p:Player)=>shopsOf(p).bombs;
export function shopTraces(p:Player):string[]{
 const r=shopsOf(p),n=Object.keys(r.sent).length,hit=(Object.entries(r.sent) as [Acquaintance,GoodId][]).filter(([w,k])=>PARCELS[w].like===k).length;
 return [...(r.cards?['Karty z Czekoladowych Żab: '+(r.cards===CARDS.length?'cały komplet.':r.cards+' z '+CARDS.length+'.')]:[]),...(n?['Sowie paczki: '+n+' z '+ACQUAINTANCES.length+', trafione w gust: '+hit+'.']:[])];
}
export function validateShops(x:unknown):x is ShopRecord{
 const r=x as ShopRecord|null,int=(v:unknown,a:number,b:number)=>Number.isInteger(v)&&(v as number)>=a&&(v as number)<=b,obj=(v:unknown)=>!!v&&typeof v==='object'&&!Array.isArray(v);
 return obj(r)&&r!.v===1&&int(r!.cards,0,CARDS.length)&&Array.isArray(r!.frog)&&r!.frog.length===2&&int(r!.frog[0],-1,1e6)&&int(r!.frog[1],0,FROGS)&&int(r!.bombs,0,BOMBS)&&int(r!.post,-1,1e6)
  &&obj(r!.bag)&&Object.entries(r!.bag).every(([k,n])=>Object.hasOwn(GOODS,k)&&int(n,0,BAG))&&obj(r!.sent)&&Object.entries(r!.sent).every(([w,k])=>(ACQUAINTANCES as readonly string[]).includes(w)&&Object.hasOwn(GOODS,k));
}
