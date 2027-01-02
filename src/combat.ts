import {SPELLS,type SpellId} from './data';
import {CONTROL,STATUS,applyStatus,cure,tick,validateStatuses,type Status,type Statuses} from './combatEffects';
import {ENEMIES,INTENTS,OLD_HITS,OLD_TAGS,SPELL_TAG,TAGS,type EnemyId,type Intent,type Tag} from './enemies';
import {chooseIntent,forbidden} from './enemyAI';
import {hash} from './hash';
import {rivalOf} from './duelStyles';
import {BREACH,FORESEEN,MAX_BREATH,PLANS,PRESSED,adapt,breathCost,expected,isAttack,planText,tires,validatePlan,type Plan} from './duelAdapt';
import {encounterEnemy,encounterWon} from './encounters';
import {SUPERVISED} from './spellcraft';
import {questFightDone,questRecord} from './quests';
import {darkUsed} from './darkArts';
import {busy,clamp,flag,maxHP,maxMana,moral,note,rel,settle,step,type Player} from './engine';
import {takeReady,wears} from './craft';
import {ALLIES,ALLY_IDS,alliesOf,bond,helpers,shadowOf,type AllyId} from './legacy';
import {yearOf,type SchoolYear} from './year';
import {combatReady,hasTalent,mendPower,treeOf} from './talents';
import type {SpecId} from './specializations';
import {mark,markHit,markWound,validateTally,type DuelRecord,type Tally} from './duelReview';
export type {Intent} from './enemies';
export type Combat={hp:number;max:number;turn:number;intent:Intent;guard:boolean;log:string[];kind:EnemyId;
 /** Tylko zapisy sprzed 0.4.0: oparzenie przeciwnika. */
 burn?:number;
 /** Pola od 0.4.0. Brak oznacza walkę rozpoczętą w starszej wersji. */
 once?:string[];last?:SpellId;carry?:number;empowered?:boolean;dread?:number;hits?:number;
 foe?:Statuses;me?:Statuses;focus?:number;far?:boolean;shell?:number;power?:number;seed?:number;hidden?:boolean;mends?:number;
 history?:SpellId[];past?:Intent[];lastMove?:BattleAction;encounter?:string;
 /** Od 1.6.0. Na dawnych zasadach, bez `rules`, toczą się walki rozpoczęte wcześniej oraz walki ze Strażnikiem i z Voldemortem. */
 rules?:2;tally?:Tally;/** Sześć ostatnich ruchów gracza, od najnowszego. */trail?:BattleAction[];/** Ostatni ruch przeciwnika trafił. */landed?:boolean;
 /** Plan po zauważonym nawyku, przerwa przed następnym i liczba planów w tej walce. */plan?:Plan;wait?:number;learned?:number;/** Oddech przeciwnika. */breath?:number;/** Od 1.6.2, tylko z Voldemortem: kto przyszedł. */allies?:AllyId[];/** Od 1.9.0: najwyższa cecha wspiera pozostałe. Walki rozpoczęte wcześniej kończą się bez tego, także z dawną energią. */lead?:true;/** Od 1.9.0: rywal z turnieju, z którym już raz przegrano. *//** Od 1.9.1: słabości widać z podpatrzonego treningu, odporności nie. */scouted?:true;known?:true;/** Od 2.2.0: rodzaje magii wypróbowane w tej walce. Arena pokazuje przy nich skuteczność. */tried?:Tag[]};
export const MOVES=['focus','dodge','step','tonic','menace','flee'] as const;
export type BattleAction=SpellId|typeof MOVES[number];
export const MAX_FOCUS=3,DODGE_COST=3;
export const initiative=(p:Player)=>p.attrs.perception+p.attrs.control;
export const hasInitiative=(p:Player,kind:EnemyId)=>hasTalent(p,'first-move')||initiative(p)>=ENEMIES[kind].speed;
/** Rozpoczyna walkę bez sprawdzania miejsca. Warunki dostępu należą do encounters.ts. W finale liczy się droga z rozdziału XIII: łowy kruszą pancerz, Rada osłania pierwszą turę, pakt odsłania zamiary. */
/** Przeciwnicy rosną z poziomem postaci od poziomu 3, żeby trening i spotkania nie traciły sensu. */
const THREAT_CAP:Record<SchoolYear,number>={1:8,2:12,3:16,4:20,5:24,6:28,7:28};
export const threat=(p:Player)=>clamp(p.level-2,0,THREAT_CAP[yearOf(p)]);
/** Cienie i echa: jedyne istoty, które Patronus rani. */
const SHADES:readonly EnemyId[]=['shadow','echo'];
/** Istoty, które ranią prawdziwe światło. */
const DARK:readonly EnemyId[]=['shadow','echo','voldemort'];
/** Od 1.6.0 cecha powyżej progu wzmacnia czary o 40% punktu, więc i zdrowie przeciwnika po szóstym stopniu rośnie wolniej (dawniej stale 15%). */
const KNEE=8,SLOPE=.4;
export const growth=(t:number)=>1+.15*Math.min(t,6)+.05*Math.max(0,t-6);
/** Od 1.9.0 siła ciosów rywala po dwudziestym stopniu rośnie wolniej: w latach VI i VII rozstrzyga plan, a nie jeden nieosłonięty cios. */
export const pressure=(t:number)=>Math.floor(.7*Math.min(t,20)+.3*Math.max(0,t-20));
export const effective=(v:number)=>v<=KNEE?v:Math.floor(KNEE+(v-KNEE)*SLOPE);
/** Najwyższa cecha postaci zastępuje brakującą w 80%, żeby każda miała sens w walce, a nie tylko Kontrola. Specjalista i tak jest lepszy we własnych czarach. */
export const LEAD=.8;
export const leadOf=(p:Player)=>Math.max(...Object.values(p.attrs));
/** Cechy widziane przez czary. Strażnik i Voldemort liczą je po dawnemu. */
export function fightAttrs(p:Player,c:Combat):Player['attrs']{
 if(c.rules!==2)return p.attrs;const least=c.lead?Math.floor(effective(leadOf(p))*LEAD):0;
 return Object.fromEntries(Object.entries(p.attrs).map(([k,v])=>[k,Math.max(least,effective(v))])) as Player['attrs'];
}
export function beginCombat(q:Player,kind:EnemyId,encounter?:string){
 const old=BOSSES.includes(kind),e=ENEMIES[kind],ways=kind==='voldemort'?questRecord(q,'ch13')?.ending:undefined,base=kind==='shadow'&&q.flags.includes('reported')?30:e.hp,hp=Math.round(base*(old?1+.15*threat(q):growth(threat(q)))),first=hasInitiative(q,kind),ready=takeReady(q);
 q.combat={hp,max:hp,turn:1,intent:e.first,guard:false,log:[e.opening],kind,once:[],foe:{},me:{},focus:(first?1:0)+(ready==='calm'?1:0),...(ready==='vigor'||ways==='council'?{carry:(ready==='vigor'?10:0)+(ways==='council'?12:0)}:{}),far:!!e.far,shell:Math.round((e.shell??0)*(1+.1*threat(q))*(ways==='hunt'?.4:1)),power:old?Math.floor(threat(q)*.7):pressure(threat(q)),seed:hash(q.name+q.time+kind+q.hp),hidden:!first&&!wears(q,'sneak'),history:[],past:[],tally:{n:{}},lead:true,...(old?{}:{rules:2 as const,trail:[]}),...(kind==='voldemort'?{allies:alliesOf(q)}:{}),...(encounter?{encounter}:{})};if(tires(q.combat))q.combat.breath=MAX_BREATH;
}
export function startCombat(p:Player,kind:EnemyId):Player{
 if(busy(p)||p.hp<1||!encounterEnemy(p,kind))return p;
 const q=structuredClone(p);beginCombat(q,kind);return q;
}
const step1=(c:Combat)=>Math.round(c.max*2/3),step2=(c:Combat)=>Math.round(c.max/3);
export function sentinelPhase(c:Combat){return c.hp>step1(c)?0:c.hp>step2(c)?1:2}
/** Przeciwnicy o trzech obliczach. Żadnego nie da się przeskoczyć jednym ciosem. */
const BOSSES:readonly EnemyId[]=['sentinel','voldemort'];
export const bossPhase=(c:Combat)=>BOSSES.includes(c.kind)?sentinelPhase(c):-1;
export const sentinelAspect=(c:Combat)=>c.turn%2?'Żar':'Szron';
/** Ścieżka, która ułatwia dane zaawansowane zaklęcie. */
const PATH:Partial<Record<SpellId,SpecId>>={bombarda:'duelist',confringo:'duelist',everte:'duelist',expulso:'duelist',baubillious:'duelist',defodio:'transmuter',solem:'scholar',veil:'dark'};
/** Od 1.6.0 zaawansowana magia bojowa potrzebuje zebranej koncentracji. Bez niej działa słabiej, ale nigdy nie jest zablokowana. */
export const THIN=.75,TIRED_COST=2;
const heavy=(k:string)=>isAttack(k)&&SPELLS[k as SpellId].cost>=9;
export function focusNeed(p:Player,k:SpellId){
 if(p.combat?.rules!==2||!heavy(k))return 0;const spec=PATH[k],eased=(p.spells[k]??0)>=75||(!!spec&&treeOf(spec).filter(t=>hasTalent(p,t)).length>=2);return Math.max(0,(SPELLS[k].cost>=11?2:1)-(eased?1:0));
}
/** Trzecie zaawansowane zaklęcie w pięciu ruchach męczy. */
export const tired=(p:Player)=>p.combat?.rules===2&&(p.combat.trail??[]).slice(0,4).filter(heavy).length>=2;
export function spellCost(p:Player,k:SpellId){
 if(p.combat&&hasTalent(p,'synthesis')&&!p.combat.once?.includes('synthesis'))return 0;
 return SPELLS[k].cost+(p.combat?.me?.unfocus?2:0)+(heavy(k)&&tired(p)?TIRED_COST:0);
}
/** Powód, dla którego ruch jest niedostępny, albo null. Wspólne źródło dla silnika i UI. */
export function moveBlocked(p:Player,a:BattleAction):string|null{
 const c=p.combat;if(!c)return 'Nie trwa starcie.';const me=c.me??{};
 if(a==='focus')return null;
 if(a==='flee')return ENEMIES[c.kind].tier===3?'Wyjście jest zamknięte.':null;
 if(a==='tonic')return !p.items.tonic?'Nie masz napoju.':c.once?.includes('tonic')?'Jeden napój na starcie.':null;
 if(me.stun&&a!=='ward')return 'Oszołomienie: tylko Skupienie, Protego lub napój.';
 if(a==='menace')return !hasTalent(p,'menace')?'Wymaga talentu Zastraszenie.':c.once?.includes('menace')?'Wykorzystano w tym starciu.':null;
 if(a==='dodge'||a==='step'){
  if(me.root)return 'Unieruchomienie.';if(a==='dodge'&&me.slow)return 'Spowolnienie: bez uników.';
  if(c.lastMove===a)return 'Nie dwa razy z rzędu.';return a==='dodge'&&p.mana<DODGE_COST?'Wymaga '+DODGE_COST+' EM.':null;
 }
 if(!usable(p,a))return 'Nie znasz tego zaklęcia.';
 if(!combatReady(p,a))return 'To zaklęcie nie działa w walce.';
 if(a==='veil'&&ENEMIES[c.kind].tier===1)return 'Zakazane w uczniowskim pojedynku.';
 if(a==='riddikulus'&&c.kind!=='boggart')return 'Działa tylko na bogina.';
 if(a==='repair'&&c.once?.includes('barrier'))return 'Wykorzystano w tym starciu.';
 if(me.silence&&SPELLS[a].cost>5)return 'Uciszenie: tylko zaklęcia do 5 EM.';
 const missing=spellCost(p,a)-p.mana;if(missing<=0)return null;
 return hasTalent(p,'blood-price')&&p.hp>missing*2?null:'Brakuje '+missing+' EM.';
}
/** Rozpęd: od 11. tury ataki przeciwnika rosną, żeby sama obrona nie mogła trwać bez końca. */
export const momentum=(c:Combat)=>clamp(Math.floor((c.turn-9)/2),0,15);
/** Siła zapowiedzianego ruchu przed osłoną i unikiem. */
export function incoming(p:Player,c=p.combat){
 if(!c||forbidden(c,c.intent))return 0;const e=ENEMIES[c.kind],s=c.foe??{};
 const up=(c.power??0)+momentum(c)+(c.kind==='voldemort'&&sentinelPhase(c)===2?4:0);const [strike,charge]=c.rules!==2&&OLD_HITS[c.kind]||[e.strike,e.charge];let hit={strike:strike+up,charge:charge+up,guard:2,counter:0,curse:3,mend:0,rest:0,close:Math.floor(strike/2)}[c.intent];
 if(c.far&&c.intent!=='close')hit=e.melee?0:hit*.8;
 if(s.root)hit*=.6;if(s.disarm)hit*=.4;if(s.confuse)hit*=.5;if(s.slow)hit*=.75;
 if(hasTalent(p,'first-move')&&!c.hits)hit*=.5;if(c.dread)hit*=.5;return Math.floor(hit);
}
/**
 * Dostęp pod nadzorem: w szkolnych pojedynkach, przy Cieniu i w walkach z questów nauczyciel prowadzi różdżkę,
 * więc Stupefy i Protego działają bez opanowania. Do księgi zaklęć nic nie trafia.
 */
export const guided=(p:Player,k:SpellId)=>p.spells[k]===undefined&&SUPERVISED.includes(k)&&!!p.combat&&(ENEMIES[p.combat.kind].tier===1||p.combat.kind==='shadow');
export const usable=(p:Player,k:SpellId)=>p.spells[k]!==undefined||guided(p,k);
export const usableSpells=(p:Player)=>(Object.keys(SPELLS) as SpellId[]).filter(k=>usable(p,k));
/** Przeciwnik o bystrości 2+ przejrzał zaklęcie użyte dwa razy z rzędu, a o bystrości 3 już po pierwszym. */
export function adapted(c:Combat,a:SpellId){const w=ENEMIES[c.kind].wits,h=c.history??[];return w>=2&&h[0]===a&&(w===3||h[1]===a)}
/** Uzupełnia walkę zapisaną w 0.3.0 o nowe pola. */
function upgrade(c:Combat){c.once??=[];c.foe??={};c.me??={};c.focus??=0;c.shell??=0;c.history??=[];c.past??=[];c.seed??=0;if(c.burn){c.foe.burn??=c.burn;}delete c.burn;return c}
const PIERCE:readonly SpellId[]=['dispel','levitate','reducto'],BREAK:readonly SpellId[]=['dispel','reducto','expulso'];
/** Czary, które zmieniają albo poruszają przedmioty. Wzmacnia je talent „Ożywione przedmioty”. */
export const CHANGE:readonly SpellId[]=['levitate','diffindo','reducto','depulso','avis','oppugno','piertotum','descendo','evanesco','defodio'];

/** Jedna część tury dla ekranu areny: kto działa, co się stało i jaki jest stan po tym. Nie wpływa na zasady i nie trafia do zapisu. */
export type Snap={hp:number;mana:number;foe:number;shell:number;focus:number;far:boolean;me:Statuses;them:Statuses};
export type Beat={who:'me'|'foe'|'end';lines:string[];after:Snap};
export const snapOf=(p:Player,c:Combat):Snap=>({hp:Math.max(0,p.hp),mana:p.mana,foe:c.hp,shell:c.shell??0,focus:c.focus??0,far:!!c.far,me:{...c.me},them:{...c.foe}});
/** Słabość albo odporność, tak jak liczy ją `cast`. */
export function matchup(c:Combat,a:SpellId):'weak'|'resist'|null{
 const tag=SPELL_TAG[a];if(a==='riddikulus')return c.kind==='boggart'?'weak':null;if(!tag)return null;
 if(c.kind==='sentinel'&&sentinelPhase(c)===2)return (sentinelAspect(c)==='Żar'?tag==='water'||tag==='ice':tag==='fire')?'weak':'resist';
 const old=c.rules!==2?OLD_TAGS[c.kind]:undefined,e=ENEMIES[c.kind];return (old?.weak??e.weak).includes(tag)?'weak':(old?.resist??e.resist).includes(tag)?'resist':null;
}
export function battle(p:Player,a:BattleAction,beats?:Beat[]):Player{
 if(moveBlocked(p,a)!==null)return p;
 const q=structuredClone(p),c=upgrade(q.combat!),e=ENEMIES[c.kind],foe=c.foe!,me=c.me!,once=c.once!,has=(t:Parameters<typeof hasTalent>[1])=>hasTalent(q,t),lines:string[]=[],say=(t:string)=>{c.log.unshift(t);if(beats)lines.push(t)},beat=(who:Beat['who'])=>beats?.push({who,lines:lines.splice(0),after:snapOf(q,c)});
 const turn:Turn={shield:c.carry??0,barrier:false,dodge:false,broken:false,reflect:0,freshBurn:false,thorns:false,struck:false};c.carry=0;delete c.landed;
 if(c.intent==='curse'&&turn.shield>1&&rivalOf(q,c)?.strips){turn.shield=Math.floor(turn.shield/2);say(e.name+': urok rozplątuje połowę przygotowanej ochrony.')}
 const afflict=(s:Status,n:number)=>{if(applyStatus(foe,s,n,e.immune)){say(STATUS[s].name+': '+e.name+'.');return true}say(e.immune.includes(s)?e.name+': odporność na efekt.':'Efekt się nie przyjął.');return false};
 const intentBefore=c.intent;
 if(a==='flee')return flee(p,q);if(q.mana<5)mark(c,'dry');
 if(a==='focus'){
  q.mana=clamp(q.mana+9,0,maxMana(q));turn.shield+=has('steady-guard')?6:2;if(has('lifegift'))q.hp=clamp(q.hp+(c.rules===2?8:5),0,maxHP(q));
  if(!me.unfocus)c.focus=Math.min(MAX_FOCUS,c.focus!+1);cure(me,['disarm','confuse','unfocus']);say('Skupienie odzyskuje energię.');
 }else if(a==='dodge'){q.mana-=DODGE_COST;turn.dodge=true}
 else if(a==='step'){c.far=!c.far;turn.shield+=3;say(c.far?'Odskakujesz na dystans.':'Skracasz dystans.')}
 else if(a==='tonic'){const n=has('field-medic')?2:1;q.items.tonic!--;once.push('tonic');q.hp=clamp(q.hp+18*n,0,maxHP(q));q.mana=clamp(q.mana+8*n,0,maxMana(q));say('Wypijasz napój regeneracyjny.')}
 else if(a==='menace'){once.push('menace');turn.broken=true;moral(q,'cruelty',1);if(has('dread'))c.dread=3;say('Twoje słowa mrożą krew w żyłach.')}
 else cast(q,c,a,turn,afflict,say);
 if(c.kind==='voldemort'&&c.hp>0)assist(q,c,turn,say);
 if(p.combat!.foe?.open&&!turn.struck)mark(c,'unused');
 // Zapowiedziany ruch przepada, jeżeli nałożony efekt go uniemożliwia.
 if(!turn.broken&&forbidden(c,intentBefore)&&!forbidden(p.combat!,intentBefore))turn.broken=true;
 if(turn.broken){mark(c,'break');if(has('riposte'))q.mana=clamp(q.mana+4,0,maxMana(q));if(has('initiative')&&a!=='menace')c.empowered=true}
 if(foe.burn&&!turn.freshBurn&&c.hp>0){hurt(c,3);say('Oparzenie zadaje 3 obrażenia.')}
 beat('me');
 if(c.hp===0)return win(p,q);
 if(q.hp<=0&&!survive(q,c,say))return lose(p,q);
 const fresh:Status[]=[];enemyTurn(q,c,a,turn,fresh,say);
 if(c.hp===0){beat('foe');return win(p,q)}
 if(me.burn&&!fresh.includes('burn')&&q.hp>0){q.hp=Math.max(0,q.hp-3);say('Płomienie zadają Ci 3 obrażenia.')}
 if(q.hp<=0&&!survive(q,c,say)){beat('foe');return lose(p,q)}
 beat('foe');
 tick(foe);tick(me,fresh);
 if(c.dread&&a!=='menace')c.dread--;
 if(c.rules===2)c.trail=[a,...(c.trail??[])].slice(0,6);
 c.past=[intentBefore,...c.past!].slice(0,3);c.lastMove=a;c.hidden=false;c.turn++;
 if(c.breath!==undefined)c.breath=intentBefore==='rest'?MAX_BREATH-1:clamp(c.breath-(turn.broken?0:breathCost(intentBefore)),0,MAX_BREATH);
 const plan=adapt(q,c);if(plan)say((rivalOf(q,c)?.tell??'')+' '+planText(plan));
 c.intent=chooseIntent(q,c,maxHP(q));if(c.intent==='rest')foe.open=1;
 c.log=c.log.slice(0,10);beat('end');return q;
}
/** Co ile tur ktoś wkracza i ilu naraz. Im więcej osób przyszło, tym gęściej. */
export const rally=(allies:number)=>({every:allies<4?3:2,at:allies<9?1:2});
/** Finał: wkraczają kolejni sojusznicy. Cień odpowiada za tych, którzy nie przyszli. */
function assist(q:Player,c:Combat,turn:Turn,say:(t:string)=>void){
 const allies=helpers(q),shadow=shadowOf(q).length;
 if(shadow>=4&&c.turn%3===0){const n=4+shadow*2;hurt(c,n);say('Cień, który Cię zna, uderza razem z Tobą: '+n+'.')}
 if(c.allies&&c.turn===3){const against=ALLY_IDS.filter(id=>bond(q,id).state==='opposed').map(id=>ALLIES[id].name);if(against.length)say('Widzisz, kto stoi pod ścianą i nie rusza się z miejsca: '+against.join(', ')+'.')}
 const {every,at}=rally(allies.length),me=c.me!;if(c.turn%every||!allies.length)return;
 for(let i=0;i<at;i++){const a=ALLIES[allies[((c.turn/every-1)*at+i)%allies.length]];say(a.line);switch(a.aid){
  case 'heal':q.hp=clamp(q.hp+16,0,maxHP(q));break;
  case 'shield':turn.shield+=14;break;
  case 'strike':if(c.shell)c.shell=Math.max(0,c.shell-12);else hurt(c,18);break;
  case 'focus':c.focus=Math.min(MAX_FOCUS,c.focus!+1);q.mana=clamp(q.mana+10,0,maxMana(q));break;
  case 'free':cure(me,[...CONTROL,'slow','unfocus']);turn.shield+=8;break;
  case 'strip':if(c.shell)c.shell=Math.max(0,c.shell-20);else hurt(c,12);break;
 }}
}
type Turn={shield:number;barrier:boolean;dodge:boolean;broken:boolean;reflect:number;freshBurn:boolean;thorns:boolean;struck:boolean};
function hurt(c:Combat,n:number){
 // Boss nie może przeskoczyć oblicza jednym ciosem.
 const floor=BOSSES.includes(c.kind)?(c.hp>step1(c)?step1(c):c.hp>step2(c)?step2(c):0):0;c.hp=clamp(c.hp-n,floor,c.max);
}
function cast(q:Player,c:Combat,a:SpellId,turn:Turn,afflict:(s:Status,n:number)=>boolean,say:(t:string)=>void){
 const has=(t:Parameters<typeof hasTalent>[1])=>hasTalent(q,t),e=ENEMIES[c.kind],foe=c.foe!,me=c.me!,once=c.once!,at=fightAttrs(q,c),need=focusNeed(q,a),thin=need>c.focus!;
 const cost=spellCost(q,a),missing=Math.max(0,cost-q.mana);q.mana=Math.max(0,q.mana-cost);if(missing){q.hp-=missing*2;say('Płacisz krwią: '+missing*2+' PŻ.')}
 if(has('synthesis')&&!once.includes('synthesis'))once.push('synthesis');
 const m=Math.floor((q.spells[a]||0)/25),guard=c.intent==='guard',shell=c.shell??0,phase=c.kind==='sentinel'?sentinelPhase(c):-1,lord=c.kind==='voldemort'?sentinelPhase(c):-1,wait=expected(c,a),foreseen=adapted(c,a);if(q.spells[a]!==undefined)q.spells[a]=clamp(q.spells[a]+6,0,100);
 const neo=c.rules===2,syn=()=>mark(c,'synergy'),purify=()=>{turn.shield+=4;delete me.burn;cure(me,[...CONTROL,'slow'])};let damage=0;const effects:[Status,number][]=[];
 switch(a){
 case 'spark':damage=6+at.power+m;if(c.focus===MAX_FOCUS)effects.push(['stun',1]);break;
 case 'ward':{const n=8+at.control+m;turn.shield+=c.lastMove==='ward'?Math.floor(n*.6):n;break}
 case 'bind':damage=3+m;effects.push(['disarm',2]);break;
 case 'mend':q.hp=clamp(q.hp+mendPower(q),0,maxHP(q));if(!neo&&has('cleanse'))purify();break;
 case 'silence':damage=2+m;effects.push(['silence',2]);break;
 case 'dispel':if(neo&&c.plan){c.plan.left=Math.max(1,c.plan.left-1);syn();say('Finite Incantatem psuje przygotowany plan.')}damage=guard||shell?7+at.control+m:2+m;cure(me,['root','silence','confuse','unfocus','slow']);break;
 case 'flame':damage=3+at.power+m;if(!guard&&!shell)effects.push(['burn',3]);break;
 case 'levitate':damage=4+at.control+m;if(has('grand-change')&&c.intent==='charge')turn.broken=true;break;
 case 'repair':once.push('barrier');turn.barrier=true;break;
 case 'veil':flag(q,'dark-used');damage=13+at.power+m;moral(q,'power',1);moral(q,'cruelty',1);if(!has('covered-tracks'))rel(q,'warden','trust',-1);{const seen=darkUsed(q,c.kind);if(seen)say(seen)}break;
 case 'accio':damage=3+m;delete me.disarm;if(guard){turn.broken=true;syn();say('Osłona wyślizguje się przeciwnikowi.')}if(neo&&foe.disarm&&!once.includes('wand')){once.push('wand');foe.disarm++;syn();say('Różdżka przeciwnika odlatuje jeszcze dalej.')}c.far=false;break;
 case 'riddikulus':damage=14+at.mind+m*2;if(c.intent==='curse')turn.broken=true;break;
 case 'petrify':damage=2;effects.push(['stun',1]);break;
 case 'impede':damage=3+m;effects.push(['slow',2]);c.far=true;if(c.intent==='close')turn.broken=true;break;
 case 'confundo':damage=1;effects.push(['confuse',2]);break;
 case 'reducto':damage=8+at.power+m;if(foe.root){damage+=5;syn();cure(foe,['root'])}break;
 case 'diffindo':damage=6+at.control+m;if(neo&&foe.slow){damage+=4;syn()}break;
 case 'aguamenti':damage=3+m;delete me.burn;if(foe.burn){damage+=4;syn();delete foe.burn;say('Kłąb pary parzy przeciwnika.')}effects.push(['wet',3]);break;
 case 'glacius':damage=5+at.control+m;if(foe.wet){delete foe.wet;syn();effects.push(['root',2])}break;
 case 'tickle':damage=2+m;effects.push(['unfocus',2]);break;
 case 'flagrate':turn.shield+=5+m;turn.thorns=true;break;
 case 'impervius':turn.shield+=5+Math.floor(at.control/2)+m;c.carry=5+m;delete me.burn;break;
 case 'depulso':damage=5+at.control+m;c.far=true;if(c.intent==='close')turn.broken=true;break;
 case 'relashio':damage=4+m;cure(me,['root','disarm']);delete me.slow;if(e.melee&&!c.far&&(c.intent==='strike'||c.intent==='charge'))turn.broken=true;break;
 case 'patronum':turn.shield+=12+at.empathy+m*2;cure(me,[...CONTROL,'slow']);if(SHADES.includes(c.kind)){damage=14+at.empathy+m*2;if(c.intent==='curse')turn.broken=true}break;
 case 'expulso':damage=12+at.power+m;c.far=true;break;
 case 'incarcerous':damage=3+m;effects.push(['root',2]);break;
 case 'avis':damage=4+at.mind+m;turn.shield+=4+m;break;
 case 'duro':turn.shield+=3+m;c.carry=8+at.resolve+m;break;
 case 'totalum':turn.shield+=10+at.resolve+m*2;c.carry=6+m;delete me.burn;break;
 case 'bombarda':damage=11+at.power+m;if(shell||guard)damage+=6;turn.shield+=2;break;
 case 'oppugno':damage=6+at.mind+m;if(c.last==='avis'){damage+=8;syn()}if(!guard)effects.push(['unfocus',2]);break;
 case 'maxima':turn.shield+=14+at.resolve+m*2;cure(me,CONTROL);break;
 case 'piertotum':damage=5+at.control+m;c.carry=9+m;break;
 case 'anapneo':q.hp=clamp(q.hp+Math.floor(mendPower(q)/2)+2+m,0,maxHP(q));cure(me,[...CONTROL,'slow']);delete me.burn;turn.shield+=5+m;break;
 case 'descendo':damage=6+at.control+m;if(c.last==='levitate'){damage+=8;syn()}c.far=false;break;
 case 'salvio':turn.shield+=9+at.resolve+m;c.carry=4+m;delete me.confuse;if(c.intent==='curse')turn.broken=true;break;
 case 'confringo':damage=12+at.power+m;if(foe.burn){damage+=5;syn()}if(!guard&&!shell)effects.push(['burn',3]);break;
 case 'evanesco':damage=6+at.mind+m;if(shell)damage+=8;if(guard){turn.broken=true;damage+=3}break;
 case 'ferula':q.hp=clamp(q.hp+Math.floor(mendPower(q)*.6)+4+m,0,maxHP(q));turn.shield+=4+m;c.carry=5+m;break;
 case 'arresto':damage=2+m;effects.push(['slow',2]);turn.shield+=7+at.control+m;if(c.intent==='charge'||c.intent==='close')turn.broken=true;break;
 case 'immobulus':damage=4+at.mind+m;effects.push(['root',2]);turn.shield+=5+m;break;
 case 'horribilis':turn.shield+=18+at.resolve+m*2;c.carry=10+m;if(c.intent==='curse')turn.broken=true;break;
 case 'defodio':damage=8+at.control+m;if(shell)damage+=8;if(foe.root){damage+=4;syn()}break;
 case 'rennervate':q.hp=clamp(q.hp+Math.floor(mendPower(q)*.6)+2+m,0,maxHP(q));cure(me,[...CONTROL,'slow']);c.focus=Math.min(MAX_FOCUS,c.focus!+1);turn.shield+=4+m;break;
 case 'ventus':damage=5+at.control+m;if(neo&&foe.burn){damage+=4;syn();say('Wiatr rozdmuchuje płomienie.')}if(neo&&foe.wet){delete foe.wet;syn();effects.push(['slow',2]);say('Mokry przeciwnik sztywnieje z zimna.')}c.far=true;if(!guard)effects.push(['unfocus',2]);if(c.intent==='charge')turn.broken=true;break;
 case 'everte':damage=10+at.power+m;if(!guard&&!shell&&c.focus===MAX_FOCUS)effects.push(['stun',1]);c.far=true;break;
 case 'solem':damage=11+at.mind+m;if(DARK.includes(c.kind))damage+=7;if(!guard&&!shell)effects.push(['unfocus',1]);break;
 case 'occlumens':turn.shield+=12+at.mind+m;cure(me,['silence','confuse','unfocus']);c.focus=Math.min(MAX_FOCUS,c.focus!+1);if(c.intent==='curse')turn.broken=true;break;
 case 'baubillious':damage=16+at.power+m;if(foe.wet){damage+=8;syn()}break;
 case 'vulnera':q.hp=clamp(q.hp+mendPower(q)+8+m,0,maxHP(q));delete me.burn;delete me.slow;break;
 }
 if(neo&&SPELLS[a].category==='Leczenie'){if(has('cleanse'))purify();if(has('lifegift')&&!me.unfocus)c.focus=Math.min(MAX_FOCUS,c.focus!+1)}
 if(damage>0){
  const tag=SPELL_TAG[a],full=c.focus===MAX_FOCUS;if(tag&&!c.tried?.includes(tag))c.tried=[...c.tried??[],tag];
  if(has('rhythm')&&c.last&&c.last!==a)damage+=neo?4:3;if(neo&&has('breaker'))damage+=2;if(neo&&has('animate')&&CHANGE.includes(a))damage+=4;if(c.empowered){damage*=2;c.empowered=false}if(full){damage*=1.5;c.focus=0;mark(c,'full');say('Pełna koncentracja!')}
  else if(need){if(thin){damage*=THIN;mark(c,'thin');say('Bez koncentracji czar wychodzi słabiej.')}c.focus=Math.max(0,c.focus!-need)}
  if(phase===2){const hot=sentinelAspect(c)==='Żar';damage*=(hot?tag==='water'||tag==='ice':tag==='fire')?has('insight')?2.6:2:.5;if(hot&&tag==='water')damage+=4}
  else if(a!=='riddikulus'&&tag){const old=neo?undefined:OLD_TAGS[c.kind];if((old?.weak??e.weak).includes(tag)){damage*=has('insight')?1.9:1.5;mark(c,'weak')}if((old?.resist??e.resist).includes(tag)){damage*=c.kind==='boggart'?.3:.5;mark(c,'resist')}}
  if(lord===1&&c.history!.includes(a)){damage*=.34;say('Zna już to zaklęcie na pamięć.')}if(lord===2)damage*=1.25;
  if(foe.wet&&tag==='fire')damage*=.5;if(me.disarm)damage*=.5;if(c.far&&a!=='impede'&&a!=='expulso'&&a!=='depulso')damage*=.8;
  if(guard&&!turn.broken&&!full&&!PIERCE.includes(a)){damage*=has('breaker')?.75:.5;mark(c,'guarded')}
  if(foe.open){damage*=SPELLS[a].cost<=6?1.4:1.15;mark(c,'open')}
  if(wait<1&&!foreseen){damage*=wait;mark(c,'plan')}
  if(foreseen){damage*=FORESEEN;effects.length=0;mark(c,'repeat');say(e.name+' przewiduje powtórzony ruch.')}
  damage=Math.max(1,Math.floor(damage));
  if(phase===1&&c.history!.slice(0,2).includes(a)){mark(c,'mirror');turn.reflect=Math.min(15,damage);damage=0;effects.length=0;say('Zwierciadło odbija znajome zaklęcie.')}
  else if(c.intent==='counter'&&!turn.broken&&!effects.some(([s])=>['disarm','silence','stun'].includes(s)&&!foe.steady&&!CONTROL.some(k=>foe[k])&&!e.immune.includes(s))){mark(c,'mirror');turn.reflect=Math.floor(damage/2);damage=Math.ceil(damage/2);effects.length=0}
  let dealt=damage;
  if(shell&&damage){const n=(phase===0||lord===0)&&!BREAK.includes(a)?Math.max(1,Math.floor(damage*(lord===0?.5:has('insight')?.6:.25))):damage;c.shell=Math.max(0,shell-n);say(SPELLS[a].name+' • '+Math.min(n,shell)+' w pancerz.'+(c.shell?'':' Powłoka pęka!'));dealt=0}
  else say(SPELLS[a].name+(damage?' • '+damage+' obrażeń.':'.'));
  const before=c.hp;hurt(c,dealt);markHit(c,a,before-c.hp);if(before>c.hp)turn.struck=true;if(has('drain'))q.hp=clamp(q.hp+Math.floor((before-c.hp)/4),0,maxHP(q));
  // Nadwyżka po przejściu w następne oblicze nie nakłada efektów na nowe.
  for(const [s,n] of effects)if(c.hp>0&&afflict(s,n)&&s==='burn')turn.freshBurn=true;
  c.last=a;c.history=[a,...c.history!].slice(0,3);
 }else say(SPELLS[a].name+'.');
}
/** Impuls zatrzymany w całości: koncentracja dla gracza i odsłonięty przeciwnik. */
function stopped(c:Combat,say:(t:string)=>void){
 if(c.rules===2&&!c.me!.unfocus)c.focus=Math.min(MAX_FOCUS,c.focus!+1);
 if(tires(c)&&!c.foe!.open){c.foe!.open=2;say(ENEMIES[c.kind].name+': odsłonięcie po zatrzymanym impulsie.')}
}
const attacks=(i:Intent)=>i==='strike'||i==='charge';
function enemyTurn(q:Player,c:Combat,a:BattleAction,turn:Turn,fresh:Status[],say:(t:string)=>void){
 const e=ENEMIES[c.kind],foe=c.foe!,me=c.me!,has=(t:Parameters<typeof hasTalent>[1])=>hasTalent(q,t);
 if(turn.reflect){q.hp=Math.max(0,q.hp-Math.max(0,turn.reflect-turn.shield));say('Odbite zaklęcie wraca do Ciebie.')}
 if(turn.broken||forbidden(c,c.intent)){say(foe.stun?e.name+' nie może się ruszyć.':'Przerwano atak przeciwnika.');return}
 const plan=c.plan?.id,pressed=attacks(c.intent)&&((plan==='press'&&a==='focus')||(plan==='riposte'&&isAttack(a)&&turn.struck)),attack=Math.floor(incoming(q,c)*(pressed?PRESSED:1));let hit=attack;if(pressed)mark(c,'plan');
 if(plan==='breach'&&turn.shield&&attacks(c.intent)){turn.shield=Math.floor(turn.shield*BREACH);mark(c,'plan')}
 if(c.intent==='mend'){c.mends=(c.mends??0)+1;c.hp=clamp(c.hp+8,0,c.max);say(e.name+' odzyskuje 8 zdrowia.');return}
 if(c.intent==='rest'){say(e.name+' łapie oddech.');return}
 if(c.intent==='counter'){if(!turn.reflect)say('Kontrzaklęcie trafia w próżnię.');return}
 if(c.intent==='close')c.far=false;
 if(turn.barrier){say('Bariera zatrzymuje cały atak.');if(c.rules===2&&c.intent==='charge')stopped(c,say);return}
 if(turn.dodge){const clean=c.intent!=='charge'||!!foe.slow;hit=clean?0:Math.floor(hit/2);if(clean&&!me.unfocus)c.focus=Math.min(MAX_FOCUS,c.focus!+1);if(clean&&attack>0)mark(c,'dodge');say(clean?'Unikasz ataku.':'Unikasz najgorszego.')}
 hit=Math.max(0,hit-turn.shield);if(!turn.dodge&&attack>=6){if(!hit){mark(c,'block');if(c.intent==='charge')stopped(c,say)}else if(c.intent==='charge'&&turn.shield*2<attack)mark(c,'raw')}
 if(c.intent!=='guard')c.hits=(c.hits??0)+1;
 q.hp=clamp(q.hp-hit,0,maxHP(q));markWound(c,c.intent,hit);if(hit&&c.rules===2)c.landed=true;if(hit>=10&&c.focus)c.focus--;
 say(attack===0&&e.melee&&c.far?e.name+' nie dosięga.':'Przeciwnik zadaje '+hit+' obrażeń.');
 if(c.intent==='curse'&&e.curse&&!turn.dodge){
  if(turn.shield>=6)say('Osłona zatrzymuje urok.');
  else if(applyStatus(me,e.curse,e.curse==='stun'?1:2)){fresh.push(e.curse);say('Działa na Ciebie: '+STATUS[e.curse].name+'.')}
 }
 if(foe.confuse&&attack>0){hurt(c,4);say('Zdezorientowany przeciwnik rani sam siebie: 4.')}
 if(turn.thorns&&attack>0&&e.melee){hurt(c,6);say('Ognisty znak parzy przeciwnika: 6.')}
 if(a==='ward'&&attack>0){if(hit===0&&has('reflect')&&c.lastMove!=='ward'){hurt(c,6);say('Odbity czar zadaje 6 obrażeń.')}if(has('bulwark'))c.carry=Math.floor(Math.max(0,turn.shield-attack)/2)}
}
function survive(q:Player,c:Combat,say:(t:string)=>void){if(!hasTalent(q,'unbroken')||c.once!.includes('unbroken'))return false;c.once!.push('unbroken');q.hp=1;say('Nie padasz. Jeszcze nie teraz.');return true}
/** Ostatnia analiza zostaje w zapisie do zamknięcia albo do następnej walki. */
function review(q:Player,end:DuelRecord['end']){const c=q.combat;if(c?.tally)q.duel={kind:c.kind,end,turns:c.turn,tally:c.tally}}
function lose(p:Player,q:Player){
 review(q,'lost');
 if(q.combat?.kind==='voldemort')note(q,'Kolana uginają się pod Tobą. Ale to jeszcze nie koniec.');else{note(q,'Porażka. Nauczyciele sprowadzili Cię do komnaty.');q.location='dorm'}q.hp=Math.ceil(maxHP(q)/2);q.mana=Math.max(q.mana,Math.ceil(maxMana(q)/2));questFightDone(q,q.combat?.encounter,false);q.combat=null;step(q);return settle(p,q);
}
function flee(p:Player,q:Player){
 const c=q.combat!,e=ENEMIES[c.kind],free=e.tier===1||c.far||!!(c.foe!.root||c.foe!.stun||c.foe!.slow);
 if(!free){q.hp-=Math.floor(incoming(q)/2);if(q.hp<=0)return lose(p,q)}
 review(q,'left');note(q,(e.tier===1?'Poddano pojedynek: ':'Wycofano się ze starcia: ')+e.name+'.');questFightDone(q,c.encounter,false);q.combat=null;step(q);return settle(p,q);
}
function win(p:Player,q:Player):Player{
 const c=q.combat!;review(q,'won');encounterWon(q,c.kind,c.encounter);
 if(hasTalent(q,'field-medic'))q.hp=clamp(q.hp+12,0,maxHP(q));
 q.hp=Math.max(1,q.hp);q.combat=null;step(q);return settle(p,q);
}
const int=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;
const opt=(v:unknown,min:number,max:number)=>v===undefined||int(v,min,max);
const bool=(v:unknown)=>v===undefined||typeof v==='boolean';
const list=(v:unknown,max:number,ok:(x:string)=>boolean)=>v===undefined||(Array.isArray(v)&&v.length<=max&&v.every(x=>typeof x==='string'&&ok(x)));
const isSpell=(x:string)=>Object.hasOwn(SPELLS,x);
export function validateCombat(x:unknown):x is Combat{
 if(!x||typeof x!=='object')return false;const c=x as Combat;
 return Object.hasOwn(ENEMIES,c.kind)&&(INTENTS as readonly string[]).includes(c.intent)&&[c.hp,c.max,c.turn].every(v=>int(v,0,1e6))&&Array.isArray(c.log)&&c.log.every(l=>typeof l==='string')
  &&opt(c.burn,0,3)&&opt(c.carry,0,1000)&&opt(c.dread,0,3)&&opt(c.hits,0,1e6)&&opt(c.focus,0,MAX_FOCUS)&&opt(c.shell,0,1000)&&opt(c.power,0,20)&&opt(c.seed,0,4294967295)&&opt(c.mends,0,1000)
  &&bool(c.known)&&bool(c.scouted)&&list(c.tried,8,v=>Object.hasOwn(TAGS,v))&&bool(c.empowered)&&bool(c.far)&&bool(c.hidden)&&validateStatuses(c.foe)&&validateStatuses(c.me)&&list(c.once,20,()=>true)&&list(c.history,3,isSpell)&&list(c.past,3,v=>(INTENTS as readonly string[]).includes(v))
  &&(c.last===undefined||isSpell(c.last))&&(c.lastMove===undefined||isSpell(c.lastMove)||(MOVES as readonly string[]).includes(c.lastMove))&&(c.encounter===undefined||typeof c.encounter==='string')
  &&(c.rules===undefined||c.rules===2)&&(c.lead===undefined||c.lead===true)&&(c.tally===undefined||validateTally(c.tally))&&bool(c.landed)&&(c.plan===undefined||validatePlan(c.plan))&&opt(c.wait,0,9)&&opt(c.learned,0,1000)&&opt(c.breath,0,MAX_BREATH)&&list(c.allies,12,v=>(ALLY_IDS as readonly string[]).includes(v))&&list(c.trail,6,v=>isSpell(v)||(MOVES as readonly string[]).includes(v));
}
