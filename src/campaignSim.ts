/** Bot rozgrywający cały rok przez publiczne akcje. Używają go testy i `npm run sim:year`; do paczki gry nie trafia. */
import {act,battle,createPlayer,maxHP,maxMana,move,spend,train,type Player} from './engine';
import type {Attribute,House} from './data';
import {DAY,WEEK,YEAR} from './calendar';
import {SUBJECTS,SUBJECT_IDS,lessonsIn,practicalSets,theorySets} from './curriculum';
import {yearOf,yearTime} from './year';
import {blocked,lessonNow,optionKnown,schoolOf} from './education';
import {openScenes,sceneBlocked,termScene} from './secondTerm';
import {ENCOUNTERS,ENCOUNTER_IDS,doneEncounter,encounterBlocked,type EncounterId} from './encounters';
import {MENTOR_IDS,mentorBlocked,mentorPlace} from './mentors';
import {tournamentBlocked} from './tournament';
import {RULES,future,SPELL_IDS,studyBlocked,studyPlace} from './spellcraft';
import {TALENT_IDS,TALENTS,pathBlocked} from './talents';
import type {SpecId} from './specializations';
import {GEAR,GEAR_IDS,INGREDIENTS,RECIPES,openOrders,phaseOf,potionCount,recipeGaps,rightMove,stockOf,type IngredientId} from './craft';
import {beatNow,teaGuests,travelBlocked,tripsNow} from './travel';
import {thinking} from './combatSim';
import type {SpellId} from './data';
import {choiceVisible,questBlocked,questScene,questsWith,type Quest} from './quests';
/** Cały rok rozegrany wyłącznie przez publiczne akcje, bez wstrzykiwania stanu. */
export type Pace='calm'|'learning'|'ambitious'|'explorer';
export const ACTIVITIES=['lekcje','ćwiczenia','zaklęcia','alchemia','questy','historia','spotkania i mentorzy','wyjazdy','egzaminy','odpoczynek i czekanie'] as const;
export type Activity=typeof ACTIVITIES[number];
export type Limits={/** Które questy zna gra: wszystkie, tylko z 0.5.0 albo żadne. */quests?:'all'|'old'|'none';/** Gracz nie uczy się zaklęć i nie używa ich w questach. */noMagic?:boolean;/** Czary, na które gracz czeka: nie zaczyna questa, w którym któryś z nich by się przydał, dopóki go nie zna. */wait?:readonly SpellId[];/** Gracz nie wydaje punktów rozwoju i nie wybiera talentów. */raw?:boolean;/** Gracz zbiera składniki, warzy i realizuje zamówienia przed questami. `errors`: pomyłki w każdym wywarze. */craft?:{errors:0|1};/** Gracz zdobywa zgodę na wyjścia, jeździ na każdy wyjazd i pije herbatę w Hogsmeade. */travel?:boolean};
export type Year={p:Player;time:Record<Activity,number>;storyDay:number;/** Napotkane opcje zależne od cech, nauki albo zaklęcia oraz te, które były otwarte. */gates:{seen:number;open:number};/** Pora, w której gracz pierwszy raz użył danego czaru w queście. */cast:Partial<Record<SpellId,number>>;/** Stoczone walki. Same nie zajmują pory dnia. */fights:number};
/** Spokojny gracz chodzi na lekcje i żyje historią, uczący się stawia na zaklęcia, ambitny próbuje wszystkiego, a odkrywca najpierw rozwiązuje cudze sprawy. */
export function playYear(house:House,pace:Pace='ambitious',limits:Limits={},check:(p:Player)=>void=()=>{},/** Absolwent poprzedniego roku: bot spędza wakacje i gra następny rok. */graduate?:Player):Year{
 const style=STYLES[house],time=Object.fromEntries(ACTIVITIES.map(a=>[a,0])) as Record<Activity,number>,gates={seen:0,open:0},cast:Year['cast']={};let idle=0,storyDay=0,fights=0;
 const kind=(a:string):Activity=>/^school:(drill|study)/.test(a)?'ćwiczenia':/^school:wait|^rest/.test(a)?'odpoczynek i czekanie':/^school:exam/.test(a)||schoolOf(p).active?.kind==='exam'?'egzaminy':a.startsWith('school:')?'lekcje':a.startsWith('spell:')?'zaklęcia':a.startsWith('craft:')?'alchemia':a.startsWith('trip:')?'wyjazdy':a.startsWith('q:')?'questy':/^(sc|enc|mentor|tour|path):/.test(a)?'spotkania i mentorzy':'historia';
 let p:Player=graduate??createPlayer({name:'Kampania '+house,portrait:0,house,origin:'ordinary',wand:'ash',trait:style.attr});
 const go=(a:string,at?:Player['location'])=>{const q=at?move(p,at):p,n=act(q,a);if(n===q)return false;time[kind(a)]+=n.time-p.time;p=n;if(!storyDay&&p.stage===10)storyDay=Math.floor(p.time/DAY)+1;check(p);return true};
 const duel=()=>{if(p.combat)fights++;for(let i=0;p.combat&&i<80;i++)p=battle(p,thinking(p));if(p.combat)throw Error('walka bez końca: '+p.combat.kind)};
 const story:[string,Player['location']][]=[['welcome','hall'],['mira','library'],['open','court'],['report','crypt'],['negotiate','crypt'],['chapter2-start','crypt'],['council-truth','hall'],['house-virtue','dorm'],['investigate-open','library'],['utility-lesson','court'],['library-study','library'],['lesson','court'],['restore-register','crypt'],['show-register','crypt'],['chapter2-friend','crypt'],['chapter2-truth','crypt']];
 if(graduate){go('year:leave','hall');for(let i=0;p.summer;i++)go('year:pick:'+i+':'+i%3);if(yearOf(p)!==yearOf(graduate)+1)throw Error('bot nie przeszedł do następnego roku')}
 for(let guard=0;yearTime(p)<YEAR&&guard<1500;guard++){
  while(p.points&&!limits.raw)p=spend(p,p.attrs[style.attr]<7?style.attr:p.attrs.resolve<6?'resolve':'control');
  for(const t of limits.raw?[]:TALENT_IDS)if(style.specs.includes(TALENTS[t].spec)&&pathBlocked(p,'path:learn:'+t)===null)go('path:learn:'+t);
  const trip=beatNow(p);if(trip){const n=[0,1,2].map(i=>(i+p.time)%3).find(i=>travelBlocked(p,'trip:pick:'+trip.index+':'+i)===null)!;go('trip:pick:'+trip.index+':'+n);continue}
  const a=schoolOf(p).active;
  if(a?.kind==='lesson'){go('school:answer:'+lessonsIn(yearOf(p),a.subject)[a.lesson].question.correct);if(!go('school:approach:trick')&&!go('school:approach:practice'))go('school:approach:solo');continue}
  if(a?.kind==='exam'){const i=a.answers.length,o=practicalSets(yearOf(p))[a.set][i]?.options;go('school:answer:'+(a.exam==='theory'?theorySets(yearOf(p))[a.set][i].correct:o.map((x,n)=>({n,b:optionKnown(p,x)?x.base:-1})).sort((x,y)=>y.b-x.b)[0].n));continue}
  if(p.hp<maxHP(p)*.6||p.mana<maxMana(p)*.4){go('rest','dorm');continue}
  const now=lessonNow(p.time);if(now&&go('school:lesson:'+now,SUBJECTS[now].location))continue;
  if((['practical','theory'] as const).some(e=>(schoolOf(p).exams[e].best??0)<70&&go('school:exam:'+e,'hall')))continue;
  if(limits.travel&&(go('trip:permit:home','hall')||tripsNow(p).some(t=>go('trip:go:'+t.id+':'+t.who[p.time%t.who.length],'hall'))||teaGuests(p).some(w=>go('trip:tea:'+w,'village'))))continue;
  if(story.some(([s,l])=>go(s,l)))continue;
  const mission=()=>openScenes(p).some(id=>termScene(id)!.kind==='mission'&&[0,1,2].some(k=>sceneBlocked(move(p,termScene(id)!.location),'sc:'+id+':'+k)===null&&go('sc:'+id+':'+k,termScene(id)!.location)));if(mission())continue;
  const encounter=(ids:readonly EncounterId[])=>ids.some(id=>{if(doneEncounter(p,id))return false;const at=ENCOUNTERS[id].location,q=move(p,at);const k=['0','1','fight','help'].find(x=>encounterBlocked(q,'enc:'+id+':'+x)===null&&(x!=='fight'||p.hp>maxHP(p)*.8));return k!==undefined&&go('enc:'+id+':'+k,at)});if(encounter(['echo','sentinel'])){duel();continue}
  const mentor=()=>MENTOR_IDS.some(id=>['task','ask','talk'].some(v=>mentorBlocked(move(p,mentorPlace(id)),'mentor:'+id+':'+v)===null&&go('mentor:'+id+':'+v,mentorPlace(id))));
  if(pace==='ambitious'&&guard%3===0&&mentor())continue;
  // Gracz nie wybiera questów w kolejności plików, dlatego lista zaczyna się co porę w innym miejscu.
  const turned=<T,>(x:readonly T[])=>x.map((_,i)=>x[(i+p.time)%x.length]);
  const awaited=(q:Quest)=>!!limits.wait&&q.steps.some(s=>s.choices.some(c=>!!c.spell&&limits.wait!.includes(c.spell)));
  const chapter=(q:Quest)=>+(q.size==='chapter');
  const quests=()=>[...questsWith(p,'active').sort((a,b)=>chapter(b)-chapter(a)),...turned(questsWith(p,'available')).sort((a,b)=>chapter(b)-chapter(a)||+awaited(b)-+awaited(a))].filter(q=>limits.quests==='none'?false:limits.quests!=='old'||!/^(v\d+-|y[2-6]-|ch\d+$)/.test(q.id)).some(q=>{
   const waits=(c:{spell?:SpellId})=>!!c.spell&&!!limits.wait?.includes(c.spell);if(!p.quests?.[q.id]&&q.steps.some(s=>s.choices.some(c=>waits(c)&&p.spells[c.spell!]===undefined)))return false;
   const s=questScene(p,q)!,at=move(p,s.location),open=(i:number)=>questBlocked(at,'q:'+q.id+':'+s.id+':'+i)===null,usable=s.choices.map((c,i)=>({c,i})).filter(({c,i})=>open(i)&&!(limits.noMagic&&c.spell)&&(!c.fight||(pace==='explorer'&&p.hp>maxHP(p)*.8)));
   // Odkrywca korzysta z tego, co umie. Pozostali wybierają różnie, ale zawsze tak samo dla tego samego stanu.
   const special=usable.filter(({c})=>c.need||c.spell||c.fight),held=usable.filter(({c})=>waits(c)),pool=held.length?held:pace==='explorer'&&special.length?special:usable;if(!pool.length)return false;
   for(const [i,c] of s.choices.entries())if(c.spell||(c.need&&choiceVisible(p,c)&&!c.need.any?.some(x=>x.quest)&&!c.need.quest&&!c.need.flagsAll)){gates.seen++;if(open(i))gates.open++}
   const chosen=pool[p.time%pool.length],when=p.time;if(!go('q:'+q.id+':'+s.id+':'+chosen.i,s.location))return false;if(chosen.c.spell)cast[chosen.c.spell]??=when;duel();return true});
  const trade=()=>{
   const o=openOrders(p).find(x=>!recipeGaps(p,x.potion).length);if(!limits.craft||!o)return false;if(potionCount(p,o.potion)>=o.n)return go('craft:order:'+o.id+':paid','hall');
   const need=(Object.entries(RECIPES[o.potion].need) as [IngredientId,number][]).find(([k,n])=>stockOf(p,k)<n)?.[0];
   if(!need){if(!go('craft:brew:'+o.potion,'dungeon'))return false;for(let i=0;i<3;i++){const right=rightMove(o.potion,i,p.craft!.brew!.signs[i]);go('craft:move:'+(i<limits.craft.errors?Object.keys(phaseOf(i).moves).find(m=>m!==right):right)+':'+i)}return true}
   return (INGREDIENTS[need].from as readonly Player['location'][]).some(l=>go('craft:gather:'+need,l))||go('craft:buy:'+need,'hall')};
  if(limits.craft)for(const g of GEAR_IDS)if(p.coins>=GEAR[g].price+15)go('craft:gear:'+g,'hall');
  if(trade())continue;
  const casts=()=>SPELL_IDS.some(k=>studyBlocked(move(p,studyPlace(k)),k)===null&&go('spell:'+k,studyPlace(k)));if(pace==='explorer'&&quests())continue;if(pace!=='calm'&&!limits.noMagic&&casts())continue;
  // Trening czaru, którego opanowania wymaga następny z otwartych już miesięcy.
  const weak=SPELL_IDS.filter(k=>p.spells[k]===undefined&&!future(p,k)&&(RULES[k].yearMin<yearOf(p)||yearTime(p)>=(RULES[k].monthFrom-1)*WEEK)).flatMap(k=>(Object.entries(RULES[k].mastery) as [SpellId,number][]).filter(([m,n])=>(p.spells[m]??100)<n)).map(([m])=>m)[0];
  if(weak&&!limits.noMagic&&pace!=='calm'&&guard%2){const q=train(move(p,'court'),weak);if(q.time>p.time){time['zaklęcia']+=q.time-p.time;p=q;continue}}
  const scene=openScenes(p).find(id=>{const q=move(p,termScene(id)!.location);const n=[0,1,2].find(k=>sceneBlocked(q,'sc:'+id+':'+k)===null);return n!==undefined&&go('sc:'+id+':'+n,termScene(id)!.location)});if(scene)continue;
  if(quests())continue;
  if(encounter(ENCOUNTER_IDS)){duel();continue}
  if(p.hp>maxHP(p)*.9&&tournamentBlocked(move(p,'court'))===null){go('tour:fight','court');duel();continue}
  if(pace!=='learning'&&mentor())continue;
  // Spokojny gracz co drugą wolną chwilę poświęca na zaklęcie, a resztę odpuszcza.
  if(pace==='calm'){if(idle++%2||limits.noMagic||!casts())go('school:wait');continue}
  if(SUBJECT_IDS.some(s=>blocked(move(p,'library'),'school:makeup:'+s)===null&&go('school:makeup:'+s,'library')))continue;
  const s=SUBJECT_IDS[guard%6];if(go('school:drill:'+s,SUBJECTS[s].location)||go('school:study:'+s,'library'))continue;
  go('school:wait');
 }
 return {p,time,storyDay,gates,cast,fights};
}
export const STYLES:Record<House,{attr:Attribute;specs:readonly SpecId[]}>={veyr:{attr:'power',specs:['duelist','transmuter']},aster:{attr:'mind',specs:['scholar','healer']},thorn:{attr:'empathy',specs:['healer','defender']},sol:{attr:'resolve',specs:['defender','duelist']}};
