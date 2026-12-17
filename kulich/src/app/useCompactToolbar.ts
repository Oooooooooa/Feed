import { useEffect, type RefObject } from 'react'

export function useCompactToolbar(target: RefObject<HTMLElement | null>, onCompactChange: (visible: boolean) => void) {
  useEffect(() => {
    const element = target.current
    const scroller = element?.closest('.app-main-scroll')
    if (!element || !scroller) return

    const observer = new IntersectionObserver(([entry]) => {
      onCompactChange(Boolean(entry.rootBounds && entry.boundingClientRect.bottom <= entry.rootBounds.top))
    }, { root: scroller })

    observer.observe(element)
    return () => {
      observer.disconnect()
      onCompactChange(false)
    }
  }, [target, onCompactChange])
}
