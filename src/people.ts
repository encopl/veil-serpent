import {NPCS} from './data';
import {MENTORS} from './mentors';
/** Rejestr osób, które mogą rozpocząć quest. Klucze relacji i mentorów są stabilne od 0.1.0, reszta doszła w 0.5.0. */
export const PEOPLE={
 mira:NPCS.mira.name,dorian:NPCS.dorian.name,rook:MENTORS.rook.name,marrin:MENTORS.marrin.name,wray:MENTORS.wray.name,brant:MENTORS.brant.name,crewe:MENTORS.crewe.name,quill:MENTORS.quill.name,
 hermione:'Hermiona Granger',harry:'Harry Potter',fred:'Fred Weasley',ron:'Ron Weasley',ginny:'Ginny Weasley',percy:'Percy Weasley',cho:'Cho Chang',cedric:'Cedrik Diggory',luna:'Luna Lovegood',
 pomfrey:'Poppy Pomfrey',nick:'Prawie Bezgłowy Nick',dumbledore:'Albus Dumbledore',hagrid:'Rubeus Hagrid',dobby:'Zgredek'
} as const;
export type PersonId=keyof typeof PEOPLE;
