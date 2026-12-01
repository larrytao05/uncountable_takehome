import type { Experiment } from '../../data/experiments'
import { Link } from 'react-router-dom'
import ExperimentLookup from './ExperimentLookup'

type Props = { experiment: Experiment | undefined; experimentIds: string[]; onSelect: (id: string) => void; xAxis: string; yAxis: string }

function Measurement({ name, value }: { name: string; value: number | undefined }) {
  return <div className="relationship-row"><span>{name}</span><b>{value ?? '—'}</b></div>
}

export default function RunInspector({ experiment, experimentIds, onSelect, xAxis, yAxis }: Props) {
  if (!experiment) return null

  const inputEntries = Object.entries(experiment.inputs)
  const outputEntries = Object.entries(experiment.outputs)
  const value = (name: string) => experiment.inputs[name] ?? experiment.outputs[name]

  return (
    <aside className="relationship-inspector" aria-label="Selected experiment">
      <ExperimentLookup experimentIds={experimentIds} onSelect={onSelect} />
      <div className="relationship-selection" role="group" aria-label="Current selection" aria-live="polite">
        <span className="relationship-selection-label">Current selection</span>
        <div className="relationship-selection-id">
          <span className="relationship-selection-ring" aria-hidden="true" />
          <strong>{experiment.id}</strong>
        </div>
      </div>
      <div className="relationship-summary">
        <Measurement name={xAxis} value={value(xAxis)} />
        {yAxis !== xAxis && <Measurement name={yAxis} value={value(yAxis)} />}
      </div>
      <Link className="compare-link" to={`/compare?first=${encodeURIComponent(experiment.id)}`}>Compare with…</Link>
      <h2 className="relationship-cap">Other Measured Outputs</h2>
      {outputEntries.filter(([name]) => name !== xAxis && name !== yAxis).map(([name, value]) => <Measurement key={name} name={name} value={value} />)}
      {xAxis !== 'Oven Temperature' && yAxis !== 'Oven Temperature' && <>
        <h2 className="relationship-cap">Processing Condition</h2>
        {inputEntries.filter(([name]) => name === 'Oven Temperature').map(([name, value]) => <Measurement key={name} name={name} value={value} />)}
      </>}
    </aside>
  )
}
