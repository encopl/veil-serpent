import Dexie,{type Table} from 'dexie';
import {validateSave,type Player} from './engine';
class GameDB extends Dexie{players!:Table<Player,string>; constructor(){super('veil-of-serpent'); this.version(1).stores({players:'id, updated'});}}
const db=new GameDB();
/** Zapisy, których silnik nie rozumie, są zgłaszane graczowi, a nie po cichu ukrywane ani usuwane. */
export async function listPlayers(){const all=await db.players.orderBy('updated').reverse().toArray(),players=all.filter(validateSave);return {players,unreadable:all.length-players.length}}
export async function savePlayer(p:Player){if(!validateSave(p))throw Error('Niepoprawny zapis');await db.players.put(p)}
export async function deletePlayer(id:string){await db.players.delete(id)}
export function exportPlayer(p:Player){const blob=new Blob([JSON.stringify({format:'veil-save',version:1,player:p},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='veil-'+p.id.slice(0,8)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
export async function importPlayer(file:File){if(file.size>300000)throw Error('Plik zapisu jest za duży');const data=JSON.parse(await file.text());if(data.format!=='veil-save'||data.version!==1||!validateSave(data.player))throw Error('Nieprawidłowy lub nieobsługiwany zapis');const p:Player={...data.player,id:crypto.randomUUID(),updated:Date.now()};await savePlayer(p);return p}
