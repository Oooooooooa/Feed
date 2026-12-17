import { useLayoutEffect, type RefObject } from 'react'

export function useColumnScroll(stageRef: RefObject<HTMLDivElement | null>, columnSelector = ':scope > *') {
  useLayoutEffect(() => {
    const stage = stageRef.current
    const scroller = stage?.closest<HTMLElement>('.app-main-scroll')
    if (!stage || !scroller) return

    const columns = Array.from(stage.querySelectorAll<HTMLElement>(columnSelector))
    const offsets = columns.map(() => 0)
    const beforeFirstPin = columns.map(() => true)
    let enabled = false
    let previousScroll = scroller.scrollTop
    let stageTop = 0
    let upper = 0
    let lower: number[] = []

    function updateScroll() {
      if (!stage || !scroller || !enabled) return
      const scroll = Math.max(0, scroller.scrollTop)
      const delta = scroll - previousScroll

      columns.forEach((column, index) => {
        if (scroll === 0) beforeFirstPin[index] = true
        // Let each column scroll naturally until it reaches its bottom pin.
        if (beforeFirstPin[index]) {
          offsets[index] = lower[index]
          if (scroll >= stageTop - lower[index]) beforeFirstPin[index] = false
        } else {
          offsets[index] = Math.min(upper, Math.max(lower[index], offsets[index] - delta))
        }
        column.style.top = `${offsets[index]}px`
      })
      previousScroll = scroll
    }

    function measure() {
      if (!stage || !scroller) return
      const wasEnabled = enabled
      enabled = stage.clientWidth > 960
      const viewportTop = scroller.getBoundingClientRect().top + scroller.clientTop
      stageTop = stage.getBoundingClientRect().top - viewportTop + scroller.scrollTop
      upper = Math.max(0, 104 - viewportTop)
      lower = columns.map((column) => Math.min(upper, scroller.clientHeight - 88 - column.offsetHeight))
      if (enabled !== wasEnabled) beforeFirstPin.fill(true)
      previousScroll = scroller.scrollTop
      columns.forEach((column) => {
        column.style.position = enabled ? 'sticky' : ''
        if (!enabled) column.style.top = ''
      })
      updateScroll()
    }

    const observer = new ResizeObserver(measure)
    for (const element of [scroller, stage, ...columns]) observer.observe(element)
    scroller.addEventListener('scroll', updateScroll, { passive: true })
    measure()

    return () => {
      observer.disconnect()
      scroller.removeEventListener('scroll', updateScroll)
      columns.forEach((column) => {
        column.style.position = ''
        column.style.top = ''
      })
    }
  }, [stageRef, columnSelector])
}
