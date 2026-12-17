import type { Result } from '../../common/result.js';
import type { AsyncCloseable } from '../../dsl/core/shared/async-closeable.js';
import type { GoToEventsCompanionRequest } from './dtos/GoToEventsCompanionRequest.js';
import type { GoToEventsCompanionResponse } from './dtos/GoToEventsCompanionResponse.js';
import type { CreateScheduleRequest } from './dtos/CreateScheduleRequest.js';
import type { CreateScheduleResponse } from './dtos/CreateScheduleResponse.js';
import type { GetScheduleRequest } from './dtos/GetScheduleRequest.js';
import type { GetScheduleResponse } from './dtos/GetScheduleResponse.js';
import type { ListSchedulesRequest } from './dtos/ListSchedulesRequest.js';
import type { ListSchedulesResponse } from './dtos/ListSchedulesResponse.js';
import type { SystemError } from './dtos/errors/SystemError.js';

export interface EventsCompanionDriver extends AsyncCloseable {
  goToEventsCompanion(request: GoToEventsCompanionRequest): Promise<Result<GoToEventsCompanionResponse, SystemError>>;
  createSchedule(request: CreateScheduleRequest): Promise<Result<CreateScheduleResponse, SystemError>>;
  getSchedule(request: GetScheduleRequest): Promise<Result<GetScheduleResponse, SystemError>>;
  listSchedules(request: ListSchedulesRequest): Promise<Result<ListSchedulesResponse, SystemError>>;
}
