export function scrollElementIntoViewport(
  element: HTMLElement,
  behavior: ScrollBehavior = 'smooth',
) {
  const viewport = element.closest<HTMLElement>('[data-slot="scroll-area-viewport"]')

  if (!viewport) {
    element.scrollIntoView({ behavior, block: 'nearest' })
    return
  }

  const elementRect = element.getBoundingClientRect()
  const viewportRect = viewport.getBoundingClientRect()

  if (elementRect.bottom > viewportRect.bottom) {
    viewport.scrollTo({
      top: viewport.scrollTop + (elementRect.bottom - viewportRect.bottom) + 16,
      behavior,
    })
    return
  }

  if (elementRect.top < viewportRect.top) {
    viewport.scrollTo({
      top: viewport.scrollTop - (viewportRect.top - elementRect.top) - 16,
      behavior,
    })
  }
}

export function scrollContainerToEnd(
  containerSelector: string,
  behavior: ScrollBehavior = 'auto',
) {
  const viewport = document.querySelector<HTMLElement>(
    `${containerSelector} [data-slot="scroll-area-viewport"]`,
  )

  if (!viewport) {
    return
  }

  viewport.scrollTo({
    top: viewport.scrollHeight,
    behavior,
  })
}
