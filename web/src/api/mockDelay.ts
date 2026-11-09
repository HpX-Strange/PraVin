export function withMockDelay<T>(data: T, delayMs: number): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(data), delayMs)
  })
}
