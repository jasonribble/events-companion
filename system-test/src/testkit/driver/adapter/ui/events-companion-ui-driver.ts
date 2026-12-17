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
import type { SessionInput } from './client/pages/ScheduleCreatePage.js';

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

  async createSchedule(request: CreateScheduleRequest): Promise<Result<CreateScheduleResponse, SystemError>> {
    const sessions = parseSessions(request.sessionsJson);
    const created = await this.client.createSchedule(request.name ?? '', sessions);
    if (!created.success) return failure(created.error);

    const page = created.value;
    const outcome = await page.getResult();
    if (!outcome.success) return failure(outcome.error);

    const scheduleId = await page.createdScheduleId();
    if (!scheduleId) {
      return failure({ message: 'Schedule was created but no id was reported', fieldErrors: [] });
    }

    return success({
      scheduleId,
      name: request.name ?? '',
      sessionsJson: JSON.stringify(sessions),
    });
  }

  async getSchedule(request: GetScheduleRequest): Promise<Result<GetScheduleResponse, SystemError>> {
    const opened = await this.client.openScheduleDetailPage(request.scheduleId ?? '');
    if (!opened.success) return failure(opened.error);

    const page = opened.value;
    const outcome = await page.loaded();
    if (!outcome.success) return failure(outcome.error);

    return success({
      scheduleId: request.scheduleId ?? '',
      name: await page.name(),
      sessionsJson: JSON.stringify(await page.sessions()),
    });
  }

  async listSchedules(_request: ListSchedulesRequest): Promise<Result<ListSchedulesResponse, SystemError>> {
    const opened = await this.client.openScheduleListPage();
    if (!opened.success) return failure(opened.error);

    const page = opened.value;
    const outcome = await page.loaded();
    const empty = !outcome.success && outcome.error.message === 'No schedules, or events yet';
    if (!outcome.success && !empty) return failure(outcome.error);

    const schedules = empty ? [] : await page.listedSchedules();
    return success({ schedulesJson: JSON.stringify(schedules) });
  }

  async close(): Promise<void> {
    await this.client.close();
  }

  // Kept for use cases the UI does not serve yet.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private notYetAvailable<T>(): Result<T, SystemError> {
    return failure({
      message: 'This use case is not yet available through the UI channel',
      fieldErrors: [],
    });
  }
}

function parseSessions(encoded: string | null): SessionInput[] {
  if (!encoded) return [];
  return JSON.parse(encoded) as SessionInput[];
}
