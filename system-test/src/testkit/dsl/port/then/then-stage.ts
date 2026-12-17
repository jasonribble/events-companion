export interface ThenSchedule {
  shouldSucceed(): ThenScheduleResult;
  shouldFail(): ThenScheduleResult;
  and(): ThenSchedule;
}

export interface ThenScheduleResult extends PromiseLike<void> {
  withName(name: string): ThenScheduleResult;
  withSessions(sessions: unknown[]): ThenScheduleResult;
  and(): this;
}

export interface ThenClock extends PromiseLike<void> {
  hasTime(time?: string): this;
}

export interface ThenStage {
  clock(): ThenClock;
}
