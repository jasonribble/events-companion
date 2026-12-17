import { expect } from '@playwright/test';
import type {
  ThenSchedule as IThenSchedule,
  ThenScheduleResult as IThenScheduleResult,
} from '../../../port/then/then-stage.js';
import type { UseCaseResult } from '../../shared/use-case-result.js';

type Runnable = { execute(): Promise<unknown> };
type Assertion = (response: any) => void;

/** Runs the given use case when awaited, then applies the collected assertions. */
export class ThenSchedule implements IThenSchedule, PromiseLike<void> {
  private readonly assertions: Assertion[] = [];
  private expectation: 'success' | 'failure' = 'success';
  private executed: Promise<void> | null = null;

  constructor(protected readonly useCase: Runnable) {}

  shouldSucceed(): ThenScheduleResult {
    this.expectation = 'success';
    return new ThenScheduleResult(this);
  }

  shouldFail(): ThenScheduleResult {
    this.expectation = 'failure';
    return new ThenScheduleResult(this);
  }

  withName(name: string): this {
    return this.assert((r) => expect(r.name).toBe(name));
  }

  withSessions(sessions: unknown[]): this {
    return this.assert((r) => expect(decodeSessions(r)).toEqual(sessions));
  }

  and(): this {
    return this;
  }

  assert(assertion: Assertion): this {
    this.assertions.push(assertion);
    return this;
  }

  then<TResult1 = void, TResult2 = never>(
    onfulfilled?: ((value: void) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    this.executed ??= this.run();
    return this.executed.then(onfulfilled, onrejected);
  }

  async run(): Promise<void> {
    const result = (await this.useCase.execute()) as UseCaseResult<any, any>;
    if (this.expectation === 'failure') {
      result.shouldFail();
      return;
    }
    const response = result.shouldSucceed().getResponse();
    for (const assertion of this.assertions) assertion(response);
  }
}

export class ThenScheduleResult implements IThenScheduleResult {
  constructor(private readonly stage: ThenSchedule) {}

  withName(name: string): ThenScheduleResult {
    this.stage.assert((r) => expect(r.name).toBe(name));
    return this;
  }

  withSessions(sessions: unknown[]): ThenScheduleResult {
    this.stage.assert((r) => expect(decodeSessions(r)).toEqual(sessions));
    return this;
  }

  and(): this {
    return this;
  }

  then<TResult1 = void, TResult2 = never>(
    onfulfilled?: ((value: void) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return this.stage.then(onfulfilled, onrejected);
  }
}

function decodeSessions(response: any): unknown[] {
  if (Array.isArray(response?.sessions)) return response.sessions;
  if (typeof response?.sessionsJson === 'string') return JSON.parse(response.sessionsJson);
  return [];
}
