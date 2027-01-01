/**
 * Alchemia, handel i wyposażenie. Jedyne miejsce, które zmienia składniki, eliksiry, zamówienia i noszone rzeczy.
 * Zasady ekonomii: gotowego eliksiru nie da się sprzedać w sklepie, a każde zamówienie płaci raz, więc nie ma pętli zysku.
 */
import {hasPerk} from './way';
import {LOCATIONS,type Location} from './data';
import {DAY,MONTHS} from './calendar';
import {monthOpen,yearOf} from './year';
import {ensureSchool,progress} from './education';
import {busy,clamp,maxHP,maxMana,moral,note,step,xp,type Player} from './engine';
import {ORDERS,type Order,type OrderEffects,type OrderId} from './orders';
import {changeRelation,nameOf,type Acquaintance} from './social';
/** Identyfikatory składników, eliksirów, rzeczy i zamówień trafiają do zapisów. Nie zmieniaj ich znaczenia. */
export const INGREDIENTS={
 mallow:{name:'Ślaz',price:2,from:['greenhouse','court','lake']},
 ginger:{name:'Imbir',price:2,from:['greenhouse']},
 nettle:{name:'Pokrzywa',price:2,from:['court','forest']},
 quills:{name:'Kolce jeżozwierza',price:3,from:['dungeon','forest']},
 dittany:{name:'Dyptam',price:4,from:['greenhouse']},
 valerian:{name:'Waleriana',price:4,from:['greenhouse']},
 lavender:{name:'Lawenda',price:3,from:['greenhouse','court','lake']},
 moonstone:{name:'Kamień księżycowy',price:6,from:[]},
 bezoar:{name:'Bezoar',price:7,from:[]}
} as const satisfies Record<string,{name:string;price:number;from:readonly Location[]}>;
export type IngredientId=keyof typeof INGREDIENTS;
export const INGREDIENT_IDS=Object.keys(INGREDIENTS) as IngredientId[];
export const POTIONS={
 tonic:{name:'Napój regeneracyjny',desc:'Przywraca 18 PŻ i 8 EM, także w walce.'},
 boils:{name:'Eliksir na czyraki',desc:'Na zamówienia i do questów.'},
 wiggen:{name:'Eliksir Wiggenowy',desc:'Przywraca 45 PŻ poza walką.'},
 wit:{name:'Eliksir Bystrości',desc:'Przywraca 30 EM poza walką.'},
 calm:{name:'Eliksir Spokoju',desc:'Następna walka zaczyna się z 1 dodatkową koncentracją.'},
 vigor:{name:'Eliksir Wzmacniający',desc:'W następnej walce pierwsza tura ma osłonę 10.'},
 sleep:{name:'Eliksir Słodkiego Snu',desc:'Na zamówienia i do questów.'}
} as const;
export type PotionId=keyof typeof POTIONS;
export const POTION_IDS=Object.keys(POTIONS) as PotionId[];
/** Trzy etapy warzenia. Na każdym kociołek daje znak, a gracz dobiera ruch. */
export const PHASES=[
 {name:'Ogień',signs:{gray:'Para szarzeje i opada na stół.',still:'Powierzchnia stoi jak szkło.',beads:'Przy brzegu rosną drobne, równe bąbelki.'},moves:{lower:'Zmniejsz ogień',raise:'Zwiększ ogień',hold:'Utrzymaj ogień'},rule:{gray:'lower',still:'raise',beads:'hold'}},
 {name:'Mieszanie',signs:{sediment:'Na dnie zbiera się osad.',foam:'Piana podchodzi pod brzeg.',swirl:'Wywar sam krąży w prawo.'},moves:{deep:'Mieszaj powoli od dna',counter:'Trzy ruchy w lewo',wait:'Odłóż łyżkę i czekaj'},rule:{sediment:'deep',foam:'counter',swirl:'wait'}},
 {name:'Zakończenie',signs:{bright:'Kolor jest czysty i jasny.',dark:'Wywar ciemnieje od środka.',cloudy:'Wywar mętnieje jak woda po deszczu.'},moves:{take:'Zdejmij kociołek z ognia',pinch:'Dodaj szczyptę głównego składnika',rest:'Odstaw i policz do stu'},rule:{bright:'take',dark:'pinch',cloudy:'rest'}}
] as const satisfies readonly {name:string;signs:Record<string,string>;moves:Record<string,string>;rule:Record<string,string>}[];
type Phase={name:string;signs:Record<string,string>;moves:Record<string,string>;rule:Record<string,string>};
export const phaseOf=(n:number):Phase=>PHASES[n];
export type Recipe={need:Partial<Record<IngredientId,number>>;lessons:number;knowledge:number;monthFrom:number;/** Jeden znak znaczy w tej recepturze coś innego niż zwykle. */quirk:{phase:0|1|2;sign:string;move:string;note:string}};
export const RECIPES:Record<PotionId,Recipe>={
 tonic:{need:{mallow:1,ginger:1},lessons:1,knowledge:0,monthFrom:0,quirk:{phase:0,sign:'gray',move:'hold',note:'Ślaz zawsze daje szarą parę. Nie ruszaj ognia.'}},
 boils:{need:{nettle:1,quills:1},lessons:1,knowledge:10,monthFrom:0,quirk:{phase:2,sign:'dark',move:'take',note:'Kolce nad ogniem roztapiają kociołek. Gdy wywar ciemnieje, od razu zdejmij go z ognia.'}},
 wiggen:{need:{dittany:2,mallow:1},lessons:2,knowledge:20,monthFrom:2,quirk:{phase:1,sign:'foam',move:'wait',note:'Piana z dyptamu leczy. Poczekaj, aż sama opadnie.'}},
 wit:{need:{ginger:2,quills:1},lessons:3,knowledge:30,monthFrom:3,quirk:{phase:0,sign:'still',move:'hold',note:'Imbir budzi się późno. Nieruchoma powierzchnia to dobry znak.'}},
 calm:{need:{valerian:1,moonstone:1},lessons:3,knowledge:40,monthFrom:4,quirk:{phase:1,sign:'swirl',move:'counter',note:'Kamień księżycowy ciągnie wywar w prawo. Trzeba go odkręcić.'}},
 vigor:{need:{nettle:2,bezoar:1},lessons:4,knowledge:45,monthFrom:5,quirk:{phase:2,sign:'cloudy',move:'pinch',note:'Mętnieje, gdy pokrzywy jest za mało. Dodaj szczyptę.'}},
 sleep:{need:{lavender:2,valerian:1},lessons:4,knowledge:40,monthFrom:5,quirk:{phase:2,sign:'bright',move:'rest',note:'Jasny kolor kłamie. Bez odstawienia ktoś będzie śnił cudze sny.'}}
};
export const GEAR={
 quilted:{slot:'robe',name:'Pikowana szata',desc:'+6 do największego PŻ.',price:45},
 apron:{slot:'robe',name:'Fartuch alchemika',desc:'Po zepsutym wywarze odzyskujesz po jednej sztuce każdego składnika.',price:26},
 gloves:{slot:'hands',name:'Rękawice ze smoczej skóry',desc:'Zbierasz o 1 składnik więcej.',price:34},
 polish:{slot:'hands',name:'Zestaw do pielęgnacji różdżki',desc:'+6 do największej EM.',price:45},
 sneak:{slot:'charm',name:'Fałszoskop',desc:'Zawsze widzisz pierwszy ruch przeciwnika.',price:36},
 lens:{slot:'charm',name:'Mosiężna lupa',desc:'Podczas warzenia przypomina o nietypowym znaku receptury.',price:28}
} as const;
export type GearId=keyof typeof GEAR;
export const GEAR_IDS=Object.keys(GEAR) as GearId[];
export const SLOTS={robe:'Szata',hands:'Dłonie',charm:'Drobiazg'} as const;
export type Slot=keyof typeof SLOTS;
export type Brew={recipe:PotionId;signs:string[];moves:string[]};
export type CraftRecord={v:1;stock:Partial<Record<IngredientId,number>>;potions:Partial<Record<PotionId,number>>;/** Udane warzenia według receptury. */made:Partial<Record<PotionId,number>>;gear:GearId[];worn:Partial<Record<Slot,GearId>>;/** Dzień ostatniego zbioru w danym miejscu. */gathered:Partial<Record<Location,number>>;orders:Partial<Record<OrderId,'paid'|'gift'>>;brew?:Brew;/** Eliksir wypity przed walką. */ready?:'calm'|'vigor'};
const EMPTY:CraftRecord={v:1,stock:{},potions:{},made:{},gear:[],worn:{},gathered:{},orders:{}};
/** Odczyt niczego nie dopisuje do zapisu. */
export const craftOf=(p:Player):CraftRecord=>p.craft??EMPTY;
const ensure=(q:Player):CraftRecord=>q.craft??=structuredClone(EMPTY);
/** Składnik w prezencie: z klubu albo na święta. */
export function addStock(q:Player,k:IngredientId,n:number){ensure(q).stock[k]=stockOf(q,k)+n}
export const stockOf=(p:Player,k:IngredientId)=>craftOf(p).stock[k]??0;
/** Napój regeneracyjny od 0.1.0 leży w `items` i tam zostaje. */
export const potionCount=(p:Player,k:PotionId)=>k==='tonic'?p.items.tonic??0:craftOf(p).potions[k]??0;
export function addPotion(q:Player,k:PotionId,n:number){if(k==='tonic')q.items.tonic=potionCount(q,k)+n;else ensure(q).potions[k]=potionCount(q,k)+n}
export const wears=(p:Player,g:GearId)=>craftOf(p).worn[GEAR[g].slot]===g;
export const gearHP=(p:Player)=>wears(p,'quilted')?6:0;
export const gearMana=(p:Player)=>wears(p,'polish')?6:0;
const today=(p:Player)=>Math.floor(p.time/DAY)+1;
export const HERB_KNOWLEDGE=40;
/** Cena w sklepie i zapłata za zamówienie, razem z umiejętnością drogi. */
export const priceOf=(p:Player,price:number)=>hasPerk(p,'market')?Math.ceil(price*.75):price;
export const payOf=(p:Player,pay:number)=>pay+(hasPerk(p,'pay')?4:0);
export const gatherYield=(p:Player)=>2+(wears(p,'gloves')?1:0)+(hasPerk(p,'gather')?1:0)+(progress(p,'herbology').knowledge>=HERB_KNOWLEDGE?1:0);
export const gatherable=(l:Location)=>INGREDIENT_IDS.filter(k=>(INGREDIENTS[k].from as readonly Location[]).includes(l));
/** Czego brakuje, żeby poznać recepturę. Pusta lista oznacza znaną recepturę. */
export function recipeGaps(p:Player,k:PotionId):string[]{
 const r=RECIPES[k],s=progress(p,'potions');return [...(!monthOpen(p,r.monthFrom)?['od miesiąca: '+MONTHS[r.monthFrom].toLowerCase()]:[]),...(s.lessons<r.lessons?['lekcje (Eliksiry): '+s.lessons+'/'+r.lessons]:[]),...(s.knowledge<r.knowledge?['wiedza (Eliksiry): '+s.knowledge+'/'+r.knowledge]:[])];
}
export const openOrders=(p:Player)=>(ORDERS as readonly (Order&{id:OrderId;potion:PotionId})[]).filter(o=>p.stage>=1&&(o.year??1)===yearOf(p)&&monthOpen(p,o.monthFrom,o.year)&&!craftOf(p).orders[o.id]);
export const doneOrders=(p:Player)=>ORDERS.filter(o=>craftOf(p).orders[o.id]);
/** Ruch zgodny z recepturą dla znaku z danego etapu. */
export const rightMove=(k:PotionId,phase:number,sign:string)=>{const q=RECIPES[k].quirk;return q.phase===phase&&q.sign===sign?q.move:phaseOf(phase).rule[sign]};
const has=<T extends object>(o:T,k:string|undefined):k is Extract<keyof T,string>=>k!==undefined&&Object.hasOwn(o,k);
const at=(p:Player,l:Location)=>p.location===l?null:'Udaj się: '+LOCATIONS[l].name+'.';
/** Powód, dla którego czynność jest niedostępna, albo null. Wspólne źródło dla silnika i ekranów. */
export function craftBlocked(p:Player,action:string):string|null{
 const [,verb,arg,way]=action.split(':'),c=craftOf(p);
 if(c.brew){
  if(verb==='drop')return null;
  if(verb!=='move')return 'Najpierw dokończ warzenie.';
  return way===String(c.brew.moves.length)&&has(phaseOf(c.brew.moves.length)?.moves??{},arg)?null:'Ten etap już minął.';
 }
 if(busy(p))return 'Najpierw dokończ bieżącą czynność.';if(p.stage<1)return 'Najpierw porozmawiaj z profesorem Lupinem.';
 switch(verb){
 case 'gather':
  if(!has(INGREDIENTS,arg))return 'Nieznany składnik.';if(!gatherable(p.location).includes(arg as IngredientId))return 'Tego składnika tu nie ma.';
  return c.gathered[p.location]===today(p)?'Dzisiejszy zbiór za Tobą. Wróć jutro.':null;
 case 'buy':return !has(INGREDIENTS,arg)?'Nieznany składnik.':at(p,'hall')??(p.coins<priceOf(p,INGREDIENTS[arg].price)?'Wymaga '+priceOf(p,INGREDIENTS[arg].price)+' sykli.':null);
 case 'gear':return !has(GEAR,arg)?'Nieznana rzecz.':c.gear.includes(arg)?'Masz już tę rzecz.':at(p,'hall')??(p.coins<priceOf(p,GEAR[arg].price)?'Wymaga '+priceOf(p,GEAR[arg].price)+' sykli.':null);
 case 'wear':return !has(GEAR,arg)?'Nieznana rzecz.':c.gear.includes(arg)?null:'Nie masz tej rzeczy.';
 case 'brew':{
  if(!has(RECIPES,arg))return 'Nieznana receptura.';const gaps=recipeGaps(p,arg);if(gaps.length)return 'Wymaga: '+gaps.join(', ')+'.';
  const less=(Object.entries(RECIPES[arg].need) as [IngredientId,number][]).filter(([k,n])=>stockOf(p,k)<n).map(([k,n])=>INGREDIENTS[k].name.toLowerCase()+' '+stockOf(p,k)+'/'+n);
  return at(p,'dungeon')??(less.length?'Brakuje: '+less.join(', ')+'.':null);}
 case 'use':
  if(!has(POTIONS,arg)||arg==='tonic')return 'Nieznany eliksir.';if(!potionCount(p,arg))return 'Nie masz tego eliksiru.';
  if(arg==='wiggen')return p.hp>=maxHP(p)?'Masz pełne zdrowie.':null;if(arg==='wit')return p.mana>=maxMana(p)?'Masz pełną energię.':null;
  return arg==='calm'||arg==='vigor'?c.ready?'Działa już: '+POTIONS[c.ready].name+'.':null:'Ten eliksir przyda się komuś innemu.';
 case 'order':{
  const o=openOrders(p).find(x=>x.id===arg);if(!o)return 'To zamówienie jest nieaktualne.';if(way!=='paid'&&way!=='gift')return 'Nieznana decyzja.';
  const n=potionCount(p,o.potion);return at(p,'hall')??(n<o.n?'Masz '+n+' z '+o.n+': '+POTIONS[o.potion].name+'.':null);}
 default:return 'Nieznana czynność.';
 }
}
/** Znaki zależą tylko od stanu gry, więc ponowne otwarcie zapisu ich nie zmienia. */
function signs(q:Player,k:PotionId):string[]{let h=2166136261;for(const ch of q.name+'|'+k+'|'+q.time)h=Math.imul(h^ch.codePointAt(0)!,16777619)>>>0;return PHASES.map((f,i)=>{const s=Object.keys(f.signs);return s[Math.floor(h/7**i)%s.length]})}
const report=(q:Player,title:string,lines:string[])=>{ensureSchool(q).report={title,lines}};
function finishBrew(q:Player,c:CraftRecord,b:Brew){
 const k=b.recipe,name=POTIONS[k].name,good=b.signs.filter((s,i)=>rightMove(k,i,s)===b.moves[i]).length,doses=good===3||(good===2&&hasPerk(q,'brew'))?2:good===2?1:0;delete c.brew;
 const lines=b.signs.map((s,i)=>{const f=phaseOf(i),r=rightMove(k,i,s);return f.name+': '+(r===b.moves[i]?'dobrze.':'„'+f.signs[s].slice(0,-1)+'” wymaga ruchu: '+f.moves[r].toLowerCase()+'.')});
 if(doses){addPotion(q,k,doses);lines.push(name+' ×'+doses+(good===2&&doses===2?'. Jeden błąd, ale pewna ręka uratowała drugą porcję.':doses===2?'. Wywar bez skazy wystarczył na dwie porcje.':'. Jeden błąd kosztował Cię drugą porcję.'));if(!c.made[k]){xp(q,10);lines.push('Pierwszy udany raz: 10 doświadczenia.')}c.made[k]=(c.made[k]??0)+1}
 else{lines.push('Wywaru nie da się uratować.');if(wears(q,'apron')){for(const i of Object.keys(RECIPES[k].need) as IngredientId[])c.stock[i]=(c.stock[i]??0)+1;lines.push('Fartuch ocalił po jednej sztuce każdego składnika.')}}
 report(q,'Kociołek: '+name,lines);note(q,doses?'Uwarzono: '+name+' ×'+doses+'.':'Nieudany wywar: '+name+'.');step(q);
}
function apply(q:Player,e:OrderEffects):string[]{
 const out:string[]=[],signed=(n:number)=>(n>0?'+':'−')+Math.abs(n);
 for(const [who,k,v] of e.rel??[]){changeRelation(q,who as Acquaintance,k,v);out.push(({trust:'zaufanie',respect:'respekt',fear:'strach'})[k]+': '+nameOf(who)+' '+signed(v))}
 for(const [k,v] of e.moral??[])moral(q,k,v);return out;
}
export function craftAct(q:Player,action:string):boolean{
 if(craftBlocked(q,action)!==null)return false;const [,verb,arg,way]=action.split(':'),c=ensure(q);q.updated=Date.now();
 switch(verb){
 case 'move':{const b=c.brew!;b.moves.push(arg);if(b.moves.length===PHASES.length)finishBrew(q,c,b);break}
 case 'drop':{const name=POTIONS[c.brew!.recipe].name;delete c.brew;report(q,'Kociołek: '+name,['Wylewasz wywar, zanim wyleje się sam. Składniki przepadły.']);step(q);break}
 case 'gather':{const k=arg as IngredientId,n=gatherYield(q);c.stock[k]=stockOf(q,k)+n;c.gathered[q.location]=today(q);report(q,'Zbiór',[INGREDIENTS[k].name+' +'+n+'. Następny zbiór w tym miejscu najwcześniej jutro.']);step(q);break}
 case 'buy':{const k=arg as IngredientId;q.coins-=priceOf(q,INGREDIENTS[k].price);c.stock[k]=stockOf(q,k)+1;break}
 case 'gear':{const g=arg as GearId;q.coins-=priceOf(q,GEAR[g].price);c.gear.push(g);if(!c.worn[GEAR[g].slot])c.worn[GEAR[g].slot]=g;note(q,'Kupiono: '+GEAR[g].name+'.');break}
 case 'wear':{const g=arg as GearId,slot=GEAR[g].slot;if(c.worn[slot]===g)delete c.worn[slot];else c.worn[slot]=g;q.hp=clamp(q.hp,0,maxHP(q));q.mana=clamp(q.mana,0,maxMana(q));break}
 case 'brew':{const k=arg as PotionId;for(const [i,n] of Object.entries(RECIPES[k].need) as [IngredientId,number][])c.stock[i]=stockOf(q,i)-n;c.brew={recipe:k,signs:signs(q,k),moves:[]};if(q.school)q.school.report=null;break}
 case 'use':{const k=arg as PotionId;addPotion(q,k,-1);if(k==='wiggen')q.hp=clamp(q.hp+45,0,maxHP(q));else if(k==='wit')q.mana=clamp(q.mana+30,0,maxMana(q));else c.ready=k as 'calm'|'vigor';break}
 case 'order':{const o=ORDERS.find(x=>x.id===arg)!,paid=way==='paid',side=paid?o.paid:o.gift;addPotion(q,o.potion,-o.n);c.orders[o.id]=paid?'paid':'gift';if(paid)q.coins+=payOf(q,o.pay);
  report(q,o.title,[side.result,[...(paid?['+'+payOf(q,o.pay)+' sykli']:[]),...apply(q,side)].join(' · ')+'.']);note(q,'Zamówienie „'+o.title+'”: '+(paid?'zapłacone.':'podarowane.'));break}
 }
 return true;
}
/** Wypity wcześniej eliksir działa w pierwszej walce i znika. */
export function takeReady(q:Player):CraftRecord['ready']{const r=q.craft?.ready;if(r)delete q.craft!.ready;return r}
export function validateCraft(x:unknown):x is CraftRecord{
 const c=x as CraftRecord|null,obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
 const counts=(v:unknown,ids:object)=>obj(v)&&Object.entries(v).every(([k,n])=>Object.hasOwn(ids,k)&&Number.isInteger(n)&&(n as number)>=0&&(n as number)<=9999);
 return obj(c)&&c.v===1&&counts(c.stock,INGREDIENTS)&&counts(c.potions,POTIONS)&&counts(c.made,POTIONS)&&counts(c.gathered,LOCATIONS)
  &&Array.isArray(c.gear)&&new Set(c.gear).size===c.gear.length&&c.gear.every(g=>Object.hasOwn(GEAR,g))&&obj(c.worn)&&Object.entries(c.worn).every(([s,g])=>c.gear.includes(g as GearId)&&GEAR[g as GearId].slot===s)
  &&obj(c.orders)&&Object.entries(c.orders).every(([k,v])=>ORDERS.some(o=>o.id===k)&&(v==='paid'||v==='gift'))&&(c.ready===undefined||c.ready==='calm'||c.ready==='vigor')
  &&(c.brew===undefined||(obj(c.brew)&&Object.hasOwn(RECIPES,c.brew.recipe)&&Array.isArray(c.brew.signs)&&c.brew.signs.length===3&&c.brew.signs.every((s,i)=>Object.hasOwn(PHASES[i].signs,s))&&Array.isArray(c.brew.moves)&&c.brew.moves.length<3&&c.brew.moves.every((m,i)=>Object.hasOwn(PHASES[i].moves,m))));
}
