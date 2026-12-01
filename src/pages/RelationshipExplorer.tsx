import { useState } from 'react'
import { experiments } from '../data/experiments'
import RunInspector from './relationship/RunInspector'
import Scatterplot from './relationship/Scatterplot'
import './relationship/relationship.css'

const experimentIds = experiments.map(({ id }) => id)
const initialExperimentId = '20170105_EXP_42'

export default function RelationshipExplorer() {
  const [selectedId, setSelectedId] = useState(initialExperimentId)

  return (
    <div className="relationship-page">
      <h1>Relationships</h1>
      <div className="relationship-layout">
        <Scatterplot experiments={experiments} selectedId={selectedId} onSelect={setSelectedId} />
        <RunInspector
          experiment={experiments.find(({ id }) => id === selectedId)}
          experimentIds={experimentIds}
          onSelect={setSelectedId}
        />
      </div>
    </div>
  )
}
