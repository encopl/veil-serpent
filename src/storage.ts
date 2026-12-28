import Dexie,{type Table} from 'dexie';
import {validateSave,type Player} from './engine';
import {packAll,unpack,type Unpacked} from './backup';
class GameDB extends Dexie{players!:Table<Player,string>; constructor(){super('veil-of-serpent'); this.version(1).stores({players:'id, updated'});}}
const db=new GameDB();
/** Zapisy, których silnik nie rozumie, są zgłaszane graczowi, a nie po cichu ukrywane ani usuwane. */
export async function listPlayers(){const all=await db.players.orderBy('updated').reverse().toArray(),players=all.filter(validateSave);return {players,unreadable:all.length-players.length}}
export async function savePlayer(p:Player){if(!validateSave(p))throw Error('Niepoprawny zapis');await db.players.put(p)}
export async function deletePlayer(id:string){await db.players.delete(id)}
/** Czy telefon obiecał nie usuwać zapisów przy braku miejsca. `null`: przeglądarka nie potrafi odpowiedzieć. */
export async function keepSaves(ask=false):Promise<boolean|null>{try{const s=navigator.storage;if(!s?.persisted)return null;if(await s.persisted())return true;return ask&&s.persist?await s.persist():false}catch{return null}}
/** W aplikacji na ekranie początkowym plik oddaje się przez systemowe „Udostępnij”, a w przeglądarce zwykłym pobraniem. Fałsz oznacza rezygnację. */
async function give(name:string,data:unknown):Promise<boolean>{
 const file=new File([JSON.stringify(data,null,1)],name,{type:'application/json'});
 if(matchMedia('(display-mode: standalone)').matches&&navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]});return true}catch(e){if((e as Error).name==='AbortError')return false}
 const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return true;
}
export const exportPlayer=(p:Player)=>give('veil-'+p.id.slice(0,8)+'.json',{format:'veil-save',version:1,player:p});
export const exportAll=(players:readonly Player[])=>give('veil-wszystkie.json',packAll(players));
const LIMIT=60e6;
/** Dodaje postacie z kopii jednym zapisem do bazy: albo wszystkie, albo żadna. */
export async function importSaves(file:File):Promise<Unpacked>{
 if(file.size>LIMIT)throw Error('Plik zapisu jest za duży');let data:unknown;try{data=JSON.parse(await file.text())}catch{throw Error('Tego pliku nie da się odczytać.')}
 const {players}=await listPlayers(),r=unpack(data,players,()=>crypto.randomUUID());if(r.add.length===1&&!r.same&&!r.bad)r.add[0]!.updated=Date.now();
 await db.transaction('rw',db.players,()=>db.players.bulkAdd(r.add));return r;
}
