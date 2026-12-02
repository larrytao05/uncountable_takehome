// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import { experiments } from '../../data/experiments'
import RelationshipExplorer from '../RelationshipExplorer'
import RunInspector from './RunInspector'
import Scatterplot from './Scatterplot'
import { pearsonCorrelation } from './correlation'

afterEach(cleanup)

const axes = { xAxis: 'Silica Filler 2', yAxis: 'Tensile Strength', onXAxis: () => {}, onYAxis: () => {} }

it('plots every experiment, starts with the requested run selected, and calculates the relationship', () => {
  const markup = renderToStaticMarkup(<Scatterplot {...axes} experiments={experiments} selectedId="20170105_EXP_42" onSelect={() => {}} />)

  expect((markup.match(/role="button"/g) ?? [])).toHaveLength(25)
  expect(markup).toContain('aria-label="20170105_EXP_42" aria-pressed="true"')
  expect(markup).toContain('Pearson r　<b>+0.81</b>')
  expect(markup).toContain('Silica Filler 2')
  expect(markup).toContain('Tensile Strength')
})

it('updates all measurement rows from the selected experiment', () => {
  const selected = experiments.find(({ id }) => id === '20170104_EXP_56')!
  const markup = renderToStaticMarkup(<MemoryRouter><RunInspector experiment={selected} experimentIds={experiments.map(({ id }) => id)} onSelect={() => {}} xAxis={axes.xAxis} yAxis={axes.yAxis} /></MemoryRouter>)

  expect(markup).toContain('20170104_EXP_56')
  expect(markup).toContain('Silica Filler 2</span><b>30</b>')
  expect(markup).toContain('Tensile Strength</span><b>13.7</b>')
  expect(markup).toContain('Oven Temperature</span><b>425</b>')
  expect(markup).toContain('Measured Outputs')
  expect(markup).toContain('Viscosity</span>')
  expect(markup).toContain('Recipe Inputs')
})

it('shows all five outputs and toggles zero-amount recipe inputs', () => {
  const selected = experiments.find(({ id }) => id === '20170105_EXP_42')!
  render(<MemoryRouter><RunInspector experiment={selected} experimentIds={experiments.map(({ id }) => id)} onSelect={() => {}} xAxis={axes.xAxis} yAxis={axes.yAxis} /></MemoryRouter>)

  const inspector = screen.getByRole('complementary', { name: 'Selected experiment' })
  const outputsHeading = screen.getByRole('heading', { name: 'Measured Outputs' })
  expect(outputsHeading).toBeTruthy()
  expect(inspector.textContent).toContain('Tensile Strength13.9')
  expect(inspector.textContent).toContain('Cure Time3.05')

  const summary = inspector.querySelector('summary')!
  fireEvent.click(summary)
  const inputsDetails = summary.closest('details')!
  expect(inputsDetails.textContent).toContain('Recipe Inputs (8 of 19)')
  expect(inputsDetails.textContent).not.toContain('Silica Filler 2')

  fireEvent.click(screen.getByRole('checkbox', { name: 'Show zero amounts' }))
  expect(inputsDetails.textContent).toContain('Recipe Inputs (19 of 19)')
  expect(inputsDetails.textContent).toContain('Silica Filler 20')
})

it('returns unavailable correlation for a constant coordinate', () => {
  expect(Number.isNaN(pearsonCorrelation([[2, 1], [2, 3]]))).toBe(true)
  expect(Number.isNaN(pearsonCorrelation([[0.1, 0], [0.1, 1], [0.1, 2]]))).toBe(true)
  expect(Number.isNaN(pearsonCorrelation([[0.1, 0.2], [0.1, 0.2], [0.1, 0.2]]))).toBe(true)
})

it('keeps constant axes plottable with unavailable correlation', () => {
  const constantExperiments = experiments.map((experiment) => ({
    ...experiment,
    inputs: { ...experiment.inputs, 'Silica Filler 2': 4 },
    outputs: { ...experiment.outputs, 'Tensile Strength': 10 },
  }))
  const markup = renderToStaticMarkup(<Scatterplot {...axes} experiments={constantExperiments} selectedId="20170105_EXP_42" onSelect={() => {}} />)

  expect(markup).toContain('<option>Silica Filler 2</option>')
  expect(markup).toContain('<option>Cure Time</option>')
  expect(markup).not.toContain('NaN')
  expect(markup).toContain('Pearson r　<b>Unavailable</b>')
})

it('updates the displayed pair and preserves the selected run', () => {
  render(<MemoryRouter><RelationshipExplorer /></MemoryRouter>)

  const pointCy = (id: string) => Number(screen.getByRole('button', { name: id }).querySelector('.chart-point')?.getAttribute('cy'))
  const pointCx = (id: string) => Number(screen.getByRole('button', { name: id }).querySelector('.chart-point')?.getAttribute('cx'))

  expect(pointCy('20170105_EXP_42')).toBeLessThan(pointCy('20170112_EXP_60'))
  expect(pointCx('20170105_EXP_42')).toBeLessThan(pointCx('20170104_EXP_56'))

  fireEvent.change(screen.getByRole('combobox', { name: 'Horizontal axis' }), { target: { value: 'Oven Temperature' } })
  fireEvent.change(screen.getByRole('combobox', { name: 'Vertical axis' }), { target: { value: 'Cure Time' } })

  expect(pointCy('20170112_EXP_60')).toBeLessThan(pointCy('20170105_EXP_42'))
  expect(pointCx('20170105_EXP_42')).toBeLessThan(pointCx('20170112_EXP_60'))
  expect(screen.getByRole('complementary').textContent).toContain('Oven Temperature350Cure Time3.05')
  expect(screen.getByRole('button', { name: '20170105_EXP_42' }).getAttribute('aria-pressed')).toBe('true')
  expect(screen.getAllByText('Oven Temperature').length).toBeGreaterThan(0)
  expect(screen.getAllByText('Cure Time').length).toBeGreaterThan(0)
})

it('reports a perfect correlation when the same nonconstant property is selected twice', () => {
  render(<MemoryRouter><RelationshipExplorer /></MemoryRouter>)

  fireEvent.change(screen.getByRole('combobox', { name: 'Horizontal axis' }), { target: { value: 'Oven Temperature' } })
  fireEvent.change(screen.getByRole('combobox', { name: 'Vertical axis' }), { target: { value: 'Oven Temperature' } })

  expect(screen.getByText('+1.00')).toBeTruthy()
  expect(screen.getByRole('complementary').textContent).toContain('Oven Temperature350')
})

it('preserves keyboard focus readout when the pointer leaves another point', () => {
  render(<MemoryRouter><RelationshipExplorer /></MemoryRouter>)

  const focused = screen.getByRole('button', { name: '20170117_EXP_91' })
  const hovered = screen.getByRole('button', { name: '20170117_EXP_74' })

  fireEvent.focus(focused)
  expect(screen.getByRole('status').textContent).toContain('20170117_EXP_91')

  fireEvent.mouseEnter(hovered)
  expect(screen.getByRole('status').textContent).toContain('20170117_EXP_74')

  fireEvent.mouseLeave(hovered)
  expect(screen.getByRole('status').textContent).toContain('20170117_EXP_91')
})

it('opens the chooser for visually overlapping runs and uses roving tabindex with arrow keys', () => {
  render(<MemoryRouter><RelationshipExplorer /></MemoryRouter>)

  const plotButtons = screen.getByRole('group', { name: 'Experiment scatterplot' }).querySelectorAll('[role="button"]')
  const tabStops = Array.from(plotButtons).filter((node) => node.getAttribute('tabindex') === '0')
  expect(tabStops).toHaveLength(1)
  expect(tabStops[0].getAttribute('aria-label')).toBe('20170105_EXP_42')

  const initialPoint = screen.getByRole('button', { name: '20170105_EXP_42' })
  initialPoint.focus()
  fireEvent.keyDown(initialPoint, { key: 'ArrowRight' })
  expect(document.activeElement?.getAttribute('aria-label')).toBeTruthy()
  expect(document.activeElement?.getAttribute('aria-label')).not.toBe('20170105_EXP_42')

  fireEvent.click(screen.getByRole('button', { name: '20170108_EXP_38' }))
  const choices = screen.getByRole('group', { name: 'Experiments at this point' })
  expect(choices.textContent).toContain('20170108_EXP_38')
  expect(choices.textContent).toContain('20170117_EXP_74')

  fireEvent.click(choices.querySelectorAll('button')[0])
  expect(screen.getByRole('complementary').textContent).toContain('20170108_EXP_38')
})
