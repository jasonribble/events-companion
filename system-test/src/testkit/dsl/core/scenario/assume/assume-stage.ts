import { expect } from '@playwright/test';
import type { AsyncCloseable } from '../../../../driver/port/shared/async-closeable.js';
import type { AppContext } from '../app-context.js';

/**
 * System-agnostic readiness assumptions. Each external system that the kit
 * knows how to probe gets a method; the system under test is probed through the
 * health check handed to `AppContext`.
 */
export class AssumeStage<TDriver extends AsyncCloseable = AsyncCloseable> {
  constructor(private readonly app: AppContext<TDriver>) {}

  /** The system under test. Named for this repo's system, so smoke tests read naturally. */
  eventsCompanion(): AssumeRunning<this> {
    return this.system();
  }

  system(): AssumeRunning<this> {
    return new AssumeRunning(this, async () => {
      const running = await this.app.isSystemRunning();
      expect(running).toBe(true);
    });
  }

  clock(): AssumeRunning<this> {
    return new AssumeRunning(this, async () => {
      const result = await this.app.clockDriver.goToClock();
      expect(result.success).toBe(true);
    });
  }
}

export class AssumeRunning<TStage> {
  constructor(
    private readonly stage: TStage,
    private readonly checkFn: () => Promise<void>,
  ) {}

  async shouldBeRunning(): Promise<TStage> {
    await this.checkFn();
    return this.stage;
  }
}
