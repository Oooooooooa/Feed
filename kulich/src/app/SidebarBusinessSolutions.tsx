import { useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Cell, useSidebarLeft } from '../kit/components'
import { asset } from '../paths'
import './sidebar-business.css'

const solutions = [
  { label: 'Взять лизинг', icon: 'leasing' },
  { label: 'Выпустить КЭП', icon: 'signature', description: 'Квалифицированная электронная подпись нужна для подписания документов и отчётности от имени компании. Здесь можно узнать, как её выпустить.' },
  { label: 'Получить бонусы', icon: 'bonuses', description: 'Предложения партнёров для бизнеса: скидки и бонусы на сервисы компании.' },
]

export function SidebarBusinessSolutions({ onOpenLeasing }: { onOpenLeasing: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [info, setInfo] = useState<{ label: string; description: string }>()
  const sidebar = useSidebarLeft()
  const section = useRef<HTMLElement>(null)
  const navigationFrame = useRef(0)
  const [rail, setRail] = useState<HTMLElement | null>(null)
  const [showShortcut, setShowShortcut] = useState(false)

  useLayoutEffect(() => {
    const block = section.current
    const clip = block?.closest<HTMLElement>('.kit-sidebar-nav-clip')
    const root = block?.closest<HTMLElement>('.kit-sidebar-left')
    if (!block || !clip || !root) return
    setRail(root)
    const rows = Array.from(block.querySelectorAll('.kit-cell'))
    let frame = 0

    function measure() {
      if (!clip || !root) return
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight
      const bounds = clip.getBoundingClientRect()
      const railBounds = root.getBoundingClientRect()
      const top = Math.max(bounds.top, railBounds.top)
      const bottom = Math.min(bounds.bottom, railBounds.bottom)
      setShowShortcut(viewportHeight < 800 && rows.every((row) => {
        const rect = row.getBoundingClientRect()
        return rect.bottom <= top || rect.top >= bottom
      }))
    }

    function update() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }

    const resize = new ResizeObserver(update)
    for (const element of [root, clip, block]) resize.observe(element)
    clip.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.visualViewport?.addEventListener('resize', update)
    measure()

    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(navigationFrame.current)
      resize.disconnect()
      clip.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.visualViewport?.removeEventListener('resize', update)
    }
  }, [])

  function showSolutions() {
    sidebar?.openFlyout()
    const block = section.current
    const clip = block?.closest<HTMLElement>('.kit-sidebar-nav-clip')
    if (!block || !clip) return
    cancelAnimationFrame(navigationFrame.current)
    navigationFrame.current = requestAnimationFrame(() => {
      const top = clip.scrollTop + block.getBoundingClientRect().top - clip.getBoundingClientRect().top - 8
      const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
      clip.scrollTo({ top, behavior: reduceMotion ? 'instant' : 'smooth' })
    })
  }

  return (
    <>
      <section ref={section} className="sidebar-business" aria-label="Решения для бизнеса">
        <h2>Решения для бизнеса</h2>
        <div className="sidebar-business-list">
          {solutions.map(({ label, icon, description }) => (
            <Cell key={icon} title={label} onClick={() => {
              if (description) {
                setInfo({ label, description })
                dialog.current?.showModal()
              } else {
                onOpenLeasing()
              }
            }}
              avatar={<img className="sidebar-business-avatar" src={asset(`sidebar-business/${icon}.svg`)} alt="" width={40} height={40} />} />
          ))}
        </div>
      </section>
      <dialog ref={dialog} className="accounts-directory-dialog" aria-labelledby={title}>
        <form method="dialog">
          <h2 id={title}>{info?.label}</h2>
          <p>{info?.description}</p>
          <footer><button>Закрыть</button></footer>
        </form>
      </dialog>
      {rail && createPortal(
        <div className="sidebar-business-shortcut" data-visible={showShortcut} inert={!showShortcut}>
          <button type="button" aria-label="Перейти к решениям для бизнеса" onClick={showSolutions}>
            <span className="sidebar-business-stack" aria-hidden="true">
              <span><img src={asset('sidebar-business/leasing.svg')} width={24} height={24} alt="" /></span>
              <span>+2</span>
            </span>
            <span className="sidebar-business-shortcut-label">Решения для бизнеса</span>
          </button>
        </div>, rail,
      )}
    </>
  )
}
