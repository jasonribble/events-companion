import type { EventsCompanionDriver } from '../../../driver/port/events-companion-driver.js';
import type { UseCaseContext } from '../shared/use-case-context.js';
import { GoToEventsCompanion } from './usecases/GoToEventsCompanion.js';
import { CreateSchedule } from './usecases/CreateSchedule.js';
import { GetSchedule } from './usecases/GetSchedule.js';
import { ListSchedules } from './usecases/ListSchedules.js';

export class EventsCompanionDsl {
  constructor(
    private readonly driver: EventsCompanionDriver,
    private readonly context: UseCaseContext,
  ) {}

  goToEventsCompanion(): GoToEventsCompanion {
    return new GoToEventsCompanion(this.driver, this.context);
  }

  createSchedule(): CreateSchedule {
    return new CreateSchedule(this.driver, this.context);
  }

  getSchedule(): GetSchedule {
    return new GetSchedule(this.driver, this.context);
  }

  listSchedules(): ListSchedules {
    return new ListSchedules(this.driver, this.context);
  }

  async close(): Promise<void> {
    await this.driver.close();
  }
}
