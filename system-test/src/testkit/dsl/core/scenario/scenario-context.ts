import { randomUUID } from 'node:crypto';
import { DEFAULTS } from './defaults.js';

export interface ClockConfig {
  time: string;
}

export interface ScheduleConfig {
  name: string;
  sessions: unknown[];
}

export class ScenarioContext {
  clockConfig: ClockConfig | null = null;
  scheduleConfig: ScheduleConfig | null = null;

  constructor(private readonly onExecuted?: () => void) {}

  /** Fills in whatever the Given step did not set, so a step can be omitted. */
  ensureScheduleDefaults(): ScheduleConfig {
    this.scheduleConfig ??= {
      name: `Schedule-${randomUUID().slice(0, 8)}`,
      sessions: DEFAULTS.SESSIONS,
    };
    return this.scheduleConfig;
  }

  /** Signals that the scenario's action has been initiated (called from each When-step's `then()`). */
  markExecuted(): void {
    this.onExecuted?.();
  }
}
