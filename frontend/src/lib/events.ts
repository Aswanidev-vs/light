import { Events } from '@wailsio/runtime'

// The runtime wraps an emitted payload as { data } when the backend sent it
// through the event bus, but passes it straight through in a few paths, so
// normalise both shapes in one place.
export function unwrapPayload(e: unknown): unknown {
  if (e && typeof e === 'object' && 'data' in e) {
    return (e as { data: unknown }).data
  }
  return e
}

/**
 * Subscribe to a backend event, normalizing the payload. Returns the
 * unsubscribe function from Events.On so a caller can tear the listener down.
 *
 * Pass the payload type (`listen<DeviceFoundPayload>('device-found', ...)`) or
 * annotate the handler parameter to keep it typed; an unannotated handler is
 * treated as `any`, as it always was.
 */
export function listen<T = any>(name: string, handler: (payload: T) => void): () => void {
  return Events.On(name, (e: unknown) => {
    handler(unwrapPayload(e) as T)
  })
}
