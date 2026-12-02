import { useId, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { experimentById, experiments, inputNames, outputNames } from '../data/experiments'
import './relationship/relationship.css'

type MeasurementSeries = {
  id: string
  values: Record<string, number>
}

function difference(first: number, second: number) {
  const delta = Number((second - first).toPrecision(12))
  return `${delta > 0 ? '+' : ''}${delta}`
}

function Measurements({
  title,
  names,
  first,
  second,
  differencesOnly = false,
  emptyMessage,
  controls,
}: {
  title: string
  names: string[]
  first: MeasurementSeries
  second: MeasurementSeries
  differencesOnly?: boolean
  emptyMessage?: string
  controls?: ReactNode
}) {
  const headingId = useId()
  const visible = names.filter((name) => !differencesOnly || first.values[name] !== second.values[name])
  return <section aria-labelledby={headingId}><h2 id={headingId}>{title}</h2>
    {controls}
    <div className="compare-table-wrap"><table><caption>Difference = {second.id} − {first.id}</caption><thead><tr><th scope="col">Measurement</th><th scope="col">{first.id}</th><th scope="col">{second.id}</th><th scope="col">Difference</th></tr></thead>
      <tbody>{visible.map((name) => <tr key={name}><th scope="row">{name}</th><td>{first.values[name]}</td><td>{second.values[name]}</td><td>{difference(first.values[name], second.values[name])}</td></tr>)}</tbody></table></div>
    {visible.length === 0 && emptyMessage && <p>{emptyMessage}</p>}
  </section>
}

function RunPicker({ label, value, onChange, autoFocus }: { label: string; value: string; onChange: (id: string) => void; autoFocus?: boolean }) {
  return <label>{label}<select value={value} onChange={(event) => onChange(event.target.value)} autoFocus={autoFocus}>
    <option value="">Choose an experiment</option>
    {experiments.map(({ id }) => <option key={id} value={id}>{id}</option>)}
  </select></label>
}

export default function Compare() {
  const [params, setParams] = useSearchParams()
  const first = experimentById.get(params.get('first') ?? '')
  const second = experimentById.get(params.get('second') ?? '')
  const firstId = first?.id ?? ''
  const secondId = second?.id ?? ''
  const [differencesOnly, setDifferencesOnly] = useState(false)

  function updateRun(key: 'first' | 'second', value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set(key, value)
      else next.delete(key)
      return next
    }, { replace: true })
  }

  return <div className="relationship-page compare-page"><h1>Compare Experiments</h1>
    <div className="compare-pickers">
      <RunPicker label="First run" value={firstId} onChange={(value) => updateRun('first', value)} />
      <RunPicker label="Second run" value={secondId} onChange={(value) => updateRun('second', value)} autoFocus={Boolean(firstId && !secondId)} />
    </div>
    {first && second ? <>
      <Measurements
        title="Outputs"
        names={outputNames}
        first={{ id: first.id, values: first.outputs }}
        second={{ id: second.id, values: second.outputs }}
      />
      <Measurements
        title="Inputs"
        names={inputNames}
        first={{ id: first.id, values: first.inputs }}
        second={{ id: second.id, values: second.inputs }}
        differencesOnly={differencesOnly}
        emptyMessage="No differences in inputs."
        controls={<label className="compare-filter"><input type="checkbox" checked={differencesOnly} onChange={(event) => setDifferencesOnly(event.target.checked)} /> Show only differing inputs</label>}
      />
    </> : <p>Choose two experiments to compare their inputs and outputs.</p>}
  </div>
}
