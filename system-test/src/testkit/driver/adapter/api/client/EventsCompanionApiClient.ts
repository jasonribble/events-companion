import { HealthController } from './controllers/HealthController.js';
import { ScheduleController } from './controllers/ScheduleController.js';

export class EventsCompanionApiClient {
  private readonly healthController: HealthController;
  private readonly scheduleController: ScheduleController;

  constructor(baseUrl: string) {
    this.healthController = new HealthController(baseUrl);
    this.scheduleController = new ScheduleController(baseUrl);
  }

  health(): HealthController {
    return this.healthController;
  }

  schedules(): ScheduleController {
    return this.scheduleController;
  }
}
