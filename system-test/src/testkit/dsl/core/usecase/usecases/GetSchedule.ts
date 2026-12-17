import type { EventsCompanionDriver } from '../../../../driver/port/events-companion-driver.js';
import type { GetScheduleResponse } from '../../../../driver/port/dtos/GetScheduleResponse.js';
import type { GetScheduleRequest } from '../../../../driver/port/dtos/GetScheduleRequest.js';
import { UseCaseResult } from '../../shared/use-case-result.js';
import { GetScheduleVerification } from './GetScheduleVerification.js';
import type { UseCaseContext } from '../../shared/use-case-context.js';
import { BaseEventsCompanionUseCase } from './base/BaseEventsCompanionUseCase.js';

export class GetSchedule extends BaseEventsCompanionUseCase<GetScheduleResponse, GetScheduleVerification> {
  private request: GetScheduleRequest = { scheduleId: null };

  constructor(driver: EventsCompanionDriver, context: UseCaseContext) {
    super(driver, context);
  }

  withId(scheduleId: string): this {
    this.request = { scheduleId };
    return this;
  }

  async execute(): Promise<UseCaseResult<GetScheduleResponse, GetScheduleVerification>> {
    const resolved = {
      scheduleId: this.context.getResultValue(this.request.scheduleId) ?? null,
    };
    const result = await this.driver.getSchedule(resolved);

    return new UseCaseResult(
      result,
      this.context,
      (response, ctx) => new GetScheduleVerification(response, ctx),
    );
  }
}
