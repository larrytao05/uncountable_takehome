import experiments from '../../UncountableFrontEndDataset.json'

export default function RelationshipExplorer() {
  return (
    <>
      <h1>Relationship explorer</h1>
      <p>{Object.keys(experiments).length} experiments in the dataset</p>
    </>
  )
}
