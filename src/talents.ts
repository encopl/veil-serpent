import {affinity,earnedPoints,SPECIALIZATIONS,TIERS,type SpecId} from './specializations';
import {SKILL_COST,takeSkill,takeWay,validWay,wayBlocked,type SkillId,type WayRecord} from './way';
import {SPELLS,type SpellId} from './data';
import {clamp,flag,maxHP,note,step,xp,type Player} from './engine';
/** Identyfikatory talentów trafiają do zapisów. Nie zmieniaj ich znaczenia. */
export const TALENT_IDS=['first-move','riposte','breaker','rhythm','initiative','bulwark','steady-guard','reflect','guardian','unbroken',
 'soothing','cleanse','peacemaker','field-medic','lifegift','matter-sense','animate','barrier','makeshift','grand-change',
 'insight','quick-notes','old-runes','lecturer','synthesis','menace','blood-price','drain','covered-tracks','dread'] as const;
export type TalentId=typeof TALENT_IDS[number];
export type Talent={spec:SpecId;tier:0|1|2|3;name:string;desc:string;excludes?:TalentId};
export const COST=[1,1,2,3] as const;
export const TALENTS:Record<TalentId,Talent>={
 'first-move':{spec:'duelist',tier:0,name:'Pierwszy ruch',desc:'Zawsze masz inicjatywę, a pierwszy atak przeciwnika zadaje połowę obrażeń.'},
 riposte:{spec:'duelist',tier:1,name:'Kontrzaklęcie',desc:'Przerwanie ataku zwraca 4 EM.'},
 breaker:{spec:'duelist',tier:2,name:'Przełamanie',desc:'Osłona przeciwnika zatrzymuje jedną czwartą obrażeń zamiast połowy, a ataki zadają 2 obrażenia więcej.',excludes:'rhythm'},
 rhythm:{spec:'duelist',tier:2,name:'Rytm pojedynku',desc:'Zaklęcie bojowe inne niż poprzednie zadaje 4 obrażenia więcej.',excludes:'breaker'},
 initiative:{spec:'duelist',tier:3,name:'Przejęta inicjatywa',desc:'Po przerwaniu ataku następne zaklęcie ofensywne zadaje podwójne obrażenia.'},
 bulwark:{spec:'defender',tier:0,name:'Trwała osłona',desc:'Połowa niewykorzystanej osłony Protego przechodzi na następną turę.'},
 'steady-guard':{spec:'defender',tier:1,name:'Pewna garda',desc:'Skupienie daje osłonę 6 zamiast 2.'},
 reflect:{spec:'defender',tier:2,name:'Odbicie',desc:'Gdy Protego całkowicie zatrzyma atak, przeciwnik otrzymuje 6 obrażeń. Nie działa dwa razy z rzędu.',excludes:'guardian'},
 guardian:{spec:'defender',tier:2,name:'Opiekun słabszych',desc:'Pomoc koledze na lekcji zawsze się udaje i daje dodatkowy punkt domu.',excludes:'reflect'},
 unbroken:{spec:'defender',tier:3,name:'Niezłomny',desc:'Raz na starcie śmiertelny cios zostawia Cię z 1 PŻ.'},
 soothing:{spec:'healer',tier:0,name:'Kojące dłonie',desc:'Episkey leczy o 6 PŻ więcej i można go rzucić także poza walką.'},
 cleanse:{spec:'healer',tier:1,name:'Oczyszczenie',desc:'Każdy czar leczący w walce gasi płomienie, usuwa negatywne efekty i daje osłonę 4.'},
 peacemaker:{spec:'healer',tier:2,name:'Droga pokoju',desc:'Możesz ułagodzić pieczęć i niektóre istoty bez walki i bez innych wymagań.',excludes:'field-medic'},
 'field-medic':{spec:'healer',tier:2,name:'Polowy uzdrowiciel',desc:'Napój regeneracyjny działa dwa razy mocniej, a każde wygrane starcie przywraca 12 PŻ.',excludes:'peacemaker'},
 lifegift:{spec:'healer',tier:3,name:'Dar życia',desc:'Skupienie leczy 8 PŻ, a każdy czar leczący w walce dodaje koncentrację.'},
 'matter-sense':{spec:'transmuter',tier:0,name:'Zmysł materii',desc:'Praktyka na lekcjach i ćwiczenia przedmiotowe nie kosztują energii.'},
 animate:{spec:'transmuter',tier:1,name:'Ożywione przedmioty',desc:'Wingardium Leviosa działa w walce i omija osłonę. Czary, które tną, kruszą, ożywiają i poruszają przedmioty, zadają o 4 obrażenia więcej.'},
 barrier:{spec:'transmuter',tier:2,name:'Kamienna bariera',desc:'Reparo działa w walce: raz na starcie wznosi barierę, która zatrzymuje cały następny atak. Zatrzymany potężny impuls dodaje koncentrację i odsłania zmęczonego rywala.',excludes:'makeshift'},
 makeshift:{spec:'transmuter',tier:2,name:'Klucz z niczego',desc:'W fabule otwierasz zamki i unosisz kamienie bez właściwych zaklęć i energii.',excludes:'barrier'},
 'grand-change':{spec:'transmuter',tier:3,name:'Wielka przemiana',desc:'Wingardium Leviosa w walce przerywa też ładowany atak. Uczy użycia bojowego, jeśli go nie znasz.'},
 insight:{spec:'scholar',tier:0,name:'Czytanie intencji',desc:'Widzisz siłę ataku, słabości i odporności przeciwnika. Trafienia w słabość i w powłoki są mocniejsze.'},
 'quick-notes':{spec:'scholar',tier:1,name:'Szybkie notatki',desc:'Nauka własna daje 2 więcej i nigdy mniej niż 3.'},
 'old-runes':{spec:'scholar',tier:2,name:'Dawne runy',desc:'Odblokowuje jednorazowe badanie run w Bibliotece i dodatkowe rozwiązania fabularne.',excludes:'lecturer'},
 lecturer:{spec:'scholar',tier:2,name:'Umysł wykładowcy',desc:'Na lekcjach i egzaminie teoretycznym zawsze odrzucasz jedną błędną odpowiedź.',excludes:'old-runes'},
 synthesis:{spec:'scholar',tier:3,name:'Synteza',desc:'Pierwsze zaklęcie w każdym starciu nic nie kosztuje.'},
 menace:{spec:'dark',tier:0,name:'Zastraszenie',desc:'Raz na starcie możesz zastraszyć przeciwnika: jego przygotowany atak przepada. Rośnie okrucieństwo.'},
 'blood-price':{spec:'dark',tier:1,name:'Cena krwi',desc:'Gdy brakuje Ci energii na zaklęcie, każdy brakujący punkt płacisz 2 PŻ.'},
 drain:{spec:'dark',tier:2,name:'Wyssanie sił',desc:'Zaklęcia ofensywne przywracają Ci jedną czwartą zadanych obrażeń.',excludes:'covered-tracks'},
 'covered-tracks':{spec:'dark',tier:2,name:'Zatarte ślady',desc:'Każda zakazana czynność zostawia na różdżce o połowę słabszy ślad. Późniejsze wykrycie nadal jest możliwe.',excludes:'drain'},
 dread:{spec:'dark',tier:3,name:'Groza',desc:'Po Zastraszeniu przeciwnik przez trzy tury zadaje połowę obrażeń.'}
};
export const treeOf=(spec:SpecId)=>TALENT_IDS.filter(t=>TALENTS[t].spec===spec);
export const talentsOf=(p:Player)=>p.path?.talents??[];
export const hasTalent=(p:Player,id:TalentId)=>talentsOf(p).includes(id);
export const spentPoints=(p:Player)=>talentsOf(p).reduce((n,t)=>n+COST[TALENTS[t].tier],0)+(p.path?.skills?.length??0)*SKILL_COST;
/** Od 1.9.0: Mistrzem jest się w jednej drodze, a Znawcą w głównej i jednej drugiej. Talenty poznane wcześniej zostają. */
export function tierLimit(p:Player,id:TalentId):string|null{
 const {spec,tier}=TALENTS[id],way=p.path?.way,owners=(n:number)=>new Set(talentsOf(p).filter(t=>TALENTS[t].tier===n).map(t=>TALENTS[t].spec));
 if(tier===3)return way?way===spec?null:'Talent Mistrza tylko w głównej drodze: '+SPECIALIZATIONS[way].name+'.':owners(3).size?'Jeden talent Mistrza, dopóki nie wybierzesz głównej drogi.':null;
 if(tier===2&&spec!==way&&!owners(2).has(spec)&&[...owners(2)].filter(s=>s!==way).length>=(way?1:2))return way?'Talent Znawcy tylko w głównej drodze i jednej drugiej.':'Talenty Znawcy najwyżej w dwóch drogach.';
 return null;
}
export const freePoints=(p:Player)=>earnedPoints(p)-spentPoints(p);
export const RESET_COINS=10;
const isTalent=(x:string):x is TalentId=>(TALENT_IDS as readonly string[]).includes(x);
/** Powód niedostępności albo null. Wspólne źródło dla silnika i UI. */
export function pathBlocked(p:Player,action:string):string|null{
 const [,verb,arg]=action.split(':');
 if(p.combat)return 'Najpierw zakończ pojedynek.';if(p.school?.active)return 'Najpierw dokończ zajęcia.';
 if(verb==='learn'){
  if(!isTalent(arg))return 'Nieznany talent.';const t=TALENTS[arg];
  if(hasTalent(p,arg))return 'Talent poznany.';
  if(t.excludes&&hasTalent(p,t.excludes))return 'Wyklucza się z talentem: '+TALENTS[t.excludes].name+'.';
  if(affinity(p,t.spec)<TIERS[t.tier].need)return 'Wymaga biegłości '+TIERS[t.tier].need+' ('+SPECIALIZATIONS[t.spec].name+').';
  if(t.tier>0&&!treeOf(t.spec).some(x=>TALENTS[x].tier===t.tier-1&&hasTalent(p,x)))return 'Najpierw poznaj talent poprzedniego stopnia.';
  const limit=tierLimit(p,arg);if(limit)return limit;
  return freePoints(p)<COST[t.tier]?'Brakuje punktów talentów: koszt '+COST[t.tier]+'.':null;
 }
 if(verb==='way'||verb==='skill')return wayBlocked(p,verb,arg);
 if(verb==='reset')return !talentsOf(p).length?'Nie masz jeszcze talentów.':p.location!=='dorm'?'Udaj się: Pokój wspólny.':p.coins<RESET_COINS?'Wymaga '+RESET_COINS+' sykli.':null;
 if(verb==='mend')return !hasTalent(p,'soothing')?'Wymaga talentu Kojące dłonie.':p.spells.mend===undefined?'Nie znasz Episkey.':p.hp>=maxHP(p)?'Masz pełne zdrowie.':p.mana<SPELLS.mend.cost?'Wymaga '+SPELLS.mend.cost+' EM.':null;
 if(verb==='runes')return !hasTalent(p,'old-runes')?'Wymaga talentu Dawne runy.':p.flags.includes('runes-read')?'Runy odczytane.':p.location!=='library'?'Udaj się: Biblioteka.':null;
 return 'Nieznana czynność.';
}
export const mendPower=(p:Player)=>10+p.attrs.empathy+Math.floor((p.spells.mend??0)/25)+(hasTalent(p,'soothing')?6:0);
/** Modyfikuje przekazaną kopię stanu. */
export function pathAct(q:Player,action:string):boolean{
 if(pathBlocked(q,action)!==null)return false;const [,verb,arg]=action.split(':');
 if(verb==='learn'){(q.path??={talents:[]}).talents.push(arg as TalentId);q.updated=Date.now();note(q,'Poznano talent: '+TALENTS[arg as TalentId].name+'.')}
 else if(verb==='way')takeWay(q,arg as SpecId);else if(verb==='skill')takeSkill(q,arg as SkillId);
 else if(verb==='reset'){q.path!.talents=[];q.coins-=RESET_COINS;step(q,2);note(q,'Twoja droga jest przemyślana na nowo. Punkty talentów wróciły do puli.')}
 else if(verb==='mend'){q.mana-=SPELLS.mend.cost;q.hp=clamp(q.hp+mendPower(q),0,maxHP(q));q.updated=Date.now()}
 else{flag(q,'runes-read');xp(q,12);step(q);note(q,'Dawne runy odczytane. Opisują strażnika, który słucha tych, co znają jego imię.')}
 return true;
}
/** Zaklęcia, które w walce działają tylko dzięki talentom. */
export const combatReady=(p:Player,k:SpellId)=>SPELLS[k].combat||(k==='levitate'&&(hasTalent(p,'animate')||hasTalent(p,'grand-change')))||(k==='repair'&&hasTalent(p,'barrier'));
export type PathRecord={talents:TalentId[]}&WayRecord;
export function validatePath(x:unknown):x is PathRecord{
 const t=(x as PathRecord|null)?.talents;
 return validWay(x)&&Array.isArray(t)&&t.every(v=>typeof v==='string'&&isTalent(v))&&new Set(t).size===t.length&&t.every(v=>!TALENTS[v].excludes||!t.includes(TALENTS[v].excludes!));
}
