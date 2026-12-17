import type { ScenarioContext } from '../scenario-context.js';
import type { GivenStage } from './given-stage.js';
import type { WhenStage } from '../when/when-stage.js';
import type { GivenSchedule as IGivenSchedule } from '../../../port/given/given-stage.js';

/** The schedule the When step acts on or looks up. */
export class GivenSchedule implements IGivenSchedule {
  constructor(
    private readonly stage: GivenStage,
    private readonly ctx: ScenarioContext,
  ) {}

  named(name: string): this {
    this.config().name = name;
    return this;
  }

  withSessions(sessions: unknown[]): this {
    this.config().sessions = sessions;
    return this;
  }

  and(): this {
    return this;
  }

  when(): WhenStage {
    return this.stage.when();
  }

  private config() {
    return this.ctx.ensureScheduleDefaults();
  }
}
