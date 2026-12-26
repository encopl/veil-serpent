import {existsSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {MENTOR_ART,NPC_ART,personArt} from './art';
import {PEOPLE,type PersonId} from './people';
import {NPCS} from './data';
import {MENTORS} from './mentors';
describe('0.5 postacie kanoniczne',()=>{
 it('każda osoba ma nazwisko i własny plik portretu',()=>{const ids=Object.keys(PEOPLE) as PersonId[],files=ids.map(personArt);for(const f of files)expect(f&&existsSync('.'+f)).toBe(true);expect(new Set(files).size).toBe(ids.length);for(const f of [...Object.values(NPC_ART),...Object.values(MENTOR_ART)])expect(f).toBeTruthy()});
 it('klucze zapisów są bez zmian',()=>{expect(Object.keys(NPCS)).toEqual(['mira','dorian','warden']);expect(Object.keys(MENTORS)).toEqual(['rook','marrin','wray','brant','crewe','quill'])});
});
