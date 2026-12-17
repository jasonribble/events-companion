import { expect } from '@playwright/test';
import type { ClockDriver } from '../../../../driver/port/external/clock/clock-driver.js';
import type { ThenClock as IThenClock } from '../../../port/then/then-stage.js';

/** Pins the clock through the external system, then checks the value stuck. */
export class ThenClock implements IThenClock {
  private expected: string | null = null;
  private settled: Promise<void> | null = null;

  constructor(private readonly clockDriver: ClockDriver) {}

  hasTime(time?: string): this {
    this.expected = time ?? null;
    return this;
  }

  then<TResult1 = void, TResult2 = never>(
    onfulfilled?: ((value: void) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    this.settled ??= this.run();
    return this.settled.then(onfulfilled, onrejected);
  }

  private async run(): Promise<void> {
    if (this.expected) {
      await this.clockDriver.returnsTime({ time: this.expected });
    }
    const result = await this.clockDriver.getTime();
    expect(result.success).toBe(true);
    if (result.success && this.expected) {
      expect(result.value.time).toContain(this.expected);
    }
  }
}
