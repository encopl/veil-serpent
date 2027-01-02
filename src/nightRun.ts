/** Jedna noc na planie zamku: drogi patroli, pole widzenia i czujność. Bez Reacta, losu i zapisu, więc testy mogą przejść całą noc. */
import {WARDEN,type GuardId} from './night';
import {FINDS,HIDES,type HideId} from './nightTexts';
import {PROPS,T,floorAt,route} from './walk';
export type NightSpot={id:string;kind:'find'|'hide'|'home';x:number;y:number;name:string;label:string};
export type Watcher={id:GuardId|'cat';x:number;y:number;/** Kierunek patrzenia w radianach. */a:number;walk:boolean;step:number;way:readonly (readonly [number,number])[];leg:number;wait:number;/** Wezwany przez kotkę. */call:[number,number][]|null;look:number};
/** Zasięg i kąt światła latarni, w kaflach. Lumos widać z daleka. */
export const SIGHT=4.4,SIGHT_LUMOS=6.6,HALF=.5,CLOSE=1.1,CAT_SIGHT=2.1,PACE=118;
const PACES:Record<Watcher['id'],number>={filch:58,cat:40,snape:54,wray:50,hagrid:56};
const WAYS:Record<Watcher['id'],readonly (readonly [number,number])[]>={filch:[[19.5,29.6],[19.5,7.6]],cat:[[33.2,24.9],[23.4,24.9]],snape:[[36,11.3],[36,16.5],[25.7,16.5],[25.7,11.3]],wray:[[8,19.3],[13.4,19.3],[13.4,9.3],[8,9.3]],hagrid:[[31.5,44.2],[8.5,44.2]]};
const AT:readonly (readonly [number,number])[]=[[28.5,23.5],[33.2,13.4],[3.4,21.4],[21.4,8.5],[35.5,8.5],[12.7,43.2],[8,8.6],[28,46.2],[34.2,16.2],[19.5,5.5]];
const COVER:readonly [HideId,number,number][]=[['bench',17.5,24.4],['armour',21.4,30],['armour',17.5,8.5],['shade',21.6,17.6],['shade',17.3,13.6],['niche',34.4,23.5],['shelf',30.7,10.4],['shelf',27.2,16.1],['table',5,8.6],['trunks',12.4,21.5],['tree',6.6,42.4],['stone',24.2,42.9],['herbs',15.9,40.6],['stone',24.6,49.3]];
export const HOME=[26,32.2] as const;
const tall=PROPS.filter(q=>q.k==='shelf'||q.k==='high'||q.k==='armour'||q.k==='fountain'||q.k==='stall');
/** Mury i wysokie meble zasłaniają, stoły i ławki nie. */
export function sees(x:number,y:number,u:number,v:number):boolean{const n=Math.ceil(Math.hypot(u-x,v-y)/10);for(let i=1;i<n;i++){const a=x+(u-x)*i/n,b=y+(v-y)*i/n;if(!floorAt(Math.floor(a/T),Math.floor(b/T))||tall.some(q=>a>q.x&&a<q.x+q.w&&b>q.y-q.d&&b<q.y))return false}return true}
const turn=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export class NightRun{
 readonly spots:readonly NightSpot[];readonly watch:Watcher[];
 /** 0 to spokój, 1 to koniec spaceru. */alarm=0;hidden:string|null=null;found=false;caught:GuardId|null=null;time=0;/** Chwila, w której kotka kogoś zobaczyła. */meow=-9;/** Gdzie i kiedy pękła łajnobomba. */stink:{x:number;y:number;at:number}|null=null;
 private cat=0;
 constructor(readonly index:number){
  const f=FINDS[index],[x,y]=AT[index],extra=WARDEN[index];
  this.spots=[{id:'find',kind:'find',x:x*T,y:y*T,name:f.name,label:'Zajrzyj'},{id:'home',kind:'home',x:HOME[0]*T,y:HOME[1]*T,name:'Drzwi pokoju wspólnego',label:'Wróć'},...COVER.filter(([,a,b])=>Math.hypot(a-x,b-y)>.9).map(([k,a,b],i):NightSpot=>({id:'hide'+i,kind:'hide',x:a*T,y:b*T,name:HIDES[k],label:'Ukryj się'}))];
  this.watch=(['filch','cat',...(extra?[extra]:[])] as Watcher['id'][]).map(id=>{const way=WAYS[id],[a,b]=way[0],[c,d]=way[1];return {id,x:a*T,y:b*T,a:Math.atan2(d-b,c-a),walk:false,step:0,way,leg:1,wait:1,call:null,look:0}});
 }
 /** Czy strażnik widzi punkt w tej chwili. */
 spies(w:Watcher,x:number,y:number,lumos:boolean):boolean{
  const dx=x-w.x,dy=y-w.y,d=Math.hypot(dx,dy)/T;if(w.id==='cat')return d<CAT_SIGHT&&sees(w.x,w.y,x,y);
  return d<(lumos?SIGHT_LUMOS:SIGHT)&&(d<CLOSE||Math.abs(turn(w.a,Math.atan2(dy,dx)))<HALF)&&sees(w.x,w.y,x,y);
 }
 /** Łajnobomba: Filch biegnie w to miejsce, rozgląda się i wraca na swoją drogę. */
 lure(x:number,y:number){const f=this.watch[0];this.stink={x,y,at:this.time};f.call=route(f.x,f.y,x,y);f.look=0}
 private stroll(w:Watcher,dt:number){
  const go=(x:number,y:number,pace:number)=>{const dx=x-w.x,dy=y-w.y,d=Math.hypot(dx,dy),want=Math.atan2(dy,dx),off=turn(w.a,want);if(d<3)return true;w.a+=Math.max(-3.2*dt,Math.min(3.2*dt,off));w.walk=Math.abs(off)<.6;if(w.walk){const s=Math.min(pace*dt,d);w.x+=dx/d*s;w.y+=dy/d*s;w.step+=s/9}return false};
  w.walk=false;
  if(w.call){
   if(w.look>0){w.look-=dt;w.a+=Math.sin(w.look*2.4)*1.1*dt;if(w.look<=0){const [a,b]=w.way[w.leg];w.call=route(w.x,w.y,a*T,b*T);w.look=-1}return}
   const next=w.call[0];if(!next){if(w.look===-1){w.call=null;w.look=0}else w.look=3;return}
   if(go(next[0],next[1],w.look===-1?PACES.filch:92))w.call.shift();return;
  }
  if(w.wait>0){w.wait-=dt;const [a,b]=w.way[w.leg];if(w.wait<.7)w.a+=Math.max(-3.2*dt,Math.min(3.2*dt,turn(w.a,Math.atan2(b*T-w.y,a*T-w.x))));return}
  const [a,b]=w.way[w.leg];if(go(a*T,b*T,PACES[w.id])){w.leg=(w.leg+1)%w.way.length;w.wait=1.6}
 }
 step(dt:number,x:number,y:number,lumos:boolean){
  if(this.caught)return;this.time+=dt;for(const w of this.watch)this.stroll(w,dt);
  if(this.hidden){this.alarm=Math.max(0,this.alarm-.8*dt);this.cat=0;return}
  const cat=this.watch.find(w=>w.id==='cat')!,filch=this.watch[0];
  if(!filch.call&&this.spies(cat,x,y,lumos)){cat.a=Math.atan2(y-cat.y,x-cat.x);this.cat+=dt;if(this.cat>.9){this.cat=0;this.meow=this.time;filch.call=route(filch.x,filch.y,x,y);filch.look=0}}else this.cat=Math.max(0,this.cat-dt);
  const by=this.watch.find(w=>w.id!=='cat'&&this.spies(w,x,y,lumos));
  if(!by){this.alarm=Math.max(0,this.alarm-.45*dt);return}
  const near=1-Math.min(1,Math.hypot(by.x-x,by.y-y)/T/SIGHT);this.alarm=Math.min(1,this.alarm+dt*(.75+near*.9));if(this.alarm>=1)this.caught=by.id as GuardId;
 }
}
