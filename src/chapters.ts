/** Rozdziały od drugiego roku: nagłówek ekranu i najbliższy krok głównej historii. Czyta stan questów i nigdy go nie zmienia. */
import {LOCATIONS} from './data';
import type {Player} from './engine';
import {questOf,questRecord,questScene,questStatus,sceneLater} from './quests';
import {yearOf} from './year';
const IDS=['ch3','ch4'] as const;
const NAMES={ch3:'Rozdział III · Cztery oddechy',ch4:'Rozdział IV · Obchód'} as const;
export type ChapterStep={title:string;/** Najbliższy krok albo null, gdy historia roku jest domknięta. */next:string|null};
export function chapterStep(p:Player):ChapterStep|null{
 if(yearOf(p)===1)return null;
 // Trzeci rok nie ma jeszcze własnych rozdziałów.
 if(yearOf(p)===3)return {title:'Rok III · Nowy semestr',next:null};
 const id=IDS.find(k=>questRecord(p,k)?.step!==null||!questRecord(p,k));if(!id)return {title:'Rok II · Po Obchodzie',next:null};
 const q=questOf(id)!;if(!['active','available'].includes(questStatus(p,q)))return {title:NAMES[id==='ch4'?'ch3':id],next:id==='ch4'?'czekaj na luty, a do tego czasu lekcje, zaklęcia i cudze sprawy':null};
 const s=questScene(p,q)!,later=sceneLater(p,s);return {title:NAMES[id],next:later?later.charAt(0).toLowerCase()+later.slice(1).replace(/\.$/,'')+', a do tego czasu lekcje, zaklęcia i cudze sprawy':s.title+' ('+LOCATIONS[s.location].name+')'};
}
