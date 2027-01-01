/**
 * Główna droga od 1.9.0. Wybiera się ją od roku III, a zmienić można raz w roku, we wrześniu. Droga nie jest charakterem:
 * otwiera własne rozwiązania i sceny, ale niczego nie mówi o tym, czy ktoś jest dobry.
 */
import {WEEK} from './calendar';
import {LOCATIONS,SPELLS,type House,type SpellId} from './data';
import type {Player} from './engine';
import {note,step} from './engine';
import {SKILLS,SKILL_IDS,type Perk,type SkillId,type SkillYear} from './skills';
import {SPECIALIZATIONS,SPEC_IDS,affinity,type SpecId} from './specializations';
import {freePoints} from './talents';
import {yearOf,yearTime} from './year';
export {type SkillId};
/** `since` to rok ostatniego wyboru, `past` porzucone drogi od najstarszej. */
export type WayRecord={way?:SpecId;since?:number;past?:SpecId[];skills?:SkillId[]};
export const WAY_YEAR=3,WAY_NEED=10,SKILL_COST=2,CHANGE_TIME=2;
export const wayOf=(p:Player):SpecId|undefined=>p.path?.way;
export const skillsOf=(p:Player):readonly SkillId[]=>p.path?.skills??[];
export const hasPerk=(p:Player,k:Perk)=>skillsOf(p).some(s=>SKILLS[s].perk===k);
/** Koszt zaklęcia poza walką: w questach i na wyprawach. */
export const fieldCost=(p:Player,k:SpellId)=>hasPerk(p,'thrift')?Math.ceil(SPELLS[k].cost/2):SPELLS[k].cost;
export const pairOf=(spec:SpecId,year:SkillYear)=>SKILL_IDS.filter(s=>SKILLS[s].spec===spec&&SKILLS[s].year===year);
export const WAYS:Record<SpecId,{able:string;weak:string;question:string}>={
 duelist:{able:'Rozstrzygasz spór honorowym pojedynkiem, na który obie strony się zgadzają.',weak:'Ludzie sprawdzają się na Tobie, także słabsi.',question:'Czy przegrać celowo, jeśli to komuś pomoże?'},
 defender:{able:'Bierzesz na siebie cudze ryzyko albo karę.',weak:'Trudno Ci przyjąć pomoc.',question:'Kogo osłaniasz, kiedy ktoś tego nie chce?'},
 healer:{able:'Widzisz, kto ukrywa ból, i umiesz o niego zapytać.',weak:'Pacjenci przychodzą wtedy, kiedy brakuje czasu.',question:'Czy leczyć kogoś, kto skrzywdził innych?'},
 transmuter:{able:'Budujesz przejście, schronienie albo zastępstwo.',weak:'Zdarza Ci się naprawiać rzeczy zamiast rozmawiać.',question:'Czy naprawiać coś, co ktoś chciał zniszczyć?'},
 scholar:{able:'Sprawdzasz źródło i obalasz fałszywy dowód.',weak:'Wiesz rzeczy, których ludzie nie chcą słyszeć.',question:'Czy ogłosić prawdę, która zaszkodzi niewinnym?'},
 dark:{able:'Rozpoznajesz klątwy, układy i ich prawdziwą cenę.',weak:'Ludzie milkną, kiedy wchodzisz.',question:'Do czego wolno użyć zakazanej wiedzy?'}
};
/** Opiekun domu zaczyna tę rozmowę po swojemu. */
export const HEAD_TALK:Record<House,string>={
 veyr:'Snape nie proponuje krzesła. „Wszystkiego po trochu”, czyta z pergaminu z Twoim nazwiskiem. „Tak ocenia się sztućce. Proszę wskazać jedną rzecz, w której nie będę musiał Cię poprawiać”.',
 aster:'Flitwick zeskakuje ze stosu książek i podaje Ci trzy różne lupy. „Każda pokazuje to samo”, mówi. „Ale przez żadną nie da się patrzeć naraz z innymi. Którą wybierasz na dłużej?”',
 thorn:'McGonagall nalewa herbatę do dwóch filiżanek i odsuwa cukier. „Trzeci rok”, mówi. „Do tej pory próbuje się wszystkiego. Teraz proszę mi powiedzieć, do kogo mam posyłać ludzi, którzy zapytają o Ciebie”.',
 sol:'Sprout przesadza przy Tobie młody bez. „Na razie rośnie we wszystkie strony”, mówi i wyciera ręce. „Ładnie. Ale kwitnie dopiero wtedy, gdy wybierze pień. Myślisz już o swoim?”'
};

const isSpec=(x:unknown):x is SpecId=>(SPEC_IDS as readonly unknown[]).includes(x);
export const isSkill=(x:unknown):x is SkillId=>(SKILL_IDS as readonly unknown[]).includes(x);
/** Kiedy można zmienić drogę: we wrześniu i nie w tym samym roku, w którym ją wybrano. */
const changeable=(p:Player)=>yearTime(p)<WEEK&&p.path?.since!==yearOf(p);
export function wayBlocked(p:Player,verb:string,arg:string):string|null{
 const now=wayOf(p);
 if(verb==='way'){
  if(!isSpec(arg))return 'Nieznana droga.';if(yearOf(p)<WAY_YEAR)return 'Główną drogę wybiera się od trzeciego roku.';if(now===arg)return 'To już Twoja droga.';
  if(now&&!changeable(p))return 'Drogę można zmienić raz w roku, we wrześniu.';if(affinity(p,arg)<WAY_NEED)return 'Wymaga biegłości '+WAY_NEED+' ('+SPECIALIZATIONS[arg].name+').';
  return p.location==='dorm'?null:'Udaj się: '+LOCATIONS.dorm.name+'.';
 }
 if(!isSkill(arg))return 'Nieznana umiejętność.';const s=SKILLS[arg];
 if(skillsOf(p).includes(arg))return 'Umiejętność poznana.';if(s.spec!==now)return 'Ta umiejętność należy do innej drogi.';if(yearOf(p)<s.year)return 'Od roku '+({4:'IV',5:'V',6:'VI',7:'VII'})[s.year]+'.';
 if(pairOf(s.spec,s.year).some(x=>skillsOf(p).includes(x)))return 'Wybrano już drugą umiejętność z tego roku.';
 return freePoints(p)<SKILL_COST?'Brakuje punktów talentów: koszt '+SKILL_COST+'.':null;
}
/** Zmiana drogi oddaje punkty za jej umiejętności. Talenty zostają. */
export function takeWay(q:Player,id:SpecId){
 const r=q.path??={talents:[]},old=r.way;if(old){(r.past??=[]).push(old);delete r.skills}
 r.way=id;r.since=yearOf(q);step(q,old?CHANGE_TIME:1);note(q,(old?'Nowa główna droga: ':'Główna droga: ')+SPECIALIZATIONS[id].name+'.');
}
export function takeSkill(q:Player,id:SkillId){(q.path!.skills??=[]).push(id);q.updated=Date.now();note(q,'Umiejętność drogi: '+SKILLS[id].name+'.')}
/** Kronika pamięta drogę i każdą zmianę. */
export const wayTraces=(p:Player):string[]=>{const now=wayOf(p),past=p.path?.past??[];return now?['Główna droga: '+(past.length?past.map(s=>SPECIALIZATIONS[s].name.toLowerCase()).join(', potem ')+', a w końcu ':'')+SPECIALIZATIONS[now].name.toLowerCase()+'.']:[]};
export function validWay(x:unknown):x is WayRecord{
 const r=x as WayRecord|null;if(!r||typeof r!=='object')return false;
 return (r.way===undefined?r.since===undefined&&r.skills===undefined&&r.past===undefined:isSpec(r.way)&&Number.isInteger(r.since)&&r.since!>=WAY_YEAR&&r.since!<=7)
  &&(r.past===undefined||(Array.isArray(r.past)&&r.past.length<=5&&r.past.every(isSpec)))
  &&(r.skills===undefined||(Array.isArray(r.skills)&&r.skills.every(isSkill)&&new Set(r.skills.map(s=>SKILLS[s].year)).size===r.skills.length&&r.skills.every(s=>SKILLS[s].spec===r.way)));
}
