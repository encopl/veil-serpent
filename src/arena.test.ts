import {describe,expect,it} from 'vitest';
import {known,script} from './arena';
import {battle,beginCombat,matchup,moveBlocked,snapOf,validateCombat,type BattleAction,type Beat} from './combat';
import {makeBuild,thinking} from './combatSim';
import {SPELLS,type SpellId} from './data';
import {ENEMIES,ENEMY_IDS,type EnemyId} from './enemies';
import {validateSave,type Player} from './engine';
import {KIT,battleSpells,kitOf,pin,suggestKit} from './kit';
import {readSettings} from './settings';
const ready=(foe:EnemyId,seed=1):Player=>{const p=makeBuild('scholar',seed);beginCombat(p,foe);return p};
describe('arena: tura opowiedziana krok po kroku',()=>{
 it.each(ENEMY_IDS)('%s: opowieść nie zmienia wyniku, a ostatni stan zgadza się z silnikiem',foe=>{
  for(let seed=0;seed<4;seed++){let p=ready(foe,seed),n=0;while(p.combat&&n++<80){
   const a=thinking(p),beats:Beat[]=[],q=battle(p,a,beats);expect({...battle(p,a),updated:0}).toEqual({...q,updated:0});const steps=script(p,q,a,beats);expect(steps[0].text.length).toBeGreaterThan(5);
   const last=steps.filter(s=>s.after).at(-1)!.after!;if(q.combat)expect(last).toEqual(snapOf(q,q.combat));
   const ends=steps.filter(s=>s.end);expect(ends.length).toBe(q.combat?0:1);if(ends[0]){expect(steps.at(-1)).toBe(ends[0]);expect(ends[0].end==='won'?last.foe:last.hp).toBe(0);expect(q.duel!.end).toBe(ends[0].end)}
   p=q}expect(p.combat).toBeNull()}
 });
 it('wycofanie nie ma kroków, a zablokowany ruch niczego nie rusza',()=>{const p=ready('cato'),b:Beat[]=[];expect(battle(p,'flee',b).combat).toBeNull();expect(b).toEqual([]);const w={...p,mana:0,path:{talents:[]}};expect(battle(w,'flame',b)).toBe(w);expect(b).toEqual([])});
 it('skuteczność zgadza się z obrażeniami',()=>{
  for(const foe of ENEMY_IDS)for(const k of ['spark','flame','aguamenti','glacius','diffindo','silence'] as SpellId[]){const p=ready(foe);p.spells[k]??=40;p.mana=60;const c=p.combat!;Object.assign(c,{hp:900,max:900,shell:0,intent:'strike',far:false,foe:{},me:{},focus:0});
   const q=battle(p,k).combat!;expect(q.tally!.n.weak??0).toBe(matchup(c,k)==='weak'?1:0);expect(q.tally!.n.resist??0).toBe(matchup(c,k)==='resist'?1:0)}
 });
 it('rodzaj magii trzeba wypróbować, a wiedza trafia do zapisu walki',()=>{const p=ready('ginny');p.path={talents:[]};expect(known(p,p.combat!,'flame')).toBeNull();const q=battle(p,'flame');expect(q.combat!.tried).toEqual(['fire']);expect(known(q,q.combat!,'flame')).toBe('resist');expect(known(q,q.combat!,'spark')).toBeNull();
  expect(validateCombat(q.combat)).toBe(true);expect(validateCombat({...q.combat,tried:['smok']})).toBe(false);const old=structuredClone(q);delete old.combat!.tried;expect(validateSave(old)).toBe(true);
  expect(known({...p,flags:[...p.flags,'win:ginny']},p.combat!,'flame')).toBe('resist')});
});
describe('czwórka',()=>{
 it('proponuje najwyżej cztery różne zaklęcia, zawsze z atakiem',()=>{for(const foe of ENEMY_IDS){const p=ready(foe),k=suggestKit(p);expect(k.length).toBe(Math.min(KIT,battleSpells(p).length));expect(new Set(k).size).toBe(k.length);expect(k.some(x=>SPELLS[x].category==='Ofensywa')).toBe(true);expect(k.includes('riddikulus')).toBe(foe==='boggart')}});
 it('pamięta wybór, a piąte zaklęcie wypiera najstarsze',()=>{let p=ready('cato');const first=kitOf(p),extra=battleSpells(p).find(k=>!first.includes(k))!;p=pin(p,extra);expect(kitOf(p)).toEqual([...first.slice(1),extra]);expect(validateSave(p)).toBe(true);p=pin(p,extra);expect(kitOf(p)).toEqual(first.slice(1));expect(pin(p,'baubillious')).toBe(p);
  const boggart={...p};beginCombat(boggart,'boggart');expect(kitOf(boggart)).toContain('riddikulus')});
 it('nie da się zdjąć ostatniego zaklęcia ani wczytać uszkodzonej czwórki',()=>{const p={...ready('cato'),kit:['spark'] as SpellId[]};expect(pin(p,'spark')).toBe(p);for(const kit of [['spark','spark'],['smok'],['spark','ward','bind','mend','flame'],'x'])expect(validateSave({...p,kit})).toBe(false)});
 it('stare ustawienia włączają arenę, a tryb trudniejszy jest wyłączony',()=>{const s=readSettings('{"sound":true}');expect(s.arena).toBe(true);expect(s.four).toBe(false);expect(readSettings('{"arena":false,"four":true}')).toMatchObject({arena:false,four:true})});
});
