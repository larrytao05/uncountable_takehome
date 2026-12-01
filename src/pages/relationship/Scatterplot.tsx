import type { Experiment } from '../../data/experiments'
import { pearsonCorrelation } from './correlation'

type Props = {
  experiments: Experiment[]
  selectedId: string
  onSelect: (id: string) => void
}

const width = 680
const height = 370
const plot = { left: 56, right: 650, top: 45, bottom: 295 }

function getTicks(values: number[]) {
  const min = Math.min(...values)
  const max = Math.max(...values)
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

export default function Scatterplot({ experiments, selectedId, onSelect }: Props) {
  const points = experiments.map((experiment) => ({
    experiment,
    x: experiment.inputs['Silica Filler 2'],
    y: experiment.outputs['Tensile Strength'],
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
  const selected = points.find(({ experiment }) => experiment.id === selectedId)

  return (
    <section className="relationship-panel" aria-label="Experiment relationships">
      <div className="relationship-axes">
        <div><span>Horizontal axis</span><strong>Silica Filler 2</strong></div>
        <div><span>Vertical axis</span><strong>Tensile Strength</strong></div>
      </div>
      <p className="relationship-cue">Select a point to inspect its experiment</p>
      <svg className="relationship-chart" viewBox={`0 0 ${width} ${height}`} role="group" aria-label="Experiment scatterplot">
        <text x="15" y="22" className="chart-axis-title">Tensile Strength</text>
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
              onClick={() => onSelect(experiment.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onSelect(experiment.id)
                }
              }}
            ><title>{experiment.id}</title></circle>
          </g>
        })}
        <text x={(plot.left + plot.right) / 2} y="351" textAnchor="middle" className="chart-axis-title">Silica Filler 2</text>
      </svg>
      <div className="relationship-plot-footer">
        <span><span className="relationship-legend-dot">●</span> Experiment　<span className="relationship-legend-selected">◉</span> Selected</span>
        <span>Pearson r　<b>{correlation >= 0 ? '+' : ''}{correlation.toFixed(2)}</b></span>
      </div>
      {selected && <span className="relationship-sr-only" aria-live="polite">Selected {selected.experiment.id}</span>}
    </section>
  )
}
