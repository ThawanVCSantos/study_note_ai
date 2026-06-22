import { createContext } from 'react'

export type RelativeTimeInterval = 'fast' | 'medium' | 'slow'

export const RelativeTimeIntervalContext = createContext<RelativeTimeInterval>('medium')
