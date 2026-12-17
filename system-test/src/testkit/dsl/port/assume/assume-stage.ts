import type { AssumeRunning } from './steps/assume-running.js';

export interface AssumeStage {
  system(): AssumeRunning;
  clock(): AssumeRunning;
}
