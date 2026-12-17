import type { EventsCompanionDriver } from '../../../../../driver/port/events-companion-driver.js';
import type { UseCaseContext } from '../../../shared/use-case-context.js';
import { BaseUseCase } from '../../../shared/base-use-case.js';

export abstract class BaseEventsCompanionUseCase<TResponse, TVerification> extends BaseUseCase<
  EventsCompanionDriver,
  TResponse,
  TVerification
> {
  protected constructor(driver: EventsCompanionDriver, context: UseCaseContext) {
    super(driver, context);
  }
}
