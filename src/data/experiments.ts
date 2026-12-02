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

export const experimentById = new Map(experiments.map((experiment) => [experiment.id, experiment]))

export function getExperimentValue(experiment: Experiment, name: string): number | undefined {
  return experiment.inputs[name] ?? experiment.outputs[name]
}

export const inputNames = Object.keys(experiments[0]?.inputs ?? {})
export const outputNames = Object.keys(experiments[0]?.outputs ?? {})
