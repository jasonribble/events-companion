import type { Result } from '../../../common/result.js';
import { success, failure } from '../../../common/result.js';
import type { GoToEventsCompanionRequest } from '../../port/dtos/GoToEventsCompanionRequest.js';
import type { GoToEventsCompanionResponse } from '../../port/dtos/GoToEventsCompanionResponse.js';
import type { CreateScheduleRequest } from '../../port/dtos/CreateScheduleRequest.js';
import type { CreateScheduleResponse } from '../../port/dtos/CreateScheduleResponse.js';
import type { GetScheduleRequest } from '../../port/dtos/GetScheduleRequest.js';
import type { GetScheduleResponse } from '../../port/dtos/GetScheduleResponse.js';
import type { ListSchedulesRequest } from '../../port/dtos/ListSchedulesRequest.js';
import type { ListSchedulesResponse } from '../../port/dtos/ListSchedulesResponse.js';
import type { SystemError } from '../../port/dtos/errors/SystemError.js';
import type { EventsCompanionDriver } from '../../port/events-companion-driver.js';
import { EventsCompanionApiClient } from './client/EventsCompanionApiClient.js';

export class EventsCompanionApiDriver implements EventsCompanionDriver {
  private readonly client: EventsCompanionApiClient;

  constructor(baseUrl: string) {
    this.client = new EventsCompanionApiClient(baseUrl);
  }

  async goToEventsCompanion(_request: GoToEventsCompanionRequest): Promise<Result<GoToEventsCompanionResponse, SystemError>> {
    const result = await this.client.health().checkHealth();
    if (result.success) return success({});
    return failure(result.error);
  }

  async createSchedule(request: CreateScheduleRequest): Promise<Result<CreateScheduleResponse, SystemError>> {
    return this.client.schedules().createSchedule(request);
  }

  async getSchedule(request: GetScheduleRequest): Promise<Result<GetScheduleResponse, SystemError>> {
    return this.client.schedules().getSchedule(request);
  }

  async listSchedules(_request: ListSchedulesRequest): Promise<Result<ListSchedulesResponse, SystemError>> {
    return this.client.schedules().listSchedules();
  }

  async close(): Promise<void> {
    // HTTP driver holds no long-lived connection.
  }
}
