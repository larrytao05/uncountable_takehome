import { experiments } from '../data/experiments'

export default function RelationshipExplorer() {
  return (
    <>
      <h1>Relationship explorer</h1>
      <p>{experiments.length} experiments in the dataset</p>
    </>
  )
}
