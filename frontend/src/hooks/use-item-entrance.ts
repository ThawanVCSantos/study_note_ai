import { useEffect, useRef, useState } from 'react'

const seenByScope = new Map<string, Set<string>>()

function getSeenSet(scope: string): Set<string> {
  const existing = seenByScope.get(scope)

  if (existing) {
    return existing
  }

  const created = new Set<string>()
  seenByScope.set(scope, created)
  return created
}

export function transferItemSeen(scope: string, fromId: string, toId: string) {
  const seen = getSeenSet(scope)

  if (seen.has(fromId)) {
    seen.add(toId)
  }
}

export function useItemEntrance(scope: string, ids: string[]) {
  const seen = getSeenSet(scope)
  const [enteringIds, setEnteringIds] = useState<Set<string>>(() => new Set())
  const idsKey = ids.join('|')
  const initializedScopeRef = useRef<string | null>(null)

  useEffect(() => {
    const scopeChanged = initializedScopeRef.current !== scope

    if (scopeChanged) {
      ids.forEach((id) => seen.add(id))
      initializedScopeRef.current = scope
      return
    }

    const newIds = ids.filter((id) => !seen.has(id))

    if (newIds.length === 0) {
      return
    }

    newIds.forEach((id) => seen.add(id))

    const frame = window.requestAnimationFrame(() => {
      setEnteringIds((current) => new Set([...current, ...newIds]))
    })

    const timeout = window.setTimeout(() => {
      setEnteringIds((current) => {
        const next = new Set(current)
        newIds.forEach((id) => next.delete(id))
        return next
      })
    }, 600)

    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timeout)
    }
  }, [idsKey, ids, scope, seen])

  return enteringIds
}
