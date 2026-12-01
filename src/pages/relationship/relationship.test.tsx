// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it } from 'vitest'
import { experiments } from '../../data/experiments'
import RunInspector from './RunInspector'
import Scatterplot from './Scatterplot'
import { pearsonCorrelation } from './correlation'

afterEach(cleanup)

it('plots every experiment, starts with the requested run selected, and calculates the relationship', () => {
  const markup = renderToStaticMarkup(<Scatterplot experiments={experiments} selectedId="20170105_EXP_42" onSelect={() => {}} />)

  expect((markup.match(/role="button"/g) ?? [])).toHaveLength(25)
  expect(markup).toContain('aria-label="20170105_EXP_42" aria-pressed="true"')
  expect(markup).toContain('Pearson r　<b>+0.81</b>')
  expect(markup).toContain('Silica Filler 2')
  expect(markup).toContain('Tensile Strength')
})

it('updates all measurement rows from the selected experiment', () => {
  const selected = experiments.find(({ id }) => id === '20170104_EXP_56')!
  const markup = renderToStaticMarkup(<RunInspector experiment={selected} experimentIds={experiments.map(({ id }) => id)} onSelect={() => {}} />)

  expect(markup).toContain('20170104_EXP_56')
  expect(markup).toContain('Silica Filler 2</span><b>30</b>')
  expect(markup).toContain('Tensile Strength</span><b>13.7</b>')
  expect(markup).toContain('Oven Temperature</span><b>425</b>')
})

it('returns unavailable correlation for a constant coordinate', () => {
  expect(Number.isNaN(pearsonCorrelation([[2, 1], [2, 3]]))).toBe(true)
})

it('keeps constant axes plottable with unavailable correlation', () => {
  const constantExperiments = experiments.map((experiment) => ({
    ...experiment,
    inputs: { ...experiment.inputs, 'Silica Filler 2': 4 },
    outputs: { ...experiment.outputs, 'Tensile Strength': 10 },
  }))
  const markup = renderToStaticMarkup(<Scatterplot experiments={constantExperiments} selectedId="20170105_EXP_42" onSelect={() => {}} />)

  expect(markup).toContain('<option>Silica Filler 2</option>')
  expect(markup).toContain('<option>Cure Time</option>')
  expect(markup).not.toContain('NaN')
  expect(markup).toContain('Pearson r　<b>Unavailable</b>')
})

it('updates the displayed pair and preserves the selected run', () => {
  render(<Scatterplot experiments={experiments} selectedId="20170105_EXP_42" onSelect={() => {}} />)

  fireEvent.change(screen.getByRole('combobox', { name: 'Horizontal axis' }), { target: { value: 'Oven Temperature' } })
  fireEvent.change(screen.getByRole('combobox', { name: 'Vertical axis' }), { target: { value: 'Cure Time' } })

  expect(screen.getByLabelText('Selected point coordinates').textContent).toBe('Selected point: 350, 3.05')
  expect(screen.getByRole('button', { name: '20170105_EXP_42' }).getAttribute('aria-pressed')).toBe('true')
  expect(screen.getAllByText('Oven Temperature').length).toBeGreaterThan(0)
  expect(screen.getAllByText('Cure Time').length).toBeGreaterThan(0)
})

it('reports a perfect correlation when the same nonconstant property is selected twice', () => {
  render(<Scatterplot experiments={experiments} selectedId="20170105_EXP_42" onSelect={() => {}} />)

  fireEvent.change(screen.getByRole('combobox', { name: 'Horizontal axis' }), { target: { value: 'Oven Temperature' } })
  fireEvent.change(screen.getByRole('combobox', { name: 'Vertical axis' }), { target: { value: 'Oven Temperature' } })

  expect(screen.getByText('+1.00')).toBeTruthy()
  expect(screen.getByLabelText('Selected point coordinates').textContent).toBe('Selected point: 350, 350')
})
