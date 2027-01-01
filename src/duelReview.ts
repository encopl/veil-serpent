/** Analiza po pojedynku. Liczniki zbiera combat.ts, a tekst powstaje tutaj. Analiza niczego nie nagradza. */
import {SPELLS,type SpellId} from './data';
import {ENEMIES,INTENTS,INTENT_INFO,type EnemyId,type Intent} from './enemies';
/** Klucze trafiają do zapisów trwających walk. */
export const TALLY_KEYS=['block','dodge','break','weak','open','synergy','full','repeat','mirror','guarded','resist','raw','thin','unused','plan','dry'] as const;
export type TallyKey=typeof TALLY_KEYS[number];
export type Tally={n:Partial<Record<TallyKey,number>>;/** Najmocniejsze trafienie gracza. */star?:SpellId;starHit?:number;/** Najboleśniejszy ruch przeciwnika. */scar?:Intent;scarHit?:number};
export type DuelRecord={kind:EnemyId;end:'won'|'lost'|'left';turns:number;tally:Tally};
type Counted={tally?:Tally};
export function mark(c:Counted,k:TallyKey){if(c.tally)c.tally.n[k]=(c.tally.n[k]??0)+1}
export function markHit(c:Counted,k:SpellId,n:number){const t=c.tally;if(t&&n>(t.starHit??0)){t.star=k;t.starHit=n}}
export function markWound(c:Counted,i:Intent,n:number){const t=c.tally;if(t&&n>(t.scarHit??0)){t.scar=i;t.scarHit=n}}
const times=(n:number)=>n===1?'raz':n+' razy';
/** Waga mówi, jak bardzo taka decyzja zwykle zmienia wynik walki. */
const GOOD:Partial<Record<TallyKey,[number,(n:number)=>string]>>={
 break:[5,n=>'Przerwanie ruchu przeciwnika: '+times(n)+'.'],
 block:[4,n=>'Osłona, która zatrzymała cały cios: '+times(n)+'.'],
 open:[4,n=>'Atak w odsłoniętego przeciwnika: '+times(n)+'.'],
 full:[3,n=>'Atak z pełną koncentracją: '+times(n)+'.'],
 synergy:[3,n=>'Zaklęcia, które wzmocniły się nawzajem: '+times(n)+'.'],
 dodge:[3,n=>'Czysty unik: '+times(n)+'.'],
 weak:[2,n=>'Trafienie w słabość: '+times(n)+'.']
};
const BAD:Partial<Record<TallyKey,[number,(n:number)=>string,string]>>={
 raw:[5,n=>'Potężny impuls przyjęty bez obrony: '+times(n)+'.','Gdy widzisz Potężny impuls, osłoń się, zrób unik albo go przerwij.'],
 mirror:[4,n=>'Atak w przygotowane kontrzaklęcie: '+times(n)+'.','Kontrzaklęcie odbija ataki. To dobra chwila na Skupienie, leczenie albo rozbrojenie.'],
 plan:[4,n=>'Granie dalej tak samo mimo zapowiedzi zmiany planu: '+times(n)+'.','Gdy przeciwnik zapowie nowy plan, zmień rodzaj ruchu na dwie, trzy tury.'],
 repeat:[3,n=>'Powtórka przejrzana przez przeciwnika: '+times(n)+'.','Bystry przeciwnik zapamiętuje zaklęcia. Przeplataj co najmniej trzy różne.'],
 dry:[3,n=>'Tury prawie bez energii: '+n+'.','Skupienie najlepiej wykorzystać, zanim energia się skończy: przy osłonie, leczeniu lub kontrze przeciwnika.'],
 thin:[2,n=>'Zaawansowane zaklęcie bez potrzebnej koncentracji: '+times(n)+'.','Najpierw zbierz koncentrację unikiem lub Skupieniem, a proste zaklęcia rzucaj od razu.'],
 guarded:[2,n=>'Atak w osłonę, której nic nie przebiło: '+times(n)+'.','Osłonę przebija Finite Incantatem, Reducto i każdy atak z pełną koncentracją.'],
 resist:[2,n=>'Zaklęcie, na które przeciwnik jest odporny: '+times(n)+'.','Jeżeli zaklęcie zadaje mało, spróbuj innego rodzaju magii.']
};
const top=(d:DuelRecord,of:typeof GOOD|typeof BAD)=>(Object.keys(of) as TallyKey[]).filter(k=>d.tally.n[k]).sort((a,b)=>d.tally.n[b]!*of[b]![0]-d.tally.n[a]!*of[a]![0]);
export type Review={title:string;good:string[];missed:string|null;error:string|null;cause:string|null;tip:string|null};
export function reviewOf(d:DuelRecord):Review{
 const {n,star,starHit,scar,scarHit}=d.tally,good=top(d,GOOD).slice(0,2).map(k=>GOOD[k]![1](n[k]!)),worst=top(d,BAD)[0],bad=worst&&BAD[worst]!;
 if(good.length<2&&star)good.push('Najmocniejsze trafienie: '+SPELLS[star].name+', '+starHit+' obrażeń.');
 const lost=d.end==='lost',cause=!lost?null:scar?'Najwięcej kosztował Cię ruch „'+INTENT_INFO[scar].name+'”: '+scarHit+' obrażeń naraz.':'Zabrakło zdrowia, zanim udało się przełamać przeciwnika.';
 return {title:({won:'Wygrana',lost:'Przegrana',left:'Pojedynek przerwany'})[d.end]+': '+ENEMIES[d.kind].name+' · tury: '+d.turns,good,missed:n.unused?'Odsłonięcie przeciwnika bez ataku z Twojej strony: '+times(n.unused)+'.':null,error:bad?bad[1](n[worst]!):null,cause,tip:bad?bad[2]:lost?'Im dłużej trwa walka, tym mocniej bije przeciwnik. Szukaj jego słabości wcześniej.':null};
}
const int=(v:unknown,max:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=max;
export function validateTally(x:unknown):x is Tally{
 const t=x as Tally|null;return !!t&&typeof t==='object'&&!!t.n&&typeof t.n==='object'&&Object.entries(t.n).every(([k,v])=>(TALLY_KEYS as readonly string[]).includes(k)&&int(v,1e6))
  &&(t.star===undefined||Object.hasOwn(SPELLS,t.star))&&(t.starHit===undefined||int(t.starHit,1e6))&&(t.scar===undefined||(INTENTS as readonly string[]).includes(t.scar))&&(t.scarHit===undefined||int(t.scarHit,1e6));
}
export function validateDuel(x:unknown):x is DuelRecord{const d=x as DuelRecord|null;return !!d&&typeof d==='object'&&Object.hasOwn(ENEMIES,d.kind)&&['won','lost','left'].includes(d.end)&&int(d.turns,1e6)&&validateTally(d.tally)}
