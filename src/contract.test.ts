import {describe,expect,it} from 'vitest';
import {act,battle,maxHP,maxMana,move,validateSave,type Player} from './engine';
import {thinking} from './combatSim';
import {QUESTS,questAct,questBlocked,questOf,questRecord,questScene,questsWith} from './quests';
import {contractProblems,type Contract} from './questContract';
import contract6 from '../tests/fixtures/contract-0.6.0.json';
import saves6 from '../tests/fixtures/saves-0.6.0.json';
const contract=contract6 as unknown as Contract,saves=saves6.players as unknown as Record<string,Player>;
const copy=(k:string)=>structuredClone(saves[k]);
/** Kończy walkę z postacią o zadanym zdrowiu przeciwnika albo gracza. */
const settle=(p:Player,win:boolean)=>{let q=structuredClone(p);if(win){q.combat!.hp=1;q.hp=300}else q.hp=1;for(let i=0;q.combat&&i<80;i++)q=battle(q,win?thinking(q):'focus');return q};
describe('kontrakt 0.6.0',()=>{
 it('56 questów zachowuje identyfikatory, wybory, przejścia, skutki i zakończenia',()=>{expect(contract.quests).toHaveLength(56);expect(contractProblems(QUESTS,contract)).toEqual([])});
 it.each<[string,(q:any)=>void,RegExp]>([['zamiana kolejności wyborów',q=>{q.steps[0].choices.reverse()},/zmieniony wybór s1:0/],['inne przejście',q=>{q.steps[0].choices[0].next='s3'},/s1:0/],['inny skutek zakończenia',q=>{q.endings[0].effects={points:9}},/zmienione zakończenie/],['usunięta scena',q=>{q.steps=q.steps.filter((s:any)=>s.id!=='s3')},/usunięta scena/],['inny start',q=>{q.start.monthFrom=9},/start/]])('wykrywa: %s',(_,edit,why)=>{const q=structuredClone(questOf('ash')!);edit(q);expect(contractProblems(QUESTS.map(x=>x.id==='ash'?q:x),contract).join(' ')).toMatch(why)});
 it('pozwala dopisać wybór na końcu, scenę i zakończenie',()=>{const q=structuredClone(questOf('ash')!) as any;q.steps[0].choices.push({...q.steps[0].choices[1],title:'Nowy'});q.steps.push({...q.steps[1],id:'nowa'});q.endings.push({...q.endings[0],id:'nowe'});expect(contractProblems(QUESTS.map(x=>x.id==='ash'?q:x),contract)).toEqual([])});
});
describe('zapisy z 0.6.0',()=>{
 it.each(Object.keys(saves))('%s: wczytuje się bez zmian i bez dopisanych pól',k=>{const p=copy(k),before=JSON.stringify(p);expect(validateSave(p)).toBe(true);questsWith(p,'active');questsWith(p,'available');expect(JSON.stringify(p)).toBe(before)});
 it('kilka postaci ma osobne identyfikatory',()=>{expect(new Set(Object.values(saves).map(p=>p.id)).size).toBe(Object.keys(saves).length)});
 it('quest w toku czeka na dokładnie tej samej scenie, a stary wybór prowadzi tam, gdzie prowadził',()=>{
  let checked=0;for(const k of Object.keys(saves))for(const [id,r] of Object.entries(saves[k].quests??{})){if(r.step===null||saves[k].combat)continue;const q=questOf(id)!,p=copy(k);if(p.school)p.school.active=null;expect(questScene(p,q)!.id).toBe(r.step);
   const old=contract.quests.find(x=>x.id===id)!.steps.find(s=>s.id===r.step)!;old.choices.forEach((c,n)=>{if(!c.next)return;const at={...structuredClone(move(p,old.location as Player['location'])),hp:maxHP(p),mana:maxMana(p)},a='q:'+id+':'+r.step+':'+n;if(questBlocked(at,a))return;const next=act(at,a),now=questRecord(next,id)!;checked++;expect(c.next!.startsWith('end:')?now.ending:now.step).toBe(c.next!.replace('end:',''))})}
  expect(checked).toBeGreaterThan(3)});
 it.each(['fight','armour'])('walka %s rozstrzyga się do dawnej sceny po wygranej, przegranej i wycofaniu',k=>{const p=copy(k),[,id,step,n]=p.combat!.encounter!.split(':'),fight=contract.quests.find(q=>q.id===id)!.steps.find(s=>s.id===step)!.choices[Number(n)].fight!;
  const at=(x:Player)=>{const r=questRecord(x,id)!;return r.step??'end:'+r.ending};expect(at(settle(p,true))).toBe(fight.win);expect(at(settle(p,false))).toBe(fight.lose);expect(at(battle(p,'flee'))).toBe(fight.lose)});
 it('ukończonego questa nie można powtórzyć, a po rozstrzygniętym Pucharze punkty domu nie rosną',()=>{const p=copy('cup');p.combat=null;const ledger=JSON.stringify(p.school!.ledger);for(const [id,r] of Object.entries(p.quests!)){if(r.step!==null)continue;for(const s of questOf(id)!.steps)s.choices.forEach((_c,n)=>expect(questAct(structuredClone(move(p,s.location)),'q:'+id+':'+s.id+':'+n)).toBe(false))}
  for(const q of questsWith(p,'available')){const s=questScene(p,q)!,n=s.choices.findIndex(c=>!c.need&&!c.spell&&!c.potion&&!c.fight),next=act(move(p,s.location),'q:'+q.id+':'+s.id+':'+n);expect(JSON.stringify(next.school!.ledger)).toBe(ledger)}});
});
