import type { ScenarioContext } from '../scenario-context.js';
import type { GivenStage } from './given-stage.js';
import type { WhenStage } from '../when/when-stage.js';
import type { UseCaseContext } from '../../shared/use-case-context.js';
import type { GivenSchedule as IGivenSchedule } from '../../../port/given/given-stage.js';

/** The schedule the When step acts on or looks up. */
export class GivenSchedule implements IGivenSchedule {
  constructor(
    private readonly stage: GivenStage,
    private readonly ctx: ScenarioContext,
    private readonly useCaseContext: UseCaseContext,
  ) {}

  named(name: string): this {
    this.config().name = name;
    return this;
  }

  withSessions(sessions: unknown[]): this {
    this.config().sessions = sessions;
    return this;
  }

  /** Stores the configured schedule now, so the When step can look it up by id. */
  async existing(): Promise<this> {
    const config = this.config();
    const result = await this.stage.app.system().createSchedule({
      name: config.name,
      sessionsJson: JSON.stringify(config.sessions),
    });
    if (!result.success) {
      throw new Error(`Failed to store the given schedule: ${JSON.stringify(result.error)}`);
    }
    this.useCaseContext.setResultEntry('SCHEDULE_ID', result.value.scheduleId);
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
