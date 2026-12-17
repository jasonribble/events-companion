import type { ThenSchedule } from '../then/then-stage.js';

export interface WhenStage {
  schedule(): WhenSchedule;
}

export interface WhenSchedule {
  creatingSchedule(): ThenSchedule;
  requestingSchedule(id: string): ThenSchedule;
  requestingEverySchedule(): ThenSchedule;
}
