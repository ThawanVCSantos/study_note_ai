import { useCallback, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

type PressableSurfaceProps = ComponentPropsWithoutRef<'div'> & {
  children: ReactNode
}

function spawnRippleAtSurface(clientX: number, clientY: number, surface: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const rect = surface.getBoundingClientRect()
  const { borderTopLeftRadius } = getComputedStyle(surface)
  const size = Math.max(rect.width, rect.height) * 2
  const x = clientX - rect.left
  const y = clientY - rect.top

  const host = document.createElement('div')
  host.className = 'pressable-ripple-host'
  host.style.left = `${rect.left}px`
  host.style.top = `${rect.top}px`
  host.style.width = `${rect.width}px`
  host.style.height = `${rect.height}px`
  host.style.borderRadius = borderTopLeftRadius

  const ripple = document.createElement('span')
  ripple.className = 'pressable-ripple'
  ripple.style.width = `${size}px`
  ripple.style.height = `${size}px`
  ripple.style.left = `${x}px`
  ripple.style.top = `${y}px`

  host.appendChild(ripple)
  document.body.appendChild(host)

  ripple.addEventListener('animationend', () => host.remove(), { once: true })
}

export function PressableSurface({
  children,
  className,
  onPointerDown,
  ...props
}: PressableSurfaceProps) {
  const surfaceRef = useRef<HTMLDivElement>(null)

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button === 0 && surfaceRef.current) {
        spawnRippleAtSurface(event.clientX, event.clientY, surfaceRef.current)
      }
      onPointerDown?.(event)
    },
    [onPointerDown],
  )

  return (
    <div
      ref={surfaceRef}
      className={cn('relative touch-manipulation', className)}
      onPointerDown={handlePointerDown}
      {...props}
    >
      {children}
    </div>
  )
}
