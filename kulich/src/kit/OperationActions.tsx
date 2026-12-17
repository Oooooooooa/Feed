import { useLayoutEffect, useRef, useState } from 'react'
import { asset } from '../paths'
import { Button } from './components'
import './operation-actions.css'

const actions = {
  payments: { label: 'Платежи и переводы', icon: 'payment.svg' },
  statements: { label: 'Выписки', icon: 'statement.svg' },
  details: { label: 'Реквизиты', icon: 'details.svg' },
  invoice: { label: 'Выставить счет', icon: 'invoice.svg' },
  contract: { label: 'Добавить контракт ВЭД', icon: 'contract.svg' },
  exchange: { label: 'Обмен валюты', icon: 'exchange.svg' },
  rent: { label: 'Аренда офиса', icon: 'rent.svg' },
} as const
export type OperationAction = keyof typeof actions
const actionKeys = Object.keys(actions) as OperationAction[]

function fitsInTwoRows(widths: number[], available: number, gap: number) {
  let rows = 1
  let remaining = available
  for (const width of widths) {
    if (remaining < width) {
      rows++
      remaining = available
    }
    remaining -= width + gap
  }
  return rows <= 2
}

export function OperationActions({ onAction }: { onAction: (action: OperationAction) => void }) {
  const groupRef = useRef<HTMLDivElement>(null)
  const [visibleCount, setVisibleCount] = useState(actionKeys.length)
  const [expanded, setExpanded] = useState(false)

  useLayoutEffect(() => {
    const group = groupRef.current
    if (!group) return
    const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>('[data-action]'))
    const toggle = group.querySelector<HTMLButtonElement>('.kit-operation-action-more')
    if (!toggle) return

    const measure = () => {
      const available = group.getBoundingClientRect().width
      const gap = parseFloat(getComputedStyle(group).columnGap)
      const widths = buttons.map((button) => button.getBoundingClientRect().width)
      const toggleWidth = toggle.getBoundingClientRect().width
      let count = widths.length
      if (!fitsInTwoRows(widths, available, gap)) {
        do {
          count--
        } while (count > 0 && !fitsInTwoRows([...widths.slice(0, count), toggleWidth], available, gap))
      }
      setVisibleCount(count)
    }

    const observer = new ResizeObserver(measure)
    for (const element of [group, ...buttons]) observer.observe(element)
    measure()
    return () => observer.disconnect()
  }, [])

  const hiddenCount = actionKeys.length - visibleCount

  return (
    <div ref={groupRef} className="kit-operation-actions" role="group" aria-label="Быстрые действия">
      {actionKeys.map((key, index) => {
        const { label, icon } = actions[key]
        return (
          <Button key={key} size="m" appearance="floating" className="kit-operation-action" data-action={key}
            data-overflow={(!expanded && index >= visibleCount) || undefined} onClick={() => onAction(key)}>
            <img src={asset('figma-operations/' + icon)} width={24} height={24} alt="" />
            <span>{label}</span>
          </Button>
        )
      })}
      <Button size="m" appearance="floating" className="kit-operation-action kit-operation-action-more"
        data-overflow={hiddenCount === 0 || undefined} aria-expanded={expanded}
        aria-label={expanded ? 'Свернуть быстрые действия' : `Другие действия: ${hiddenCount}`}
        onClick={() => setExpanded((current) => !current)}>
        {expanded ? '−' : `+${hiddenCount}`}
      </Button>
    </div>
  )
}
