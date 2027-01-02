import {SwitchRow as Switch} from './SwitchRow';
import {play,setSound} from './sound';
import React,{useEffect,useState,useSyncExternalStore} from 'react';
import type {Player} from './engine';
import {exportAll,keepSaves} from './storage';
import {monthsSince,monthsText,playedTime} from './backup';
import {applyUpdate,onUpdate,updateReady} from './update';
import {TEXT_SIZES,type Settings,type TextSize} from './settings';
/** Nowa wersja czeka na zgodę. Zapisy są już w bazie, bo ten przycisk stoi tylko poza grą. */
export function UpdateNotice(){
 // Nowa wersja bywa znaleziona, zanim ekran zacznie nasłuchiwać. Ten hak po zapisaniu się sprawdza stan jeszcze raz, więc powiadomienie nie ginie.
 const on=useSyncExternalStore(onUpdate,updateReady);
 return on?<aside className="notice" role="status"><b>Nowa wersja gry jest gotowa.</b><small>Włączy się sama, gdy zamkniesz grę. Zapisy zostaną na miejscu.</small><button className="secondary" onClick={applyUpdate}>Odśwież teraz</button></aside>:null;
}
/** Przypomnienie o kopii według czasu szkolnego. Można je wyłączyć na zawsze. */
export function BackupNotice({slots,set,change}:{slots:readonly Player[];set:Settings;change:(s:Settings)=>void}){
 const months=set.remind?monthsSince(slots,set.backup):0;if(!months)return null;
 return <aside className="notice"><b>Od ostatniej kopii: {monthsText(months)}</b><small>Zapisy są tylko na tym urządzeniu. Jeden plik zachowa wszystkie postacie.</small><div className="pair"><button className="secondary" onClick={()=>void exportAll(slots).then(ok=>{if(ok)change({...set,backup:playedTime(slots)})})}>Zapisz kopię</button><button className="secondary" onClick={()=>change({...set,remind:false})}>Nie przypominaj</button></div></aside>;
}
export function SettingsScreen({slots,set,change,back,load,version}:{slots:readonly Player[];set:Settings;change:(s:Settings)=>void;back:()=>void;load:()=>void;version:string}){
 const [kept,setKept]=useState<boolean|null>(null),[done,setDone]=useState('');useEffect(()=>{void keepSaves().then(setKept)},[]);
 return <main className="create settings"><button className="back" onClick={back}>‹ Wstecz</button><h1>Ustawienia</h1><UpdateNotice/>
  <h2>Wygląd</h2><p className="label" id="text-size">Wielkość tekstu</p><div className="segments three" role="radiogroup" aria-labelledby="text-size">{(Object.keys(TEXT_SIZES) as TextSize[]).map(k=><button key={k} role="radio" aria-checked={set.text===k} className={set.text===k?'active':''} onClick={()=>change({...set,text:k})}>{TEXT_SIZES[k]}</button>)}</div>
  <Switch on={set.sound} set={sound=>{change({...set,sound});if(sound){setSound(true);play(['charm'])}}} title="Dźwięk" text="Ciche efekty i tło trzech miejsc. Bez muzyki. Działa bez internetu."/>
  <Switch on={set.calm} set={calm=>change({...set,calm})} title="Bez animacji" text="Wyłącza przejścia i ruch. Ustawienie telefonu działa niezależnie."/>
  <Switch on={set.slow} set={slow=>change({...set,slow})} title="Spokojniejszy quidditch 2D" text="Mecz biegnie wolniej, a rywale dają więcej czasu. Nagrody się nie zmieniają."/>
  {slots.length>1&&<Switch on={set.marks} set={marks=>change({...set,marks})} title="Pokazuj wybory innych postaci" text="Mały dopisek przy decyzji, którą inna Twoja postać już podjęła."/>}
  <h2>Zamek</h2><Switch on={set.walk} set={walk=>change({...set,walk})} title="Spacer w 2D" text="Chodzisz po zamku, podchodzisz do ludzi i drzwi. Wyłączony wraca do widoku z listą czynności. Zasady i zapis są te same."/>
  <h2>Pojedynki</h2><Switch on={set.arena} set={arena=>change({...set,arena})} title="Arena" text="Postacie naprzeciw siebie, menu zaklęć i animacje. Wyłączona wraca do widoku z listą ruchów. Zasady i zapis są te same."/>
  {set.arena&&<Switch on={set.four} set={four=>change({...set,four})} title="Tylko cztery zaklęcia" text="Trudniej: w pojedynku działa wyłącznie wybrana czwórka. Nie dotyczy Strażnika ani Voldemorta."/>}
  <h2>Kopia zapasowa</h2><p className="muted">Postacie: {slots.length}. {kept===true?'Urządzenie obiecało nie usuwać zapisów, gdy zabraknie miejsca.':kept===false?'Urządzenie może usunąć zapisy, gdy zabraknie miejsca. Dodaj grę do ekranu początkowego i co jakiś czas rób kopię.':'Ta przeglądarka nie mówi, czy zachowa zapisy. Rób kopię co jakiś czas.'}</p>
  <button className="secondary" disabled={!slots.length} onClick={()=>void exportAll(slots).then(ok=>{if(ok){change({...set,backup:playedTime(slots)});setDone('Kopia gotowa.')}})}>Zapisz kopię wszystkich postaci</button>
  {kept===false&&<button className="secondary" onClick={()=>void keepSaves(true).then(k=>{setKept(k);if(!k)setDone('Urządzenie jeszcze się nie zgodziło.')})}>Poproś urządzenie o ochronę zapisów</button>}
  <button className="secondary" onClick={load}>Wczytaj kopię</button><p className="fine">Wczytanie niczego nie nadpisuje. Postacie, które już tu są, zostają pominięte.</p>
  <Switch on={set.remind} set={remind=>change({...set,remind})} title="Przypominaj o kopii" text="Raz na trzy miesiące szkolne, tylko w menu."/>
  {done&&<p className="fine" role="status">{done}</p>}<p className="fine">Wersja {version}</p></main>;
}
