import { ChannelType } from '../../../channel/channel-type.js';
import type { AsyncCloseable } from '../../../driver/port/shared/async-closeable.js';
import type { ClockDriver } from '../../../driver/port/external/clock/clock-driver.js';

export type ChannelMode = 'dynamic' | 'static';

const STATIC_CHANNEL = ChannelType.API;

/**
 * System-agnostic scenario wiring: holds the active channel and the drivers for
 * the system under test plus its external systems. The concrete system driver
 * type is supplied by the caller, so this file stays free of any domain types.
 */
export class AppContext<TDriver extends AsyncCloseable = AsyncCloseable> {
  private readonly drivers = new Map<string, TDriver>();
  private readonly channelMode: ChannelMode;
  private readonly channel: string;
  private readonly driverFactory: (channel: string) => TDriver;
  private readonly healthCheck?: (driver: TDriver) => Promise<boolean>;
  readonly clockDriver: ClockDriver;

  constructor(opts: {
    channelMode: ChannelMode;
    channel: string;
    driverFactory: (channel: string) => TDriver;
    clockDriver: ClockDriver;
    healthCheck?: (driver: TDriver) => Promise<boolean>;
  }) {
    this.channelMode = opts.channelMode;
    this.channel = opts.channel;
    this.driverFactory = opts.driverFactory;
    this.clockDriver = opts.clockDriver;
    this.healthCheck = opts.healthCheck;
  }

  /** The system-under-test driver for the active channel (or the given one). */
  system(mode?: ChannelMode): TDriver {
    const resolvedMode = mode ?? this.channelMode;
    const channel = resolvedMode === 'static' ? STATIC_CHANNEL : this.channel;
    if (!this.drivers.has(channel)) {
      this.drivers.set(channel, this.driverFactory(channel));
    }
    return this.drivers.get(channel)!;
  }

  /** True when the system under test answers its health probe (if one was supplied). */
  async isSystemRunning(): Promise<boolean> {
    if (!this.healthCheck) {
      return true;
    }
    return this.healthCheck(this.system());
  }

  async closeAll(): Promise<void> {
    for (const driver of this.drivers.values()) {
      await driver.close();
    }
    await this.clockDriver.close();
  }
}
