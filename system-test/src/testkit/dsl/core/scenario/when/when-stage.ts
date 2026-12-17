import type { UseCaseContext } from '../../shared/use-case-context.js';
import type { AppContext } from '../app-context.js';
import type { EventsCompanionDriver } from '../../../../driver/port/events-companion-driver.js';
import type { ScenarioContext } from '../scenario-context.js';
import { WhenSchedule } from './when-schedule.js';
import type { WhenStage as IWhenStage } from '../../../port/when/when-stage.js';

export class WhenStage implements IWhenStage {
  constructor(
    readonly app: AppContext<EventsCompanionDriver>,
    readonly ctx: ScenarioContext,
    readonly useCaseContext: UseCaseContext,
  ) {}

  schedule(): WhenSchedule {
    return new WhenSchedule(this.app, this.ctx, this.useCaseContext);
  }
}
