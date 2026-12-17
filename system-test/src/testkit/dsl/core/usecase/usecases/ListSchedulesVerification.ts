import { expect } from '@playwright/test';
import { ResponseVerification } from '../../shared/response-verification.js';
import type { UseCaseContext } from '../../shared/use-case-context.js';
import type { ListSchedulesResponse } from '../../../../driver/port/dtos/ListSchedulesResponse.js';

interface ListedSchedule {
  scheduleId: string;
  name: string;
  sessions: unknown[];
}

export class ListSchedulesVerification extends ResponseVerification<ListSchedulesResponse> {
  constructor(response: ListSchedulesResponse, context: UseCaseContext) {
    super(response, context);
  }

  containsSchedule(aliasOrValue: string): this {
    const expected = this.getContext().getResultValue(aliasOrValue);
    expect(this.ids()).toContain(expected);
    return this;
  }

  containsNamedSchedule(name: string): this {
    const names = this.schedules().map((s) => s.name);
    expect(names).toContain(name);
    return this;
  }

  private schedules(): ListedSchedule[] {
    return JSON.parse(this.getResponse().schedulesJson) as ListedSchedule[];
  }

  private ids(): string[] {
    return this.schedules().map((s) => s.scheduleId);
  }
}
