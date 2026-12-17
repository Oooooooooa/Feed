import {createRoot} from 'react-dom/client'
import {MemoryRouter} from 'react-router-dom'
import './index.css'
import './kit/kit.css'
import {AppPage} from './app/AppPage'

const operations = document.querySelector<HTMLElement>('.home-operations')!
const settings = document.querySelectorAll<HTMLButtonElement>('button[data-account-layout]')

// Move the entire row together, including sort and filter controls.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let headingMotion: Animation | undefined
operations.addEventListener('beforetoggle', event => {
  const head = event.target
  if (!(head instanceof HTMLElement) || !head.matches('.payments-table-head')) return
  const row = head.querySelector<HTMLElement>('.payments-table-head-scroll')
  if (!row || reducedMotion.matches) return

  // A fast reversal should continue from the current offset.
  const offset = headingMotion?.playState === 'running'
    ? getComputedStyle(row).translate
    : head.matches(':popover-open') ? '0 -6px' : '0 6px'
  headingMotion?.cancel()
  headingMotion = row.animate([{translate: offset}, {translate: '0 0'}], {
    duration: 200,
    easing: 'cubic-bezier(.2, .75, .25, 1)',
  })
}, true)
reducedMotion.addEventListener('change', () => headingMotion?.cancel())

function feed() {
  return operations.dataset.operationsFeedVariant === 'current'
    ? 'variant-1' : 'variant-2'
}

function openLayout(layout: string) {
  const url = new URL('./desktop-20260521d.html', location.href)
  url.searchParams.set('layout', layout)
  if (layout === 'new') url.searchParams.set('feed', feed())
  location.assign(url)
}

for (const button of settings) {
  const layout = button.dataset.accountLayout!
  button.setAttribute('aria-pressed', String(layout === 'kulich'))
  if (layout !== 'kulich') button.onclick = () => openLayout(layout)
}

createRoot(document.getElementById('root')!).render(
  <MemoryRouter initialEntries={['/app/s01']}>
    <AppPage segment="s01" documentTitle="Главная · T-Бизнес" />
  </MemoryRouter>
)
