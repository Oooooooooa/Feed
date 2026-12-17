export const BASE_URL = import.meta.env.BASE_URL

export function asset(path: string) {
  return `${BASE_URL}${path.replace(/^\//, '')}`
}

export const APP_SEGMENTS = [
  { id: 's01', label: 'S-сегмент 01', title: 'Т-Банк Бизнес 01' },
  { id: 's02', label: 'S-сегмент 02', title: 'Т-Банк Бизнес 02' },
  { id: 'ml', label: 'M/L-сегменты', title: 'Т-Банк Бизнес' },
] as const

export type AppSegment = (typeof APP_SEGMENTS)[number]['id']
export const appPath = (segment: AppSegment) => `/app/${segment}`
export const appHref = (segment: AppSegment) => asset(appPath(segment))
