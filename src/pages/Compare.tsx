import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { experiments, inputNames, outputNames, type Experiment } from '../data/experiments'
import './relationship/relationship.css'

function difference(first: number, second: number) {
  const delta = Number((second - first).toPrecision(12))
  return `${delta > 0 ? '+' : ''}${delta}`
}

function Measurements({ title, names, first, second, differencesOnly }: { title: string; names: string[]; first: Record<string, number>; second: Record<string, number>; differencesOnly: boolean }) {
  const visible = names.filter((name) => !differencesOnly || first[name] !== second[name])
  return <section><h2>{title}</h2>
    <div className="compare-table-wrap"><table><caption>Difference = second run − first run</caption><thead><tr><th scope="col">Measurement</th><th scope="col">First run</th><th scope="col">Second run</th><th scope="col">Difference</th></tr></thead>
      <tbody>{visible.map((name) => <tr key={name}><th scope="row">{name}</th><td>{first[name]}</td><td>{second[name]}</td><td>{difference(first[name], second[name])}</td></tr>)}</tbody></table></div>
    {visible.length === 0 && <p>No differences in inputs.</p>}
  </section>
}

function RunPicker({ label, value, onChange, autoFocus }: { label: string; value: string; onChange: (id: string) => void; autoFocus?: boolean }) {
  return <label>{label}<select value={value} onChange={(event) => onChange(event.target.value)} autoFocus={autoFocus}>
    <option value="">Choose an experiment</option>
    {experiments.map(({ id }) => <option key={id} value={id}>{id}</option>)}
  </select></label>
}

export default function Compare() {
  const [params] = useSearchParams()
  const initial = params.get('first') ?? ''
  const [firstId, setFirstId] = useState(experiments.some(({ id }) => id === initial) ? initial : '')
  const [secondId, setSecondId] = useState('')
  const [differencesOnly, setDifferencesOnly] = useState(false)
  const first: Experiment | undefined = experiments.find(({ id }) => id === firstId)
  const second: Experiment | undefined = experiments.find(({ id }) => id === secondId)

  return <div className="relationship-page compare-page"><h1>Compare Experiments</h1>
    <div className="compare-pickers">
      <RunPicker label="First run" value={firstId} onChange={setFirstId} />
      <RunPicker label="Second run" value={secondId} onChange={setSecondId} autoFocus={Boolean(firstId && initial)} />
    </div>
    {first && second ? <>
      <label className="compare-filter"><input type="checkbox" checked={differencesOnly} onChange={(event) => setDifferencesOnly(event.target.checked)} /> Show only differing inputs</label>
      <Measurements title="Inputs" names={inputNames} first={first.inputs} second={second.inputs} differencesOnly={differencesOnly} />
      <Measurements title="Outputs" names={outputNames} first={first.outputs} second={second.outputs} differencesOnly={false} />
    </> : <p>Choose two experiments to compare their inputs and outputs.</p>}
  </div>
}
