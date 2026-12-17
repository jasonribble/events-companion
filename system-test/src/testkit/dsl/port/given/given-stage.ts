import type { WhenStage } from '../when/when-stage.js';
import type { ThenStage } from '../then/then-stage.js';

export interface GivenClock {
  withTime(time?: string): GivenClock;
  withWeekday(): GivenClock;
  withWeekend(): GivenClock;
  and(): GivenStage;
  when(): WhenStage;
  then(): ThenStage;
}

export interface GivenSchedule {
  named(name: string): GivenSchedule;
  withSessions(sessions: unknown[]): GivenSchedule;
  existing(): Promise<GivenSchedule>;
  and(): GivenSchedule;
  when(): WhenStage;
}

export interface GivenStage {
  clock(): GivenClock;
  schedule(): GivenSchedule;
  and(): GivenStage;
  when(): WhenStage;
  then(): ThenStage;
}
