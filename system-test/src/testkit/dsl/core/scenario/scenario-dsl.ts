import type { AppContext } from './app-context.js';
import { ScenarioContext } from './scenario-context.js';
import type { UseCaseContext } from '../shared/use-case-context.js';
import { AssumeStage } from './assume/assume-stage.js';
import { GivenStage } from './given/given-stage.js';
import { WhenStage } from './when/when-stage.js';
import type { EventsCompanionDriver } from '../../../driver/port/events-companion-driver.js';

/**
 * Generic Given/When/Then entry point. The steps themselves live in the domain
 * layer (`./usecase`), which sits behind the driver port and can be swapped or
 * removed without touching this file.
 */
export class ScenarioDsl {
  private readonly useCaseContext: UseCaseContext;
  private readonly ctx: ScenarioContext;
  private executed = false;

  constructor(
    private readonly app: AppContext<EventsCompanionDriver>,
    useCaseContext: UseCaseContext,
  ) {
    this.useCaseContext = useCaseContext;
    this.ctx = new ScenarioContext(() => this.markAsExecuted());
  }

  /** Shared across use cases so aliases like SCHEDULE_ID resolve later in a scenario. */
  get context(): UseCaseContext {
    return this.useCaseContext;
  }

  /** The wired app context, for use-case DSLs that sit outside this generic core. */
  appContext(): AppContext<EventsCompanionDriver> {
    return this.app;
  }

  assume(): AssumeStage<EventsCompanionDriver> {
    return new AssumeStage(this.app);
  }

  given(): GivenStage {
    this.ensureNotExecuted();
    return new GivenStage(this.app, this.ctx, this.useCaseContext);
  }

  when(): WhenStage {
    this.ensureNotExecuted();
    return new WhenStage(this.app, this.ctx, this.useCaseContext);
  }

  markAsExecuted(): void {
    this.executed = true;
  }

  async close(): Promise<void> {
    await this.app.closeAll();
  }

  private ensureNotExecuted(): void {
    if (this.executed) {
      throw new Error(
        'Scenario has already been executed. ' +
          'Each test method should contain only ONE scenario execution (Given-When-Then). ' +
          'Split multiple scenarios into separate test methods.',
      );
    }
  }
}
