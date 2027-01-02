import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {WEEK} from './calendar';
import {act,validateSave,type Player} from './engine';
import {HOME,NightRun} from './nightRun';
import {CARDS,GOODS,PARCELS} from './shopTexts';
import {BAG,BOMBS,BOMB_PRICE,FROG_PRICE,GOOD_IDS,SET_XP,bombsOf,shopBlocked,shopTraces,shopsOf} from './shops';
import {ACQUAINTANCES,changeRelation,relationOf} from './social';
import {T} from './walk';
/** Sobota rano w Hogsmeade, ze zgodą i pełną sakiewką. */
const hero=():Player=>{const q=JSON.parse(readFileSync('tests/fixtures/save-1.6.0-tournament.json','utf8')).player as Player;if(q.school)q.school.report=null;if(!q.flags.includes('permit-house'))q.flags.push('permit-house');q.time=Math.floor(q.time/WEEK)*WEEK+20;q.location='village';q.coins=500;for(const w of ACQUAINTANCES)if(relationOf(q,w).trust<0)changeRelation(q,w,'trust',-relationOf(q,w).trust);return q};
const later=(p:Player):Player=>({...p,time:p.time+WEEK,location:'village'});
describe('sklepy w Hogsmeade',()=>{
 it('otwarte tylko na miejscu i w weekend, a zakupy nie zajmują czasu',()=>{const p=hero();expect(shopBlocked(p,'shop:frog')).toBeNull();expect(shopBlocked({...p,location:'hall'},'shop:frog')).toContain('Hogsmeade');expect(shopBlocked({...p,time:p.time-20},'shop:frog')).toBe('Otwarte w soboty i niedziele.');expect(shopBlocked({...p,coins:0},'shop:frog')).toBe('Wymaga 5 sykli.');const q=act(p,'shop:buy:choco');expect([q.time,q.coins,shopsOf(q).bag.choco]).toEqual([p.time,495,1]);expect(validateSave(q)).toBe(true);for(const bad of ['shop:buy:toString','shop:buy','shop:send:mira:choco','shop:send:x:choco','shop:nic'])expect(act(p,bad),bad).toBe(p)});
 it('dwie żaby w miesiącu, dwanaście kart bez powtórek, komplet raz',()=>{let p=hero(),n=0;const xp=(q:Player)=>q.xp+q.level*1e6;while(shopsOf(p).cards<CARDS.length){const was=p;p=act(p,'shop:frog');expect(p.school!.report!.title).toBe('Karta: '+CARDS[n++].name);expect(p.coins).toBe(was.coins-FROG_PRICE);expect(xp(p)>xp(was)).toBe(n===CARDS.length);expect(validateSave(p)).toBe(true);if(n%2===0&&n<CARDS.length){expect(act(p,'shop:frog')).toBe(p);p=later(p)}}expect(SET_XP).toBe(20);expect(shopBlocked(later(p),'shop:frog')).toBe('Masz już wszystkie karty.');expect(shopTraces(p)[0]).toContain('cały komplet')});
 it('paczka: raz w miesiącu, raz na osobę, trafiona +2, inna +1',()=>{
  for(const hit of [true,false]){let p=hero();for(const w of ACQUAINTANCES){const good=hit?PARCELS[w].like:GOOD_IDS.find(k=>k!==PARCELS[w].like)!;p=act(p,'shop:buy:'+good);const was=relationOf(p,w).trust;p=act(p,'shop:send:'+w+':'+good);expect(relationOf(p,w).trust,w).toBe(Math.min(20,was+(hit?2:1)));expect(p.school!.report!.lines[0]).toBe(hit?PARCELS[w].best:PARCELS[w].fine);expect(validateSave(p)).toBe(true);p=act(p,'shop:buy:'+good);expect(shopBlocked(p,'shop:send:'+w+':'+good)).toBe('Paczka już doszła.');const next=ACQUAINTANCES.find(x=>!shopsOf(p).sent[x]);if(next)expect(shopBlocked(p,'shop:send:'+next+':'+good)).toContain('przyszłym miesiącu');p={...later(p),shops:{...p.shops!,bag:{}}}}expect(shopTraces(p)).toEqual(['Sowie paczki: 12 z 12, trafione w gust: '+(hit?12:0)+'.'])}
  const p=act(hero(),'shop:buy:cup');changeRelation(p,'dorian','trust',-20);expect(shopBlocked(p,'shop:send:dorian:cup')).toContain('wróci nieotwarta')});
 it('kieszeń i plecak mają limit, a zły zapis odpada',()=>{let p=hero();for(let i=0;i<9;i++){p=act(p,'shop:bomb');p=act(p,'shop:buy:soap')}expect([bombsOf(p),shopsOf(p).bag.soap,p.coins]).toEqual([BOMBS,BAG,500-BOMBS*BOMB_PRICE-BAG*GOODS.soap.price]);for(const shops of [{...p.shops!,bombs:9},{...p.shops!,cards:13},{...p.shops!,bag:{nic:1}},{...p.shops!,sent:{mira:'nic'}},{...p.shops!,frog:[0]},null])expect(validateSave({...p,shops} as unknown as Player),JSON.stringify(shops)).toBe(false)});
 it('każdy prezent ktoś lubi, a z samych sklepów nie da się zarobić',()=>{expect(new Set(Object.values(PARCELS).map(x=>x.like)).size).toBe(GOOD_IDS.length);for(const a of ['frog','bomb',...GOOD_IDS.map(k=>'buy:'+k)])expect(act(hero(),'shop:'+a).coins,a).toBeLessThan(500)});
});
describe('łajnobomba w nocy',()=>{
 it('zużywa jedną sztukę i nie kończy nocy',()=>{let p=act(act(hero(),'shop:bomb'),'shop:bomb');expect(act(p,'night:bomb')).toBe(p);p={...p,location:'dorm',time:p.time-p.time%4+3};const out=act(p,'night:go'),q=act(out,'night:bomb');expect([bombsOf(q),q.night!.out,q.time]).toEqual([1,true,p.time]);const none=act(q,'night:bomb');expect(act(none,'night:bomb')).toBe(none);expect(validateSave(q)).toBe(true)});
 it('Filch dobiega do zapachu i wraca na swoją drogę',()=>{const r=new NightRun(0),x=33*T,y=24*T;r.lure(x,y);let near=Infinity;for(let t=0;t<90;t+=.05){r.step(.05,HOME[0]*T,HOME[1]*T,false);near=Math.min(near,Math.hypot(r.watch[0].x-x,r.watch[0].y-y))}expect(near).toBeLessThan(40);expect(r.caught).toBeNull();expect(r.watch[0].call).toBeNull();expect(Math.abs(r.watch[0].x-19.5*T)).toBeLessThan(10)});
});
