import { expect } from '@playwright/test';
import { ResponseVerification } from '../../shared/response-verification.js';
import type { UseCaseContext } from '../../shared/use-case-context.js';
import type { GetScheduleResponse } from '../../../../driver/port/dtos/GetScheduleResponse.js';

export class GetScheduleVerification extends ResponseVerification<GetScheduleResponse> {
  constructor(response: GetScheduleResponse, context: UseCaseContext) {
    super(response, context);
  }

  hasId(aliasOrValue: string): this {
    const expected = this.getContext().getResultValue(aliasOrValue);
    expect(this.getResponse().scheduleId).toBe(expected);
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
