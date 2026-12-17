import type { UseCaseContext } from '../../shared/use-case-context.js';
import type { AppContext } from '../app-context.js';
import type { EventsCompanionDriver } from '../../../../driver/port/events-companion-driver.js';
import type { ScenarioContext } from '../scenario-context.js';
import type { WhenStage } from './when-stage.js';
import type { ThenSchedule } from '../../../port/then/then-stage.js';
import { ThenSchedule as ThenScheduleImpl } from '../then/then-schedule.js';
import { EventsCompanionDsl } from '../../usecase/EventsCompanionDsl.js';

export class WhenSchedule {
  constructor(
    private readonly app: AppContext<EventsCompanionDriver>,
    private readonly ctx: ScenarioContext,
    private readonly useCaseContext: UseCaseContext,
  ) {}

  creatingSchedule(): ThenSchedule {
    const config = this.ctx.ensureScheduleDefaults();
    this.ctx.markExecuted();
    return new ThenScheduleImpl(
      this.dsl().createSchedule().withName(config.name).withSessions(config.sessions),
    );
  }

  requestingSchedule(id: string): ThenSchedule {
    this.ctx.markExecuted();
    const resolved = this.useCaseContext.resolveScheduleId(id) ?? '';
    return new ThenScheduleImpl(this.dsl().getSchedule().withId(resolved));
  }

  requestingEverySchedule(): ThenSchedule {
    this.ctx.markExecuted();
    return new ThenScheduleImpl(this.dsl().listSchedules());
  }

  private dsl(): EventsCompanionDsl {
    return new EventsCompanionDsl(this.app.system(), this.useCaseContext);
  }
}

export type { WhenStage };
