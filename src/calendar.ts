/**
 * Kalendarz szkolny jest czystą funkcją licznika `time` z zapisu (4 pory = 1 dzień).
 * Nie przechowuje własnego stanu i nigdy nie czyta zegara urządzenia, więc stare zapisy
 * dostają datę bez migracji, a nieobecność gracza niczego nie zmienia.
 */
export const PERIODS=['Poranek','Południe','Popołudnie','Wieczór'] as const;
export const WEEKDAYS=['Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota','Niedziela'] as const;
export const MONTHS=['Wrzesień','Październik','Listopad','Grudzień','Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec'] as const;
export const DAY=PERIODS.length;
export const WEEK=DAY*WEEKDAYS.length;
/** Jeden tydzień fabularny reprezentuje jeden miesiąc roku szkolnego. */
export const YEAR=WEEK*MONTHS.length;

export type CalendarDate={day:number;period:number;weekday:number;month:number;semester:1|2;extended:boolean};
export function calendar(time:number):CalendarDate{
 const week=Math.floor(time/WEEK),month=Math.min(week,MONTHS.length-1);
 return {day:Math.floor(time/DAY)+1,period:time%DAY,weekday:Math.floor(time/DAY)%WEEKDAYS.length,month,semester:month<5?1:2,extended:time>=YEAR};
}
export function dateLabel(time:number){const c=calendar(time);return MONTHS[c.month]+(c.extended?' (sesja przedłużona)':'')+' · '+WEEKDAYS[c.weekday]}
export function slotLabel(time:number){const c=calendar(time);return WEEKDAYS[c.weekday].toLowerCase()+', '+PERIODS[c.period].toLowerCase()}
export function periodsLabel(n:number){return n===1?'1 pora dnia':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?n+' pory dnia':n+' pór dnia'}
