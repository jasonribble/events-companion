import { ThenClock } from './then-clock.js';
import type { ClockDriver } from '../../../../driver/port/external/clock/clock-driver.js';

/** Used by Given.then() where there is no schedule action, only clock assertions. */
export class ThenStage {
  constructor(private readonly clockDriver: ClockDriver) {}

  clock(): ThenClock {
    return new ThenClock(this.clockDriver);
  }
}
