import type { EventsCompanionDriver } from '../../../../driver/port/events-companion-driver.js';
import type { ListSchedulesResponse } from '../../../../driver/port/dtos/ListSchedulesResponse.js';
import { UseCaseResult } from '../../shared/use-case-result.js';
import { ListSchedulesVerification } from './ListSchedulesVerification.js';
import type { UseCaseContext } from '../../shared/use-case-context.js';
import { BaseEventsCompanionUseCase } from './base/BaseEventsCompanionUseCase.js';

export class ListSchedules extends BaseEventsCompanionUseCase<ListSchedulesResponse, ListSchedulesVerification> {
  constructor(driver: EventsCompanionDriver, context: UseCaseContext) {
    super(driver, context);
  }

  async execute(): Promise<UseCaseResult<ListSchedulesResponse, ListSchedulesVerification>> {
    const result = await this.driver.listSchedules({});

    return new UseCaseResult(
      result,
      this.context,
      (response, ctx) => new ListSchedulesVerification(response, ctx),
    );
  }
}
