/** Rozdziały od drugiego roku: nagłówek ekranu i najbliższy krok głównej historii. Czyta stan questów i nigdy go nie zmienia. */
import {LOCATIONS} from './data';
import type {Player} from './engine';
import {questOf,questRecord,questScene,questStatus,sceneLater} from './quests';
import {yearOf} from './year';
/** Dwa rozdziały na rok: jesienny i ten, który zaczyna się w lutym. */
const YEARS={
 2:{chapters:[['ch3','Rozdział III · Cztery oddechy'],['ch4','Rozdział IV · Obchód']],after:'Rok II · Po Obchodzie'},
 3:{chapters:[['ch5','Rozdział V · Izba Pożegnań'],['ch6','Rozdział VI · Pierwszy głos']],after:'Rok III · Po Izbie Pożegnań'},
 4:{chapters:[['ch7','Rozdział VII · Dziura po imieniu'],['ch8','Rozdział VIII · Zaraz wracam']],after:'Rok IV · Po ostatnim słowie'},
 5:{chapters:[['ch9','Rozdział IX · Wypalone miejsce'],['ch10','Rozdział X · Światło na wyspie']],after:'Rok V · Pełny gobelin'},
 6:{chapters:[['ch11','Rozdział XI · O jedno krzesło za dużo'],['ch12','Rozdział XII · Pióro i Księga']],after:'Rok VI · Policzone talerze'},
 7:{chapters:[['ch13','Rozdział XIII · Kto gasi świece'],['ch14','Rozdział XIV · Noc siedmiu lat']],after:'Rok VII · Kronika zamknięta'}
} as const;
const MEANWHILE=', a do tego czasu lekcje, zaklęcia i cudze sprawy';
export type ChapterStep={title:string;/** Najbliższy krok albo null, gdy historia roku jest domknięta. */next:string|null};
export function chapterStep(p:Player):ChapterStep|null{
 const year=yearOf(p);if(year===1)return null;
 const {chapters,after}=YEARS[year],at=chapters.findIndex(([id])=>questRecord(p,id)?.step!==null);if(at<0)return {title:after,next:null};
 const [id,name]=chapters[at],q=questOf(id)!;if(!['active','available'].includes(questStatus(p,q)))return {title:chapters[0][1],next:at?'czekaj na luty'+MEANWHILE:null};
 const s=questScene(p,q)!,later=sceneLater(p,s);return {title:name,next:later?later.charAt(0).toLowerCase()+later.slice(1).replace(/\.$/,'')+MEANWHILE:s.title+' ('+LOCATIONS[s.location].name+')'};
}
