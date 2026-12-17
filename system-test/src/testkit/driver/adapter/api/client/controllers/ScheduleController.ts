import type { Result } from '../../../../../common/result.js';
import { success, failure } from '../../../../../common/result.js';
import type { SystemError } from '../../../../port/dtos/errors/SystemError.js';
import { JsonHttpClient } from '../../../shared/client/http/json-http-client.js';
import type { CreateScheduleRequest } from '../../../../port/dtos/CreateScheduleRequest.js';
import type { CreateScheduleResponse } from '../../../../port/dtos/CreateScheduleResponse.js';
import type { GetScheduleRequest } from '../../../../port/dtos/GetScheduleRequest.js';
import type { GetScheduleResponse } from '../../../../port/dtos/GetScheduleResponse.js';
import type { ListSchedulesResponse } from '../../../../port/dtos/ListSchedulesResponse.js';

export interface ProblemDetail {
  detail?: string;
  errors?: Array<{ field: string; message: string }>;
}

interface ApiSchedule {
  id: number;
  name: string;
  sessions: unknown[];
}

export class ScheduleController {
  private readonly http: JsonHttpClient<ProblemDetail>;

  constructor(baseUrl: string) {
    this.http = new JsonHttpClient<ProblemDetail>(baseUrl);
  }

  async createSchedule(request: CreateScheduleRequest): Promise<Result<CreateScheduleResponse, SystemError>> {
    const result = await this.http.post<ApiSchedule>('/api/schedules', {
      name: request.name,
      sessions: parseJson(request.sessionsJson),
    });
    if (!result.success) return failure(toSystemError(result.error));
    return success({
      scheduleId: String(result.value.id),
      name: result.value.name,
      sessionsJson: JSON.stringify(result.value.sessions),
    });
  }

  async getSchedule(request: GetScheduleRequest): Promise<Result<GetScheduleResponse, SystemError>> {
    const result = await this.http.get<ApiSchedule>(`/api/schedules/${request.scheduleId ?? ''}`);
    if (!result.success) return failure(toSystemError(result.error));
    return success({
      scheduleId: String(result.value.id),
      name: result.value.name,
      sessionsJson: JSON.stringify(result.value.sessions),
    });
  }

  async listSchedules(): Promise<Result<ListSchedulesResponse, SystemError>> {
    const result = await this.http.get<{ schedules: ApiSchedule[] }>('/api/schedules');
    if (!result.success) return failure(toSystemError(result.error));
    return success({
      schedulesJson: JSON.stringify(
        result.value.schedules.map((s) => ({ scheduleId: String(s.id), name: s.name, sessions: s.sessions })),
      ),
    });
  }
}

function parseJson(encoded: string | null): unknown[] {
  if (!encoded) return [];
  return JSON.parse(encoded) as unknown[];
}

export function toSystemError(problem: ProblemDetail | undefined): SystemError {
  const fieldErrors = (problem?.errors ?? []).map((e) => ({ field: e.field, message: e.message }));
  return {
    message: problem?.detail ?? 'Request failed',
    fieldErrors,
  };
}
