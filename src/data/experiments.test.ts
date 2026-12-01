import { expect, it } from 'vitest'
import source from '../../UncountableFrontEndDataset.json'
import { experiments, inputNames, outputNames } from './experiments'

it('preserves each source ID and its input and output measurements', () => {
  expect(experiments).toEqual(Object.entries(source).map(([id, values]) => ({ id, ...values })))
})

it('offers the input and output properties shared by every run', () => {
  for (const { inputs, outputs } of Object.values(source)) {
    expect(new Set(inputNames)).toEqual(new Set(Object.keys(inputs)))
    expect(new Set(outputNames)).toEqual(new Set(Object.keys(outputs)))
  }
})

it('preserves the measurements for 20170105_EXP_42', () => {
  const experiment = experiments.find(({ id }) => id === '20170105_EXP_42')

  expect(experiment?.inputs['Silica Filler 2']).toBe(0)
  expect(experiment?.outputs['Tensile Strength']).toBe(13.9)
})
