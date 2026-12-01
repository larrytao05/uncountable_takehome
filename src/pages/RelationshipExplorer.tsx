import { useState } from 'react'
import { experiments } from '../data/experiments'
import RunInspector from './relationship/RunInspector'
import Scatterplot from './relationship/Scatterplot'
import './relationship/relationship.css'

const experimentIds = experiments.map(({ id }) => id)
const initialExperimentId = '20170105_EXP_42'

export default function RelationshipExplorer() {
  const [selectedId, setSelectedId] = useState(initialExperimentId)
  const [xAxis, setXAxis] = useState('Silica Filler 2')
  const [yAxis, setYAxis] = useState('Tensile Strength')

  return (
    <div className="relationship-page">
      <div className="relationship-layout">
        <Scatterplot experiments={experiments} selectedId={selectedId} onSelect={setSelectedId} xAxis={xAxis} yAxis={yAxis} onXAxis={setXAxis} onYAxis={setYAxis} />
        <RunInspector
          experiment={experiments.find(({ id }) => id === selectedId)}
          experimentIds={experimentIds}
          onSelect={setSelectedId}
          xAxis={xAxis}
          yAxis={yAxis}
        />
      </div>
    </div>
  )
}
