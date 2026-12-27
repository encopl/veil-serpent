/** Zadania lekcji według roku. Kolejność odpowiada lekcjom i trafia do zapisów w trakcie zajęć: nie przestawiaj jej. */
import type {SubjectId} from '../curriculum';
import type {SchoolYear} from '../year';
import type {Task} from '../lessonTasks';
import {TASKS_ONE} from './year1';
import {TASKS_TWO} from './year2';
import {TASKS_THREE} from './year3';
import {TASKS_FOUR} from './year4';
import {TASKS_FIVE} from './year5';
import {TASKS_SIX} from './year6';
import {TASKS_SEVEN} from './year7';
export type YearTasks=Record<SubjectId,readonly [Task,Task,Task,Task,Task]>;
const TASKS:Partial<Record<SchoolYear,YearTasks>>={1:TASKS_ONE,2:TASKS_TWO,3:TASKS_THREE,4:TASKS_FOUR,5:TASKS_FIVE,6:TASKS_SIX,7:TASKS_SEVEN};
export const taskOf=(year:SchoolYear,s:SubjectId,lesson:number):Task|undefined=>TASKS[year]?.[s][lesson];
