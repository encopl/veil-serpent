/** Silnik questów z pakietów `content/quests`. Treść jest danymi, a ten moduł jako jedyny zmienia stan questa. */
import {fieldCost,wayOf} from './way';
import {WAY_ECHO} from './wayEcho';
import {WAY_FATE} from './wayFate';
import {ATTRS,LOCATIONS,MORALS,SPELLS,type Attribute,type House,type Location,type Moral,type SpellId} from './data';
import {DAY,MONTHS} from './calendar';
import {monthOpen,yearOf} from './year';
import {beginCombat} from './combat';
import {POTIONS,addPotion,potionCount,type PotionId} from './craft';
import {SUBJECTS,type SubjectId} from './curriculum';
import {addTrace,darkOf} from './darkArts';
import {ensureSchool,progress} from './education';
import {ENEMIES,type EnemyId} from './enemies';
import {armed} from './encounters';
import {busy,clamp,flag,moral,note,step as pass,xp,type Player,type Relation} from './engine';
import {legacyNeeds,mendable,type AllyId,type Legacy} from './legacy';
import {MENTORS,addTrust,mentorTrust,type MentorId} from './mentors';
import type {PersonId} from './people';
import {changeRelation,nameOf,relationOf,type Acquaintance} from './social';
import {SPECIALIZATIONS,affinity,type SpecId} from './specializations';
import {TALENTS,hasTalent,type TalentId} from './talents';
import type {TripId} from './trips';
/** Rozwój postaci: gracz widzi te progi, dlatego niespełniona opcja jest pokazana razem z powodem. */
export type Growth={/** Od 1.5.0: suma wyborów z siedmiu lat, liczona w legacy.ts. */legacy?:Legacy;attr?:Partial<Record<Attribute,number>>;levelMin?:number;lessons?:Partial<Record<SubjectId,number>>;knowledge?:Partial<Record<SubjectId,number>>;practice?:Partial<Record<SubjectId,number>>;/** Wymaga znajomości czaru, także przy progu 0. */mastery?:Partial<Record<SpellId,number>>;talent?:TalentId;affinity?:Partial<Record<SpecId,number>>;mentorTrust?:Partial<Record<MentorId,number>>};
/** Wszystkie pola naraz (AND). Alternatywy zapisuje `any`. */
export type Condition=Growth&{moral?:Partial<Record<Moral,number>>;flagsNone?:readonly string[];stageMin?:number;/** Rok, do którego należy `monthFrom`, a w `start` także cały quest. Brak oznacza pierwszy. */year?:2|3|4|5|6|7;monthFrom?:number;suspicionMin?:number;house?:readonly House[];/** Od 1.9.0: główna droga. */way?:readonly SpecId[];flagsAll?:readonly string[];flagsAny?:readonly string[];quest?:{id:string;ending:string};/** Pamiątka: wyjazd zakończony w ten sposób. */trip?:{id:string;end:string};rel?:Partial<Record<Acquaintance,Partial<Relation>>>;/** Najwyżej tyle: chłód albo brak zaufania. */relMax?:Partial<Record<Acquaintance,Partial<Relation>>>;/** Od 1.6.2: ta osoba pamięta Ci krzywdę, której jeszcze nie naprawiono. */hurt?:AllyId;any?:readonly Condition[]};
export type QuestEffects={flags?:readonly string[];points?:number;moral?:Partial<Record<Moral,number>>;rel?:Partial<Record<Acquaintance,Partial<Relation>>>;mentor?:Partial<Record<MentorId,number>>;/** Od 1.0.0: ślad na różdżce. Nikt go nie zauważa od razu. */trace?:number};
export type QuestChoice={title:string;desc:string;result:string;next?:string;fight?:{enemy:EnemyId;win:string;lose:string};need?:Condition;spell?:SpellId;/** Od 0.8.0: zużywa jedną porcję. */potion?:PotionId;effects?:QuestEffects};
export type QuestStep={id:string;location:Location;title:string;/** Od 1.0.0: miesiąc roku questa, w którym scena się zaczyna. */monthFrom?:number;/** Od 1.6.2: ile dni musi minąć od poprzedniej sceny. */wait?:number;text:string;variants?:readonly {when:Condition;text:string}[];choices:readonly QuestChoice[]};
export type QuestEnding={id:string;title:string;text:string;effects?:QuestEffects};
export type QuestSize='short'|'medium'|'long'|'chapter';
export type Quest={id:string;title:string;size:QuestSize;giver:PersonId;summary:string;start:Condition;first:string;/** Inna pierwsza scena zależna od przeszłości. Pierwszy spełniony wpis zastępuje `first`. */entries?:readonly {when:Condition;step:string}[];steps:readonly QuestStep[];endings:readonly QuestEnding[];notes?:string};
/** `step` wskazuje bieżącą scenę, a null oznacza ukończenie. `choices` to `<krok>:<numer>`. Dni liczone od 1. */
export type QuestRecord={step:string|null;choices:string[];ending?:string;started:number;day:number};
export type QuestRecords=Record<string,QuestRecord>;
const packages=import.meta.glob<{package:number;quests:Quest[]}>('../content/quests/*.json',{eager:true,import:'default'});
export const QUESTS:readonly Quest[]=Object.values(packages).sort((a,b)=>a.package-b.package).flatMap(p=>p.quests);
const BY_ID=new Map(QUESTS.map(q=>[q.id,q]));
export const questOf=(id:string)=>BY_ID.get(id);
export const stepOf=(q:Quest,id:string)=>q.steps.find(s=>s.id===id);
export const questRecord=(p:Player,id:string):QuestRecord|undefined=>p.quests&&Object.hasOwn(p.quests,id)?p.quests[id]:undefined;
export const QUEST_XP:Record<QuestSize,number>={short:8,medium:16,long:30,chapter:60};
/** Walka w queście nosi identyfikator wyboru, więc zapisany pojedynek zna swoją kontynuację. */
const FIGHT='q:';
const each=<K extends string>(r:Partial<Record<K,number>>|undefined)=>Object.entries(r??{}) as [K,number][];
/** Progi rozwoju z warunku, gotowe do pokazania graczowi. Wyłącznie odczyt istniejącego stanu. */
function growth(p:Player,c:Growth):{ok:boolean;text:string}[]{
 const out:{ok:boolean;text:string}[]=[],need=(ok:boolean,text:string)=>void out.push({ok,text});
 if(c.legacy)out.push(...legacyNeeds(p,c.legacy));
 for(const [k,n] of each(c.attr))need(p.attrs[k]>=n,ATTRS[k]+' '+n);
 if(c.levelMin!==undefined)need(p.level>=c.levelMin,'poziom '+c.levelMin);
 for(const [k,n] of each(c.lessons))need(progress(p,k).lessons>=n,'lekcje: '+SUBJECTS[k].name+' '+n);
 for(const [k,n] of each(c.knowledge))need(progress(p,k).knowledge>=n,'wiedza: '+SUBJECTS[k].name+' '+n);
 for(const [k,n] of each(c.practice))need(progress(p,k).practice>=n,'praktyka: '+SUBJECTS[k].name+' '+n);
 for(const [k,n] of each(c.mastery))need(p.spells[k]!==undefined&&p.spells[k]!>=n,p.spells[k]===undefined?'poznane zaklęcie '+SPELLS[k].name+(n?' i opanowanie '+n:''):'opanowanie '+SPELLS[k].name+' '+n);
 if(c.talent)need(hasTalent(p,c.talent),'talent '+TALENTS[c.talent].name);
 for(const [k,n] of each(c.affinity))need(affinity(p,k)>=n,'biegłość: '+SPECIALIZATIONS[k].name+' '+n);
 for(const [k,n] of each(c.mentorTrust))need(mentorTrust(p,k)>=n,'zaufanie: '+MENTORS[k].name+' '+n);
 return out;
}
const growthGaps=(p:Player,c:Growth)=>growth(p,c).flatMap(g=>g.ok?[]:[g.text]);
/** Cechy i umiejętności, dzięki którym opcja jest otwarta. Dla spełnionej alternatywy tylko te z niej. */
export function strengths(p:Player,c:Condition|undefined):string[]{
 if(!c||!meets(p,c))return [];const best=c.any?.find(x=>meets(p,x));return [...growth(p,c).map(g=>g.text),...strengths(p,best)];
}
/** Warunki fabularne: przeszłość, charakter i relacje. O ich niespełnieniu gracz się nie dowiaduje. */
function storyMet(p:Player,c:Condition):boolean{
 return (c.stageMin===undefined||p.stage>=c.stageMin)&&(!c.year||yearOf(p)>=c.year)&&(c.monthFrom===undefined||monthOpen(p,c.monthFrom,c.year))&&(c.suspicionMin===undefined||darkOf(p).suspicion>=c.suspicionMin)
  &&(!c.house||c.house.includes(p.house))&&(!c.way||(!!wayOf(p)&&c.way.includes(wayOf(p)!)))&&(!c.flagsAll||c.flagsAll.every(f=>p.flags.includes(f)))&&(!c.flagsAny||c.flagsAny.some(f=>p.flags.includes(f)))
  &&(!c.flagsNone||!c.flagsNone.some(f=>p.flags.includes(f)))&&each(c.moral).every(([k,n])=>p.morals[k]>=n)
  &&(!c.quest||questRecord(p,c.quest.id)?.ending===c.quest.ending)
  &&(!c.hurt||mendable(p,c.hurt))&&(!c.trip||p.travel?.done[c.trip.id as TripId]?.end===c.trip.end)
  &&(!c.rel||(Object.entries(c.rel) as [Acquaintance,Partial<Relation>][]).every(([who,r])=>(Object.entries(r) as [keyof Relation,number][]).every(([k,v])=>relationOf(p,who)[k]>=v)))
  &&(!c.relMax||(Object.entries(c.relMax) as [Acquaintance,Partial<Relation>][]).every(([who,r])=>(Object.entries(r) as [keyof Relation,number][]).every(([k,v])=>relationOf(p,who)[k]<=v)));
}
export const meets=(p:Player,c:Condition|undefined):boolean=>!c||(storyMet(p,c)&&!growthGaps(p,c).length&&(!c.any||c.any.some(x=>meets(p,x))));
/** Powód niespełnienia: null, gdy warunek jest spełniony, `hidden`, gdy zdradziłby fabułę, a w pozostałych przypadkach tekst progów. */
export function whyNot(p:Player,c:Condition|undefined):string|null|typeof HIDDEN{
 if(!c||meets(p,c))return null;if(!storyMet(p,c))return HIDDEN;
 const gaps=growthGaps(p,c);if(c.any&&!c.any.some(x=>meets(p,x))){const open=c.any.map(x=>whyNot(p,x)).filter((x):x is string=>typeof x==='string');if(!open.length)return HIDDEN;gaps.push(open.join(' albo '))}
 return gaps.join(', ');
}
export const HIDDEN=Symbol('hidden');
export type QuestStatus='hidden'|'available'|'active'|'finished';
export function questStatus(p:Player,q:Quest):QuestStatus{
 const r=questRecord(p,q.id);if(r)return r.step===null?'finished':'active';
 // Nierozpoczęte sprawy z poprzedniego roku nie czekają. Rozpoczęte można dokończyć.
 return (q.start.year??1)===yearOf(p)&&meets(p,q.start)?'available':'hidden';
}
export const questsWith=(p:Player,status:QuestStatus)=>QUESTS.filter(q=>questStatus(p,q)===status);
export const entryStep=(p:Player,q:Quest)=>q.entries?.find(e=>meets(p,e.when))?.step??q.first;
/** Scena do rozegrania: bieżąca albo pierwsza, jeżeli quest dopiero czeka. */
export function questScene(p:Player,q:Quest):QuestStep|undefined{const s=questStatus(p,q);return s==='available'?stepOf(q,entryStep(p,q)):s==='active'?stepOf(q,questRecord(p,q.id)!.step!):undefined}
export const sceneText=(p:Player,s:QuestStep)=>s.variants?.find(v=>meets(p,v.when))?.text??s.text;
/** Zdanie o tym, co w poprzedniej scenie zmieniła główna droga. */
const wayFates=(p:Player)=>Object.entries(WAY_FATE).filter(([k])=>{const [id,end]=k.split(':');return questRecord(p,id)?.ending===end}).map(e=>e[1]);
/** Co zostało z questa głównej drogi, jednym zdaniem do kroniki. */
export const wayFateTraces=(p:Player):string[]=>wayFates(p).map(f=>f.after);
/** Historia domu w kronice: tytuł zakończenia i jego pierwsze zdanie. */
export const houseTraces=(p:Player):string[]=>QUESTS.filter(q=>/^y\d-house-/.test(q.id)).flatMap(q=>{const e=q.endings.find(x=>x.id===questRecord(p,q.id)?.ending);return e?[q.title+': „'+e.title.replace(/[„”]/g,'')+'”. '+e.text.slice(0,e.text.indexOf('. ')+1)]:[]});
export const wayEcho=(p:Player,q:Quest):string|undefined=>{if(q.id==='ch14'&&questScene(p,q)?.id==='s4')return wayFates(p)[0]?.supper;const last=questRecord(p,q.id)?.choices.at(-1);return last?WAY_ECHO[q.id+':'+last]:undefined};
/** Opcja z niespełnionym warunkiem fabularnym jest ukryta. Opcja, której brakuje tylko rozwoju, jest widoczna z powodem blokady. */
export const choiceVisible=(p:Player,c:QuestChoice)=>whyNot(p,c.need)!==HIDDEN;
/** Kiedy scena się zacznie, jeżeli jest jeszcze za wcześnie. Rozdziały rozkładają się dzięki temu na cały rok. */
const STEP_YEAR=new Map(QUESTS.flatMap(q=>q.steps.map(s=>[s,q.start.year??1] as const)));
const STEP_QUEST=new Map(QUESTS.flatMap(q=>q.steps.filter(s=>s.wait).map(s=>[s,q.id] as const)));
/** Ile dni zostało do sceny, która wymaga przerwy. */
const waitLeft=(p:Player,s:QuestStep)=>s.wait?Math.max(0,(questRecord(p,STEP_QUEST.get(s)??'')?.day??0)+s.wait-today(p)):0;
export function sceneLater(p:Player,s:QuestStep):string|null{
 if(s.monthFrom!==undefined&&!monthOpen(p,s.monthFrom,STEP_YEAR.get(s)))return 'Dalszy ciąg od miesiąca: '+MONTHS[s.monthFrom].toLowerCase()+'.';
 const days=waitLeft(p,s);return days?'Dalszy ciąg za '+days+(days===1?' dzień.':' dni.'):null;
}
/** Akcja `q:<quest>:<krok>:<numer wyboru>`. Krok w akcji sprawia, że powtórzone dotknięcie nic nie robi. */
function parse(action:string){const [,id,step,n]=action.split(':'),q=questOf(id??''),s=q&&stepOf(q,step??'');return {q,s,n,c:s&&/^\d$/.test(n??'')?s.choices[Number(n)]:undefined}}
export function questBlocked(p:Player,action:string):string|null{
 const {q,s,c}=parse(action);if(!q||!s||!c)return 'Nieznany wybór.';
 if(busy(p))return 'Najpierw dokończ bieżącą czynność.';
 const status=questStatus(p,q);if(status==='finished')return 'Quest ukończony.';if(status==='hidden')return 'Jeszcze niedostępne.';
 if(questScene(p,q)!==s)return 'Ta scena już minęła.';if(!choiceVisible(p,c))return 'Jeszcze niedostępne.';
 const later=sceneLater(p,s);if(later)return later;
 if(p.location!==s.location)return 'Udaj się: '+LOCATIONS[s.location].name+'.';
 const gap=whyNot(p,c.need);if(gap)return 'Wymaga: '+String(gap)+'.';
 if(c.spell){if(p.spells[c.spell]===undefined)return 'Nie znasz zaklęcia '+SPELLS[c.spell].name+'.';if(p.mana<fieldCost(p,c.spell))return 'Za mało energii: '+SPELLS[c.spell].name+' wymaga '+fieldCost(p,c.spell)+' EM, masz '+p.mana+'.'}
 if(c.potion&&!potionCount(p,c.potion))return 'Nie masz: '+POTIONS[c.potion].name+'.';
 if(c.fight){if(p.hp<1)return 'Najpierw odpocznij.';if(ENEMIES[c.fight.enemy].tier>1&&!armed(p))return 'Najpierw poznaj zaklęcie, które rani.'}
 return null;
}
const signed=(n:number)=>(n>0?'+':'−')+Math.abs(n);
/** Wykonuje skutki i zwraca ich opis. Flagi zostają ukryte. */
function apply(q:Player,quest:string,e:QuestEffects|undefined):string[]{
 const out:string[]=[];if(!e)return out;
 for(const f of e.flags??[])flag(q,f);
 // Rozstrzygnięty Puchar jest historią, więc późniejsze questy nie dopisują punktów.
 if(e.points&&!q.school?.cup){const l=ensureSchool(q).ledger,k='quest:'+quest;l[k]=clamp((l[k]??0)+e.points,-50,50);out.push('punkty domu '+signed(e.points))}
 for(const [k,v] of Object.entries(e.moral??{}) as [Moral,number][]){moral(q,k,v);out.push(MORALS[k].toLowerCase()+' '+signed(v))}
 for(const [who,r] of Object.entries(e.rel??{}) as [Acquaintance,Partial<Relation>][])for(const [k,v] of Object.entries(r) as [keyof Relation,number][]){changeRelation(q,who,k,v);out.push(({trust:'zaufanie',respect:'respekt',fear:'strach'})[k]+': '+nameOf(who)+' '+signed(v))}
 for(const [m,v] of Object.entries(e.mentor??{}) as [MentorId,number][]){addTrust(q,m,v);out.push('zaufanie: '+MENTORS[m].name+' '+signed(v))}
 if(e.trace){addTrace(q,e.trace,0);out.push('ślad na różdżce +'+e.trace)}
 return out;
}
const today=(p:Player)=>Math.floor(p.time/DAY)+1;
/** Przejście do następnej sceny albo zakończenia. Zwraca linie do pokazania graczowi. */
function advance(q:Player,quest:Quest,to:string,gains:string[]):string[]{
 const r=q.quests![quest.id];r.day=today(q);
 if(!to.startsWith('end:')){r.step=to;const s=stepOf(quest,to)!;return [...(gains.length?[gains.join(' · ')+'.']:[]),'Dalej: '+s.title+' ('+LOCATIONS[s.location].name+').']}
 const end=quest.endings.find(e=>e.id===to.slice(4))!;r.step=null;r.ending=end.id;
 const all=[...gains,...apply(q,quest.id,end.effects),QUEST_XP[quest.size]+' doświadczenia'];xp(q,QUEST_XP[quest.size]);
 note(q,'Quest „'+quest.title+'”: '+end.title+'.');return [end.text,all.join(' · ')+'.'];
}
export function questAct(q:Player,action:string):boolean{
 if(questBlocked(q,action)!==null)return false;const {q:quest,s,c,n}=parse(action);if(!quest||!s||!c)return false;
 const r=(q.quests??={})[quest.id]??={step:s.id,choices:[],started:today(q),day:today(q)};
 r.choices.push(s.id+':'+n);
 if(c.spell){q.mana-=fieldCost(q,c.spell);q.spells[c.spell]=clamp((q.spells[c.spell]??0)+10,0,100)}
 if(c.potion)addPotion(q,c.potion,-1);
 const gains=apply(q,quest.id,c.effects);
 if(c.fight){r.step=s.id;beginCombat(q,c.fight.enemy,action);q.combat!.log.unshift(c.result);return true}
 const lines=advance(q,quest,c.next!,gains);ensureSchool(q).report={title:quest.title,lines:[c.result,...lines]};pass(q);return true;
}
/** Rozstrzygnięcie walki z questa. Zwraca false, jeżeli starcie do questa nie należy. */
export function questFightDone(q:Player,encounter:string|undefined,won:boolean):boolean{
 if(!encounter?.startsWith(FIGHT))return false;const {q:quest,s,c}=parse(encounter);
 if(quest&&s&&c?.fight&&questRecord(q,quest.id)?.step===s.id)ensureSchool(q).report={title:quest.title,lines:[won?'Starcie wygrane.':'Starcie przerwane. Historia toczy się dalej.',...advance(q,quest,won?c.fight.win:c.fight.lose,[])]};
 return true;
}
const day=(v:unknown)=>typeof v==='number'&&Number.isInteger(v)&&v>=1;
/** Sprawdza kształt, a nie treść: zapis z questem usuniętym z gry nadal się otwiera. */
export function validateQuests(x:unknown):x is QuestRecords{
 if(!x||typeof x!=='object'||Array.isArray(x))return false;
 return Object.entries(x).every(([id,v])=>{const r=v as QuestRecord;if(!r||typeof r!=='object'||!Array.isArray(r.choices)||r.choices.length>50||!r.choices.every(c=>typeof c==='string')||!day(r.started)||!day(r.day))return false;
  const q=questOf(id);if(r.step===null?typeof r.ending!=='string':typeof r.step!=='string'||r.ending!==undefined)return false;
  return !q||(r.step===null?q.endings.some(e=>e.id===r.ending):!!stepOf(q,r.step))});
}
