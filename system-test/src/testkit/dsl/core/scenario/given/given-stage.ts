import { DEFAULTS } from '../defaults.js';
import type { UseCaseContext } from '../../shared/use-case-context.js';
import type { AppContext } from '../app-context.js';
import type { EventsCompanionDriver } from '../../../../driver/port/events-companion-driver.js';
import type { ScenarioContext } from '../scenario-context.js';
import { WhenStage } from '../when/when-stage.js';
import { ThenStage } from '../then/then-stage.js';
import { GivenClock } from './given-clock.js';
import { GivenSchedule } from './given-schedule.js';
import type { GivenStage as IGivenStage } from '../../../port/given/given-stage.js';

export class GivenStage implements IGivenStage {
  constructor(
    readonly app: AppContext<EventsCompanionDriver>,
    private readonly ctx: ScenarioContext,
    private readonly useCaseContext: UseCaseContext,
  ) {}

  clock(): GivenClock {
    this.ctx.clockConfig = { time: DEFAULTS.CLOCK_TIME };
    return new GivenClock(this, this.ctx.clockConfig);
  }

  schedule(): GivenSchedule {
    return new GivenSchedule(this, this.ctx, this.useCaseContext);
  }

  and(): this {
    return this;
  }

  when(): WhenStage {
    return new WhenStage(this.app, this.ctx, this.useCaseContext);
  }

  then(): ThenStage {
    return new ThenStage(this.app.clockDriver);
  }
}
