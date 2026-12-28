/** Bot rozgrywający cały rok przez publiczne akcje. Używają go testy i `npm run sim:year`; do paczki gry nie trafia. */
import {act,battle,createPlayer,maxHP,maxMana,move,spend,train,type Player} from './engine';
import {HOUSES,type Attribute,type House} from './data';
import {DAY,WEEK,YEAR,calendar} from './calendar';
import {SUBJECTS,SUBJECT_IDS,lessonsIn,type SubjectId} from './curriculum';
import {yearOf,yearTime} from './year';
import {degreeOf} from './degrees';
import {CYCLE,blocked,current,lessonNow,schoolOf,solveStep} from './education';
import {openScenes,sceneBlocked,termScene} from './secondTerm';
import {ENCOUNTERS,ENCOUNTER_IDS,doneEncounter,encounterBlocked,type EncounterId} from './encounters';
import {MENTOR_IDS,mentorBlocked,mentorPlace} from './mentors';
import {tournamentBlocked} from './tournament';
import {RULES,future,SPELL_IDS,studyBlocked,studyOf,studyPlace} from './spellcraft';
import {TALENT_IDS,TALENTS,pathBlocked} from './talents';
import {affinity,type SpecId} from './specializations';
import {WAY_YEAR,pairOf,wayOf} from './way';
import {GEAR,GEAR_IDS,INGREDIENTS,RECIPES,openOrders,phaseOf,potionCount,recipeGaps,rightMove,stockOf,type IngredientId} from './craft';
import {beatNow,teaGuests,travelBlocked,tripsNow} from './travel';
import {thinking} from './combatSim';
import type {SpellId} from './data';
import {choiceVisible,questBlocked,questScene,questsWith,type Quest,type QuestChoice} from './quests';
import {startCombat} from './combat';
import {EVENING_PERIOD,HOST_IDS,eveningFree} from './evenings';
import {penancePlace,rulesOf} from './regulations';
import {clubNow,clubPlace,clubsOf,meetingOpen,solution,type ClubId} from './clubs';
import {FAN_WAYS,PLAYS,catchChance,gameNow,matchNow,oddsOf,positionIn,type Role} from './quidditch';
import {inquiryOpen} from './darkArts';
/**
 * Osobowość bota: czego szuka i co pomija. Dodana w audycie przed 1.6.0. Bez niej bot gra dokładnie tak jak wcześniej,
 * dlatego dawne tabele w `docs/baseline` pozostają porównywalne.
 */
const HOUSE_IDS=Object.keys(HOUSES) as House[];
export type Persona={/** Od 1.9.0: główna droga. Brak oznacza tę, w której bot jest najbieglejszy. */way?:SpecId;/** Zakończenia, do których bot dąży, o ile są osiągalne. */goals?:Readonly<Record<string,readonly string[]>>;/** Ocena wyboru w queście. */score?:(p:Player,c:QuestChoice)=>number;/** Które questy w ogóle zaczyna. */takes?:(q:Quest)=>boolean;/** Co pomija. */skip?:readonly ('lekcje'|'egzaminy'|'zaklęcia'|'turniej'|'mentorzy'|'spotkania'|'sceny'|'ćwiczenia')[];/** Od 1.8.0: rola w drużynie quidditcha albo kibicowanie. Brak oznacza postać, której sport nie obchodzi. */evenings?:true;/** Łamie regulamin, gdy kusi. Bez tego bot wybiera drogę legalną. */rebel?:true;sport?:Role|'fan';/** Kluby, do których postać należy przez całą szkołę. */clubs?:readonly ClubId[];/** Turniej i mentorzy przed questami. */duelsFirst?:boolean;/** Własna droga przez rozdziały I i II. */story?:readonly (readonly [string,Player['location']])[];/** Kolejność prób w scenach semestru. */scene?:(id:string)=>readonly number[];/** Czyta zakazane księgi i kłamie w dochodzeniu. */dark?:boolean;style?:{attr:Attribute;specs:readonly SpecId[]}};
/** Czy z tej sceny da się dojść do jednego z podanych zakończeń (bez sprawdzania warunków po drodze). */
function leads(q:Quest,next:string|undefined,ends:readonly string[],seen=new Set<string>()):boolean{
 if(!next||seen.has(next))return false;if(next.startsWith('end:'))return ends.includes(next.slice(4));seen.add(next);
 return !!q.steps.find(s=>s.id===next)?.choices.some(c=>leads(q,c.next,ends,seen)||leads(q,c.fight?.win,ends,seen));
}
/** Cały rok rozegrany wyłącznie przez publiczne akcje, bez wstrzykiwania stanu. */
export type Pace='calm'|'learning'|'ambitious'|'explorer';
export const ACTIVITIES=['lekcje','ćwiczenia','zaklęcia','alchemia','questy','historia','spotkania i mentorzy','życie szkolne','wyjazdy','egzaminy','odpoczynek i czekanie'] as const;
export type Activity=typeof ACTIVITIES[number];
export type Limits={/** Które questy zna gra: wszystkie, tylko z 0.5.0 albo żadne. */quests?:'all'|'old'|'none';/** Gracz nie uczy się zaklęć i nie używa ich w questach. */noMagic?:boolean;/** Czary, na które gracz czeka: nie zaczyna questa, w którym któryś z nich by się przydał, dopóki go nie zna. */wait?:readonly SpellId[];/** Co która decyzja na zajęciach jest błędna: 5 oznacza co piątą, 1 każdą. */slips?:number;/** Gracz nie wydaje punktów rozwoju i nie wybiera talentów. */raw?:boolean;/** Gracz zbiera składniki, warzy i realizuje zamówienia przed questami. `errors`: pomyłki w każdym wywarze. */craft?:{errors:0|1};/** Gracz zdobywa zgodę na wyjścia, jeździ na każdy wyjazd i pije herbatę w Hogsmeade. */travel?:boolean;persona?:Persona};
export type Year={p:Player;time:Record<Activity,number>;storyDay:number;/** Napotkane opcje zależne od cech, nauki albo zaklęcia oraz te, które były otwarte. */gates:{seen:number;open:number};/** Pora, w której gracz pierwszy raz użył danego czaru w queście. */cast:Partial<Record<SpellId,number>>;/** Stoczone walki. Same nie zajmują pory dnia. */fights:number;/** Dotknięcia przeznaczone na powtórki, z cyklem liczonym jako jedno. */repeats:number};
/** Spokojny gracz chodzi na lekcje i żyje historią, uczący się stawia na zaklęcia, ambitny próbuje wszystkiego, a odkrywca najpierw rozwiązuje cudze sprawy. */
export function playYear(house:House,pace:Pace='ambitious',limits:Limits={},check:(p:Player)=>void=()=>{},/** Absolwent poprzedniego roku: bot spędza wakacje i gra następny rok. */graduate?:Player):Year{
 const who=limits.persona,skip=(x:NonNullable<Persona['skip']>[number])=>!!who?.skip?.includes(x),style=who?.style??STYLES[house],time=Object.fromEntries(ACTIVITIES.map(a=>[a,0])) as Record<Activity,number>,gates={seen:0,open:0},cast:Year['cast']={};let idle=0,storyDay=0,fights=0,repeats=0;
 const kind=(a:string):Activity=>/^(quid|club|eve|rule):/.test(a)?'życie szkolne':/^school:(drill|study)/.test(a)?'ćwiczenia':/^school:wait|^rest/.test(a)?'odpoczynek i czekanie':/^school:(exam|degree)/.test(a)||['exam','final'].includes(schoolOf(p).active?.kind??'')?'egzaminy':schoolOf(p).active?.kind==='spell'?'zaklęcia':schoolOf(p).active?.kind==='repeat'?'ćwiczenia':schoolOf(p).active?.kind==='errand'?'spotkania i mentorzy':a.startsWith('school:')?'lekcje':a.startsWith('spell:')?'zaklęcia':a.startsWith('craft:')?'alchemia':a.startsWith('trip:')?'wyjazdy':a.startsWith('q:')?'questy':/^(sc|enc|mentor|tour|path):/.test(a)?'spotkania i mentorzy':'historia';
 const slip=(n:number)=>!!limits.slips&&n%limits.slips===0;
 let p:Player=graduate??createPlayer({name:'Kampania '+house,portrait:0,house,origin:'ordinary',wand:'ash',trait:style.attr});
 const go=(a:string,at?:Player['location'])=>{const q=at?move(p,at):p,n=act(q,a);if(n===q)return false;time[kind(a)]+=n.time-p.time;p=n;if(!storyDay&&p.stage===10)storyDay=Math.floor(p.time/DAY)+1;check(p);return true};
 const repeat=(verb:'study'|'drill',s:SubjectId,at:Player['location'])=>{const a='school:'+verb+':'+s,ok=go(a+':'+CYCLE,at)||go(a,at);repeats+=+ok;return ok};
 const duel=()=>{if(p.combat)fights++;for(let i=0;p.combat&&i<80;i++)p=battle(p,thinking(p));/* Kto zna tylko Lumos, bywa bezradny: poddaje się jak człowiek. */if(p.combat)p=battle(p,'flee');if(p.combat)throw Error('walka bez końca: '+p.combat.kind)};
 const story:readonly (readonly [string,Player['location']])[]=who?.story??[['welcome','hall'],['mira','library'],['open','court'],['report','crypt'],['negotiate','crypt'],['chapter2-start','crypt'],['council-truth','hall'],['house-virtue','dorm'],['investigate-open','library'],['utility-lesson','court'],['library-study','library'],['lesson','court'],['restore-register','crypt'],['show-register','crypt'],['chapter2-friend','crypt'],['chapter2-truth','crypt']];
 /** Sezon: nabór, mecze, trening raz w miesiącu i trybuny. Zagrania ocenia tylko po tym, co widać na ekranie. */
 const sport=(role:Role|'fan')=>{
  if(role!=='fan'&&(go('quid:join:'+role,'court')||(role==='seeker'&&(go('quid:join:seeker:ask','court')||go('quid:join:seeker:race','court')||go('quid:join:reserve','court')))))return true;
  if(!gameNow(p))return role!=='fan'&&yearTime(p)>2*WEEK-8&&go('quid:train:'+(yearTime(p)%2?'scout':'drill'),'court');
  if(!go('quid:match','court'))return FAN_WAYS.some(w=>go('quid:fan:'+w,'court'));
  for(let m=matchNow(p);m;m=matchNow(p)){if(m.sight){go(!m.waited&&catchChance(p,m)<48?'quid:hold':'quid:dive');continue}
   const worth=PLAYS[positionIn(p,m.game)].map((x,n)=>{const o=oddsOf(p,m!,n),left=m!.st-x.c;return (o.low+o.high)/200*(x.us+x.them+x.i*20)+Math.min(4,left)*5-(left<0?14:0)});go('quid:play:'+m.turn+':'+worth.indexOf(Math.max(...worth)))}
  return true};
 /** Klub: zagadkę rozwiązuje, a co `slips`-tą pomija. W decyzjach zmienia zdanie z roku na rok. */
 const clubs=(ids:readonly ClubId[])=>ids.some(id=>{
  if(!clubsOf(p).member.includes(id))go('club:join:'+id);if(!clubsOf(p).member.includes(id)||!meetingOpen(p,id))return false;const at=clubPlace(p,id);
  if(!go('club:go:'+id,at))return [2,0,1].some(k=>go('club:pick:'+id+':'+(k+yearOf(p))%3,at));
  if(slip(p.time)&&go('club:skip'))return true;for(const n of solution(p)){const c=clubNow(p)!;go('club:try:'+(c.picks.length+c.tries*100)+':'+n)}return !clubNow(p)});
 if(graduate){go('year:leave','hall');for(let i=0;p.summer;i++)go('year:pick:'+i+':'+i%3);if(yearOf(p)!==yearOf(graduate)+1)throw Error('bot nie przeszedł do następnego roku')}
 for(let guard=0;yearTime(p)<YEAR&&guard<6000;guard++){
  while(p.points&&!limits.raw)p=spend(p,p.attrs[style.attr]<7?style.attr:p.attrs.resolve<6?'resolve':'control');
  if(!limits.raw&&yearOf(p)>=WAY_YEAR){if(!wayOf(p)){const best=who?.way??[...style.specs].sort((a,b)=>affinity(p,b)-affinity(p,a))[0];if(go('path:way:'+best,'dorm'))continue}else for(const y of [4,5,6,7] as const)if(y<=yearOf(p))go('path:skill:'+pairOf(wayOf(p)!,y)[(HOUSE_IDS.indexOf(house)+y)%2])}
  for(const t of limits.raw?[]:TALENT_IDS)if(style.specs.includes(TALENTS[t].spec)&&pathBlocked(p,'path:learn:'+t)===null)go('path:learn:'+t);
  const trip=beatNow(p);if(trip){const n=[0,1,2].map(i=>(i+p.time)%3).find(i=>travelBlocked(p,'trip:pick:'+trip.index+':'+i)===null)!;go('trip:pick:'+trip.index+':'+n);continue}
  const a=schoolOf(p).active;
  if(a?.kind==='lesson'&&a.work){if(go('school:cast'))continue;go(solveStep(p,slip(a.work.picks.length+7*a.lesson+3*SUBJECT_IDS.indexOf(a.subject)))!);continue}
  if(a?.kind==='spell'){go(solveStep(p,slip(studyOf(p,a.spell).sessions*3+a.picks.length+SPELL_IDS.indexOf(a.spell)))!);continue}
  if(a?.kind==='errand'&&a.picks.length){go('school:answer:'+p.time%3);continue}
  if(a?.kind==='repeat'||a?.kind==='errand'){go(solveStep(p,slip(p.time))!);continue}
  if(a?.kind==='lesson'){if(slip(a.lesson+SUBJECT_IDS.indexOf(a.subject))){const c=lessonsIn(yearOf(p),a.subject)[a.lesson].question.correct;if(!go('school:answer:'+(c+1)%3))go('school:answer:'+(c+2)%3)}else go('school:answer:'+lessonsIn(yearOf(p),a.subject)[a.lesson].question.correct);if(!go('school:approach:practice'))go('school:approach:solo');continue}
  if(a?.kind==='exam'){go(solveStep(p,slip(a.answers.length+3*a.set+yearOf(p)))!);continue}
  if(a?.kind==='final'){go(solveStep(p,slip(a.picks.length+SUBJECT_IDS.indexOf(a.subject)))!);continue}
  if(p.hp<maxHP(p)*.6||p.mana<maxMana(p)*.4){go('rest','dorm');continue}
  if(who?.sport&&sport(who.sport))continue;
  if(who?.clubs&&clubs(who.clubs))continue;
  if(rulesOf(p).due&&go('rule:serve:'+p.time%2,penancePlace(p)!))continue;
  if(who?.evenings&&calendar(p.time).period===EVENING_PERIOD&&eveningFree(p)&&HOST_IDS.map((_,i)=>HOST_IDS[(i+Math.floor(p.time/28))%HOST_IDS.length]).some(h=>go('eve:'+h,'dorm')))continue;
  if(who?.dark&&(inquiryOpen(p)?go('dark:lie','hall'):go('dark:read','library')))continue;
  const now=skip('lekcje')?null:lessonNow(p.time);if(now&&go('school:lesson:'+now,SUBJECTS[now].location))continue;
  if(!skip('egzaminy')&&(['practical','theory'] as const).some(e=>(schoolOf(p).exams[e].best??0)<70&&go('school:exam:'+e,'hall')))continue;
  if(!skip('egzaminy')&&yearOf(p)>=5&&(yearOf(p)!==5||yearTime(p)>=7*WEEK)&&(yearOf(p)!==7||yearTime(p)>=7*WEEK)&&(['sum','owutem'] as const).some(l=>[...SUBJECT_IDS].sort((x,y)=>current(p,y).knowledge-current(p,x).knowledge).some(s=>(degreeOf(p,l,s)?.best??0)<70&&go('school:degree:'+l+':'+s,'hall'))))continue;
  if(who&&!limits.travel&&go('trip:permit:home','hall'))continue;
  if(limits.travel&&(go('trip:permit:home','hall')||tripsNow(p).some(t=>go('trip:go:'+t.id+':'+t.who[p.time%t.who.length],'hall'))||teaGuests(p).some(w=>go('trip:tea:'+w,'village'))))continue;
  if(story.some(([s,l])=>go(s,l)))continue;
  if(who?.story&&p.stage===4){const q=startCombat(move(p,'crypt'),'shadow');if(q.combat){p=q;duel();continue}}
  const order=(id:string)=>{const base=[...who?.scene?.(id)??[0,1,2]],/* Na prezent wydaje tylko to, co zostaje po odłożeniu na wyjazdy. */risky=(k:number)=>{const c=termScene(id)!.choices[k],cost=-(c?.effect.coins??0);return +((!who?.rebel&&!!c?.risk)||(cost>0&&p.coins-cost<15))};return base.sort((a,b)=>risky(a)-risky(b))};
  const mission=()=>openScenes(p).some(id=>termScene(id)!.kind==='mission'&&order(id).some(k=>sceneBlocked(move(p,termScene(id)!.location),'sc:'+id+':'+k)===null&&go('sc:'+id+':'+k,termScene(id)!.location)));if(mission())continue;
  const encounter=(ids:readonly EncounterId[])=>ids.some(id=>{if(doneEncounter(p,id))return false;const at=ENCOUNTERS[id].location,q=move(p,at);const k=['0','1','fight','help'].find(x=>encounterBlocked(q,'enc:'+id+':'+x)===null&&(x!=='fight'||p.hp>maxHP(p)*.8));return k!==undefined&&go('enc:'+id+':'+k,at)});if(encounter(['echo','sentinel'])){duel();continue}
  const mentor=()=>MENTOR_IDS.some(id=>['own','task','ask','talk'].some(v=>mentorBlocked(move(p,mentorPlace(id)),'mentor:'+id+':'+v)===null&&go('mentor:'+id+':'+v,mentorPlace(id))));
  if(!skip('mentorzy')&&pace==='ambitious'&&guard%3===0&&mentor())continue;
  if(who?.duelsFirst&&!skip('turniej')&&p.hp>maxHP(p)*.9&&tournamentBlocked(move(p,'court'))===null){go('tour:fight','court');duel();continue}
  // Gracz nie wybiera questów w kolejności plików, dlatego lista zaczyna się co porę w innym miejscu.
  const turned=<T,>(x:readonly T[])=>x.map((_,i)=>x[(i+p.time)%x.length]);
  const awaited=(q:Quest)=>!!limits.wait&&q.steps.some(s=>s.choices.some(c=>!!c.spell&&limits.wait!.includes(c.spell)));
  const chapter=(q:Quest)=>+(q.size==='chapter');
  const quests=()=>[...questsWith(p,'active').sort((a,b)=>chapter(b)-chapter(a)),...turned(questsWith(p,'available')).sort((a,b)=>chapter(b)-chapter(a)||+awaited(b)-+awaited(a))].filter(q=>who?.takes&&q.size!=='chapter'&&!who.takes(q)?false:limits.quests==='none'?false:limits.quests!=='old'||!/^(v\d+-|y[2-7]-|ch\d+$)/.test(q.id)).some(q=>{
   const waits=(c:{spell?:SpellId})=>!!c.spell&&!!limits.wait?.includes(c.spell);if(!p.quests?.[q.id]&&q.steps.some(s=>s.choices.some(c=>waits(c)&&p.spells[c.spell!]===undefined)))return false;
   const s=questScene(p,q)!,at=move(p,s.location),open=(i:number)=>questBlocked(at,'q:'+q.id+':'+s.id+':'+i)===null,usable=s.choices.map((c,i)=>({c,i})).filter(({c,i})=>open(i)&&!(limits.noMagic&&c.spell)&&(!c.fight||(pace==='explorer'&&p.hp>maxHP(p)*.8)));
   // Odkrywca korzysta z tego, co umie. Pozostali wybierają różnie, ale zawsze tak samo dla tego samego stanu.
   const special=usable.filter(({c})=>c.need||c.spell||c.fight),held=usable.filter(({c})=>waits(c)),pool=held.length?held:pace==='explorer'&&special.length?special:usable;if(!pool.length)return false;
   for(const [i,c] of s.choices.entries())if(c.spell||(c.need&&choiceVisible(p,c)&&!c.need.any?.some(x=>x.quest)&&!c.need.quest&&!c.need.flagsAll)){gates.seen++;if(open(i))gates.open++}
   const worth=({c}:{c:QuestChoice})=>{const g=who?.goals?.[q.id];return (g&&(leads(q,c.next,g)||leads(q,c.fight?.win,g))?1000:0)+(who?.score?.(p,c)??0)},all=who&&(who.score||who.goals)?s.choices.map((c,i)=>({c,i})).filter(({i})=>open(i)):[],best=Math.max(...all.map(worth)),wanted=all.length?all.filter(x=>worth(x)===best):pool;
   const chosen=wanted[p.time%wanted.length],when=p.time;if(!go('q:'+q.id+':'+s.id+':'+chosen.i,s.location))return false;if(chosen.c.spell)cast[chosen.c.spell]??=when;duel();return true});
  const trade=()=>{
   const o=openOrders(p).find(x=>!recipeGaps(p,x.potion).length);if(!limits.craft||!o)return false;if(potionCount(p,o.potion)>=o.n)return go('craft:order:'+o.id+':paid','hall');
   const need=(Object.entries(RECIPES[o.potion].need) as [IngredientId,number][]).find(([k,n])=>stockOf(p,k)<n)?.[0];
   if(!need){if(!go('craft:brew:'+o.potion,'dungeon'))return false;for(let i=0;i<3;i++){const right=rightMove(o.potion,i,p.craft!.brew!.signs[i]);go('craft:move:'+(i<limits.craft.errors?Object.keys(phaseOf(i).moves).find(m=>m!==right):right)+':'+i)}return true}
   return (INGREDIENTS[need].from as readonly Player['location'][]).some(l=>go('craft:gather:'+need,l))||go('craft:buy:'+need,'hall')};
  if(limits.craft)for(const g of GEAR_IDS)if(p.coins>=GEAR[g].price+15)go('craft:gear:'+g,'hall');
  if(trade())continue;
  const casts=()=>SPELL_IDS.some(k=>studyBlocked(move(p,studyPlace(k)),k)===null&&go('spell:'+k,studyPlace(k)));if(pace==='explorer'&&quests())continue;if(!skip('zaklęcia')&&pace!=='calm'&&!limits.noMagic&&casts())continue;
  // Trening czaru, którego opanowania wymaga następny z otwartych już miesięcy.
  const weak=SPELL_IDS.filter(k=>p.spells[k]===undefined&&!future(p,k)&&(RULES[k].yearMin<yearOf(p)||yearTime(p)>=(RULES[k].monthFrom-1)*WEEK)).flatMap(k=>(Object.entries(RULES[k].mastery) as [SpellId,number][]).filter(([m,n])=>(p.spells[m]??100)<n)).map(([m])=>m)[0];
  if(weak&&!skip('zaklęcia')&&!limits.noMagic&&pace!=='calm'&&guard%2){const q=train(move(p,'court'),weak);if(q.time>p.time){time['zaklęcia']+=q.time-p.time;p=q;continue}}
  const scene=!skip('sceny')&&openScenes(p).find(id=>{const q=move(p,termScene(id)!.location);const n=order(id).find(k=>sceneBlocked(q,'sc:'+id+':'+k)===null);return n!==undefined&&go('sc:'+id+':'+n,termScene(id)!.location)});if(scene)continue;
  if(quests())continue;
  if(!skip('spotkania')&&encounter(ENCOUNTER_IDS)){duel();continue}
  if(!skip('turniej')&&p.hp>maxHP(p)*.9&&tournamentBlocked(move(p,'court'))===null){go('tour:fight','court');duel();continue}
  if(!skip('mentorzy')&&pace!=='learning'&&mentor())continue;
  // Spokojny gracz co drugą wolną chwilę poświęca na zaklęcie, a resztę odpuszcza.
  if(pace==='calm'){if(idle++%2||skip('zaklęcia')||limits.noMagic||!casts())go('school:wait');continue}
  if(skip('ćwiczenia')){go('school:wait');continue}
  if(SUBJECT_IDS.some(s=>blocked(move(p,'library'),'school:makeup:'+s)===null&&go('school:makeup:'+s,'library')))continue;
  const s=SUBJECT_IDS[guard%6];if(repeat('drill',s,SUBJECTS[s].location)||repeat('study',s,'library'))continue;
  if(!skip('mentorzy')&&MENTOR_IDS.some(id=>mentorBlocked(move(p,mentorPlace(id)),'mentor:'+id+':consult')===null&&go('mentor:'+id+':consult',mentorPlace(id))))continue;
  go('school:wait');
 }
 return {p,time,storyDay,gates,cast,fights,repeats};
}
const GOOD:Persona['score']=(_,c)=>{const e=c.effects,m=e?.moral??{};return Object.values(e?.rel??{}).reduce((n,r)=>n+(r?.trust??0)*2+(r?.respect??0)-(r?.fear??0)*2,0)+(m.compassion??0)+(m.loyalty??0)+(m.honesty??0)-(m.cruelty??0)*2};
const BAD:Persona['score']=(_,c)=>{const e=c.effects,m=e?.moral??{};return Object.values(e?.rel??{}).reduce((n,r)=>n+(r?.fear??0)*2-(r?.trust??0),0)+(m.power??0)*3+(m.cruelty??0)*3+(m.ambition??0)*2-(m.compassion??0)-(m.honesty??0)+(e?.trace??0)*2};
const GREY:Persona['score']=(p,c)=>(p.time%2?BAD:GOOD)!(p,c);
const SHADOW_STORY:Persona['story']=[['welcome','hall'],['dorian','library'],['open','court'],['shadow','crypt'],['chapter2-start','crypt'],['council-secret','hall'],['house-temptation','dorm'],['detention','library'],['investigate-secret','library'],['investigate-open','library'],['restore-register','crypt'],['show-register','crypt'],['chapter2-secret','crypt'],['utility-lesson','court'],['library-study','library'],['lesson','court']];
/** Osiem stylów gry z audytu przed 1.6.0. `goals` rozdziału XIV mówią, jakiego finału bot szuka. */
export const PERSONAS:Record<string,{name:string;pace:Pace;limits:Limits}>={
 study:{name:'Nauka',pace:'learning',limits:{travel:true,persona:{goals:{ch14:['legend']}}}},
 duel:{name:'Pojedynki',pace:'ambitious',limits:{persona:{duelsFirst:true,style:{attr:'power',specs:['duelist','defender']},goals:{ch14:['legend']}}}},
 explore:{name:'Odkrywanie',pace:'explorer',limits:{travel:true,persona:{goals:{ch14:['mercy']}}}},
 social:{name:'Towarzystwo',pace:'calm',limits:{travel:true,persona:{score:GOOD,style:{attr:'empathy',specs:['healer','defender']},goals:{ch14:['dawn']}}}},
 grey:{name:'Niejednoznaczność',pace:'ambitious',limits:{travel:true,persona:{score:GREY,style:{attr:'mind',specs:['scholar','dark']},goals:{ch3:['secret'],ch7:['locked'],ch9:['hold'],ch11:['favour'],ch13:['pact'],ch14:['mask']}}}},
 dark:{name:'Czarna magia',pace:'ambitious',limits:{persona:{score:BAD,dark:true,story:SHADOW_STORY,scene:id=>id==='knot-end'?[2,1,0]:[0,1,2],style:{attr:'power',specs:['dark','duelist']},goals:{ch3:['secret'],ch4:['open'],ch5:['threshold'],ch6:['master'],ch7:['locked'],ch8:['owned'],ch9:['hold'],ch10:['leash'],ch11:['favour'],ch12:['blank'],ch13:['pact'],ch14:['usurper']}}}},
 story:{name:'Tylko fabuła',pace:'calm',limits:{persona:{takes:()=>false,skip:['lekcje','egzaminy','zaklęcia','turniej','mentorzy','spotkania','sceny','ćwiczenia'],goals:{ch14:['morning']}}}},
 all:{name:'Cała zawartość',pace:'explorer',limits:{travel:true,craft:{errors:0},persona:{duelsFirst:true,goals:{ch14:['mercy']}}}}
};
export const STYLES:Record<House,{attr:Attribute;specs:readonly SpecId[]}>={veyr:{attr:'power',specs:['duelist','transmuter']},aster:{attr:'mind',specs:['scholar','healer']},thorn:{attr:'empathy',specs:['healer','defender']},sol:{attr:'resolve',specs:['defender','duelist']}};
