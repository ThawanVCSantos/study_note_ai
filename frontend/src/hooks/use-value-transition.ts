import { useEffect, useRef, useState } from 'react'

export function useValueTransition<T>(value: T) {
  const previous = useRef(value)
  const isFirstRender = useRef(true)
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    if (isFirstRender.current) {
      previous.current = value
      isFirstRender.current = false
      return
    }

    if (previous.current === value) {
      return
    }

    previous.current = value

    const frame = window.requestAnimationFrame(() => {
      setIsTransitioning(true)
    })

    const timeout = window.setTimeout(() => setIsTransitioning(false), 600)

    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timeout)
    }
  }, [value])

  return isTransitioning
}
