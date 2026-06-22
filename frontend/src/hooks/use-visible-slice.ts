import { useState } from 'react'

export function useVisibleSlice<T>(items: T[], limit?: number) {
  const [showAll, setShowAll] = useState(false)

  if (limit === undefined) {
    return {
      visibleItems: items,
      showAll: true,
      setShowAll,
      hiddenCount: 0,
      hasHidden: false,
      canCollapse: false,
    }
  }

  const visibleItems = showAll ? items : items.slice(0, limit)
  const hiddenCount = Math.max(0, items.length - limit)

  return {
    visibleItems,
    showAll,
    setShowAll,
    hiddenCount,
    hasHidden: hiddenCount > 0 && !showAll,
    canCollapse: showAll && items.length > limit,
  }
}
