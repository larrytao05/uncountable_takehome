import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { experiments } from '../../data/experiments'
import RunInspector from './RunInspector'
import Scatterplot from './Scatterplot'
import { pearsonCorrelation } from './correlation'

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
