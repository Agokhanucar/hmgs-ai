/**
 * Simulates a network call until the api-gateway endpoints exist.
 * Returns a deep copy so callers can't mutate the mock store by accident.
 */
export function mockResponse<T>(data: T, delayMs = 300): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), delayMs);
  });
}
