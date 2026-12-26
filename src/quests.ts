/** Silnik questów z pakietów `content/quests`. Treść jest danymi, a ten moduł jako jedyny zmienia stan questa. */
import {LOCATIONS,MORALS,NPCS,SPELLS,type House,type Location,type Moral,type Npc,type SpellId} from './data';
import {DAY,WEEK} from './calendar';
import {beginCombat} from './combat';
import {darkOf} from './darkArts';
import {ensureSchool} from './education';
import type {EnemyId} from './enemies';
import {busy,clamp,flag,moral,note,rel,step as pass,xp,type Player,type Relation} from './engine';
import {MENTORS,addTrust,type MentorId} from './mentors';
import type {PersonId} from './people';
export type Condition={stageMin?:number;monthFrom?:number;suspicionMin?:number;house?:readonly House[];flagsAll?:readonly string[];flagsAny?:readonly string[];quest?:{id:string;ending:string};rel?:Partial<Record<Npc,Partial<Relation>>>;any?:readonly Condition[]};
export type QuestEffects={flags?:readonly string[];points?:number;moral?:Partial<Record<Moral,number>>;rel?:Partial<Record<Npc,Partial<Relation>>>;mentor?:Partial<Record<MentorId,number>>};
export type QuestChoice={title:string;desc:string;result:string;next?:string;fight?:{enemy:EnemyId;win:string;lose:string};need?:Condition;spell?:SpellId;effects?:QuestEffects};
export type QuestStep={id:string;location:Location;title:string;text:string;variants?:readonly {when:Condition;text:string}[];choices:readonly QuestChoice[]};
export type QuestEnding={id:string;title:string;text:string;effects?:QuestEffects};
export type QuestSize='short'|'medium'|'long';
export type Quest={id:string;title:string;size:QuestSize;giver:PersonId;summary:string;start:Condition;first:string;steps:readonly QuestStep[];endings:readonly QuestEnding[];notes?:string};
/** `step` wskazuje bieżącą scenę, a null oznacza ukończenie. `choices` to `<krok>:<numer>`. Dni liczone od 1. */
export type QuestRecord={step:string|null;choices:string[];ending?:string;started:number;day:number};
export type QuestRecords=Record<string,QuestRecord>;
const packages=import.meta.glob<{package:number;quests:Quest[]}>('../content/quests/*.json',{eager:true,import:'default'});
export const QUESTS:readonly Quest[]=Object.values(packages).sort((a,b)=>a.package-b.package).flatMap(p=>p.quests);
const BY_ID=new Map(QUESTS.map(q=>[q.id,q]));
export const questOf=(id:string)=>BY_ID.get(id);
export const stepOf=(q:Quest,id:string)=>q.steps.find(s=>s.id===id);
export const questRecord=(p:Player,id:string):QuestRecord|undefined=>p.quests&&Object.hasOwn(p.quests,id)?p.quests[id]:undefined;
export const QUEST_XP:Record<QuestSize,number>={short:8,medium:16,long:30};
/** Walka w queście nosi identyfikator wyboru, więc zapisany pojedynek zna swoją kontynuację. */
const FIGHT='q:';
export function meets(p:Player,c:Condition|undefined):boolean{
 if(!c)return true;
 return (c.stageMin===undefined||p.stage>=c.stageMin)&&(c.monthFrom===undefined||p.time>=c.monthFrom*WEEK)&&(c.suspicionMin===undefined||darkOf(p).suspicion>=c.suspicionMin)
  &&(!c.house||c.house.includes(p.house))&&(!c.flagsAll||c.flagsAll.every(f=>p.flags.includes(f)))&&(!c.flagsAny||c.flagsAny.some(f=>p.flags.includes(f)))
  &&(!c.quest||questRecord(p,c.quest.id)?.ending===c.quest.ending)&&(!c.any||c.any.some(x=>meets(p,x)))
  &&(!c.rel||(Object.entries(c.rel) as [Npc,Partial<Relation>][]).every(([who,r])=>(Object.entries(r) as [keyof Relation,number][]).every(([k,v])=>p.rels[who][k]>=v)));
}
export type QuestStatus='hidden'|'available'|'active'|'finished';
export function questStatus(p:Player,q:Quest):QuestStatus{
 const r=questRecord(p,q.id);if(r)return r.step===null?'finished':'active';
 return meets(p,q.start)?'available':'hidden';
}
export const questsWith=(p:Player,status:QuestStatus)=>QUESTS.filter(q=>questStatus(p,q)===status);
/** Scena do rozegrania: bieżąca albo pierwsza, jeżeli quest dopiero czeka. */
export function questScene(p:Player,q:Quest):QuestStep|undefined{const s=questStatus(p,q);return s==='available'?stepOf(q,q.first):s==='active'?stepOf(q,questRecord(p,q.id)!.step!):undefined}
export const sceneText=(p:Player,s:QuestStep)=>s.variants?.find(v=>meets(p,v.when))?.text??s.text;
/** Opcja z niespełnionym warunkiem jest dodatkiem, o którym gracz nie wie, więc UI jej nie pokazuje. */
export const choiceVisible=(p:Player,c:QuestChoice)=>meets(p,c.need);
/** Akcja `q:<quest>:<krok>:<numer wyboru>`. Krok w akcji sprawia, że powtórzone dotknięcie nic nie robi. */
function parse(action:string){const [,id,step,n]=action.split(':'),q=questOf(id??''),s=q&&stepOf(q,step??'');return {q,s,n,c:s&&/^\d$/.test(n??'')?s.choices[Number(n)]:undefined}}
export function questBlocked(p:Player,action:string):string|null{
 const {q,s,c}=parse(action);if(!q||!s||!c)return 'Nieznany wybór.';
 if(busy(p))return 'Najpierw dokończ bieżącą czynność.';
 const status=questStatus(p,q);if(status==='finished')return 'Quest ukończony.';if(status==='hidden')return 'Jeszcze niedostępne.';
 if(questScene(p,q)!==s)return 'Ta scena już minęła.';if(!choiceVisible(p,c))return 'Jeszcze niedostępne.';
 if(p.location!==s.location)return 'Udaj się: '+LOCATIONS[s.location].name+'.';
 if(c.spell){if(p.spells[c.spell]===undefined)return 'Nie znasz zaklęcia '+SPELLS[c.spell].name+'.';if(p.mana<SPELLS[c.spell].cost)return 'Wymaga '+SPELLS[c.spell].cost+' EM.'}
 return c.fight&&p.hp<1?'Najpierw odpocznij.':null;
}
const signed=(n:number)=>(n>0?'+':'−')+Math.abs(n);
/** Wykonuje skutki i zwraca ich opis. Flagi zostają ukryte. */
function apply(q:Player,quest:string,e:QuestEffects|undefined):string[]{
 const out:string[]=[];if(!e)return out;
 for(const f of e.flags??[])flag(q,f);
 if(e.points){const l=ensureSchool(q).ledger,k='quest:'+quest;l[k]=clamp((l[k]??0)+e.points,-50,50);out.push('punkty domu '+signed(e.points))}
 for(const [k,v] of Object.entries(e.moral??{}) as [Moral,number][]){moral(q,k,v);out.push(MORALS[k].toLowerCase()+' '+signed(v))}
 for(const [who,r] of Object.entries(e.rel??{}) as [Npc,Partial<Relation>][])for(const [k,v] of Object.entries(r) as [keyof Relation,number][]){rel(q,who,k,v);out.push(({trust:'zaufanie',respect:'respekt',fear:'strach'})[k]+': '+NPCS[who].name+' '+signed(v))}
 for(const [m,v] of Object.entries(e.mentor??{}) as [MentorId,number][]){addTrust(q,m,v);out.push('zaufanie: '+MENTORS[m].name+' '+signed(v))}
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
 if(c.spell){q.mana-=SPELLS[c.spell].cost;q.spells[c.spell]=clamp((q.spells[c.spell]??0)+10,0,100)}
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
