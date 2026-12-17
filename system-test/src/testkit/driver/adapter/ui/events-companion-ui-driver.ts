import type { Browser } from 'playwright';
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
import { EventsCompanionUiClient } from './client/EventsCompanionUiClient.js';

/**
 * UI channel driver. Only navigation is exercised through the browser; the
 * schedule use cases go through the API driver until the UI has screens for
 * them.
 */
export class EventsCompanionUiDriver implements EventsCompanionDriver {
  private readonly client: EventsCompanionUiClient;

  constructor(baseUrl: string, browser: Browser) {
    this.client = new EventsCompanionUiClient(baseUrl, browser);
  }

  async goToEventsCompanion(_request: GoToEventsCompanionRequest): Promise<Result<GoToEventsCompanionResponse, SystemError>> {
    const result = await this.client.openHomePage();
    if (result.success) return success({});
    return failure(result.error);
  }

  async createSchedule(_request: CreateScheduleRequest): Promise<Result<CreateScheduleResponse, SystemError>> {
    return this.notYetAvailable();
  }

  async getSchedule(_request: GetScheduleRequest): Promise<Result<GetScheduleResponse, SystemError>> {
    return this.notYetAvailable();
  }

  async listSchedules(_request: ListSchedulesRequest): Promise<Result<ListSchedulesResponse, SystemError>> {
    return this.notYetAvailable();
  }

  async close(): Promise<void> {
    await this.client.close();
  }

  private notYetAvailable<T>(): Result<T, SystemError> {
    return failure({
      message: 'This use case is not yet available through the UI channel',
      fieldErrors: [],
    });
  }
}
