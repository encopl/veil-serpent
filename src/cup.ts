import {HOUSES,type House} from './data';
import {DAY,WEEK,WEEKDAYS,YEAR} from './calendar';
import {schoolStatus} from './school';
import {note,xp,type Player} from './engine';
import {emptySchool} from './education';
/**
 * Wyniki pozostałych uczniów są funkcją (tożsamość postaci, dom, minione dni).
 * Wszystkie cztery domy, także dom gracza, korzystają z tego samego rozkładu.
 * Ziarno nie używa `id`, bo import zapisu nadaje nowe id, a tabela nie może się przez to zmienić.
 */
function hash(text:string){let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);return (h^h>>>16)>>>0}
const HOUSE_KEYS=Object.keys(HOUSES) as House[];
export const cupSeed=(p:Player)=>[p.name,p.origin,p.wand,p.portrait].join('|');
export function othersScore(seed:string,house:House,time:number){
 const days=Math.floor(Math.min(time,YEAR)/DAY);let sum=0;
 for(let d=0;d<days;d++){
  const weekday=d%WEEKDAYS.length;
  if(weekday<5){const roll=hash(seed+'|'+house+'|'+d);sum+=2+roll%9;if((roll>>>8)%10===0)sum-=10}
  // Sobotnie zawody: jeden z czterech domów zdobywa 20 punktów.
  else if(weekday===5&&HOUSE_KEYS[hash(seed+'|zawody|'+Math.floor(d*DAY/WEEK))%4]===house)sum+=20;
 }
 return sum;
}
export type CupRow={house:House;others:number;player:number;total:number;place:number};
export function cupTable(p:Player):CupRow[]{
 const contribution=p.school?.cup?p.school.cup.contribution:schoolStatus(p).housePoints,seed=cupSeed(p);
 const rows=HOUSE_KEYS.map(house=>{const others=othersScore(seed,house,p.time),player=house===p.house?contribution:0;return {house,others,player,total:others+player,place:0}});
 for(const r of rows)r.place=1+rows.filter(o=>o.total>r.total).length;
 return rows.sort((a,b)=>b.total-a.total);
}
/** Po czerwcu (dzień 70) wynik zostaje zamrożony i rozliczony dokładnie raz. Remis na szczycie oznacza wspólne zwycięstwo. */
export function ensureCup(q:Player){
 if(q.time<YEAR||q.school?.cup)return;
 const school=q.school??=emptySchool(),contribution=schoolStatus(q).housePoints,rows=cupTable(q),winners=rows.filter(r=>r.place===1).map(r=>r.house),won=winners.includes(q.house);
 school.cup={contribution,won};if(won){q.coins+=10;xp(q,20)}
 note(q,'Puchar Domów zdobywa '+winners.map(h=>HOUSES[h].name).join(' i ')+'.'+(won?' Twój dom świętuje: 20 doświadczenia i 10 sykli.':''));
}
