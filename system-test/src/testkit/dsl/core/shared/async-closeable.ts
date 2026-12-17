/** Anything holding a resource that must be released, such as a driver. */
export interface AsyncCloseable {
  close(): Promise<void>;
}
