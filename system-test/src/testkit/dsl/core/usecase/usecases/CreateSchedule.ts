import type { EventsCompanionDriver } from '../../../../driver/port/events-companion-driver.js';
import type { CreateScheduleResponse } from '../../../../driver/port/dtos/CreateScheduleResponse.js';
import type { CreateScheduleRequest } from '../../../../driver/port/dtos/CreateScheduleRequest.js';
import { UseCaseResult } from '../../shared/use-case-result.js';
import { CreateScheduleVerification } from './CreateScheduleVerification.js';
import type { UseCaseContext } from '../../shared/use-case-context.js';
import { BaseEventsCompanionUseCase } from './base/BaseEventsCompanionUseCase.js';

export class CreateSchedule extends BaseEventsCompanionUseCase<CreateScheduleResponse, CreateScheduleVerification> {
  private request: CreateScheduleRequest = { name: null, sessionsJson: null };

  constructor(driver: EventsCompanionDriver, context: UseCaseContext) {
    super(driver, context);
  }

  withName(name: string): this {
    this.request = { ...this.request, name };
    return this;
  }

  withSessions(sessions: unknown[]): this {
    this.request = { ...this.request, sessionsJson: JSON.stringify(sessions) };
    return this;
  }

  async execute(): Promise<UseCaseResult<CreateScheduleResponse, CreateScheduleVerification>> {
    const result = await this.driver.createSchedule(this.request);
    if (result.success) {
      this.context.setResultEntry('SCHEDULE_ID', result.value.scheduleId);
    }

    return new UseCaseResult(
      result,
      this.context,
      (response, ctx) => new CreateScheduleVerification(response, ctx),
    );
  }
}
