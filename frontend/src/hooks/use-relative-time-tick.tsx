import { useContext, useEffect, useState } from 'react'

import { RelativeTimeIntervalContext, type RelativeTimeInterval } from '@/contexts/relative-time-context.ts'

const INTERVALS_MS: Record<RelativeTimeInterval, number> = {
  fast: 1_000,
  medium: 5_000,
  slow: 60_000,
}

const listeners = new Set<() => void>()
let intervalId: number | undefined
let currentInterval: RelativeTimeInterval = 'medium'

function notifyListeners() {
  listeners.forEach((listener) => listener())
}

function restartInterval(interval: RelativeTimeInterval) {
  if (intervalId !== undefined) {
    window.clearInterval(intervalId)
    intervalId = undefined
  }

  currentInterval = interval
  intervalId = window.setInterval(notifyListeners, INTERVALS_MS[interval])
}

function ensureInterval(interval: RelativeTimeInterval) {
  if (intervalId === undefined) {
    restartInterval(interval)
    return
  }

  if (currentInterval !== interval) {
    restartInterval(interval)
  }
}

function clearIntervalIfIdle() {
  if (listeners.size === 0 && intervalId !== undefined) {
    window.clearInterval(intervalId)
    intervalId = undefined
  }
}

export function notifyRelativeTimeTick() {
  notifyListeners()
}

export function useRelativeTimeTick() {
  const interval = useContext(RelativeTimeIntervalContext)
  const [, setTick] = useState(0)

  useEffect(() => {
    const listener = () => setTick((current) => current + 1)

    listeners.add(listener)
    ensureInterval(interval)

    return () => {
      listeners.delete(listener)
      clearIntervalIfIdle()
    }
  }, [interval])
}
