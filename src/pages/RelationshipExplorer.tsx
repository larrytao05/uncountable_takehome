import { useSearchParams } from 'react-router-dom'
import { experimentById, experiments, inputNames, outputNames } from '../data/experiments'
import RunInspector from './relationship/RunInspector'
import Scatterplot from './relationship/Scatterplot'
import './relationship/relationship.css'

const experimentIds = experiments.map(({ id }) => id)
const propertyNameSet = new Set([...inputNames, ...outputNames])
const initialExperimentId = experimentById.has('20170105_EXP_42') ? '20170105_EXP_42' : (experimentIds[0] ?? '')
const initialXAxis = propertyNameSet.has('Silica Filler 2') ? 'Silica Filler 2' : (inputNames[0] ?? outputNames[0] ?? '')
const initialYAxis = propertyNameSet.has('Tensile Strength') ? 'Tensile Strength' : (outputNames[0] ?? inputNames[0] ?? '')

export default function RelationshipExplorer() {
  const [searchParams, setSearchParams] = useSearchParams()

  const runParam = searchParams.get('run')
  const xParam = searchParams.get('x')
  const yParam = searchParams.get('y')
  const selectedId = runParam && experimentById.has(runParam) ? runParam : initialExperimentId
  const xAxis = xParam && propertyNameSet.has(xParam) ? xParam : initialXAxis
  const yAxis = yParam && propertyNameSet.has(yParam) ? yParam : initialYAxis

  function updateSearch(updates: { run?: string; x?: string; y?: string }) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (updates.run !== undefined) next.set('run', updates.run)
      if (updates.x !== undefined) next.set('x', updates.x)
      if (updates.y !== undefined) next.set('y', updates.y)
      return next
    }, { replace: true })
  }

  const selectRun = (run: string) => updateSearch({ run })

  return (
    <div className="relationship-page">
      <h1 className="relationship-sr-only">Relationships</h1>
      <div className="relationship-layout">
        <Scatterplot
          experiments={experiments}
          selectedId={selectedId}
          onSelect={selectRun}
          xAxis={xAxis}
          yAxis={yAxis}
          onXAxis={(x) => updateSearch({ x })}
          onYAxis={(y) => updateSearch({ y })}
        />
        <RunInspector
          experiment={experimentById.get(selectedId)}
          experimentIds={experimentIds}
          onSelect={selectRun}
          xAxis={xAxis}
          yAxis={yAxis}
        />
      </div>
    </div>
  )
}
