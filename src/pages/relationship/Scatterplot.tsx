import { inputNames, outputNames, type Experiment } from '../../data/experiments'
import { pearsonCorrelation } from './correlation'
import { useState } from 'react'

type Props = {
  experiments: Experiment[]
  selectedId: string
  onSelect: (id: string) => void
  xAxis: string
  yAxis: string
  onXAxis: (axis: string) => void
  onYAxis: (axis: string) => void
}

const width = 680
const height = 370
const plot = { left: 56, right: 650, top: 45, bottom: 295 }

function getTicks(values: number[]) {
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (min === max) {
    const padding = Math.abs(min) * 0.05 || 1
    min -= padding
    max += padding
  }
  const roughStep = (max - min) / 4
  const magnitude = 10 ** Math.floor(Math.log10(roughStep || 1))
  const normalized = roughStep / magnitude
  const step = (normalized <= 1.5 ? 1 : normalized <= 3 ? 2 : normalized <= 7 ? 5 : 10) * magnitude
  const start = Math.floor(min / step) * step
  const end = Math.ceil(max / step) * step
  return Array.from({ length: Math.round((end - start) / step) + 1 }, (_, index) => start + index * step)
}

function formatTick(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

export default function Scatterplot({ experiments, selectedId, onSelect, xAxis, yAxis, onXAxis, onYAxis }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [choices, setChoices] = useState<string[]>([])
  const points = experiments.map((experiment) => ({
    experiment,
    x: experiment.inputs[xAxis] ?? experiment.outputs[xAxis],
    y: experiment.inputs[yAxis] ?? experiment.outputs[yAxis],
  }))
  const xTicks = getTicks(points.map(({ x }) => x))
  const yTicks = getTicks(points.map(({ y }) => y))
  const xMin = xTicks[0]
  const xMax = xTicks[xTicks.length - 1]
  const yMin = yTicks[0]
  const yMax = yTicks[yTicks.length - 1]
  const xPosition = (value: number) => plot.left + ((value - xMin) / (xMax - xMin)) * (plot.right - plot.left)
  const yPosition = (value: number) => plot.bottom - ((value - yMin) / (yMax - yMin)) * (plot.bottom - plot.top)
  const correlation = pearsonCorrelation(points.map(({ x, y }): [number, number] => [x, y]))
  const active = points.find(({ experiment }) => experiment.id === activeId)
  const selected = points.find(({ experiment }) => experiment.id === selectedId)

  return (
    <section className="relationship-panel" aria-label="Experiment relationships">
      <div className="relationship-axes">
        <label>Horizontal axis<select aria-label="Horizontal axis" value={xAxis} onChange={(event) => { onXAxis(event.target.value); setChoices([]); setActiveId(null) }}>
          <optgroup label="Inputs">{inputNames.map((name) => <option key={name}>{name}</option>)}</optgroup>
          <optgroup label="Outputs">{outputNames.map((name) => <option key={name}>{name}</option>)}</optgroup>
        </select></label>
        <label>Vertical axis<select aria-label="Vertical axis" value={yAxis} onChange={(event) => { onYAxis(event.target.value); setChoices([]); setActiveId(null) }}>
          <optgroup label="Inputs">{inputNames.map((name) => <option key={name}>{name}</option>)}</optgroup>
          <optgroup label="Outputs">{outputNames.map((name) => <option key={name}>{name}</option>)}</optgroup>
        </select></label>
      </div>
      <p className="relationship-cue">Select a point to inspect its experiment</p>
      <svg className="relationship-chart" viewBox={`0 0 ${width} ${height}`} role="group" aria-label="Experiment scatterplot">
        <text x="15" y="22" className="chart-axis-title">{yAxis}</text>
        {yTicks.map((tick) => {
          const y = yPosition(tick)
          return <g key={`y-${tick}`}><path d={`M${plot.left} ${y}H${plot.right}`} className="chart-grid" /><text x="40" y={y + 4} textAnchor="end" className="chart-tick">{formatTick(tick)}</text></g>
        })}
        {xTicks.map((tick) => {
          const x = xPosition(tick)
          return <text key={`x-${tick}`} x={x} y="319" textAnchor="middle" className="chart-tick">{formatTick(tick)}</text>
        })}
        {points.map(({ experiment, x, y }) => {
          const selectedPoint = experiment.id === selectedId
          return <g key={experiment.id}>
            {selectedPoint && <circle cx={xPosition(x)} cy={yPosition(y)} r="9" className="chart-selected-ring" aria-hidden="true" />}
            <circle
              cx={xPosition(x)} cy={yPosition(y)} r="5" className="chart-point"
              role="button" tabIndex={0} aria-label={experiment.id} aria-pressed={selectedPoint}
              onMouseEnter={() => setActiveId(experiment.id)} onMouseLeave={() => setActiveId(null)}
              onFocus={() => setActiveId(experiment.id)} onBlur={() => setActiveId(null)}
              onClick={() => {
                const matches = points.filter((point) => point.x === x && point.y === y).map((point) => point.experiment.id)
                if (matches.length > 1) setChoices(matches)
                else { setChoices([]); onSelect(experiment.id) }
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onSelect(experiment.id)
                }
              }}
            ><title>{`${experiment.id}: ${xAxis} ${x}, ${yAxis} ${y}`}</title></circle>
          </g>
        })}
        <text x={(plot.left + plot.right) / 2} y="351" textAnchor="middle" className="chart-axis-title">{xAxis}</text>
      </svg>
      <p className="relationship-point-detail" role="status">{active && `${active.experiment.id} · ${xAxis}: ${active.x} · ${yAxis}: ${active.y}`}</p>
      {choices.length > 0 && <div className="relationship-choices" role="group" aria-label="Experiments at this point">
        <span>Choose an experiment at this point:</span>
        {choices.map((id) => <button key={id} onClick={() => { onSelect(id); setChoices([]) }}>{id}</button>)}
        <button onClick={() => setChoices([])}>Close</button>
      </div>}
      <div className="relationship-plot-footer">
        <span><span className="relationship-legend-dot">●</span> Experiment　<span className="relationship-legend-selected">◉</span> Selected</span>
        <span>Pearson r　<b>{Number.isFinite(correlation) ? `${correlation >= 0 ? '+' : ''}${correlation.toFixed(2)}` : 'Unavailable'}</b></span>
      </div>
      {selected && <span className="relationship-sr-only" aria-live="polite">Selected {selected.experiment.id}</span>}
    </section>
  )
}
