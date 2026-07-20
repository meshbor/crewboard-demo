import { useEffect, useMemo, useState } from 'react'
import {
  COLUMNS,
  PRESENCE_SEED,
  moveCard,
  remoteNudge,
  seedCards,
  type Card,
  type ColumnId,
} from './data/board'
import { useTabPresence } from './hooks/useTabPresence'
import './App.css'

export default function App() {
  const [cards, setCards] = useState<Card[]>(() => seedCards())
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>('c1')
  const [simRemote, setSimRemote] = useState(true)
  const [toast, setToast] = useState<string | null>(null)
  const tabs = useTabPresence()

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return cards
    return cards.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.assignee.toLowerCase().includes(q),
    )
  }, [cards, query])

  const selected = cards.find((c) => c.id === selectedId) ?? null

  useEffect(() => {
    if (!simRemote) return
    const id = window.setInterval(() => {
      setCards((prev) => {
        const next = remoteNudge(prev)
        const changed = next.find((n) => {
          const before = prev.find((p) => p.id === n.id)
          return before && before.version !== n.version
        })
        if (changed) {
          setToast(`Realtime: «${changed.title}» → ${label(changed.column)}`)
        }
        return next
      })
    }, 7000)
    return () => window.clearInterval(id)
  }, [simRemote])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(t)
  }, [toast])

  function onMove(id: string, column: ColumnId) {
    setCards((prev) => moveCard(prev, id, column))
    setToast(`Optimistic move · v${(cards.find((c) => c.id === id)?.version ?? 0) + 1}`)
  }

  return (
    <div className="app">
      <header className="banner">
        <div className="brand">
          <span className="logo" aria-hidden />
          <div>
            <p className="product-name">CrewBoard</p>
            <p className="tagline">Демо итогового продукта · курс React Advanced</p>
          </div>
        </div>
        <p className="banner-note">
          Студенты соберут полную версию: realtime sync, optimistic + conflicts,
          Shared Worker / presence, фильтр в Worker, тесты.
        </p>
      </header>

      <div className="topbar">
        <div className="presence">
          <span className="label">Онлайн</span>
          <div className="avatars">
            {PRESENCE_SEED.map((p) => (
              <span
                key={p.id}
                className="avatar"
                style={{ background: p.color }}
                title={p.name}
              >
                {p.name.slice(0, 1)}
              </span>
            ))}
            <span className="tab-pill mono">{tabs} вкладки</span>
          </div>
        </div>

        <label className="search">
          <span className="label">Поиск</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="заявка или исполнитель"
          />
        </label>

        <label className="toggle">
          <input
            type="checkbox"
            checked={simRemote}
            onChange={(e) => setSimRemote(e.target.checked)}
          />
          Sim remote moves
        </label>
      </div>

      {toast && <div className="toast">{toast}</div>}

      <main className="board">
        {COLUMNS.map((col) => {
          const colCards = filtered.filter((c) => c.column === col.id)
          return (
            <section key={col.id} className="column">
              <header>
                <h2>{col.title}</h2>
                <span className="mono count">{colCards.length}</span>
              </header>
              <ul>
                {colCards.map((card) => (
                  <li
                    key={card.id}
                    className={card.id === selectedId ? 'card selected' : 'card'}
                  >
                    <button
                      type="button"
                      className="card-main"
                      onClick={() => setSelectedId(card.id)}
                    >
                      <span className="title">{card.title}</span>
                      <span className="meta">
                        <span>{card.assignee}</span>
                        <span className="mono">SLA {card.slaMin}м</span>
                      </span>
                    </button>
                    <div className="moves">
                      {COLUMNS.filter((c) => c.id !== card.column).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          className="move"
                          onClick={() => onMove(card.id, c.id)}
                        >
                          → {c.title}
                        </button>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </main>

      <aside className="rail">
        {!selected ? (
          <p className="muted">Выберите карточку</p>
        ) : (
          <>
            <p className="eyebrow">Заявка</p>
            <h3>{selected.title}</h3>
            <dl className="kv">
              <div>
                <dt>Исполнитель</dt>
                <dd>{selected.assignee}</dd>
              </div>
              <div>
                <dt>Колонка</dt>
                <dd>{label(selected.column)}</dd>
              </div>
              <div>
                <dt>SLA</dt>
                <dd className="mono">{selected.slaMin} мин</dd>
              </div>
              <div>
                <dt>Version</dt>
                <dd className="mono">v{selected.version}</dd>
              </div>
            </dl>
            <p className="hint">
              Version растёт при каждом move — в курсе на этом строится conflict
              strategy между клиентами.
            </p>
          </>
        )}
      </aside>
    </div>
  )
}

function label(id: ColumnId) {
  return COLUMNS.find((c) => c.id === id)?.title ?? id
}
