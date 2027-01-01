/**
 * Quidditch od 1.8.0. Pojedyncza akcja meczu to kwadrans gry: widać ustawienie rywali i wybiera się jedno z czterech zagrań.
 * Los zależy od postaci, roku, meczu i akcji, więc wczytanie zapisu niczego nie zmienia. Liczby pochodzą z `scripts/quidditch-proto.mjs`,
 * a gotowe zasady sprawdza `scripts/quidditch-sim.mjs`. Quidditch nie daje punktów rozwoju ani Potęgi i nikt nie musi w niego grać.
 */
import {hasPerk} from './way';
import {HOUSES,type House} from './data';
import {DAY,WEEK,periodsLabel} from './calendar';
import {ensureSchool} from './education';
import {busy,clamp,flag,moral,note,step,xp,type Player} from './engine';
import {hash} from './hash';
import {CAPTAINS,FAN,MISSED,PLANS,PLAYS,POSITIONS,STYLES,TEAMS,TRYOUT,type FanWay,type Member,type Position} from './quidditchTexts';
import {changeRelation,nameOf,relationOf,type Acquaintance} from './social';
import type {NamedSeat,Setup} from './pitch';
import {ROMAN,yearOf,yearTime,type SchoolYear} from './year';
/** `reserve`: zmiennik szukającego, który gra jeden mecz w sezonie. */
export type Role=Position|'reserve';
export type Score={us:number;them:number;/** Czy znicza złapał nasz szukający. Brak: mecz bez znicza. */snitch?:boolean};
export type MatchNow={game:number;us:number;them:number;/** Inicjatywa: przewaga naszego szukającego. */ini:number;st:number;/** Poprzednie zagranie, −1 na początku. */last:number;turn:number;/** Szukający widzi znicza i decyduje. */sight?:boolean;waited?:boolean;/** Zdanie po ostatniej akcji. */line:string;hits:number;/** Od 2.1.0: mecz rozgrywany w 2D i jego czas w sekundach. Wynik zapisuje się po bramkach. */pitch?:{t:number}};
export type Season={year:SchoolYear;role:Role|null;/** Zgranie 0–10. */team:number;/** Miesiące treningów. */trained:number[];/** Mecz, do którego rozpoznano rywala. */scouted?:number;/** Rozegrane przez gracza mecze domu: numer meczu i wynik. */played:Record<string,Score>;/** Obejrzane mecze. */watched:number[];fan:FanWay[];settled?:boolean};
export type PastSeason={year:SchoolYear;role:Role;played:number;won:number;champion:boolean};
export type QuidditchRecord={v:1;season:Season;past:PastSeason[];match:MatchNow|null};
export const ROLES=['chaser','keeper','beater','reserve','seeker'] as const satisfies readonly Role[];
export const FAN_WAYS=Object.keys(FAN) as FanWay[];
/** Miesiące meczów. Parzyste numery to mecze domu gracza, nieparzyste to mecze pozostałych domów. */
export const GAME_MONTHS=[2,3,5,6,7,8] as const;
export const TURNS=7,MAX_TRAININGS=4,MATCH_XP=16,FAN_XP=10,WIN_POINTS=8,LOSS_POINTS=3,CUP_POINTS=10,TEAM_MAX=10,STAMINA=4,SNITCH=150,WAIT_RISK=20,WAIT_GAIN=12;
/** W ostatnim meczu bez znicza nie ma szczęścia, które wyrównuje szanse, więc rywale są w życiowej formie. Inicjatywa nie ma czego łapać i zamienia się w bramki. */
const FINAL_FORM=.68;
const APPEAR=[0,0,0,.2,.35,.55,1],JOIN_UNTIL=5,RESERVE_GAME=2;
const KEYS=Object.keys(HOUSES) as House[];
const has=(p:Player)=>yearOf(p)>1;
export const own=(game:number)=>game%2===0;
/** Liczba od 0 do 1, zawsze ta sama dla tej samej postaci i chwili. `id` pominięto, bo zmienia się przy imporcie. */
const roll=(p:Player,key:string)=>hash([p.name,p.house,p.wand,p.portrait,'quidditch',yearOf(p),key].join('|'))/2**32;
const fresh=(p:Player):Season=>({year:yearOf(p),role:null,team:0,trained:[],played:{},watched:[],fan:[]});
/** Sezon bieżącego roku. Zapis z poprzedniego roku czeka na rozliczenie i nie liczy się do nowego. */
export const seasonOf=(p:Player):Season=>p.quidditch?.season.year===yearOf(p)?p.quidditch.season:fresh(p);
export const matchNow=(p:Player)=>p.quidditch?.match??null;
export const roleName=(r:Role)=>r==='reserve'?'Zmiennik szukającego':POSITIONS[r].name;
/** Skład drużyny w danym roku. Gdy gracz ma w niej miejsce, ktoś z tej pozycji mu je oddał. */
export function teamOf(house:House,year:SchoolYear,without?:Position):Member[]{
 const all=TEAMS[house].filter(m=>year>=(m.from??1)&&year<=(m.to??7)),out=without&&all.find(m=>m.pos===without);return all.filter(m=>m!==out);
}
export const captainOf=(house:House,year:SchoolYear)=>CAPTAINS[house].find(c=>year<=c.to)!.name;
export type Fixture={game:number;month:number;home:House;away:House;/** Pora od początku roku. */at:number};
export function fixtureOf(p:Player,game:number):Fixture{
 const others=KEYS.filter(h=>h!==p.house),k=game>>1,order=others.map((_,i)=>others[(i+yearOf(p))%3]),month=GAME_MONTHS[game],at=month*WEEK+5*DAY+1;
 if(own(game))return {game,month,at,home:p.house,away:order[k]};
 const [home,away]=order.filter((_,i)=>i!==k);return {game,month,at,home,away};
}
export const fixtures=(p:Player)=>GAME_MONTHS.map((_,i)=>fixtureOf(p,i));
/** Mecz trwa w sobotę w południe, ale spóźnić się można o jedną porę. */
const phase=(p:Player,f:Fixture)=>yearTime(p)<f.at?'ahead':yearTime(p)<=f.at+1?'now':'over';
/** Znicz siódmego roku odleciał w marcu i nie wrócił. */
export const snitchless=(p:Player,game:number)=>yearOf(p)===7&&GAME_MONTHS[game]>=7;
/** Wynik meczu, w którym gracz nie decydował. */
function simulated(p:Player,game:number):Score{
 const r=(k:string)=>roll(p,'poza graczem|'+game+'|'+k),goals=(k:string)=>10*(4+Math.floor(r(k)*8)+Math.floor(r(k+'2')*6)),us=goals('a'),them=goals('b');
 if(snitchless(p,game))return us===them?{us:us+10,them}:{us,them};
 const snitch=r('znicz')<.5;return {us:us+(snitch?SNITCH:0),them:them+(snitch?0:SNITCH),snitch};
}
/** Wynik zakończonego meczu albo null, gdy jeszcze go nie było. */
export function scoreOf(p:Player,game:number):Score|null{return seasonOf(p).played[game]??(phase(p,fixtureOf(p,game))==='over'||seasonOf(p).watched.includes(game)?simulated(p,game):null)}
export type TableRow={house:House;played:number;won:number;points:number;place:number};
export function table(p:Player):TableRow[]{
 const rows=KEYS.map(house=>({house,played:0,won:0,points:0,place:0}));
 for(const f of fixtures(p)){const s=scoreOf(p,f.game);if(!s)continue;const a=rows.find(r=>r.house===f.home)!,b=rows.find(r=>r.house===f.away)!;a.played++;b.played++;a.points+=s.us;b.points+=s.them;if(s.us>s.them)a.won++;else if(s.them>s.us)b.won++}
 const over=(x:TableRow,y:TableRow)=>x.won>y.won||(x.won===y.won&&x.points>y.points);
 for(const r of rows)r.place=1+rows.filter(o=>over(o,r)).length;
 return rows.sort((a,b)=>a.place-b.place);
}
export const seasonOver=(p:Player)=>phase(p,fixtureOf(p,5))==='over';
/** Najbliższy mecz, który trwa albo dopiero będzie. */
export const nextGame=(p:Player):Fixture|null=>has(p)?fixtures(p).find(f=>phase(p,f)!=='over'&&!seasonOf(p).played[f.game]&&!seasonOf(p).watched.includes(f.game))??null:null;
export const gameNow=(p:Player):Fixture|null=>{const f=nextGame(p);return f&&phase(p,f)==='now'?f:null};
/** Czy gracz wychodzi w tym meczu na boisko. */
export const plays=(p:Player,game:number)=>{const r=seasonOf(p).role;return own(game)&&r!==null&&(r!=='reserve'||game===RESERVE_GAME)};
/** W meczu bez znicza szukający pomaga w ataku. */
export const positionIn=(p:Player,game:number):Position=>{const r=seasonOf(p).role,pos=r==='reserve'||r===null?'seeker':r;return pos==='seeker'&&snitchless(p,game)?'chaser':pos};
export const skillOf=(p:Player,pos:Position)=>{const [a,b]=POSITIONS[pos].attrs;return (p.attrs[a]+p.attrs[b])/2};
/** Ludzie, których gracz zna spoza boiska. Zaufanie od 6 daje drużynie do dwóch punktów zgrania. */
const MATES:Record<House,readonly {who:Acquaintance;to:SchoolYear}[]>={thorn:[{who:'ginny',to:7},{who:'harry',to:7},{who:'ron',to:7},{who:'fred',to:4}],veyr:[{who:'dorian',to:7}],aster:[{who:'cho',to:7}],sol:[{who:'cedric',to:7}]};
export const friendly=(p:Player)=>Math.min(2,MATES[p.house].filter(m=>yearOf(p)<=m.to&&relationOf(p,m.who).trust>=6).length*(p.house==='thorn'?1:2));
export const teamwork=(p:Player)=>Math.min(TEAM_MAX,seasonOf(p).team+friendly(p));

/** Dawny szukający, od którego trzeba przejąć miejsce. W dwóch domach sam je zwolnił po czwartym roku. */
export const FORMER:Record<House,Acquaintance>={thorn:'harry',veyr:'dorian',aster:'cho',sol:'cedric'};
export const SEEKER_WAYS={race:{title:'Ścigajcie się o znicza',desc:'Uczciwa próba, wynik zależy od Percepcji i Kontroli'},ask:{title:'Poproś o radę osobę, która grała tu przed Tobą',desc:'Zaufanie 8+ · miejsce bez sporu'},behind:{title:'Idź prosto do kapitana, bez uprzedzenia',desc:'Miejsce od razu · zaufanie −3, zgranie −2'}} as const;
export type SeekerWay=keyof typeof SEEKER_WAYS;
export const seekerFrom=(house:House):SchoolYear=>house==='thorn'?7:5;
export const raceChance=(p:Player)=>Math.round(clamp(40+(skillOf(p,'seeker')-3)*8,20,90));
const lastRole=(p:Player)=>{const r=p.quidditch;return (r&&r.season.year<yearOf(p)?r.season.role:null)??r?.past.at(-1)?.role??null};
/** Kto raz wywalczył miejsce szukającego, ten go nie wywalcza co roku od nowa. */
export const keepsSeat=(p:Player)=>lastRole(p)==='seeker';

const TRAIN={drill:'Zgrywanie',scout:'Podglądanie rywali'} as const;
export type Training=keyof typeof TRAIN;
export const joinOpen=(p:Player)=>has(p)&&seasonOf(p).role===null&&yearTime(p)<JOIN_UNTIL*WEEK;
/** Następny mecz, w którym gracz zagra. */
export const nextOwn=(p:Player)=>has(p)?fixtures(p).find(f=>plays(p,f.game)&&phase(p,f)!=='over'&&!seasonOf(p).played[f.game])??null:null;
export function quidBlocked(p:Player,action:string):string|null{
 const [,verb,a,b]=action.split(':'),m=matchNow(p),s=seasonOf(p);
 if(!has(p))return 'Pierwszoroczni nie grają w drużynie.';
 if(verb==='play'){if(!m||m.pitch||m.sight||String(m.turn)!==a||!/^[0-3]$/.test(b??''))return 'Teraz nie ma na to miejsca.';return null}
 if(verb==='dive'||verb==='hold')return !m?.sight?'Znicza nie widać.':verb==='hold'&&m.waited?'Druga taka chwila się nie trafi.':null;
 if(verb==='pitch')return !m?.pitch?'Ten mecz nie toczy się na boisku 2D.':a==='decide'||pitchNumbers(p,m,action)?null:'Nieprawidłowy wynik.';
 if(busy(p))return 'Najpierw dokończ to, co trwa.';
 if(verb==='wait')return nextGame(p)&&!gameNow(p)?null:'Nie ma na co czekać.';
 if(p.location!=='court')return 'Boisko: Dziedziniec.';
 if(verb==='join'){
  if(!(ROLES as readonly string[]).includes(a))return 'Nie ma takiej pozycji.';
  if(s.role!==null)return 'Masz już miejsce w drużynie.';
  if(!joinOpen(p))return 'Nabór jest zamknięty. Następny we wrześniu.';
  if(a==='seeker'){if(keepsSeat(p))return b===undefined||b==='race'?null:'To miejsce jest już Twoje.';if(yearOf(p)<seekerFrom(p.house))return 'O to miejsce można walczyć od roku '+ROMAN[seekerFrom(p.house)]+'.';if(!Object.hasOwn(SEEKER_WAYS,b??''))return 'Wybierz sposób.';if(b==='ask'&&relationOf(p,FORMER[p.house]).trust<8)return 'Wymaga: zaufanie 8 ('+nameOf(FORMER[p.house])+').'}
  return null;
 }
 if(verb==='train'){
  if(!Object.hasOwn(TRAIN,a??''))return 'Nie ma takiego treningu.';if(s.role===null)return 'Najpierw nabór.';
  const month=Math.floor(yearTime(p)/WEEK),next=nextOwn(p);if(!next)return 'Sezon się skończył.';
  if(s.trained.length>=MAX_TRAININGS)return 'Cztery treningi w sezonie wystarczą.';if(s.trained.includes(month))return 'W tym miesiącu trening już był.';
  return a==='scout'&&s.scouted===next.game?'Notatki o tych rywalach już masz.':a==='drill'&&s.team>=TEAM_MAX?'Lepiej się już nie zgracie.':null;
 }
 const now=gameNow(p);
 if(verb==='match')return a!==undefined&&a!=='2d'?'Nie ma takiego meczu.':now&&plays(p,now.game)?null:'Teraz nie ma Twojego meczu.';
 if(verb==='fan'){if(!Object.hasOwn(FAN,a??''))return 'Nie ma takiego miejsca.';if(!now)return 'Na boisku nikogo nie ma.';return s.fan.includes(a as FanWay)?'To już było w tym roku.':null}
 return 'Nieznana czynność.';
}
/** Ustawienie rywali w danej akcji oraz to, czy gracz je rozpoznał. */
export function planOf(p:Player,m:Pick<MatchNow,'game'|'turn'>):{plan:0|1|2;told:boolean}{
 const w=STYLES[fixtureOf(p,m.game).away].weights,x=roll(p,m.game+'|'+m.turn+'|plan'),plan=x<w[0]?0:x<w[0]+w[1]?1:2;
 return {plan,told:roll(p,m.game+'|'+m.turn+'|widać')<(seasonOf(p).scouted===m.game?.95:.8)};
}
export type Odds={chance:number;/** Gdy ustawienia nie widać: najgorszy i najlepszy wypadek. */low:number;high:number;reasons:string[]};
/** Szansa zagrania razem z powodami. Tę samą liczbę widzi gracz i używa jej mecz. */
export function oddsOf(p:Player,m:MatchNow,n:number):Odds{
 const pos=positionIn(p,m.game),play=PLAYS[pos][n],{plan,told}=planOf(p,m),skill=Math.round(clamp((skillOf(p,pos)-3)*3,0,15)),team=teamwork(p),reasons:string[]=[];
 let base=50+skill+team;const fit=(k:number)=>play.fit<0?25:play.fit===k?20:-20;
 if(play.fit<0)reasons.push('spokojne zagranie +25');else if(told)reasons.push(play.fit===plan?'pasuje do ustawienia +20':'nie pasuje do ustawienia −20');else reasons.push('ustawienia nie widać ±20');
 if(play.fit>=0&&m.last===n){base-=12;reasons.push('rywale już to widzieli −12')}
 if(play.c>m.st){base-=20;reasons.push('brak sił −20')}
 if(skill)reasons.push('cechy +'+skill);if(team)reasons.push('zgranie +'+team);
 const at=(k:number)=>clamp(base+fit(k),10,92),chance=at(plan);
 return told||play.fit<0?{chance,low:chance,high:chance,reasons}:{chance,low:clamp(base-20,10,92),high:clamp(base+20,10,92),reasons};
}
/** Punkty z boiska 2D. Liczy się tylko wynik możliwy w quidditchu: same dziesiątki, nigdy mniej niż wcześniej, a znicz zawsze kończy mecz. */
function pitchNumbers(p:Player,m:MatchNow,action:string){
 const [,,kind,...raw]=action.split(':');if(!raw.length||raw.length!==(kind==='mark'?3:5)||!raw.every((x,i)=>/^\d{1,4}$/.test(x)||(kind==='end'&&i===2&&x==='x')))return null;
 const score=(us:number,them:number,snitch?:boolean)=>us%10===0&&them%10===0&&us<=2000&&them<=2000&&us-(snitch===true?SNITCH:0)>=m.us&&them-(snitch===false?SNITCH:0)>=m.them;
 if(kind==='mark'){const [t,us,them]=raw.map(Number);return t>=m.pitch!.t&&t<=3600&&score(us,them)?{t,us,them,snitch:undefined,a:0,b:0}:null}
 if(kind!=='end'||(raw[2]==='x')!==snitchless(p,m.game)||!/^[01x]$/.test(raw[2]))return null;
 const snitch=raw[2]==='x'?undefined:raw[2]==='1',us=+raw[0],them=+raw[1];return score(us,them,snitch)?{t:0,us,them,snitch,a:+raw[3],b:+raw[4]}:null;
}
const times=(n:number,one:string,few:string,many:string)=>n+' '+(n===1?one:n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?few:many);
/** Co gracz zrobił w tym meczu, zależnie od pozycji. */
const PITCH_LINE:Record<Position,(a:number,b:number)=>string>={
 chaser:(a,b)=>'Na Twoim koncie: '+times(a,'bramka','bramki','bramek')+' i '+times(b,'asysta','asysty','asyst')+'.',
 keeper:(a,b)=>'Na Twoim koncie: '+times(a,'obrona','obrony','obron')+', a '+times(b,'rzut wpadł','rzuty wpadły','rzutów wpadło')+' w obręcz.',
 beater:(a,b)=>'Na Twoim koncie: '+times(a,'celny tłuczek','celne tłuczki','celnych tłuczków')+' i '+times(b,'osłonięta osoba','osłonięte osoby','osłoniętych osób')+'.',
 seeker:(a)=>a?'Na Twoim koncie: '+times(a,'udany zwód Wrońskiego','udane zwody Wrońskiego','udanych zwodów Wrońskiego')+'.':'Ten znicz długo nie dawał się zauważyć.'};
const SEATS:readonly Position[]=['chaser','chaser','chaser','keeper','beater','beater','seeker'];
/** Siedem miejsc drużyny w kolejności pozycji. `mine` oddaje jedno z nich graczowi. */
export function seatsOf(house:House,year:SchoolYear,mine?:Position,me='Ty'):NamedSeat[]{
 const team=[...teamOf(house,year,mine)];let given=false;
 return SEATS.map(pos=>{if(pos===mine&&!given){given=true;return {name:me,pos,me:true}}const i=team.findIndex(m=>m.pos===pos);return {name:team.splice(i,1)[0].name,pos}});
}
/** Mecz z zapisu przełożony na boisko 2D. Cechy i zgranie pomagają trochę, resztę robi gracz. */
export function pitchSetup(p:Player,m:MatchNow,slow=false):Setup{
 const pos=positionIn(p,m.game),them=fixtureOf(p,m.game).away,year=yearOf(p);
 return {seed:Math.floor(roll(p,m.game+'|boisko')*2**31),pos,us:p.house,them,names:[seatsOf(p.house,year,pos,p.name),seatsOf(them,year)],skill:clamp((skillOf(p,pos)-3)/5,0,1),team:teamwork(p)/TEAM_MAX,level:clamp((year-2)/5*.7+(rivalEdge(p,m.game)+.02)*7.5,0,1),scouted:seasonOf(p).scouted===m.game,snitch:!snitchless(p,m.game),slow,from:{t:m.pitch?.t??0,us:m.us,them:m.them}};
}
const rivalEdge=(p:Player,game:number)=>[-.02,0,.02][Math.floor(roll(p,game+'|forma')*3)];
/** Szansa naszego szukającego. Prowadząca drużyna może wysłać mu pomoc, dlatego bramki też łapią znicza. */
export const catchChance=(p:Player,m:MatchNow)=>Math.round(100*clamp(.5+m.ini*.05+(m.us-m.them)*.0016-rivalEdge(p,m.game)+(m.waited?WAIT_GAIN/100:0),.12,.88));
const pick=<T,>(p:Player,key:string,x:readonly T[])=>x[Math.floor(roll(p,key)*x.length)];
function answer(q:Player,m:MatchNow,n:number){
 const pos=positionIn(q,m.game),play=PLAYS[pos][n],key=m.game+'|'+m.turn,ok=roll(q,key+'|'+n+'|udane')*100<oddsOf(q,m,n).chance,edge=rivalEdge(q,m.game),f=fixtureOf(q,m.game);
 const side=(who:string,chance:number)=>10*[0,1,2,3].filter(i=>roll(q,key+'|'+who+i)<chance).length;
 const us=side('my',.45+teamwork(q)/200)+(ok?play.us+(snitchless(q,m.game)?10*Math.round(play.i):0):0),them=Math.max(0,side('oni',(snitchless(q,m.game)?FINAL_FORM:.52)+edge)+10-(ok?play.them:0));
 m.us+=us;m.them+=them;m.st=clamp(m.st-play.c,0,STAMINA+1);m.ini=clamp(m.ini+(ok?play.i:-.6)+(roll(q,key+'|ich szukający')<.5+edge?-.5:.2),-4,4);m.last=n;m.hits+=+ok;
 const mate=pick(q,key+'|m',teamOf(q.house,yearOf(q),pos)).name,rival=pick(q,key+'|r',teamOf(f.away,yearOf(q))).name;
 m.line=(ok?play.ok:play.bad)[roll(q,key+'|zdanie')<.5?0:1].replaceAll('{m}',mate).replaceAll('{r}',rival)+' W tym kwadransie '+us+' do '+them+'.';
 m.turn++;
 if(snitchless(q,m.game)){if(m.turn===TURNS)finish(q,m);return}
 if(roll(q,key+'|znicz')<APPEAR[m.turn-1]){if(pos==='seeker')m.sight=true;else grab(q,m,roll(q,key+'|kto łapie')*100<catchChance(q,m))}
}
function grab(q:Player,m:MatchNow,mine:boolean){if(mine)m.us+=SNITCH;else m.them+=SNITCH;finish(q,m,mine)}
const points=(q:Player,k:string,v:number)=>{ensureSchool(q).ledger['quidditch:'+k]=v};
function finish(q:Player,m:MatchNow,snitch?:boolean){
 const r=q.quidditch!,s=r.season,f=fixtureOf(q,m.game),won=m.us>m.them,even=m.us===m.them,rival=HOUSES[f.away].name,mine=positionIn(q,m.game)==='seeker';
 s.played[m.game]={us:m.us,them:m.them,...(snitch===undefined?{}:{snitch})};r.match=null;
 points(q,String(m.game),won?WIN_POINTS:LOSS_POINTS);xp(q,MATCH_XP);const friends=MATES[q.house].filter(x=>yearOf(q)<=x.to),friend=friends[(m.game>>1)%friends.length].who;changeRelation(q,friend,'trust',1);
 if(won&&mine)flag(q,'quid-snitch-'+yearOf(q));
 const seeker=teamOf(q.house,yearOf(q)).find(x=>x.pos==='seeker')!.name,lines=[m.line,
  snitch===undefined?'Zmierzch, siódmy kwadrans, gwizdek. Znicz nie wrócił, więc liczą się same bramki.':snitch?(mine?'Złoto w dłoni. Przez jedną chwilę nie słychać zupełnie nic, a potem słychać wszystko.':seeker+' ląduje z zaciśniętą pięścią i nie musi nic mówić.'):'Ich szukający był bliżej o długość miotły. Znicz trzepocze w cudzej dłoni, a pani Hooch gwiżdże koniec.',
  HOUSES[q.house].name+' '+m.us+' : '+m.them+' '+rival+'. '+(won?'Wygrana! Dom: +'+WIN_POINTS+' punktów.':(even?'Remis.':'Przegrana.')+' Dom: +'+LOSS_POINTS+' punkty za walkę.')+' Doświadczenie +'+MATCH_XP+' · '+nameOf(friend)+': zaufanie +1.',
  won&&snitch===false?'Rywale mają znicza, a Wy mecz. Tak wygrywa się bramkami.':!won&&snitch?'Znicz był Wasz, ale bramek zabrakło. Tego meczu nikt szybko nie zapomni.':won?'Najdłużej świętuje '+pick(q,m.game+'|kto świętuje',teamOf(q.house,yearOf(q))).name+'.':'W szatni jest cicho, dopóki ktoś nie pyta o dynię na kolację.'];
 ensureSchool(q).report={title:won?'Wygrany mecz':even?'Remis':'Przegrany mecz',lines};note(q,'Quidditch: '+HOUSES[q.house].name+' '+m.us+' : '+m.them+' '+rival+'.');step(q);
}
/** Przenosi stary sezon do historii i zakłada bieżący. */
export function ensureQuidditch(q:Player):QuidditchRecord{
 const r=q.quidditch??={v:1,season:fresh(q),past:[],match:null};
 if(r.season.year!==yearOf(q)){const old=summary(r.season);if(old)r.past.push(old);const carried=r.season.year===yearOf(q)-1?r.season.team:0;r.season={...fresh(q),team:Math.min(4,carried>>1)}}
 return r;
}
const summary=(s:Season):PastSeason|null=>s.role===null?null:{year:s.year,role:s.role,played:Object.keys(s.played).length,won:Object.values(s.played).filter(x=>x.us>x.them).length,champion:s.settled===true};
/** Mistrzostwo rozlicza się raz, po majowym meczu, i tylko dla kogoś, kto w tym sezonie wyszedł na boisko. */
export function settleSeason(q:Player){
 const s=q.quidditch?.season;if(!s||s.year!==yearOf(q)||s.settled!==undefined||q.quidditch!.match||!Object.keys(s.played).length||!seasonOver(q))return;
 s.settled=table(q)[0].house===q.house&&table(q)[0].place===1;
 if(s.settled){points(q,'mistrzostwo',CUP_POINTS);note(q,'Mistrzostwo szkoły w quidditchu! Dom dostaje '+CUP_POINTS+' punktów.')}
}
export function quidditchAct(q:Player,action:string):boolean{
 if(quidBlocked(q,action)!==null)return false;
 const [,verb,a,b]=action.split(':'),report=(title:string,...lines:string[])=>{ensureSchool(q).report={title,lines}};
 if(verb==='wait'){step(q,nextGame(q)!.at-yearTime(q));return true}
 const keeps=keepsSeat(q),r=ensureQuidditch(q),s=r.season;
 switch(verb){
 case 'join':{
  let role=a as Role;const captain=captainOf(q.house,yearOf(q)),opening=TRYOUT[q.house][yearOf(q)<=(q.house==='thorn'||q.house==='veyr'?3:q.house==='sol'?4:5)?0:1],lines=[opening];s.team=clamp(s.team+2,0,TEAM_MAX);
  if(role==='seeker'&&!keeps){
   const ex=FORMER[q.house],who=nameOf(ex),way=b as SeekerWay;
   if(way==='race'){const won=roll(q,'próba')*100<raceChance(q);if(!won)role='reserve';changeRelation(q,ex,'respect',1);lines.push(won?'Znicz wyleciał z pudełka i skręcił dwa razy. Za drugim był już w Twojej dłoni. '+who+' klaszcze jako pierwsza osoba na trybunie.':'O długość palca. Znicz siada na cudzej rękawicy, a '+who+' mówi: „Jeszcze rok”. Zostaje Ci miejsce zmiennika i jeden mecz w sezonie.',who+': respekt +1.')}
   else if(way==='ask'){changeRelation(q,ex,'trust',1);lines.push(who+' słucha do końca, a potem przez godzinę pokazuje Ci, gdzie znicz lubi się chować. „Tylko mi o tym opowiadaj”, pada na pożegnanie.',who+': zaufanie +1.')}
   else{changeRelation(q,ex,'trust',-3);moral(q,'ambition',1);s.team=Math.max(0,s.team-2);lines.push(captain+' kiwa głową i skreśla jedno nazwisko na liście. '+who+' dowiaduje się z tablicy ogłoszeń, razem ze wszystkimi.',who+': zaufanie −3 · zgranie −2.')}
  }
  s.role=role;lines.push('Masz miejsce w drużynie: '+roleName(role).toLowerCase()+'. '+(role==='reserve'?'Zagrasz w lutym, a pozostałe mecze obejrzysz z ławki.':POSITIONS[role].job));report('Nabór do drużyny',...lines);note(q,'Quidditch: '+roleName(role).toLowerCase()+', drużyna '+HOUSES[q.house].name+'.');xp(q,6);step(q);return true}
 case 'train':{
  const next=nextOwn(q)!;s.trained.push(Math.floor(yearTime(q)/WEEK));
  if(a==='drill'){const before=s.team;s.team=Math.min(TEAM_MAX,s.team+(hasPerk(q,'team')?3:2));const mate=pick(q,'trening|'+s.trained.length,teamOf(q.house,yearOf(q),s.role==='reserve'?undefined:s.role!));report('Trening',mate.name+' leci obok Ciebie przez całą godzinę. '+mate.who,'Zgranie +'+(s.team-before)+'.')}
  else{s.scouted=next.game;const h=fixtureOf(q,next.game).away;report('Notatki o rywalach','Godzina na pustej trybunie, lornetka i termos. '+HOUSES[h].name+': '+STYLES[h].name.toLowerCase()+'. '+STYLES[h].desc,'W najbliższym meczu prawie zawsze rozpoznasz ich ustawienie.')}
  step(q);return true}
 case 'match':{const f=gameNow(q)!;r.match={game:f.game,us:0,them:0,ini:0,st:STAMINA,last:-1,turn:0,line:'Pani Hooch wypuszcza piłki. '+HOUSES[f.away].name+': '+STYLES[f.away].name.toLowerCase()+'. '+STYLES[f.away].desc,hits:0,...(a==='2d'?{pitch:{t:0}}:{})};if(q.school)q.school.report=null;return true}
 case 'pitch':{const m=r.match!;if(a==='decide'){m.turn=Math.min(5,Math.floor(m.pitch!.t/25));m.line='Dalej prowadzisz mecz decyzjami. Na tablicy '+m.us+' do '+m.them+'.';delete m.pitch;return true}
  const x=pitchNumbers(q,m,action)!;m.us=x.us;m.them=x.them;if(a==='mark'){m.pitch={t:x.t};return true}m.line=PITCH_LINE[positionIn(q,m.game)](x.a,x.b);finish(q,m,x.snitch);return true}
 case 'play':answer(q,r.match!,Number(b));return true;
 case 'dive':{const m=r.match!;grab(q,m,roll(q,m.game+'|nurkowanie|'+!!m.waited)*100<catchChance(q,m));return true}
 case 'hold':{const m=r.match!;if(roll(q,m.game+'|czekanie')*100<WAIT_RISK){m.line='Czekasz jedno mgnienie za długo. Ich szukający nie czeka.';grab(q,m,false)}else{m.waited=true;m.line='Czekasz. Ich szukający mija znicza o łokieć i leci dalej. Złoty punkt zwalnia tuż pod Tobą.'}return true}
 case 'fan':{
  const f=gameNow(q)!,way=a as FanWay,score=simulated(q,f.game),h=(x:House)=>HOUSES[x].name;s.watched.push(f.game);s.fan.push(way);
  if(way==='lee')points(q,'komentarz',1);else if(way==='kids')moral(q,'compassion',1);else changeRelation(q,'fred','trust',1);
  report('Na trybunach',FAN[way].texts[yearOf(q)-2],h(f.home)+' '+score.us+' : '+score.them+' '+h(f.away)+'. '+(score.snitch===undefined?'Znicz nie wrócił, więc wygrały bramki.':'Znicza łapie '+teamOf(score.snitch?f.home:f.away,yearOf(q)).find(m=>m.pos==='seeker')!.name+'.'),'Doświadczenie +'+FAN_XP+(way==='lee'?' · 1 punkt domu.':way==='kids'?' · współczucie +1.':' · Fred Weasley: zaufanie +1.'));
  xp(q,FAN_XP);note(q,'Mecz z trybun: '+h(f.home)+' '+score.us+' : '+score.them+' '+h(f.away)+'.');step(q);return true}
 }
 return false;
}
/** Mecz domu, na którym zabrakło gracza z drużyny. Zdanie na tablicę ogłoszeń. */
export function missedLine(p:Player):string|null{
 const f=fixtures(p).filter(x=>plays(p,x.game)&&phase(p,x)==='over'&&!seasonOf(p).played[x.game]).at(-1);return f?MISSED[p.house]:null;
}
export const seasons=(p:Player):PastSeason[]=>{const now=p.quidditch&&summary(p.quidditch.season);return [...p.quidditch?.past??[],...(now&&now.played?[now]:[])]};
const WINS=(n:number)=>n===0?'bez wygranej':n===1?'jedna wygrana':n+' wygrane';
/** Wpisy do kroniki siedmiu lat. */
export const quidditchTraces=(p:Player):string[]=>seasons(p).filter(s=>s.played>0).map(s=>'Rok '+ROMAN[s.year]+', quidditch: '+roleName(s.role).toLowerCase()+', '+WINS(s.won)+(s.champion?' i mistrzostwo szkoły':'')+'.');
export const waitLabel=(p:Player,f:Fixture)=>periodsLabel(f.at-yearTime(p));
export {FAN,PLANS,PLAYS,POSITIONS,STYLES};

const int=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const score=(v:unknown)=>obj(v)&&int(v.us,0,2000)&&int(v.them,0,2000)&&(v.snitch===undefined||typeof v.snitch==='boolean');
const role=(v:unknown)=>(ROLES as readonly unknown[]).includes(v);
const unique=(x:unknown[])=>new Set(x).size===x.length;
/** `year` to rok postaci z tego samego zapisu. Trwający mecz musi należeć do bieżącego sezonu i roli, inaczej ekran nie miałby co pokazać. */
export function validateQuidditch(x:unknown,year:number):x is QuidditchRecord{
 if(!obj(x)||x.v!==1||!obj(x.season)||!Array.isArray(x.past))return false;const s=x.season,m=x.match;
 if(!int(s.year,2,year)||!(s.role===null||role(s.role))||!int(s.team,0,TEAM_MAX)||!Array.isArray(s.trained)||s.trained.length>MAX_TRAININGS||!s.trained.every(n=>int(n,0,99))||!unique(s.trained)||!(s.scouted===undefined||int(s.scouted,0,5)))return false;
 if(!obj(s.played)||!Object.entries(s.played).every(([k,v])=>['0','2','4'].includes(k)&&score(v))||!Array.isArray(s.watched)||!s.watched.every(n=>int(n,0,5))||!unique(s.watched)||!Array.isArray(s.fan)||!s.fan.every(f=>(FAN_WAYS as unknown[]).includes(f))||!(s.settled===undefined||typeof s.settled==='boolean'))return false;
 if(x.past.length>6||!x.past.every(y=>obj(y)&&int(y.year,2,year)&&role(y.role)&&int(y.played,0,3)&&int(y.won,0,y.played as number)&&typeof y.champion==='boolean'))return false;
 if(m===null)return true;
 return obj(m)&&s.year===year&&s.role!==null&&[0,2,4].includes(m.game as number)&&(s.role!=='reserve'||m.game===RESERVE_GAME)&&s.played[String(m.game)]===undefined&&int(m.us,0,2000)&&int(m.them,0,2000)&&typeof m.ini==='number'&&Math.abs(m.ini)<=4&&int(m.st,0,STAMINA+1)&&int(m.last,-1,3)&&int(m.turn,0,m.sight?TURNS:TURNS-1)&&(m.sight===undefined||(m.sight===true&&(s.role==='seeker'||s.role==='reserve')))&&(m.waited===undefined||(m.waited===true&&m.sight===true))&&typeof m.line==='string'&&int(m.hits,0,TURNS)&&(m.pitch===undefined||(obj(m.pitch)&&int(m.pitch.t,0,3600)&&m.sight===undefined&&m.turn===0));
}
