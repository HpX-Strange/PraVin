export function isMockFailureEnabled(): boolean {
  return new URLSearchParams(window.location.search).get('fail') === '1'
}

export function withMockDelay<T>(data: T, delayMs: number): Promise<T> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (isMockFailureEnabled()) {
        reject(new Error('Mock request failed because ?fail=1 is enabled.'))
        return
      }

      resolve(data)
    }, delayMs)
  })
}
