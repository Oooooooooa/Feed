import {createRoot} from 'react-dom/client'
import {MemoryRouter} from 'react-router-dom'
import './index.css'
import './kit/kit.css'
import {AppPage} from './app/AppPage'

const operations = document.querySelector<HTMLElement>('.home-operations')!
const settings = document.querySelectorAll<HTMLButtonElement>('button[data-account-layout]')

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
