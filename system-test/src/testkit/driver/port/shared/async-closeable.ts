/**
 * Anything holding a resource that must be released, such as a driver.
 *
 * Lives in the driver port's `shared` folder: the port root holds only driver
 * interfaces, and every other non-DTO type of the port goes here (like
 * `driver/adapter/shared` and `dsl/core/shared` in their layers).
 */
export interface AsyncCloseable {
  close(): Promise<void>;
}
