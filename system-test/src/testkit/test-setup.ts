import { loadConfiguration, type TestConfig } from '../../config/configuration-loader.js';
import { ScenarioDsl, AppContext } from './dsl/scenario-dsl.js';
import type { ChannelMode } from './dsl/scenario-dsl.js';
import { UseCaseContext } from './dsl/core/shared/use-case-context.js';
import { EventsCompanionApiDriver } from './driver/adapter/api/events-companion-api-driver.js';
import { EventsCompanionUiDriver } from './driver/adapter/ui/events-companion-ui-driver.js';
import { ClockRealDriver } from './driver/adapter/external/clock/clock-real-driver.js';
import { ClockStubDriver } from './driver/adapter/external/clock/clock-stub-driver.js';
import type { ClockDriver } from './driver/port/external/clock/clock-driver.js';
import type { EventsCompanionDriver } from './driver/port/events-companion-driver.js';
import type { Browser } from 'playwright';
import { ChannelType, type ChannelTypeValue } from './channel/channel-type.js';
import { envOrDefault, nonEmptyOr } from './common/fallback.js';

export type Channel = ChannelTypeValue;
export type { ChannelMode } from './dsl/scenario-dsl.js';
export type ExternalSystemMode = 'real' | 'stub';

export interface ScenarioOptions {
  channel?: Channel;
  channelMode?: ChannelMode;
  externalSystemMode?: ExternalSystemMode;
  browser?: Browser;
}

export function createScenario(options: ScenarioOptions = {}): ScenarioDsl {
  const mode = options.externalSystemMode ?? 'real';
  const config = loadConfiguration({ externalSystemMode: mode });

  const channelMode: ChannelMode = nonEmptyOr(options.channelMode, envOrDefault('CHANNEL_MODE', 'dynamic').toLowerCase() as ChannelMode);
  const channel = options.channel ?? ChannelType.API;

  const app = new AppContext<EventsCompanionDriver>({
    channelMode,
    channel,
    driverFactory: (ch) => createEventsCompanionDriverForChannel(config, ch as Channel, options),
    clockDriver: createClockDriver(config, mode),
    healthCheck: async (driver) => (await driver.goToEventsCompanion({})).success,
  });

  const useCaseContext = new UseCaseContext(mode);
  return new ScenarioDsl(app, useCaseContext);
}

function createEventsCompanionDriverForChannel(config: TestConfig, channel: Channel, options: ScenarioOptions) {
  if (channel === ChannelType.UI) {
    if (!options.browser) throw new Error('Browser is required for UI channel');
    return new EventsCompanionUiDriver(config.eventsCompanion.frontendUrl, options.browser);
  }
  return new EventsCompanionApiDriver(config.eventsCompanion.backendApiUrl);
}

function createClockDriver(config: TestConfig, mode: ExternalSystemMode): ClockDriver {
  if (mode === 'stub') return new ClockStubDriver(config.externalSystems.clock.url);
  return new ClockRealDriver();
}
