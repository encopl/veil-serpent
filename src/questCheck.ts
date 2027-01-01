/** Walidator pakietów questów. Uruchamia go `npm run build` i testy, do paczki gry nie trafia. Zwraca listę problemów po polsku. */
import {ATTRS,HOUSES,LOCATIONS,MORALS,SPELLS,type SpellId} from './data';
import {SUBJECT_IDS} from './curriculum';
import {POTIONS} from './craft';
import {ENEMIES} from './enemies';
import {ALLY_IDS} from './legacy';
import {MENTOR_IDS} from './mentors';
import {PEOPLE} from './people';
import {RULES} from './spellcraft';
import {ACQUAINTANCES} from './social';
import {SPEC_IDS} from './specializations';
import {TALENT_IDS} from './talents';
import {TRIPS,type Trip} from './trips';
import type {Condition,Quest,QuestEffects} from './quests';
/** Flagi ustawiane poza questami, do których treść może się odwoływać. Test pilnuje, że każdą ustawia kod gry. */
export const STORY_FLAGS=['w4-contract','reported','peaceful','shadow-defeated','council-truth','council-secret','chapter2-truth','chapter2-secret','chapter2-friend','house-virtue','house-temptation','dark-used','dark-exposed','detention-served','dorian-letter','second-sign','sentinel-name','rook-hint','library-arson','knot-rook','knot-alone','knot-friends','knot-done','knot-sealed','knot-shared','knot-kept','duel-win','tour-won','mentor-graduate','runes-read','permit-home','permit-teacher','permit-secret'] as const;
export const LIMITS={title:40,choice:45,desc:60,text:[200,600],result:[100,350]} as const;
/** Najwięcej punktów domu, jakie może dać jedna droga przez quest. */
export const MAX_PATH_POINTS=10,CHAPTER_POINTS=15;
const DATA_KEYS={quest:['id','title','size','giver','summary','start','first','entries','steps','endings','notes'],step:['id','location','title','monthFrom','wait','text','variants','choices'],choice:['title','desc','result','next','fight','need','spell','potion','effects'],ending:['id','title','text','effects']};
const CONDITION_KEYS=['stageMin','year','monthFrom','suspicionMin','house','way','flagsAll','flagsAny','flagsNone','quest','trip','rel','relMax','any','attr','levelMin','moral','lessons','knowledge','practice','mastery','talent','affinity','mentorTrust','legacy','hurt'];
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const int=(x:unknown,min:number,max:number)=>typeof x==='number'&&Number.isInteger(x)&&x>=min&&x<=max;
/** Questy z 0.5.0 rozbudowane w 0.7.0. Obowiązują je te same wymagania co questy z 0.6.0. */
export const EXTENDED:readonly string[]=[
 'ash','portrait','page','clock','armour','name','memories','mark','chronicle','letter',
 'courage','privilege','knowledge','justice','duel','shield','fear','chess','prefect','table',
 'wound','seed','recipe','flitwick','transfiguration','diagnosis','repair','margin','creature','plants',
 'prank','rat','book','shoes','dobby','surname','sealed','shared','kept','reputation',
];
export const isStrict=(id:string)=>/^(v\d+-|y[2-7]-|ch\d+$)/.test(id)||EXTENDED.includes(id);
/** Najkrótsza i najdłuższa dozwolona droga w scenach. */
export const PATH_SCENES={short:[1,2],medium:[3,4],long:[5,7],chapter:[5,10]} as const;
export function questProblems(quests:readonly Quest[]):string[]{
 const out:string[]=[];let year:1|2|3|4|5|6|7=1;const byId=new Map(quests.map(q=>[q.id,q])),made=new Map<string,string>(),used=new Set<string>();
 const say=(at:string,text:string)=>void out.push(at+': '+text);
 const extra=(at:string,o:unknown,keys:readonly string[])=>{if(!obj(o)){say(at,'to nie jest obiekt');return false}for(const k of Object.keys(o))if(!keys.includes(k))say(at,'nieznane pole '+k);return true};
 const scale=(at:string,name:string,v:unknown,ids:readonly string[],min:number,max:number)=>{if(v===undefined)return;if(!obj(v)||!Object.keys(v).length){say(at,name+' musi zawierać progi');return}for(const [k,n] of Object.entries(v)){if(!ids.includes(k))say(at,name+': nieznany identyfikator '+k);if(!int(n,min,max))say(at,name+'.'+k+' poza zakresem '+min+'..'+max)}};
 const taught=(at:string,k:string)=>{if(Object.hasOwn(SPELLS,k)&&RULES[k as SpellId].yearMin>year)say(at,'zaklęcie '+k+' jest niedostępne w roku '+year)};
 const flags=(at:string,name:string,v:unknown)=>{if(v===undefined)return;if(!Array.isArray(v)||!v.length){say(at,name+' musi być niepustą listą');return}for(const f of v){if(typeof f!=='string'){say(at,name+': flaga musi być tekstem');continue}if(f.startsWith('q-'))used.add(f);else if(!(STORY_FLAGS as readonly string[]).includes(f))say(at,'nieznana flaga '+f)}};
 function condition(at:string,c:Condition){
  if(!extra(at,c,CONDITION_KEYS))return;
  if(c.year!==undefined&&c.year!==2&&c.year!==3&&c.year!==4&&c.year!==5&&c.year!==6&&c.year!==7)say(at,'nieznany rok');if(c.stageMin!==undefined&&!int(c.stageMin,0,10))say(at,'stageMin poza zakresem 0..10');if(c.monthFrom!==undefined&&!int(c.monthFrom,0,9))say(at,'monthFrom poza rokiem szkolnym 0..9');
  if(c.legacy!==undefined){if(!extra(at,c.legacy,['allies','might','shadow','shadowMax']))return;const l=c.legacy;if(![[l.allies,12],[l.might,100],[l.shadow,14],[l.shadowMax,14]].every(([v,max])=>v===undefined||int(v,0,max!)))say(at,'legacy poza zakresem')}
  if(c.hurt!==undefined&&!(ALLY_IDS as readonly string[]).includes(c.hurt))say(at,'nieznany sojusznik '+c.hurt);
  if(c.suspicionMin!==undefined&&!int(c.suspicionMin,0,30))say(at,'suspicionMin poza zakresem');if(c.levelMin!==undefined&&!int(c.levelMin,1,12))say(at,'levelMin poza zakresem 1..12');
  if(c.house!==undefined&&(!Array.isArray(c.house)||!c.house.length||c.house.some(h=>!Object.hasOwn(HOUSES,h))))say(at,'nieznany dom');
  if(c.way!==undefined&&(!Array.isArray(c.way)||!c.way.length||c.way.some(w=>!(SPEC_IDS as readonly string[]).includes(w))))say(at,'nieznana droga');
  flags(at,'flagsAll',c.flagsAll);flags(at,'flagsAny',c.flagsAny);flags(at,'flagsNone',c.flagsNone);
  for(const f of c.flagsNone??[])if(c.flagsAll?.includes(f))say(at,'sprzeczny warunek na flagę '+f);
  if(c.quest!==undefined&&!byId.get(c.quest?.id)?.endings.some(e=>e.id===c.quest!.ending))say(at,'nieznane zakończenie '+c.quest?.id+'/'+c.quest?.ending);
  if(c.trip!==undefined&&!(TRIPS as readonly Trip[]).some(t=>t.id===c.trip!.id&&Object.hasOwn(t.endings,c.trip!.end)))say(at,'nieznany wyjazd '+c.trip?.id+'/'+c.trip?.end);
  scale(at,'attr',c.attr,Object.keys(ATTRS),1,10);scale(at,'moral',c.moral,Object.keys(MORALS),-20,20);
  scale(at,'lessons',c.lessons,SUBJECT_IDS,1,5);scale(at,'knowledge',c.knowledge,SUBJECT_IDS,1,100);scale(at,'practice',c.practice,SUBJECT_IDS.filter(s=>s!=='history'),1,100);
  scale(at,'mastery',c.mastery,Object.keys(SPELLS),0,100);for(const k of Object.keys(c.mastery??{}))taught(at,k);
  scale(at,'affinity',c.affinity,SPEC_IDS,1,100);scale(at,'mentorTrust',c.mentorTrust,MENTOR_IDS,-10,20);
  if(c.talent!==undefined&&!(TALENT_IDS as readonly string[]).includes(c.talent))say(at,'nieznany talent '+c.talent);
  for(const key of ['rel','relMax'] as const){const list=c[key];if(list===undefined)continue;if(!obj(list))say(at,key+' musi być obiektem');else for(const [n,r] of Object.entries(list)){if(!(ACQUAINTANCES as readonly string[]).includes(n))say(at,key+': nieznana postać '+n);scale(at,key+'.'+n,r,['trust','respect','fear'],-20,20)}}
  if(c.any!==undefined){if(!Array.isArray(c.any)||!c.any.length)say(at,'any musi być niepustą listą');else c.any.forEach((x,i)=>condition(at+' any['+i+']',x))}
 }
 function effects(at:string,q:Quest,e:QuestEffects|undefined){
  if(e===undefined||!extra(at,e,['flags','points','moral','rel','mentor','trace']))return;
  if(e.trace!==undefined&&(!int(e.trace,1,6)||year<2))say(at,'trace poza zakresem albo w pierwszym roku');
  if(e.points!==undefined&&!int(e.points,-MAX_PATH_POINTS,MAX_PATH_POINTS))say(at,'points poza zakresem');
  scale(at,'moral',e.moral,Object.keys(MORALS),-3,3);scale(at,'mentor',e.mentor,MENTOR_IDS,-3,3);
  for(const [n,r] of Object.entries(e.rel??{})){if(!(ACQUAINTANCES as readonly string[]).includes(n))say(at,'rel: nieznana postać '+n);scale(at,'rel.'+n,r,['trust','respect','fear'],-3,3)}
  for(const f of e.flags??[]){if(!f.startsWith('q-'+q.id+'-'))say(at,'flaga spoza przestrzeni questa: '+f);made.set(f,q.id)}
 }
 const text=(at:string,v:unknown,max:number,min=1)=>{const n=typeof v==='string'?[...v].length:0;if(n<min||n>max)say(at,'długość '+n+' poza zakresem '+min+'..'+max);if(typeof v==='string'&&(v.includes('|')||v!==v.trim()))say(at,'zbędny znak | albo odstęp na brzegu')};
 if(byId.size!==quests.length)say('questy','powtórzony identyfikator');
 for(const q of quests){
  year=q.start.year??1;
  const strict=isStrict(q.id);extra(q.id,q,DATA_KEYS.quest);if(!/^[a-z0-9-]+$/.test(q.id))say(q.id,'niedozwolony identyfikator');
  text(q.id+' title',q.title,LIMITS.title);text(q.id+' summary',q.summary,220);if(!Object.hasOwn(PEOPLE,q.giver))say(q.id,'nieznana osoba '+q.giver);if(!Object.hasOwn(PATH_SCENES,q.size))say(q.id,'nieznany rozmiar');
  condition(q.id+' start',q.start);const steps=new Map(q.steps.map(s=>[s.id,s])),ends=new Set(q.endings.map(e=>e.id));
  if(steps.size!==q.steps.length||ends.size!==q.endings.length)say(q.id,'powtórzona scena albo zakończenie');
  const known=(at:string,t:unknown)=>{if(typeof t!=='string'||!(t.startsWith('end:')?ends.has(t.slice(4)):steps.has(t)))say(at,'nieznane przejście '+String(t))};
  const roots=[q.first,...(q.entries??[]).map(e=>e.step)];roots.forEach(r=>{if(!steps.has(r))say(q.id,'nieznana pierwsza scena '+r)});(q.entries??[]).forEach((e,i)=>{extra(q.id+' entries['+i+']',e,['when','step']);condition(q.id+' entries['+i+']',e.when)});
  for(const s of q.steps){
   const at=q.id+'/'+s.id;extra(at,s,DATA_KEYS.step);if(!Object.hasOwn(LOCATIONS,s.location))say(at,'nieznana lokacja '+s.location);if(s.location==='crypt'&&!((q.start.stageMin??0)>=3))say(at,'krypta wymaga stageMin 3');if(['village','forest','lake'].includes(s.location)&&!((q.start.stageMin??0)>=1))say(at,'miejsce poza zamkiem wymaga stageMin 1');if(s.monthFrom!==undefined&&(year<2||!int(s.monthFrom,q.start.monthFrom??0,9)))say(at,'monthFrom sceny poza rokiem');if(s.location==='village'&&year===1&&!((q.start.monthFrom??0)>=1))say(at,'Hogsmeade wymaga monthFrom 1');
   text(at+' title',s.title,LIMITS.title);text(at+' text',s.text,LIMITS.text[1],LIMITS.text[0]);s.variants?.forEach((v,i)=>{extra(at+' variant '+i,v,['when','text']);condition(at+' variant '+i,v.when);text(at+' variant '+i,v.text,LIMITS.text[1],LIMITS.text[0]);if(strict&&v.text.includes(s.text.slice(0,120)))say(at+' variant '+i,'powtarza tekst sceny zamiast go zastąpić')});
   if(s.choices.length<2||s.choices.length>(q.size==='chapter'?6:strict?4:5))say(at,'liczba wyborów: '+s.choices.length);if(!s.choices.some(c=>!c.need&&!c.spell&&!c.potion&&!c.fight))say(at,'brak wyboru bez warunków');
   s.choices.forEach((c,i)=>{const w=at+' wybór '+i;extra(w,c,DATA_KEYS.choice);text(w+' title',c.title,LIMITS.choice);text(w+' desc',c.desc,LIMITS.desc);text(w+' result',c.result,LIMITS.result[1],LIMITS.result[0]);if(c.need)condition(w,c.need);effects(w,q,c.effects);
    if(c.spell!==undefined){if(!Object.hasOwn(SPELLS,c.spell))say(w,'nieznane zaklęcie '+c.spell);else taught(w,c.spell)}
    if(c.potion!==undefined){if(!Object.hasOwn(POTIONS,c.potion))say(w,'nieznany eliksir '+c.potion);if(c.spell)say(w,'zaklęcie i eliksir w jednym wyborze')}
    if(!!c.next===!!c.fight)say(w,'potrzebne jest dokładnie jedno z pól next i fight');if(c.next!==undefined)known(w,c.next);
    if(c.fight){extra(w+' fight',c.fight,['enemy','win','lose']);if(!Object.hasOwn(ENEMIES,c.fight.enemy)||(ENEMIES[c.fight.enemy].tier===3&&!(c.fight.enemy==='voldemort'&&q.id==='ch14')))say(w,'niedozwolony przeciwnik '+c.fight.enemy);known(w,c.fight.win);known(w,c.fight.lose);if(strict&&c.fight.win===c.fight.lose)say(w,'porażka prowadzi tam, gdzie wygrana')}});
  }
  for(const e of q.endings){extra(q.id+'/'+e.id,e,DATA_KEYS.ending);text(q.id+'/'+e.id+' title',e.title,LIMITS.title);text(q.id+'/'+e.id+' text',e.text,LIMITS.result[1],LIMITS.result[0]);effects(q.id+'/'+e.id,q,e.effects)}
  // Pętle, osiągalność, długość drogi i suma punktów.
  const seen=new Set<string>(),span:[number,number]=[99,0];let loop=false;
  const walk=(t:string,path:readonly string[],points:number)=>{if(loop)return;if(path.includes(t)){loop=true;say(q.id,'pętla przez '+t);return}seen.add(t);
   if(t.startsWith('end:')){const total=points+(q.endings.find(e=>'end:'+e.id===t)?.effects?.points??0);if(total>(q.size==='chapter'?CHAPTER_POINTS:MAX_PATH_POINTS))say(q.id,'droga daje '+total+' punktów');span[0]=Math.min(span[0],path.length);span[1]=Math.max(span[1],path.length);return}
   for(const c of steps.get(t)?.choices??[])for(const n of c.fight?[c.fight.win,c.fight.lose]:c.next?[c.next]:[])walk(n,[...path,t],points+(c.effects?.points??0))};
  roots.forEach(r=>walk(r,[],0));for(const s of q.steps)if(!seen.has(s.id))say(q.id,'nieosiągalna scena '+s.id);for(const e of ends)if(!seen.has('end:'+e))say(q.id,'nieosiągalne zakończenie '+e);
  if(strict){
   if(q.endings.length<(q.size==='short'?2:3))say(q.id,'za mało zakończeń');const [a,b]=PATH_SCENES[q.size];if(span[0]<a||span[1]>b)say(q.id,'droga ma '+span.join('–')+' scen zamiast '+a+'–'+b);
   if(q.size!=='short'&&!q.steps.some(s=>!s.choices.some(c=>c.next?.startsWith('end:'))&&new Set(s.choices.flatMap(c=>c.fight?[c.fight.win,c.fight.lose]:[c.next])).size>1))say(q.id,'brak rzeczywistego rozgałęzienia');
  }
 }
 for(const f of used)if(!made.has(f))say('flagi','nikt nie ustawia '+f);
 for(const [f,id] of made)if(isStrict(id)&&!used.has(f)&&!byId.get(id)!.notes?.includes(f))say(id,'flaga '+f+' nie ma odbiorcy ani opisu w notes');
 // Cykl zależności: quest, który pośrednio czeka na własne zakończenie, nigdy się nie zacznie.
 const waits=(c:Condition):string[]=>[...(c.quest?[c.quest.id]:[]),...(c.any??[]).flatMap(waits),...[...(c.flagsAll??[]),...(c.flagsAny??[])].flatMap(f=>made.has(f)?[made.get(f)!]:[])];
 const chain=(id:string,path:readonly string[]):void=>{if(path.includes(id)){say(path[0],'cykl zależności: '+[...path,id].join(' → '));return}const q=byId.get(id);if(q)for(const x of new Set(waits(q.start)))chain(x,[...path,id])};
 for(const q of quests)chain(q.id,[]);
 return out;
}
