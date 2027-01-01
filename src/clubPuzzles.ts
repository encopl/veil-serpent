/**
 * Zasady sześciu zagadek klubowych, bez tekstu fabularnego i bez zapisu. Każda ma własny mechanizm i własny solver.
 * Dane z `clubPuzzleData.ts` układa `scripts/club-puzzles.mjs`, a test sprawdza, że każda zagadka ma dokładnie jedno rozwiązanie
 * (u stworzeń: że da się podejść, ale nie samym chodzeniem i nie samym czekaniem).
 */
export type ClubId='duel'|'brew'|'herb'|'chess'|'code'|'beast';
export const CLUB_IDS:readonly ClubId[]=['duel','brew','herb','chess','code','beast'];

/* Pojedynki: znajdź kolejność ruchów, która ratuje pozycję. Uproszczone liczby są w całości pokazane graczowi. */
export const MOVES={
 ward:{name:'Protego',cost:4,desc:'zatrzymuje 8 obrażeń'},dodge:{name:'Unik',cost:0,desc:'omija szybki cios, potężny tylko o połowę'},spark:{name:'Stupefy',cost:5,desc:'8 obrażeń, osłona je zmniejsza'},
 dispel:{name:'Finite Incantatem',cost:4,desc:'zdejmuje osłonę i zadaje 2'},bind:{name:'Expelliarmus',cost:6,desc:'4 obrażenia i połowa ciosu rywala'},focus:{name:'Skupienie',cost:0,desc:'+6 energii, cios trafia w całości'},mend:{name:'Episkey',cost:5,desc:'+7 życia'}} as const;
export type MoveId=keyof typeof MOVES;
export type Intent=readonly ['hit'|'heavy'|'guard'|'rest',number];
export type DuelPuzzle={hp:number;em:number;foe:number;shield:number;intents:readonly Intent[];moves:readonly MoveId[]};
export type DuelState={hp:number;em:number;foe:number;shield:number;turn:number;end:'won'|'lost'|null};
export function duelStep(z:DuelPuzzle,s:DuelState,n:number):DuelState|null{
 const k=z.moves[n];if(!k||s.end)return null;const m=MOVES[k];if(m.cost>s.em)return null;let {hp,em,foe,shield}=s;em-=m.cost;
 if(k==='focus')em+=6;if(k==='mend')hp+=7;if(k==='dispel'){shield=0;foe-=2}
 if(k==='spark'||k==='bind'){const d=k==='spark'?8:4,cut=Math.min(shield,d);shield-=cut;foe-=d-cut}
 if(foe<=0)return {hp,em,foe:0,shield,turn:s.turn+1,end:'won'};
 const [kind,v]=z.intents[s.turn];if(kind==='guard')shield+=v;
 if(kind==='hit'||kind==='heavy'){let d=v;if(k==='dodge')d=kind==='hit'?0:Math.ceil(v/2);if(k==='bind')d=Math.ceil(v/2);if(k==='ward')d=Math.max(0,v-8);hp-=d}
 return {hp:Math.max(0,hp),em,foe,shield,turn:s.turn+1,end:hp<=0||s.turn+1===z.intents.length?'lost':null};
}
export const duelStart=(z:DuelPuzzle):DuelState=>({hp:z.hp,em:z.em,foe:z.foe,shield:z.shield,turn:0,end:null});
export function duelSolutions(z:DuelPuzzle){const out:number[][]=[];const go=(s:DuelState,path:number[])=>{for(let n=0;n<z.moves.length;n++){const q=duelStep(z,s,n);if(!q)continue;if(q.end==='won')out.push([...path,n]);else if(!q.end)go(q,[...path,n])}};go(duelStart(z),[]);return out}

/* Eliksiry: przypadkowe składniki, jedna uczciwa kolejność. */
export type Op=readonly ['add'|'mul'|'turn',number];
export type BrewPuzzle={start:number;goal:number;max:number;/** Numer składnika z tabeli nazw i jego działanie. */items:readonly {id:number;op:Op}[]};
/** `turn` odbija moc względem środka skali: słaby wywar staje się mocny i odwrotnie. */
export const brewStep=(z:BrewPuzzle,v:number,op:Op)=>op[0]==='add'?v+op[1]:op[0]==='mul'?v*op[1]:z.max-v;
export function brewRun(z:BrewPuzzle,picks:readonly number[]):{v:number;boiled:boolean}{let v=z.start;for(const n of picks){v=brewStep(z,v,z.items[n].op);if(v<0||v>z.max)return {v,boiled:true}}return {v,boiled:false}}
export function brewSolutions(z:BrewPuzzle){const out:number[][]=[];const go=(p:number[])=>{const r=brewRun(z,p);if(r.boiled)return;if(p.length===z.items.length){if(r.v===z.goal)out.push(p);return}z.items.forEach((_,n)=>{if(!p.includes(n))go([...p,n])})};go([]);return out}

/* Zielarstwo: trzy objawy, trzy ustawienia. Kaprys rośliny odwraca znaczenie jednego objawu. */
export type HerbPuzzle={/** Woda, światło, ciepło: −1 za mało, 0 dobrze, 1 za dużo. */signs:readonly [number,number,number];/** Oś odwrócona przez kaprys albo −1. */quirk:number};
export const herbAnswer=(z:HerbPuzzle)=>z.signs.map((v,i)=>(i===z.quirk?v:-v)+1);

/* Szachy 5×5: mat w jednym ruchu. Jedna z figur może odmówić. Wielkie litery to białe. */
export type ChessPuzzle={/** 25 znaków, od górnego lewego rogu. */board:string;/** Pole figury, która dziś odmawia, albo −1. */refuses:number;move:readonly [number,number]};
const white=(c:string)=>c>='A'&&c<='Z',STEPS:Record<string,readonly (readonly [number,number])[]>={R:[[0,1],[0,-1],[1,0],[-1,0]],B:[[1,1],[1,-1],[-1,1],[-1,-1]],N:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]};
export function attacks(b:string,from:number,capture=false):number[]{
 const c=b[from],k=c.toUpperCase(),x=from%5,y=(from-x)/5,out:number[]=[],own=white(c),put=(nx:number,ny:number)=>{if(nx<0||ny<0||nx>4||ny>4)return false;const t=ny*5+nx;if(b[t]==='.'){out.push(t);return true}if(white(b[t])!==own||capture)out.push(t);return false};
 if(k==='P'){const d=own?-1:1;for(const s of [-1,1]){const nx=x+s,ny=y+d;if(nx>=0&&nx<5&&ny>=0&&ny<5)out.push(ny*5+nx)}return out}
 if(k==='N'){for(const [dx,dy] of STEPS.N)put(x+dx,y+dy);return out}
 const dirs=k==='Q'||k==='K'?[...STEPS.R,...STEPS.B]:STEPS[k];for(const [dx,dy] of dirs)for(let i=1;i<5;i++){if(!put(x+dx*i,y+dy*i)||k==='K')break}
 return out;
}
const checked=(b:string,side:boolean)=>{const king=b.indexOf(side?'K':'k');for(let i=0;i<25;i++)if(b[i]!=='.'&&white(b[i])!==side&&attacks(b,i).includes(king))return true;return false};
export const played=(b:string,from:number,to:number)=>{const a=[...b];a[to]=a[from];a[from]='.';return a.join('')};
/** Ruchy zgodne z zasadami, bez promocji i bez ruchu o dwa pola: na takiej planszy tylko myliłyby. */
export function legal(b:string,from:number):number[]{
 const c=b[from];if(c==='.')return [];const side=white(c);let to=attacks(b,from);
 if(c.toUpperCase()==='P'){to=to.filter(t=>b[t]!=='.'&&white(b[t])!==side);const f=from+(side?-5:5);if(f>=0&&f<25&&b[f]==='.')to.push(f);to=to.filter(t=>t>4&&t<20)}
 return to.filter(t=>b[t].toLowerCase()!=='k'&&!checked(played(b,from,t),side));
}
export function isMate(b:string,side=false){if(!checked(b,side))return false;for(let i=0;i<25;i++)if(b[i]!=='.'&&white(b[i])===side&&legal(b,i).length)return false;return true}
export function mates(z:Pick<ChessPuzzle,'board'|'refuses'>){const out:[number,number][]=[];for(let i=0;i<25;i++)if(white(z.board[i])&&z.board[i]!=='.'&&i!==z.refuses)for(const t of legal(z.board,i))if(isMate(played(z.board,i,t)))out.push([i,t]);return out}
export const chessSound=(b:string)=>!checked(b,false)&&!checked(b,true);

/* Badacze: szyfr z dawnych prób. Pierwsza liczba: runy na swoim miejscu, druga: dobre runy na złym miejscu. */
export type CodePuzzle={runes:number;secret:readonly number[];clues:readonly {try:readonly number[];hit:number;near:number}[]};
export function codeMatch(secret:readonly number[],t:readonly number[]){const hit=t.filter((x,i)=>secret[i]===x).length;return {hit,near:t.filter(x=>secret.includes(x)).length-hit}}
export function codeSolutions(z:Pick<CodePuzzle,'runes'|'clues'>,length:number){const out:number[][]=[];const go=(p:number[])=>{if(p.length===length){if(z.clues.every(c=>{const r=codeMatch(p,c.try);return r.hit===c.hit&&r.near===c.near}))out.push(p);return}for(let k=0;k<z.runes;k++)if(!p.includes(k))go([...p,k])};go([]);return out}

/* Stworzenia: podejdź na wyciągnięcie ręki. Nastrój widać tylko po zachowaniu: 0 spokój, 1 czujność, 2 złość. */
export type BeastPuzzle={start:number;moods:readonly (0|1|2)[]};
export type BeastState={dist:number;alarm:number;turn:number;end:'near'|'fled'|'late'|null};
export const ALARM=2;
export const beastStart=(z:BeastPuzzle):BeastState=>({dist:z.start,alarm:0,turn:0,end:null});
/** 0 podejdź, 1 czekaj, 2 cofnij się. */
export function beastStep(z:BeastPuzzle,s:BeastState,n:number):BeastState|null{
 if(s.end||n<0||n>2)return null;const mood=z.moods[s.turn];let {dist,alarm}=s;
 if(n===0){if(mood===2)alarm+=2;else{dist--;if(mood===1)alarm++}}else if(n===1){if(mood===2)alarm++}else{dist=Math.min(5,dist+1);alarm=Math.max(0,alarm-1)}
 const turn=s.turn+1;return {dist,alarm,turn,end:alarm>=ALARM?'fled':dist<=0?'near':turn===z.moods.length?'late':null};
}
export function beastSolutions(z:BeastPuzzle){const out:number[][]=[];const go=(s:BeastState,p:number[])=>{for(let n=0;n<3;n++){const q=beastStep(z,s,n)!;if(q.end==='near')out.push([...p,n]);else if(!q.end)go(q,[...p,n])}};go(beastStart(z),[]);return out}
export type Puzzles={duel:readonly DuelPuzzle[];brew:readonly BrewPuzzle[];herb:readonly HerbPuzzle[];chess:readonly ChessPuzzle[];code:readonly CodePuzzle[];beast:readonly BeastPuzzle[]};
