import type { Experiment } from '../../data/experiments'
import ExperimentLookup from './ExperimentLookup'

type Props = { experiment: Experiment | undefined; experimentIds: string[]; onSelect: (id: string) => void }

function Measurement({ name, value }: { name: string; value: number | undefined }) {
  return <div className="relationship-row"><span>{name}</span><b>{value ?? '—'}</b></div>
}

export default function RunInspector({ experiment, experimentIds, onSelect }: Props) {
  if (!experiment) return null

  const inputEntries = Object.entries(experiment.inputs)
  const outputEntries = Object.entries(experiment.outputs)
  const horizontal = inputEntries.find(([name]) => name === 'Silica Filler 2')
  const vertical = outputEntries.find(([name]) => name === 'Tensile Strength')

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
        {horizontal && <Measurement name={horizontal[0]} value={horizontal[1]} />}
        {vertical && <Measurement name={vertical[0]} value={vertical[1]} />}
      </div>
      <h2 className="relationship-cap">Other measured outputs</h2>
      {outputEntries.filter(([name]) => name !== vertical?.[0]).map(([name, value]) => <Measurement key={name} name={name} value={value} />)}
      <h2 className="relationship-cap">Processing condition</h2>
      {inputEntries.filter(([name]) => name === 'Oven Temperature').map(([name, value]) => <Measurement key={name} name={name} value={value} />)}
    </aside>
  )
}
