// Polyfill to expose the babel helper _wrapNativeSuper to global scope
// Some third-party modules reference the helper name directly; exposing it avoids ReferenceError at runtime.
// Dynamic import so this runs in the browser environment at runtime
import('@babel/runtime/helpers/esm/wrapNativeSuper')
  .then((mod) => {
    ;(globalThis as any)._wrapNativeSuper = mod.default || mod
  })
  .catch((e) => {
    // If import fails, swallow the error and log a warning so app doesn't crash
    // eslint-disable-next-line no-console
    console.warn('wrapNativeSuper polyfill failed to load', e)
  })
