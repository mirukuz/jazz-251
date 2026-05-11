import { useEffect, useRef, useState } from 'react'

interface UseTimerOptions {
  durationMs: number
  onExpire: () => void
  active: boolean
}

export function useTimer({ durationMs, onExpire, active }: UseTimerOptions) {
  const [progress, setProgress] = useState(1)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startRef = useRef<number>(0)
  const expiredRef = useRef(false)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  useEffect(() => {
    if (!active) {
      setProgress(1)
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    startRef.current = Date.now()
    expiredRef.current = false
    setProgress(1)

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startRef.current
      const remaining = Math.max(0, 1 - elapsed / durationMs)
      setProgress(remaining)
      if (remaining === 0 && !expiredRef.current) {
        expiredRef.current = true
        if (intervalRef.current) clearInterval(intervalRef.current)
        onExpireRef.current()
      }
    }, 50)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [active, durationMs])

  return { progress }
}
