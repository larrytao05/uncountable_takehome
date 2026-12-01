import source from '../../UncountableFrontEndDataset.json'

export type Experiment = {
  id: string
  inputs: Record<string, number>
  outputs: Record<string, number>
}

export const experiments: Experiment[] = Object.entries(source).map(([id, values]) => ({
  id,
  inputs: values.inputs,
  outputs: values.outputs,
}))

export const inputNames = Object.keys(experiments[0]?.inputs ?? {})
export const outputNames = Object.keys(experiments[0]?.outputs ?? {})
