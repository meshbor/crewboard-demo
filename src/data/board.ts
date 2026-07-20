export type ColumnId = 'inbox' | 'progress' | 'review' | 'done'

export type Card = {
  id: string
  title: string
  assignee: string
  slaMin: number
  column: ColumnId
  version: number
}

export type Presence = {
  id: string
  name: string
  color: string
}

export const COLUMNS: { id: ColumnId; title: string }[] = [
  { id: 'inbox', title: 'Входящие' },
  { id: 'progress', title: 'В работе' },
  { id: 'review', title: 'Проверка' },
  { id: 'done', title: 'Готово' },
]

const TITLES = [
  'Сверка реестра выплат',
  'Эскалация KYC',
  'Сбой пуша #4821',
  'Запрос лимита карты',
  'Инцидент notify-hub',
  'Онбординг партнёра',
  'Ревизия доступа',
  'Жалоба по комиссии',
  'Проверка SLA смены',
  'Догрузка справочника',
  'Ручная разблокировка',
  'Аудит сессий',
]

const PEOPLE = ['Ира', 'Макс', 'Оля', 'Тимур', 'Аня', 'Сергей']

export const PRESENCE_SEED: Presence[] = [
  { id: 'p1', name: 'Ира', color: '#C45C26' },
  { id: 'p2', name: 'Макс', color: '#2F6F6A' },
  { id: 'p3', name: 'Оля', color: '#8B5E3C' },
]

export function seedCards(): Card[] {
  return TITLES.map((title, i) => ({
    id: `c${i + 1}`,
    title,
    assignee: PEOPLE[i % PEOPLE.length],
    slaMin: 15 + (i % 6) * 10,
    column: COLUMNS[i % 4].id,
    version: 1,
  }))
}

export function moveCard(
  cards: Card[],
  id: string,
  column: ColumnId,
): Card[] {
  return cards.map((c) =>
    c.id === id ? { ...c, column, version: c.version + 1 } : c,
  )
}

/** Имитация «другого клиента» — редкий автоперенос */
export function remoteNudge(cards: Card[]): Card[] {
  const movable = cards.filter((c) => c.column !== 'done')
  if (!movable.length) return cards
  const target = movable[Math.floor(Math.random() * movable.length)]
  const idx = COLUMNS.findIndex((c) => c.id === target.column)
  const next = COLUMNS[Math.min(COLUMNS.length - 1, idx + 1)].id
  return moveCard(cards, target.id, next)
}
