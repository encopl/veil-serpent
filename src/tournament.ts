import {hasPerk} from './way';
import {DAY} from './calendar';
import {beginCombat} from './combat';
import {inquiryOpen} from './darkArts';
import {ensureSchool,inSecondTerm} from './education';
import {changeRelation} from './social';
import {yearOf} from './year';
import type {EnemyId} from './enemies';
import {busy,flag,note,rel,xp,type Player} from './engine';
/** `round` to liczba wygranych rund, `day` to dzień ostatniego podejścia. */
export type TournamentRecord={round:number;day:number;/** Od 1.9.0: podejścia do bieżącej rundy. */tries?:number};
/** Kto wraca do tego samego rywala, zna już jego rytm: ciosy są słabsze o 2 za każdą porażkę, najwyżej trzy razy. */
export const RHYTHM=2,MAX_RHYTHM=3;
/** W ostatnim turnieju rywale ćwiczą przy całej szkole, więc ich słabości widać przed pierwszą walką. Dumbledore w roku VI robi to samo w finale. Odporności zostają tajemnicą. */
export const scouted=(p:Player)=>yearOf(p)===7||(yearOf(p)===6&&roundOf(p)===3);
export const rhythm=(p:Player)=>Math.min(MAX_RHYTHM,p.tournament?.tries??0);
export const TOURNAMENT='tournament';
export const ROUNDS:readonly {enemy:EnemyId;name:string;points:number}[]=[{enemy:'perrin',name:'Eliminacje',points:3},{enemy:'linnea',name:'Ćwierćfinał',points:6},{enemy:'cato',name:'Półfinał',points:10},{enemy:'duel',name:'Finał',points:18}];
/** W każdym roku drabinka jest nowa, a nagrody za rundy te same. */
const SECOND_ROUNDS:typeof ROUNDS=[{enemy:'linnea',name:'Eliminacje',points:3},{enemy:'ginny',name:'Ćwierćfinał',points:6},{enemy:'cedric',name:'Półfinał',points:10},{enemy:'hermione',name:'Finał',points:18}];
const THIRD_ROUNDS:typeof ROUNDS=[{enemy:'cho',name:'Eliminacje',points:3},{enemy:'fred',name:'Ćwierćfinał',points:6},{enemy:'hermione',name:'Półfinał',points:10},{enemy:'harry',name:'Finał',points:18}];
const FOURTH_ROUNDS:typeof ROUNDS=[{enemy:'ron',name:'Eliminacje',points:3},{enemy:'luna',name:'Ćwierćfinał',points:6},{enemy:'neville',name:'Półfinał',points:10},{enemy:'lupin',name:'Finał',points:18}];
const FIFTH_ROUNDS:typeof ROUNDS=[{enemy:'percy',name:'Eliminacje',points:3},{enemy:'malfoy',name:'Ćwierćfinał',points:6},{enemy:'mcgonagall',name:'Półfinał',points:10},{enemy:'flitwick',name:'Finał',points:18}];
const SIXTH_ROUNDS:typeof ROUNDS=[{enemy:'hagrid',name:'Eliminacje',points:3},{enemy:'sprout',name:'Ćwierćfinał',points:6},{enemy:'snape',name:'Półfinał',points:10},{enemy:'dumbledore',name:'Finał',points:18}];
const SEVENTH_ROUNDS:typeof ROUNDS=[{enemy:'tonks',name:'Eliminacje',points:3},{enemy:'bill',name:'Ćwierćfinał',points:6},{enemy:'moody',name:'Półfinał',points:10},{enemy:'mirror',name:'Finał',points:18}];
export const roundsOf=(p:Player)=>({1:ROUNDS,2:SECOND_ROUNDS,3:THIRD_ROUNDS,4:FOURTH_ROUNDS,5:FIFTH_ROUNDS,6:SIXTH_ROUNDS,7:SEVENTH_ROUNDS})[yearOf(p)];
const today=(p:Player)=>Math.floor(p.time/DAY);
export const roundOf=(p:Player)=>p.tournament?.round??0;
export function tournamentBlocked(p:Player):string|null{
 if(busy(p))return 'Najpierw dokończ bieżącą czynność.';if(!inSecondTerm(p))return 'Turniej zaczyna się w lutym.';if(p.stage<1)return 'Najpierw porozmawiaj z profesorem Lupinem.';
 if(roundOf(p)>=ROUNDS.length)return 'Turniej wygrany.';if(inquiryOpen(p))return 'Lupin wstrzymał Twój udział do czasu rozmowy.';
 if(p.tournament?.day===today(p))return 'Kolejna walka jest możliwa jutro.';return p.location!=='court'?'Udaj się: Dziedziniec.':p.hp<1?'Najpierw odpocznij.':null;
}
/** Porażka nie wyklucza z turnieju: tę samą rundę można powtórzyć następnego dnia. */
export function tournamentAct(q:Player):boolean{
 if(tournamentBlocked(q)!==null)return false;const n=roundOf(q),known=rhythm(q);q.tournament={round:n,day:today(q),tries:(q.tournament?.tries??0)+1};beginCombat(q,roundsOf(q)[n].enemy,TOURNAMENT);
 const c=q.combat!;c.max=c.hp=Math.round(c.hp*(1+.1*n));if(scouted(q))c.scouted=true;if(hasPerk(q,'prime'))c.known=true;if(known){c.known=true;c.power=Math.max(0,(c.power??0)-known*RHYTHM);c.log.push('Znasz już rytm i słabości tego rywala. Ciosy słabsze o '+known*RHYTHM+'.')}return true;
}
export function tournamentWon(q:Player){
 const n=roundOf(q),r=roundsOf(q)[n];if(!r)return;q.tournament={round:n+1,day:q.tournament?.day??today(q)};
 // Klucz jest nadpisywany: tabela punktów podaje sumę po danej rundzie.
 ensureSchool(q).ledger[TOURNAMENT]=r.points;xp(q,12);note(q,'Turniej pojedynków, '+r.name.toLowerCase()+': zwycięstwo.');
 if(n+1===ROUNDS.length){
  q.coins+=20;
  switch(yearOf(q)){
   case 1:flag(q,'tour-won');rel(q,'dorian','respect',3);note(q,'Wygrywasz szkolny turniej pojedynków. Draco pierwszy podaje Ci rękę.');break;
   case 2:flag(q,'tour-won-2');changeRelation(q,'hermione','respect',3);note(q,'Wygrywasz turniej pojedynków drugiego roku. Hermiona prosi o Twoje notatki. Całe.');break;
   case 3:flag(q,'tour-won-3');changeRelation(q,'harry','respect',3);note(q,'Wygrywasz turniej pojedynków trzeciego roku. Harry śmieje się pierwszy i pyta, kiedy rewanż.');break;
   case 5:flag(q,'tour-won-5');note(q,'Wygrywasz turniej pojedynków piątego roku. Flitwick wchodzi na krzesło, żeby uścisnąć Ci dłoń jak równy z równym.');break;
   case 7:flag(q,'tour-won-7');changeRelation(q,'dumbledore','respect',3);note(q,'Wygrywasz ostatni turniej ze swoim odbiciem. Lustro kłania się i pierwszy raz robi to sekundę po Tobie.');break;
   case 6:flag(q,'tour-won-6');changeRelation(q,'dumbledore','respect',3);note(q,'Wygrywasz turniej pojedynków szóstego roku. Dumbledore oddaje Ci swój ostatni drops i prosi o rewanż na emeryturze.');break;
   case 4:flag(q,'tour-won-4');changeRelation(q,'warden','respect',3);note(q,'Wygrywasz turniej pojedynków czwartego roku. Lupin kłania się niżej, niż nakazuje regulamin.');break;
  }
 }
}
export function validateTournament(x:unknown):x is TournamentRecord{const t=x as TournamentRecord|null;return !!t&&typeof t==='object'&&Number.isInteger(t.round)&&t.round>=0&&t.round<=ROUNDS.length&&Number.isInteger(t.day)&&t.day>=0&&(t.tries===undefined||(Number.isInteger(t.tries)&&t.tries>=0))}
