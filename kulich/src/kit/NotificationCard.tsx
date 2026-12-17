import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react'
import type { CSSProperties, PointerEvent, ReactNode, RefObject } from 'react'
import eye from './notification-icons/eye-16.svg'
import { playCriticalAccent, type CriticalMotion } from './notificationCriticalMotion'
import './notification-card.css'

const notificationEasing = 'cubic-bezier(.2, 0, 0, 1)'
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const neutralTilt = 'perspective(1000px) rotateX(0deg) rotateY(0deg)'

function resetTilt(card: HTMLElement, surface: HTMLElement, tail: HTMLElement | null) {
  card.classList.remove('is-tilt-hover')
  surface.classList.remove('is-tilting')
  surface.style.setProperty('--card-tilt-rx', '0deg')
  surface.style.setProperty('--card-tilt-ry', '0deg')
  tail?.removeAttribute('style')
}

export function animateNotificationReflow(cards: Element[], updateLayout: () => void) {
  const first = new Map(cards.map((card) => [card, card.getBoundingClientRect()]))
  updateLayout()
  for (const [card, before] of first) {
    if (!card.isConnected) continue
    card.getAnimations().filter((animation) => animation.id === 'notification-reflow')
      .forEach((animation) => animation.cancel())
    const after = card.getBoundingClientRect()
    const x = before.left - after.left
    const y = before.top - after.top
    if (Math.abs(x) < .5 && Math.abs(y) < .5) continue
    const animation = card.animate([
      { transform: `translate(${x}px, ${y}px)` },
      { transform: 'translate(0, 0)' },
    ], { duration: reducedMotion.matches ? 1 : 420, easing: notificationEasing })
    animation.id = 'notification-reflow'
  }
}

export type NotificationCardProps = {
  caption: string
  title: string
  accessory?: ReactNode
  hover?: 'lift' | 'tilt'
  exit?: 'classic' | 'tilt'
  tiltDuration?: number
  exitDuration?: number
  loading?: boolean
  protected?: 'action' | 'alert'
  criticalMotion?: CriticalMotion
  criticalRun?: number
  bell?: RefObject<HTMLElement | null>
  foldRequested?: boolean
  onFold?: () => void
  onDismiss?: () => void
}

export function NotificationCard({
  caption,
  title,
  accessory,
  hover = 'lift',
  exit = 'classic',
  tiltDuration = 180,
  exitDuration = 360,
  loading = false,
  protected: protection,
  criticalMotion = 'tui-pop',
  criticalRun = 0,
  bell,
  foldRequested = false,
  onFold,
  onDismiss,
}: NotificationCardProps) {
  const card = useRef<HTMLElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const titleElement = useRef<HTMLParagraphElement>(null)
  const tail = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const element = titleElement.current!
    const measure = () => element.classList.toggle('is-fade-clipped', element.scrollHeight > 40.5)
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    void document.fonts.ready.then(measure)
    measure()
    return () => observer.disconnect()
  }, [title])

  useLayoutEffect(() => {
    const element = card.current!
    if (criticalRun && protection === 'alert') void playCriticalAccent(element, criticalMotion)
  }, [criticalRun, criticalMotion, protection])

  useLayoutEffect(() => {
    const element = card.current!
    if (!loading) return
    element.classList.add('is-ptr-resetting', 'is-ptr-refreshing')
    void element.offsetWidth
    element.classList.remove('is-ptr-resetting')
    return () => element.classList.remove('is-ptr-refreshing')
  }, [loading])

  useLayoutEffect(() => {
    const element = card.current!
    const plane = surface.current!
    const reset = () => resetTilt(element, plane, tail.current)
    reducedMotion.addEventListener('change', reset)
    reset()
    return () => reducedMotion.removeEventListener('change', reset)
  }, [hover, loading])

  function move(event: PointerEvent<HTMLElement>) {
    const element = event.currentTarget
    if (hover !== 'tilt' || event.pointerType !== 'mouse' || reducedMotion.matches ||
        loading || element.dataset.hiding === 'true') return

    const rect = element.getBoundingClientRect()
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    const plane = surface.current!
    element.classList.add('is-tilt-hover')
    plane.classList.add('is-tilting')
    plane.style.setProperty('--card-tilt-ry', `${((px - .5) * 12).toFixed(2)}deg`)
    plane.style.setProperty('--card-tilt-rx', `${((.5 - py) * 12).toFixed(2)}deg`)
    plane.style.setProperty('--card-tilt-gx', `${(px * 100).toFixed(1)}%`)
    plane.style.setProperty('--card-tilt-gy', `${(py * 100).toFixed(1)}%`)
    const x = Math.abs(px - .5) * 2
    const y = Math.abs(py - .5) * 2
    tail.current?.style.setProperty('--barbie-tail-stretch', (1 + x * .4 + y * .1).toFixed(2))
    tail.current?.style.setProperty('--barbie-tail-height', (1 + y * .05).toFixed(2))
    tail.current?.style.setProperty('--barbie-tail-skew', `${((py - .5) * 6).toFixed(1)}deg`)
  }

  async function dismiss() {
    const element = card.current!
    const plane = surface.current!
    if (!onDismiss || (protection && !bell) || element.dataset.hiding === 'true') return

    element.dataset.hiding = 'true'
    const rect = element.getBoundingClientRect()
    const start = getComputedStyle(plane).transform
    const target = bell?.current?.getBoundingClientRect()
    const duration = reducedMotion.matches ? 1 : exit === 'tilt' ? exitDuration : 220
    let animatedCard = element

    if (target) {
      tail.current?.removeAttribute('style')
      onFold?.()
    } else {
      animatedCard = element.cloneNode(true) as HTMLElement
      animatedCard.classList.add('notification-ghost')
      animatedCard.setAttribute('aria-hidden', 'true')
      animatedCard.inert = true
      Object.assign(animatedCard.style, {
        left: `${rect.left}px`, top: `${rect.top}px`,
        width: `${rect.width}px`, height: `${rect.height}px`, maxWidth: 'none',
      })
      document.body.appendChild(animatedCard)
    }

    const x = target ? target.left + target.width / 2 - rect.right : 0
    const y = target ? target.top + target.height / 2 - rect.top - rect.height / 2 : -34
    const frames: Keyframe[] = exit === 'tilt' ? [
      { opacity: 1, transform: 'perspective(1000px) translate3d(0, 0, 0) scale(1)', filter: 'blur(0)', offset: 0 },
      { opacity: .96, transform: `perspective(1000px) translate3d(${x * .2}px, ${target ? y * .2 : -8}px, 6px) scale(.98)`, filter: 'blur(0)', offset: .34 },
      { opacity: 0, transform: `perspective(1000px) translate3d(${x}px, ${y}px, -30px) scale(${target ? .18 : .82})`, filter: 'blur(4px)', offset: 1 },
    ] : [
      { opacity: 1, transform: 'translateY(0) scale(1)' },
      { opacity: 0, transform: target ? `translate3d(${x}px, ${y}px, 0) scale(.18)` : 'translateY(-6px) scale(.98)', filter: 'blur(4px)' },
    ]

    if (exit === 'tilt') {
      animatedCard.querySelector('.ux-notification-card-surface')?.animate(
        [{ transform: start === 'none' ? neutralTilt : start }, { transform: neutralTilt }],
        { duration: Math.round(duration * .52), easing: notificationEasing, fill: 'forwards' },
      )
    }

    const animation = animatedCard.animate(frames, { duration, easing: notificationEasing, fill: 'forwards' })
    if (!target) onDismiss()
    try {
      await animation.finished
      if (target && element.isConnected) onDismiss()
    } catch {
      // The demo may be reset while an exit is in progress.
    } finally {
      if (!target) animatedCard.remove()
    }
  }

  const foldAfterEntry = useEffectEvent(() => { void dismiss() })

  useEffect(() => {
    if (foldRequested) foldAfterEntry()
  }, [foldRequested])

  useEffect(() => {
    const element = card.current!
    const target = bell?.current?.getBoundingClientRect()
    if (!target) return
    const rect = element.getBoundingClientRect()
    const x = target.left + target.width / 2 - rect.right
    const y = target.top + target.height / 2 - rect.top - rect.height / 2
    const animation = element.animate([
      { opacity: 0, transform: `perspective(1000px) translate3d(${x}px, ${y}px, -30px) scale(.18)`, filter: 'blur(4px)', offset: 0 },
      { opacity: .96, transform: `perspective(1000px) translate3d(${x * .2}px, ${y * .2}px, 6px) scale(.98)`, filter: 'blur(0)', offset: .62 },
      { opacity: 1, transform: 'perspective(1000px) translate3d(0, 0, 0) scale(1)', filter: 'blur(0)', offset: 1 },
    ], { duration: reducedMotion.matches ? 1 : 420, easing: notificationEasing })

    let timer: number | undefined
    void animation.finished.then(() => {
      timer = window.setTimeout(foldAfterEntry, 5000)
    }, () => {})
    return () => {
      animation.cancel()
      window.clearTimeout(timer)
    }
  }, [bell])

  const style = {
    '--card-tilt-follow-duration': `${tiltDuration}ms`,
    '--card-tilt-return-duration': `${Math.max(480, Math.round(tiltDuration * 3))}ms`,
  } as CSSProperties

  return (
    <article ref={card} className={`ux-notification-card is-motion-ready${bell ? ' is-compact' : ''}`}
      data-card-hover={hover} style={style} aria-busy={loading}
      onPointerMove={move} onPointerLeave={(event) => resetTilt(event.currentTarget, surface.current!, tail.current)}>
      <div ref={surface} className="ux-notification-card-surface">
        <span className="notification-tilt-glare" aria-hidden="true" />
        <div className="ux-notification-card-content">
          {protection === 'alert' && <>
            <span className="critical-card-glow" aria-hidden="true" />
            <span className="critical-card-edge" aria-hidden="true" />
            <span className="critical-card-wave critical-card-wave-primary" aria-hidden="true" />
            <span className="critical-card-wave critical-card-wave-secondary" aria-hidden="true" />
          </>}
          <div className="notification-header">
            <div className="notification-copy">
              <p className="notification-caption">{caption}</p>
              <p ref={titleElement} className="notification-title">{title}</p>
            </div>
            {accessory}
          </div>
          {(!protection || bell) && onDismiss && (
            <div className="hide-anchor">
              <button className="hide-control" type="button" aria-label="Скрыть уведомление"
                disabled={loading} onClick={() => void dismiss()}>
                <img src={eye} className="eye" alt="" />
                <span className="label">Скрыть</span>
              </button>
            </div>
          )}
        </div>
        <div className="notification-skeleton" aria-hidden="true" />
        {bell && <span ref={tail} className="barbie-card-tail" aria-hidden="true" />}
      </div>
    </article>
  )
}
