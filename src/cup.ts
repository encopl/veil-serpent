import {HOUSES,type House} from './data';
import {DAY,WEEK,WEEKDAYS,YEAR} from './calendar';
import {schoolStatus} from './school';
import {note,xp,type Player} from './engine';
import {emptySchool} from './education';
import {yearOf,yearTime} from './year';
/**
 * Wyniki pozostałych uczniów są funkcją (tożsamość postaci, dom, minione dni).
 * Wszystkie cztery domy, także dom gracza, korzystają z tego samego rozkładu.
 * Ziarno nie używa `id`, bo import zapisu nadaje nowe id, a tabela nie może się przez to zmienić.
 */
function hash(text:string){let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);return (h^h>>>16)>>>0}
const HOUSE_KEYS=Object.keys(HOUSES) as House[];
/** Drugi rok dostaje własne ziarno, żeby tabela nie powtarzała się co do punktu. */
export const cupSeed=(p:Player)=>[p.name,p.origin,p.wand,p.portrait,...(yearOf(p)>1?['rok '+yearOf(p)]:[])].join('|');
/** Zasady: 1 = wersja 0.3.0 (tylko już rozstrzygnięte Puchary), 2 = od 0.4.0, z finałami zawodów w drugim semestrze. */
export type CupRule=1|2;
export const FINALS=60;
export function othersScore(seed:string,house:House,time:number,rule:CupRule=2){
 const days=Math.floor(Math.min(time,YEAR)/DAY);let sum=0;
 for(let d=0;d<days;d++){
  const weekday=d%WEEKDAYS.length;
  if(weekday<5){const roll=hash(seed+'|'+house+'|'+d);sum+=2+roll%9;if((roll>>>8)%10===0)sum-=10}
  // Sobotnie zawody: jeden z czterech domów zdobywa punkty. W drugim semestrze stawka rośnie.
  else if(weekday===5&&HOUSE_KEYS[hash(seed+'|zawody|'+Math.floor(d*DAY/WEEK))%4]===house)sum+=rule===2&&d>=YEAR/DAY/2?FINALS:20;
 }
 return sum;
}
/**
 * Udział jednego ucznia w Pucharze. Pierwsze 40 punktów liczy się w całości, następne 60 w połowie, reszta w jednej piątej,
 * bo puchar zdobywa dom, a nie jedna osoba. Punkty ujemne liczą się w całości.
 */
export function cupShare(points:number){return points<=40?points:Math.round(40+Math.min(60,points-40)*.5+Math.max(0,points-100)*.2)}
export type CupRow={house:House;others:number;player:number;total:number;place:number};
export function cupTable(p:Player):CupRow[]{
 const cup=p.school?.cup,rule:CupRule=cup&&cup.rule===undefined?1:2,contribution=cup?cup.contribution:cupShare(schoolStatus(p).housePoints),seed=cupSeed(p);
 const rows=HOUSE_KEYS.map(house=>{const others=othersScore(seed,house,yearTime(p),rule),player=house===p.house?contribution:0;return {house,others,player,total:others+player,place:0}});
 for(const r of rows)r.place=1+rows.filter(o=>o.total>r.total).length;
 return rows.sort((a,b)=>b.total-a.total);
}
/** Po czerwcu (dzień 70) wynik zostaje zamrożony i rozliczony dokładnie raz. Remis na szczycie oznacza wspólne zwycięstwo. */
export function ensureCup(q:Player){
 if(yearTime(q)<YEAR||q.school?.cup)return;
 const school=q.school??=emptySchool(),contribution=cupShare(schoolStatus(q).housePoints),winners=cupTable(q).filter(r=>r.place===1).map(r=>r.house),won=winners.includes(q.house);
 school.cup={contribution,won,rule:2};if(won){q.coins+=10;xp(q,20)}
 note(q,'Puchar Domów zdobywa '+winners.map(h=>HOUSES[h].name).join(' i ')+'.'+(won?' Twój dom świętuje: 20 doświadczenia i 10 sykli.':''));
}
