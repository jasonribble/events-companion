import { expect } from '@playwright/test';
import { ResponseVerification } from '../../shared/response-verification.js';
import type { UseCaseContext } from '../../shared/use-case-context.js';
import type { CreateScheduleResponse } from '../../../../driver/port/dtos/CreateScheduleResponse.js';

export class CreateScheduleVerification extends ResponseVerification<CreateScheduleResponse> {
  constructor(response: CreateScheduleResponse, context: UseCaseContext) {
    super(response, context);
  }

  hasAScheduleId(): this {
    expect(this.getResponse().scheduleId).toBeTruthy();
    return this;
  }

  hasName(name: string): this {
    expect(this.getResponse().name).toBe(name);
    return this;
  }

  hasSessions(sessions: unknown[]): this {
    expect(JSON.parse(this.getResponse().sessionsJson)).toEqual(sessions);
    return this;
  }
}
