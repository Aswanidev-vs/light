// Android-only helpers exposed by the native Wails JS bridge.
//
// Desktop builds have no `wails` object on window, so every Android-only call
// site (SAF folder copy, folder display name, Wi-Fi perf lock) checks this
// first instead of assuming the bridge exists.
export function isAndroid(): boolean {
  if (typeof window === 'undefined') return false
  return (window as any).wails?.platform?.() === 'android'
}
