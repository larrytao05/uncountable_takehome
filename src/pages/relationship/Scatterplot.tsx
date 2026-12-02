import { useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { inputNames, outputNames, type Experiment } from '../../data/experiments'
import {
  buildPlotModel,
  CHART_HEIGHT,
  CHART_WIDTH,
  countOverlappingPoints,
  findNearbyPointIds,
  formatTick,
  HIT_RADIUS,
  PLOT_BOUNDS,
} from './plotGeometry'

type Props = {
  experiments: Experiment[]
  selectedId: string
  onSelect: (id: string) => void
  xAxis: string
  yAxis: string
  onXAxis: (axis: string) => void
  onYAxis: (axis: string) => void
}

function AxisSelect({ label, value, onChange }: { label: string; value: string; onChange: (axis: string) => void }) {
  return (
    <label>
      {label}
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        <optgroup label="Inputs">{inputNames.map((name) => <option key={name}>{name}</option>)}</optgroup>
        <optgroup label="Outputs">{outputNames.map((name) => <option key={name}>{name}</option>)}</optgroup>
      </select>
    </label>
  )
}

function OverlapChooser({ ids, onSelect, onClose }: { ids: string[]; onSelect: (id: string) => void; onClose: () => void }) {
  if (ids.length === 0) return null
  return (
    <div className="relationship-choices" role="group" aria-label="Experiments at this point">
      <span>Choose an experiment at this point:</span>
      {ids.map((id) => <button key={id} onClick={() => onSelect(id)}>{id}</button>)}
      <button onClick={onClose}>Close</button>
    </div>
  )
}

export default function Scatterplot({ experiments, selectedId, onSelect, xAxis, yAxis, onXAxis, onYAxis }: Props) {
  const axisKey = `${xAxis}\0${yAxis}`
  const selectionKey = `${selectedId}\0${axisKey}`
  const [hoverState, setHoverState] = useState<{ key: string; id: string } | null>(null)
  const [focusState, setFocusState] = useState<{ key: string; id: string } | null>(null)
  const [overlapChoices, setOverlapChoices] = useState<{ key: string; ids: string[] } | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const pointRefs = useRef(new Map<string, SVGGElement>())
  const isTouchRef = useRef(false)

  const hoveredId = hoverState?.key === axisKey ? hoverState.id : null
  const focusedId = focusState?.key === axisKey ? focusState.id : null
  const overlappingIds = overlapChoices?.key === selectionKey ? overlapChoices.ids : []
  const activeId = hoveredId ?? focusedId

  const { points, xTicks, yTicks, xPosition, yPosition, orderedIds, correlation } = buildPlotModel(experiments, xAxis, yAxis)
  const xStep = xTicks.length > 1 ? xTicks[1] - xTicks[0] : undefined
  const yStep = yTicks.length > 1 ? yTicks[1] - yTicks[0] : undefined

  const tabStopId = focusedId && points.some(({ experiment }) => experiment.id === focusedId)
    ? focusedId
    : points.some(({ experiment }) => experiment.id === selectedId)
      ? selectedId
      : points[0]?.experiment.id
  const active = points.find(({ experiment }) => experiment.id === activeId)
  const activeOverlapCount = active ? countOverlappingPoints(points, active) : 0
  const selected = points.find(({ experiment }) => experiment.id === selectedId)

  function commitSelection(id: string) {
    setOverlapChoices(null)
    if (isTouchRef.current) setHoverState(null)
    onSelect(id)
  }

  function handlePointActivation(event: MouseEvent<SVGElement>, fallbackPoint?: { cx: number; cy: number }) {
    const matches = findNearbyPointIds(points, svgRef.current, event.clientX, event.clientY, fallbackPoint)
    if (matches.length > 1) {
      if (isTouchRef.current) setHoverState(null)
      setOverlapChoices({ key: selectionKey, ids: matches })
    } else if (matches.length === 1) {
      commitSelection(matches[0])
    } else {
      setOverlapChoices(null)
    }
  }

  function handlePointKeyDown(event: KeyboardEvent<SVGGElement>, id: string) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      commitSelection(id)
      return
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      const index = orderedIds.indexOf(id)
      if (index === -1) return
      const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1
      const nextId = orderedIds[(index + delta + orderedIds.length) % orderedIds.length]
      setFocusState({ key: axisKey, id: nextId })
      pointRefs.current.get(nextId)?.focus()
    }
  }

  return (
    <section className="relationship-panel" aria-label="Experiment relationships">
      <div className="relationship-axes">
        <AxisSelect label="Horizontal axis" value={xAxis} onChange={(axis) => { setHoverState(null); setFocusState(null); onXAxis(axis) }} />
        <AxisSelect label="Vertical axis" value={yAxis} onChange={(axis) => { setHoverState(null); setFocusState(null); onYAxis(axis) }} />
      </div>
      <p className="relationship-cue">Select a point to inspect its experiment</p>
      <svg
        ref={svgRef}
        className="relationship-chart"
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        role="group"
        aria-label="Experiment scatterplot"
        onPointerDown={(event) => {
          isTouchRef.current = event.pointerType === 'touch'
        }}
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse') isTouchRef.current = false
        }}
        onClick={(event) => handlePointActivation(event)}
      >
        <text x="15" y="22" className="chart-axis-title">{yAxis}</text>
        {yTicks.map((tick) => {
          const y = yPosition(tick)
          return <g key={`y-${tick}`}><path d={`M${PLOT_BOUNDS.left} ${y}H${PLOT_BOUNDS.right}`} className="chart-grid" /><text x="40" y={y + 4} textAnchor="end" className="chart-tick">{formatTick(tick, yStep)}</text></g>
        })}
        {xTicks.map((tick) => {
          const x = xPosition(tick)
          return <text key={`x-${tick}`} x={x} y="319" textAnchor="middle" className="chart-tick">{formatTick(tick, xStep)}</text>
        })}
        {points.map(({ experiment, x, y, cx, cy }) => {
          const selectedPoint = experiment.id === selectedId
          return <g
            key={experiment.id}
            ref={(node) => {
              if (node) pointRefs.current.set(experiment.id, node)
              else pointRefs.current.delete(experiment.id)
            }}
            className="chart-point-group"
            role="button"
            tabIndex={experiment.id === tabStopId ? 0 : -1}
            aria-label={experiment.id}
            aria-pressed={selectedPoint}
            onMouseEnter={() => {
              if (!isTouchRef.current) setHoverState({ key: axisKey, id: experiment.id })
            }}
            onMouseLeave={() => setHoverState((current) => (current?.id === experiment.id ? null : current))}
            onFocus={() => setFocusState({ key: axisKey, id: experiment.id })}
            onBlur={() => setFocusState((current) => (current?.id === experiment.id ? null : current))}
            onClick={(event) => {
              event.stopPropagation()
              handlePointActivation(event, { cx, cy })
            }}
            onKeyDown={(event) => handlePointKeyDown(event, experiment.id)}
          >
            <circle cx={cx} cy={cy} r={HIT_RADIUS} className="chart-point-hit" />
            <circle cx={cx} cy={cy} r="5" className="chart-point" />
            <title>{`${experiment.id}: ${xAxis} ${x}, ${yAxis} ${y}`}</title>
          </g>
        })}
        {selected && (
          <g aria-hidden="true" className="chart-selected-overlay">
            <circle cx={selected.cx} cy={selected.cy} r="9" className="chart-selected-ring" />
            <circle cx={selected.cx} cy={selected.cy} r="5" className="chart-point chart-point-selected" />
          </g>
        )}
        <text x={(PLOT_BOUNDS.left + PLOT_BOUNDS.right) / 2} y="351" textAnchor="middle" className="chart-axis-title">{xAxis}</text>
      </svg>
      <p className="relationship-point-detail" role="status">
        {active && `${active.experiment.id} · ${xAxis}: ${active.x} · ${yAxis}: ${active.y}${activeOverlapCount > 1 ? ` · ${activeOverlapCount} overlapping points` : ''}`}
      </p>
      <OverlapChooser ids={overlappingIds} onSelect={commitSelection} onClose={() => setOverlapChoices(null)} />
      <div className="relationship-plot-footer">
        <span><span className="relationship-legend-dot">●</span> Experiment　<span className="relationship-legend-selected">◉</span> Selected</span>
        <span>Pearson r　<b>{Number.isFinite(correlation) ? `${correlation >= 0 ? '+' : ''}${correlation.toFixed(2)}` : 'Unavailable'}</b></span>
      </div>
      {selected && <span className="relationship-sr-only" aria-live="polite">Selected {selected.experiment.id}</span>}
    </section>
  )
}
