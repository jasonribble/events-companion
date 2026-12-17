import { envOrDefault } from './env';

const CLOCK_API_URL = () => envOrDefault('CLOCK_API_URL', 'http://localhost:9001/clock');
const EXTERNAL_SYSTEM_MODE = () => envOrDefault('EXTERNAL_SYSTEM_MODE', 'real');

/**
 * The system clock. In `real` mode this is the machine clock; in `stub` mode it
 * reads the Clock external system so tests can pin "now".
 */
export async function getCurrentTime(): Promise<Date> {
  const mode = EXTERNAL_SYSTEM_MODE();
  if (mode === 'real') {
    return new Date();
  }
  if (mode === 'stub') {
    return getStubTime();
  }
  throw new Error(`Unknown external system mode: ${mode}`);
}

async function getStubTime(): Promise<Date> {
  const response = await fetch(`${CLOCK_API_URL()}/api/time`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch current time: ${response.status}`);
  }
  const data = (await response.json()) as { time: string };
  return new Date(data.time);
}
