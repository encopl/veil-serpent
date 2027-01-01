import type {BattleAction} from './combat';
import {SPELLS,type SpellId} from './data';
import {SPELL_TAG} from './enemies';
import type {Player} from './engine';
import {RATE,cueWave,placeWave,type Cue,type Place} from './soundWaves';
import {beatNow} from './travel';
import {yearOf} from './year';

const MOVE_CUE={focus:'charm',dodge:'cut',step:'cut',tonic:'heal',menace:'dark'} as const;
/** Co słychać po jednym ruchu. Liczy się z różnicy między zapisami, więc żadna reguła gry nie wie o dźwięku. */
export function cuesOf(from:Player|null,to:Player,action?:BattleAction):Cue[]{
 if(!from||from.id!==to.id)return [];
 if(yearOf(to)>yearOf(from))return ['bell'];
 const out:Cue[]=[];
 if(from.combat&&action){
  if(Object.hasOwn(SPELLS,action)){const s=SPELLS[action as SpellId];out.push(SPELL_TAG[action as SpellId]??(s.category==='Leczenie'?'heal':'shield'))}
  else if(action!=='flee')out.push(MOVE_CUE[action as keyof typeof MOVE_CUE]);
 }
 if(from.combat&&to.hp<from.hp)out.push('hit');
 const brew=(p:Player)=>p.craft?.brew;
 if(JSON.stringify(brew(from))!==JSON.stringify(brew(to)))out.push('cauldron');
 if(!out.length&&to.journal.length>from.journal.length)out.push('page');
 return out;
}
/** Tło mają trzy miejsca: deszcz w zamku, ogień w pokoju wspólnym i las nocą. W walce i poza szkołą jest cisza. */
export function placeOf(p:Player|null):Place|null{
 if(!p||p.combat||p.summer)return null;const art=beatNow(p)?.trip.art;
 if(art)return art==='forest'?'forest':art==='hearth'?'hearth':null;
 return p.location==='dorm'?'hearth':'rain';
}

let ctx:AudioContext|null=null,master:GainNode|null=null,on=false,wanted:Place|null=null,playing:{place:Place;node:AudioBufferSourceNode;gain:GainNode}|null=null;
const made=new Map<string,AudioBuffer>();
function bufferOf(key:string,make:()=>Float32Array){let b=made.get(key);if(!b){const w=make();b=ctx!.createBuffer(1,w.length,RATE);b.getChannelData(0).set(w);made.set(key,b)}return b}
/** Przeglądarka pozwala włączyć dźwięk dopiero po dotknięciu ekranu. */
function start():boolean{
 if(!on||typeof AudioContext==='undefined')return false;
 try{
  if(!ctx){
   // Na iPhonie: szanuj przełącznik wyciszenia i nie przerywaj muzyki, która już gra.
   const session=(navigator as {audioSession?:{type:string}}).audioSession;if(session)session.type='ambient';
   ctx=new AudioContext();master=ctx.createGain();master.gain.value=.6;master.connect(ctx.destination);
  }
  if(ctx.state!=='running'&&!document.hidden)void ctx.resume().catch(()=>{});
  return true;
 }catch{ctx=null;return false}
}
function hush(){if(!playing||!ctx)return;const {node,gain}=playing,t=ctx.currentTime;playing=null;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,.35);node.stop(t+2);node.onended=()=>gain.disconnect()}
function settle(){
 if(playing?.place===wanted)return;hush();if(!wanted||!start())return;
 const place=wanted,node=ctx!.createBufferSource(),gain=ctx!.createGain();node.buffer=bufferOf('place:'+place,()=>placeWave(place));node.loop=true;gain.gain.value=0;gain.gain.setTargetAtTime(.22,ctx!.currentTime,1.2);node.connect(gain).connect(master!);node.start();playing={place,node,gain};
}
export function play(cues:readonly Cue[]){
 if(!cues.length||!start())return;
 cues.forEach((c,i)=>{const node=ctx!.createBufferSource();node.buffer=bufferOf(c,()=>cueWave(c));node.connect(master!);node.start(ctx!.currentTime+i*.22)});
}
/** Tło miejsca. Bez włączonego dźwięku tylko zapamiętuje, co powinno grać. */
export function ambience(place:Place|null){wanted=place;if(on&&ctx)settle()}
export function setSound(v:boolean){on=v;if(v)return;hush();const old=ctx;ctx=null;master=null;made.clear();if(old)setTimeout(()=>void old.close().catch(()=>{}),600)}
/** Podpina pierwsze dotknięcie i ciszę po schowaniu gry. */
export function watchSound(){
 const wake=()=>{if(on&&start())settle()};
 const hide=()=>{if(!ctx)return;if(document.hidden)void ctx.suspend().catch(()=>{});else void ctx.resume().catch(()=>{})};
 addEventListener('click',wake,true);document.addEventListener('visibilitychange',hide);
 return()=>{removeEventListener('click',wake,true);document.removeEventListener('visibilitychange',hide)};
}
