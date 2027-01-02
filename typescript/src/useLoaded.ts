import { useEffect, useState } from 'react'

/** Load something when a screen opens, and again if `key` changes. */
export function useLoaded<T>(key: string, load: () => Promise<T>) {
  const [result, setResult] = useState<{ key: string; value?: T }>()
  const [attempt, setAttempt] = useState(1)

  useEffect(() => {
    let current = true
    load().then(
      (value) => current && setResult({ key, value }),
      () => current && setResult({ key }),
    )
    return () => {
      current = false
    }
    // `load` is a new function on every render, so `key` decides instead.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  const finished = result?.key === key
  return {
    /** Undefined until it has loaded. */
    value: finished ? result.value : undefined,
    failed: finished && !('value' in result),
    setValue: (value: T) => setResult({ key, value }),
    retry: () => {
      setResult(undefined)
      setAttempt(attempt + 1)
    },
  }
}
