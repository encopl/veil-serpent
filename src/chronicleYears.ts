/**
 * Przemiana charakteru i nauka, rok po roku. Zapis postaci zna tylko dzisiejsze cechy, ale pamięta wybory z każdego questa,
 * więc przebieg roku da się odtworzyć bez zmiany formatu zapisu. Rok bez śladów decyzji nie dostaje zdania o charakterze.
 */
import {SUBJECTS,SUBJECT_IDS,type ExamId,type SubjectId} from './curriculum';
import type {Moral} from './data';
import {PASS,schoolOf} from './education';
import {sumNote} from './degrees';
import type {Player} from './engine';
import type {Finale} from './finales';
import {QUESTS,questRecord} from './quests';
import {roundOf} from './tournament';
import {certificates,yearOf} from './year';
export type Family='care'|'truth'|'ambition'|'power';
const FAMILY:Record<Moral,Family>={compassion:'care',loyalty:'care',sacrifice:'care',honesty:'truth',law:'truth',ambition:'ambition',power:'power',cruelty:'power'};
const FAMILIES:readonly Family[]=['care','truth','ambition','power'];
/** Rozdział waży więcej niż poboczna przysługa, inaczej kilka drobnych uprzejmości zakrywa decyzję, od której zależał cały rok. */
const CHAPTER_WEIGHT=3;
/** Co w danym roku ważyło najwięcej w decyzjach. Czyta wybory i zakończenia questów z tego roku. */
export function leanOf(p:Player,year:number):Family|null{
 const sum:Record<Family,number>={care:0,truth:0,ambition:0,power:0},add=(m:Partial<Record<Moral,number>>|undefined,weight:number)=>{for(const [k,v] of Object.entries(m??{}))sum[FAMILY[k as Moral]]+=v*weight};
 for(const q of QUESTS){if((q.start.year??1)!==year)continue;const r=questRecord(p,q.id);if(!r)continue;const w=/^ch\d+$/.test(q.id)?CHAPTER_WEIGHT:1;
  for(const c of r.choices){const [step,i]=c.split(':');add(q.steps.find(s=>s.id===step)?.choices[Number(i)]?.effects?.moral,w)}
  add(q.endings.find(e=>e.id===r.ending)?.effects?.moral,w)}
 const best=FAMILIES.reduce((a,b)=>sum[b]>sum[a]?b:a);return sum[best]>0?best:null;
}
const LEAN:Record<number,Record<Family,string>>={
 1:{care:'Pierwszy rok zapamiętali ludzie, przy których był ktoś, zanim o to poprosili.',truth:'W pierwszym roku nauczyciele szybko odkryli, że wystarczy Cię zapytać.',ambition:'Od pierwszych tygodni było wiadomo, że nie wystarcza Ci bycie jednym z wielu.',power:'Już w pierwszym roku kilka osób nauczyło się schodzić Ci z drogi.'},
 2:{care:'W drugim roku coraz więcej osób siadało obok Ciebie, kiedy działo się coś złego.',truth:'Drugi rok upłynął na pytaniach, których inni woleli nie zadawać głośno.',ambition:'W drugim roku każda sprawa była także okazją i dawało się to zauważyć.',power:'W drugim roku spory kończyły się szybko, bo mało kto chciał je z Tobą ciągnąć.'},
 3:{care:'W trzecim roku cudze zmartwienia zajmowały Ci więcej czasu niż własne.',truth:'W trzecim roku przyjaciele słyszeli od Ciebie rzeczy, których nie chcieli słyszeć i które na ogół były prawdą.',ambition:'Trzeci rok był rokiem planów, zapisanych w zeszycie i odhaczanych co niedzielę.',power:'W trzecim roku przyszło odkrycie, że strach działa szybciej niż prośba.'},
 4:{care:'W czwartym roku pierwszoroczni pytali o drogę właśnie Ciebie.',truth:'W czwartym roku McGonagall trzy razy powołała się na Twoje słowo i ani razu tego nie żałowała.',ambition:'W czwartym roku zaczęto wymieniać Twoje nazwisko, kiedy mowa była o przyszłości.',power:'W czwartym roku ludzie prostowali się na dźwięk Twoich kroków. Nie wszyscy z szacunku.'},
 5:{care:'W piątym roku trzeba było wybierać między nauką a ludźmi i częściej wygrywali ludzie.',truth:'W piątym roku prawda kosztowała Cię dwie znajomości i została powiedziana.',ambition:'W piątym roku liczyły się oceny, nazwiska i to, kto zapamięta Twoje.',power:'W piątym roku w Twoim zeszycie leżały już cudze sprawy, a obok każdej było zapisane, ile jest warta.'},
 6:{care:'W szóstym roku do Twojego stołu dostawiano krzesła, aż zabrakło przejścia.',truth:'W szóstym roku urzędnicy usłyszeli od Ciebie dokładnie to samo co przyjaciele przy śniadaniu.',ambition:'W szóstym roku nauczyciele mówili o Tobie w czasie przyszłym, a rówieśnicy trochę ciszej.',power:'W szóstym roku nikt nie pytał, dlaczego coś ma być zrobione. Pytano, na kiedy.'},
 7:{care:'W ostatnim roku najważniejsza była lista ludzi, których nie wolno stracić.',truth:'W ostatnim roku Twoje zdanie znali wszyscy, także ci, którym się nie podobało.',ambition:'W ostatnim roku Twoje plany sięgały już dalej niż wojna, do tego, kto będzie potem rządził.',power:'W ostatnim roku liczyło się, kto jest silniejszy, i rzadko był to ktoś inny.'}
};
/** Zdanie o zmianie, kiedy w kolejnym roku ważyło coś innego niż w poprzednim. */
const SHIFT:Record<Family,Partial<Record<Family,string>>>={
 care:{truth:'Troska zeszła na drugi plan. Ważniejsze stało się, żeby niczego nie ukrywać, nawet jeśli to boli.',ambition:'Ci, którzy dawniej dostawali pomoc od ręki, zaczęli czekać na swoją kolej.',power:'Neville pierwszy zauważył zmianę. Powiedział, że dawniej najpierw były u Ciebie pytania.'},
 truth:{care:'Coraz częściej prawda czekała na lepszą chwilę, żeby nikogo nie zranić. Hermiona uznała to za postęp, choć z zastrzeżeniami.',ambition:'Prawda dalej się liczyła, ale padała wtedy, kiedy mogła się przydać.',power:'Dawniej wystarczało mieć rację. Teraz trzeba ją było jeszcze wyegzekwować.'},
 ambition:{care:'Kilka szans przepadło, bo ktoś akurat potrzebował pomocy. Nikt się o tym nie dowiedział.',truth:'Kilka skrótów, z których można było skorzystać, zostało nietkniętych.',power:'Wygrywanie przestało wystarczać. Inni mieli jeszcze wiedzieć, że przegrali.'},
 power:{care:'Coś się wtedy zmieniło. Kilka osób, które wcześniej schodziły Ci z drogi, zostało na rozmowę.',truth:'Przy świadkach padło z Twoich ust: „To moja wina”. Zapadła długa cisza.',ambition:'Groźby stały się rzadsze, bo cierpliwość dawała więcej.'}
};
const RIVAL:Record<number,string>={1:'W finale turnieju nikt nie stawiał na kogoś z pierwszego roku.',2:'W finale turnieju Hermiona pogratulowała pierwsza, po czym poprosiła o rewanż.',3:'Finał turnieju z Harrym oglądała cała szkoła. Przez tydzień nie mówiono o niczym innym.',4:'W finale turnieju Lupin opuścił różdżkę, ukłonił się i powiedział, że nie ma już uwag.',5:'Po finale turnieju Flitwick podskakiwał z radości, chociaż właśnie przegrał.',6:'W finale turnieju Dumbledore przegrał i poprosił, żeby nie traktować tego jako rozstrzygnięcia.',7:'W ostatnim finale turnieju trzeba było pokonać własne odbicie.'};
type Mark={year:number;subjects:Record<SubjectId,{knowledge:number;practice:number}>;exams:Record<ExamId,number|null>;won:boolean;tournament:number};
const marks=(p:Player):Mark[]=>[...certificates(p).map((c,i)=>({...c,year:i+1})),{year:yearOf(p),subjects:schoolOf(p).subjects,exams:{theory:schoolOf(p).exams.theory.best,practical:schoolOf(p).exams.practical.best},won:!!schoolOf(p).cup?.won,tournament:roundOf(p)}];
const bestOf=(m:Mark):SubjectId=>SUBJECT_IDS.reduce((a,b)=>m.subjects[b].knowledge+m.subjects[b].practice>m.subjects[a].knowledge+m.subjects[a].practice?b:a);
/** Najważniejsze osiągnięcie roku: finał turnieju, potem egzaminy, a na końcu ulubiony przedmiot. Puchar Domów zawsze osobno. Ulubiony przedmiot pada tylko wtedy, gdy się zmienił. */
export function schoolNote(m:Mark,previous?:SubjectId):string{
 const {theory:t,practical:c}=m.exams,out:string[]=[],best=bestOf(m),name=SUBJECTS[best].name,same=best===previous;
 if(m.tournament>=4)out.push(RIVAL[m.year]);
 if(t!==null&&c!==null)out.push(t>=85&&c>=85?'Oba egzaminy wypadły tak, że komisja poprosiła o zgodę na zachowanie prac.':t>=PASS&&c>=PASS?'Oba egzaminy zdane.'+(same?'':' Najwyższa ocena: '+name+'.'):t>=PASS?'Teoria zdana, praktyka nie. Różdżka zawiodła przy całej komisji.':c>=PASS?'Praktyka zdana, teoria nie. Pióro zawsze było trudniejsze od różdżki.':'Oba egzaminy oblane. Tego lata w domu mówiło się głównie o pogodzie.');
 else if(t!==null||c!==null)out.push((t??c)!>=PASS?'Do egzaminów udało się podejść raz i to jedno podejście wystarczyło.':'Jedno podejście do egzaminów skończyło się źle, drugiego nie było.');
 else if(m.subjects[best].knowledge+m.subjects[best].practice>0&&m.tournament<4)out.push('Na egzaminy zabrakło czasu.'+(same?'':' Najmocniejszy przedmiot: '+name+'.'));
 if(m.won)out.push('Puchar Domów zdobył Twój dom.');
 return out.join(' ');
}
/** Jedno krótkie podsumowanie na każdy przeżyty rok. */
export function yearNotes(p:Player):Record<number,string>{
 const out:Record<number,string>={};let before:Family|null=null,best:SubjectId|undefined;const said=new Set<string>();
 for(const m of marks(p)){const now=leanOf(p,m.year),parts=now?[LEAN[m.year][now]]:[];const shift=before&&now&&before!==now?SHIFT[before][now]:undefined;if(shift&&!said.has(shift)){said.add(shift);parts.push(shift)}before=now??before;const school=schoolNote(m,best);best=bestOf(m);if(school)parts.push(school);const sums=m.year===5&&sumNote(p);if(sums)parts.push(sums);if(parts.length)out[m.year]=parts.join(' ')}
 return out;
}
/** Otwarcie kroniki: te same lata, dziewięć różnych spojrzeń wstecz. */
export const LENS:Record<Finale,string>={
 legend:'Kiedy ktoś zdobywa taką moc, ludzie szukają w jego przeszłości znaków. Tu są zapisane decyzje. Znaków nikt wtedy nie widział.',
 dawn:'Tej nocy przyszło sześćset osób. Kronika opowiada, skąd się wzięły i dlaczego nikogo nie trzeba było namawiać.',
 mercy:'Pytano Cię wiele razy, skąd wzięła się decyzja, żeby go oszczędzić. Najuczciwsza odpowiedź jest długa i zaczyna się siedem lat wcześniej.',
 mask:'Przez ostatnie miesiące prawie nikt nie wiedział, po czyjej stronie stoisz. Dlatego zapisano wszystko po kolei, także to, co wygląda źle.',
 price:'Tu jest zapis lat, w których magia była na miejscu. Dobrze pamiętać, że większość ważnych rzeczy wydarzyła się bez niej.',
 morning:'Tamten poranek był zwyczajny, bo ktoś przez siedem lat pilnował zwyczajnych spraw. O nich jest ta kronika.',
 serve:'Nikt nie staje po takiej stronie w jedną noc. Kronikę prowadzono dalej po cichu, żeby było wiadomo, w którym miejscu dało się skręcić.',
 usurper:'Oficjalna historia zaczyna się od nocy zwycięstwa. Ta zaczyna się wcześniej i nie wolno jej przechowywać w domu.',
 night:'Kronikę wyniesiono z zamku pod płaszczem. Jest niedokończona, a dopisuje się ją przy świecy, w coraz to innym miejscu.'
};
/** Do testów. */
export const YEAR_TEXTS={LEAN,SHIFT,RIVAL,LENS};
