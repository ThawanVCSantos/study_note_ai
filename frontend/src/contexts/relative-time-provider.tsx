import type { ReactNode } from 'react'

import {
  RelativeTimeIntervalContext,
  type RelativeTimeInterval,
} from '@/contexts/relative-time-context.ts'

type RelativeTimeProviderProps = {
  interval?: RelativeTimeInterval
  children: ReactNode
}

export function RelativeTimeProvider({
  interval = 'medium',
  children,
}: RelativeTimeProviderProps) {
  return (
    <RelativeTimeIntervalContext.Provider value={interval}>
      {children}
    </RelativeTimeIntervalContext.Provider>
  )
}
