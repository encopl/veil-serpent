/** Wszystkie dźwięki gry są liczone wzorami, bez plików i bez muzyki. Każda funkcja oddaje gotową falę mono w zakresie −1…1. */
export const RATE=22050;
export const CUES=['impact','fire','water','ice','cut','mind','dark','charm','heal','shield','hit','cauldron','page','bell'] as const;
export type Cue=typeof CUES[number];
export const PLACES=['rain','hearth','forest'] as const;
export type Place=typeof PLACES[number];
const TAU=Math.PI*2;
/** Szum powtarzalny: ta sama fala na każdym telefonie. */
function noise(seed:number){let s=seed>>>0;return()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/2147483648-1}}
const wave=(seconds:number)=>new Float32Array(Math.round(seconds*RATE));
/** Filtr dolnoprzepustowy pierwszego rzędu ze zmienną częstotliwością. */
function low(hz:(t:number)=>number){let y=0;return(x:number,t:number)=>{const k=1-Math.exp(-TAU*hz(t)/RATE);return y+=k*(x-y)}}
const swell=(t:number,up:number,down:number)=>Math.min(1,t/up)*Math.exp(-Math.max(0,t-up)/down);
/** Miękki początek i koniec bez trzasku oraz stała głośność szczytu. */
function finish(w:Float32Array,peak:number){
 const n=w.length,fade=Math.min(Math.round(RATE*.03),n>>2);let max=1e-9;
 for(let i=0;i<40&&i<n;i++)w[i]!*=i/40;for(let i=0;i<fade;i++)w[n-1-i]!*=i/fade;
 for(let i=0;i<n;i++)max=Math.max(max,Math.abs(w[i]!));for(let i=0;i<n;i++)w[i]!*=peak/max;return w;
}
type Partial_=readonly [ratio:number,level:number,decay:number];
/** Dzwon, kryształ, dzwonek: suma gasnących tonów. `at` przesuwa uderzenie w czasie. */
function ring(w:Float32Array,hz:number,parts:readonly Partial_[],at=0,level=1){
 for(let i=Math.round(at*RATE);i<w.length;i++){const t=i/RATE-at;let v=0;for(const [r,a,d] of parts)v+=a*Math.sin(TAU*hz*r*t)*Math.exp(-t/d);w[i]!+=v*level*Math.min(1,t*400)}
}
/** Ton, którego wysokość zmienia się w czasie. */
function glide(w:Float32Array,hz:(t:number)=>number,level:(t:number)=>number){let ph=0;for(let i=0;i<w.length;i++){const t=i/RATE;ph+=TAU*hz(t)/RATE;w[i]!+=Math.sin(ph)*level(t)}}
function hiss(w:Float32Array,seed:number,hz:(t:number)=>number,level:(t:number)=>number,sharp=false){const r=noise(seed),f=low(hz);for(let i=0;i<w.length;i++){const t=i/RATE,x=r(),y=f(x,t);w[i]!+=(sharp?x-y:y)*level(t)}}
const MAKE:Record<Cue,()=>Float32Array>={
 impact:()=>{const w=wave(.45);glide(w,t=>60+150*Math.exp(-t*22),t=>swell(t,.004,.11));hiss(w,1,t=>2600*Math.exp(-t*14)+200,t=>1.5*swell(t,.003,.06));return finish(w,.7)},
 fire:()=>{const w=wave(.8),r=noise(2);hiss(w,3,t=>400+1500*Math.exp(-((t-.16)**2)/.02),t=>2.2*swell(t,.14,.17));for(let i=0;i<26;i++){const at=Math.floor((.12+.55*Math.abs(r()))*RATE),a=.35*Math.abs(r());for(let k=0;k<60&&at+k<w.length;k++)w[at+k]!+=a*r()*Math.exp(-k/14)}return finish(w,.6)},
 water:()=>{const w=wave(.75);hiss(w,4,t=>700+500*Math.sin(t*38),t=>1.1*swell(t,.09,.16));for(const [at,hz] of [[.05,420],[.17,560],[.27,480],[.39,690]] as const)for(let i=0;i<RATE*.11;i++){const t=i/RATE,k=Math.floor(at*RATE)+i;if(k<w.length)w[k]!+=.34*Math.sin(TAU*(hz*t+hz*4*t*t))*Math.exp(-t/.03)}return finish(w,.55)},
 ice:()=>{const w=wave(.9);for(const [at,hz] of [[0,1870],[.05,2490],[.1,2110],[.17,3130]] as const)ring(w,hz,[[1,.5,.16],[1.51,.25,.1],[2.32,.12,.05]],at);hiss(w,5,()=>3200,t=>.35*swell(t,.02,.12),true);return finish(w,.42)},
 cut:()=>{const w=wave(.35);hiss(w,6,t=>5200-9000*t,t=>swell(t,.035,.05),true);glide(w,t=>1500-2600*t,t=>.16*swell(t,.03,.05));return finish(w,.5)},
 mind:()=>{const w=wave(1);glide(w,t=>330+7*Math.sin(TAU*5.2*t),t=>.5*swell(t,.2,.22));glide(w,t=>415-30*t,t=>.35*swell(t,.26,.2));glide(w,t=>663+40*t,t=>.14*swell(t,.3,.18));return finish(w,.42)},
 dark:()=>{const w=wave(1.1);glide(w,t=>98-38*t,t=>.8*swell(t,.16,.3));glide(w,t=>104.5-40*t,t=>.6*swell(t,.2,.28));hiss(w,7,t=>180+260*t,t=>1.6*swell(t,.3,.24));return finish(w,.62)},
 charm:()=>{const w=wave(.7);for(const [at,hz] of [[0,784],[.06,988],[.12,1175]] as const)ring(w,hz,[[1,.5,.14],[2,.16,.08],[3,.05,.04]],at);return finish(w,.42)},
 heal:()=>{const w=wave(1.1);for(const [at,hz] of [[0,392],[.12,494],[.24,587]] as const)glide(w,()=>hz,t=>t<at?0:.45*swell(t-at,.1,.26));return finish(w,.42)},
 shield:()=>{const w=wave(.8);ring(w,196,[[1,.7,.22],[2.02,.4,.18],[2.98,.22,.12],[4.6,.08,.05]]);hiss(w,8,()=>900,t=>.5*swell(t,.05,.1));return finish(w,.5)},
 hit:()=>{const w=wave(.35);glide(w,t=>48+70*Math.exp(-t*30),t=>swell(t,.003,.09));hiss(w,9,()=>520,t=>1.4*swell(t,.002,.045));return finish(w,.75)},
 cauldron:()=>{const w=wave(1.1),r=noise(10);hiss(w,11,()=>260,t=>.8*swell(t,.2,.45));for(let i=0;i<13;i++){const at=.04+.075*i+.03*r(),hz=170+130*Math.abs(r());for(let k=0;k<RATE*.09;k++){const t=k/RATE,j=Math.floor(at*RATE)+k;if(j>=0&&j<w.length)w[j]!+=.4*Math.sin(TAU*(hz*t+hz*5*t*t))*Math.exp(-t/.022)}}return finish(w,.5)},
 page:()=>{const w=wave(.55);hiss(w,12,t=>2100+1500*Math.sin(t*9),t=>.8*swell(t,.12,.09)+.5*(t>.3?swell(t-.3,.02,.05):0),true);return finish(w,.3)},
 bell:()=>{const w=wave(4.5);for(const at of [0,1.5])ring(w,174,[[.5,.35,1.7],[1,.6,1.3],[1.19,.32,.9],[1.5,.24,.7],[2,.36,.8],[2.52,.12,.4],[3.01,.1,.25]],at);return finish(w,.6)}
};
export const cueWave=(c:Cue)=>MAKE[c]();
/** Zapętlenie bez szwu: koniec fali przechodzi w jej początek. */
function loop(w:Float32Array,cross:number){const k=Math.round(cross*RATE),n=w.length-k,out=w.slice(0,n);for(let i=0;i<k;i++){const x=i/k;out[i]=w[i]!*Math.sqrt(x)+w[n+i]!*Math.sqrt(1-x)}return out}
function level(w:Float32Array,peak:number){let max=1e-9;for(const x of w)max=Math.max(max,Math.abs(x));for(let i=0;i<w.length;i++)w[i]!*=peak/max;return w}
const SCENE:Record<Place,()=>Float32Array>={
 rain:()=>{const w=wave(11),r=noise(21);hiss(w,22,t=>1500+350*Math.sin(TAU*t/5),()=>.55);hiss(w,23,()=>220,t=>.9+.35*Math.sin(TAU*t/10));for(let i=0;i<240;i++){const at=Math.floor(Math.abs(r())*(w.length-900)),a=.09*Math.abs(r()),hz=900+1300*Math.abs(r());for(let k=0;k<700;k++)w[at+k]!+=a*Math.sin(TAU*hz*k/RATE)*Math.exp(-k/110)}return level(loop(w,1),.5)},
 hearth:()=>{const w=wave(9),r=noise(31);hiss(w,32,t=>190+60*Math.sin(TAU*t/4),t=>1.5+.5*Math.sin(TAU*t/2.7));for(let i=0;i<95;i++){const at=Math.floor(Math.abs(r())*(w.length-1200)),a=.5*Math.abs(r())**3,len=20+90*Math.abs(r());for(let k=0;k<900;k++)w[at+k]!+=a*r()*Math.exp(-k/len)}return level(loop(w,1),.5)},
 forest:()=>{const w=wave(17);hiss(w,42,t=>380+190*Math.sin(TAU*t/8),t=>1+.55*Math.sin(TAU*t/16));for(const [from,hz] of [[1,4100],[6.2,3850],[11.4,4200]] as const)for(let i=0;i<RATE*3;i++){const t=i/RATE,k=Math.round(from*RATE)+i;if(k<w.length)w[k]!+=.035*Math.sin(TAU*hz*t)*Math.max(0,Math.sin(TAU*14*t))**2*Math.sin(Math.PI*t/3)}
  for(const [at,len] of [[4.5,.24],[4.95,.5],[13,.5]] as const)for(let i=0;i<RATE*len;i++){const t=i/RATE,k=Math.round(at*RATE)+i;w[k]!+=.13*Math.sin(TAU*(345*t+3*Math.sin(TAU*t*4)/10))*Math.sin(Math.PI*t/len)**1.5}
  return level(loop(w,1),.45)}
};
export const placeWave=(p:Place)=>SCENE[p]();
