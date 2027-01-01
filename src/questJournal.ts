/** Porządek w dzienniku: kategorie, kolejność, filtry i śledzenie. Czyta stan questów i nigdy ich nie zmienia ani nie przesuwa czasu. */
import {SPELLS} from './data';
import {POTIONS,potionCount} from './craft';
import type {Player} from './engine';
import {QUESTS,choiceVisible,questOf,questScene,questStatus,questsWith,whyNot,type Quest} from './quests';
export const CATEGORIES={story:'Główna historia',secrets:'Tajemnice',friends:'Towarzysze',house:'Dom',side:'Poboczne'} as const;
export type Category=keyof typeof CATEGORIES;
/** Osobny rejestr, a nie pole questa: kategoria służy tylko dziennikowi. Test pilnuje, że nikogo tu nie brakuje. */
const MEMBERS:Record<Category,readonly string[]>={
 story:['ch3','ch4','ch5','ch6','ch7','ch8','ch9','ch10','ch11','ch12','ch13','ch14','name','memories','mark','surname','sealed','shared','kept','v6-draco-promise','v6-headmaster','y2-letters','y2-page','y2-photo','y3-casket','y3-seventh','y3-ahead','y4-table'],
 secrets:['ash','y4-keys','y6-oath','portrait','page','clock','armour','chronicle','margin','v6-corridor','v6-whisper-books','v6-stone','v6-guardian','v6-forbidden-knowledge','v7-gate','v7-lamplighter','y2-corridor','y2-boggart','y2-name','y2-essay','y3-sentence','y3-vial','y4-river','y4-course','y4-umbrella','y5-hat','y5-binns','y5-found','y6-banned','y6-brew','y7-dark','y7-voice','y7-guardian'],
 friends:['wound','diagnosis','plants','reputation','duel','shield','letter','shoes','v6-duel-reputation','v6-courage-limit','v6-fair-win','v6-fred-debt','v6-neville-trust','v7-boat','v7-branch','y2-plant','y2-reserve','y2-bet','y2-race','y2-draw','y2-harry','y3-friendly','y3-first','y3-captain','y3-loud','y4-doors','y4-practice','y4-standby','y4-chess','y5-stand','y5-wednesday','y5-career','y5-branch','y5-trial','y5-clock','y6-skates','y6-office','y6-splinch','y6-seedling','y6-final','y7-neville','y7-draco','y7-harry','y7-hermione','y7-weasleys','y7-luna','y7-lupin','y7-teachers','y7-aunt','y7-rhys','y2-promise','y3-burn','y4-owl','y5-ticket','y6-letters','y7-return'],
 house:['courage','privilege','knowledge','justice','y4-house-thorn','y4-house-veyr','y4-house-aster','y4-house-sol','y6-house-thorn','y6-house-veyr','y6-house-aster','y6-house-sol'],
 side:['prank','seed','recipe','flitwick','transfiguration','repair','fear','rat','creature','chess','book','prefect','dobby','table','v6-potion','v6-precision','v6-roots','v6-transmutation','v7-lost','v7-wrappers','y2-small','y2-hatch','y2-flint','y2-socks','y2-night','y2-nick','y2-roots','y3-lost','y3-roof','y3-shop','y3-paper','y3-quiet','y3-homes','y3-sock','y4-useful','y4-mistake','y4-praise','y4-next','y5-radio','y5-saturday','y5-aid','y6-waltz','y6-tobias','y6-foal','y6-shop','y6-radio','y5-way-duelist','y5-way-defender','y5-way-healer','y5-way-transmuter','y5-way-scholar','y5-way-dark']
};
export const CATEGORY_OF:Readonly<Record<string,Category>>=Object.fromEntries((Object.keys(MEMBERS) as Category[]).flatMap(c=>MEMBERS[c].map(id=>[id,c])));
export const categoryOf=(q:Quest):Category=>CATEGORY_OF[q.id]??'side';
/** Ile nowych spraw pokazać od razu w jednym miejscu. */
export const OFFERS=3;
/** Śledzony quest albo undefined, gdy jest ukończony, ukryty lub nie istnieje. Sam zapis zostaje nietknięty. */
export function trackedQuest(p:Player):Quest|undefined{const q=p.tracked===undefined?undefined:questOf(p.tracked);return q&&['active','available'].includes(questStatus(p,q))?q:undefined}
/** Włącza albo wyłącza śledzenie. Jedno na postać, bez czasu, wpisu w historii i wpływu na questa. */
export function track(p:Player,id:string):Player{
 const q=questOf(id);if(!q||!['active','available'].includes(questStatus(p,q)))return p;
 const next=structuredClone(p);if(trackedQuest(p)?.id===id)delete next.tracked;else next.tracked=id;return next;
}
/** Stała kolejność: śledzony, rozpoczęte, rozdział, potem w kolejności, w jakiej otwiera je fabuła, a przy remisie tytuł i identyfikator. */
export function inOrder(p:Player,quests:readonly Quest[]):Quest[]{
 const tracked=trackedQuest(p)?.id,key=(q:Quest)=>[q.id===tracked?0:1,questStatus(p,q)==='active'?0:1,q.size==='chapter'?0:1,q.start.stageMin??0,q.start.monthFrom??0];
 return [...quests].sort((a,b)=>{const x=key(a),y=key(b),i=x.findIndex((v,n)=>v!==y[n]);return i>=0?x[i]-y[i]:a.title.localeCompare(b.title,'pl')||(a.id<b.id?-1:1)});
}
/** Questy, których bieżąca scena rozgrywa się tam, gdzie stoi postać: rozpoczęte, kilka nowych i cała reszta. */
export function questsHere(p:Player):{active:Quest[];offers:Quest[];rest:Quest[]}{
 const here=(s:'active'|'available')=>inOrder(p,questsWith(p,s).filter(q=>questScene(p,q)!.location===p.location)),open=here('available');return {active:here('active'),offers:open.slice(0,OFFERS),rest:open.slice(OFFERS)};
}
export type JournalStatus='active'|'available'|'finished';
export type JournalFilter={status:JournalStatus;category:Category|'all'};
/** Ukończone od najnowszych, pozostałe w stałej kolejności. */
export function journal(p:Player,f:JournalFilter):Quest[]{
 const list=questsWith(p,f.status).filter(q=>f.category==='all'||categoryOf(q)===f.category);
 return f.status==='finished'?list.sort((a,b)=>p.quests![b.id].day-p.quests![a.id].day||a.title.localeCompare(b.title,'pl')):inOrder(p,list);
}
export const countBy=(p:Player,status:JournalStatus,category:Category|'all'='all')=>journal(p,{status,category}).length;
/** Czego brakuje do widocznych opcji bieżącej sceny. Opcje ukryte przez fabułę nie są zdradzane. */
export function hints(p:Player,q:Quest):string[]{
 const s=questScene(p,q);if(!s)return [];
 return [...new Set(s.choices.filter(c=>choiceVisible(p,c)).flatMap(c=>{const gap=whyNot(p,c.need);return [...(typeof gap==='string'?[gap]:[]),...(c.spell&&p.spells[c.spell]===undefined?['zaklęcie '+SPELLS[c.spell].name]:[]),...(c.potion&&!potionCount(p,c.potion)?['eliksir: '+POTIONS[c.potion].name]:[])]}))];
}
export const allCategorised=()=>QUESTS.every(q=>Object.hasOwn(CATEGORY_OF,q.id))&&Object.values(MEMBERS).flat().length===QUESTS.length;
