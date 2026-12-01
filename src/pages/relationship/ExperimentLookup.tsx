import { useEffect, useId, useState, type KeyboardEvent } from 'react'

type Props = {
  experimentIds: string[]
  onSelect: (id: string) => void
}

const emptyDraft = { query: '', activeIndex: -1 }

export default function ExperimentLookup({ experimentIds, onSelect }: Props) {
  const inputId = useId()
  const listId = `${inputId}-matches`
  const [draft, setDraft] = useState<typeof emptyDraft | null>(null)
  const query = draft?.query ?? ''
  const search = query.trim().toUpperCase()
  const matches = experimentIds.filter((id) => id.toUpperCase().includes(search))
  const activeIndex = draft?.activeIndex ?? -1
  const showMatches = draft !== null && matches.length > 0
  const activeOptionId = matches[activeIndex] ? `${listId}-${activeIndex}` : undefined

  useEffect(() => {
    if (activeOptionId) {
      document.getElementById(activeOptionId)?.scrollIntoView({ block: 'nearest' })
    }
  }, [activeOptionId])

  function select(id: string) {
    onSelect(id)
    setDraft(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && draft) {
      event.preventDefault()
      setDraft(null)
    }
    if (event.key === 'Enter' && draft) {
      const id = matches[activeIndex] ?? (matches.length === 1 ? matches[0] : undefined)
      if (id) {
        event.preventDefault()
        select(id)
      }
    }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && matches.length) {
      event.preventDefault()
      const nextIndex = event.key === 'ArrowDown'
        ? Math.min(activeIndex + 1, matches.length - 1)
        : activeIndex < 0 ? matches.length - 1 : Math.max(activeIndex - 1, 0)
      setDraft({ query, activeIndex: nextIndex })
    }
  }

  return (
    <div className="relationship-lookup">
      <label htmlFor={inputId}>Find an experiment</label>
      <input
        id={inputId}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={showMatches}
        aria-activedescendant={activeOptionId}
        placeholder="Search by experiment ID"
        value={query}
        onFocus={() => setDraft(emptyDraft)}
        onClick={() => setDraft((current) => current ?? emptyDraft)}
        onChange={(event) => setDraft({ query: event.currentTarget.value, activeIndex: -1 })}
        onBlur={() => setDraft(null)}
        onKeyDown={handleKeyDown}
      />
      <ul id={listId} role="listbox" aria-label="Matching experiments" hidden={!showMatches}>
        {draft && matches.map((id, index) => (
          <li
            key={id}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === activeIndex}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => select(id)}
          >
            {id}
          </li>
        ))}
      </ul>
      {draft && matches.length === 0 && <p role="status">No matching experiments</p>}
    </div>
  )
}
