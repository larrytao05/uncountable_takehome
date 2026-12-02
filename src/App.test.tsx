// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import App from './App'

afterEach(cleanup)

function renderPage(path: string) {
  return renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

it('opens the relationship explorer with its navigation link selected', () => {
  const html = renderPage('/')
  expect(html).toContain('aria-label="Experiment relationships"')
  expect(html).toContain('aria-current="page"')
})

it('keeps the plotted selection and inspector measurements in sync for pointer and keyboard activation', () => {
  render(<MemoryRouter initialEntries={['/']}><App /></MemoryRouter>)
  const inspector = screen.getByRole('complementary', { name: 'Selected experiment' })

  fireEvent.click(screen.getByRole('button', { name: '20170104_EXP_56' }))
  expect(within(inspector).getByText('20170104_EXP_56')).toBeTruthy()
  expect(within(inspector).getAllByText('30').length).toBeGreaterThan(0)
  expect(within(inspector).getAllByText('13.7').length).toBeGreaterThan(0)
  expect(screen.getByRole('button', { name: '20170104_EXP_56' }).getAttribute('aria-pressed')).toBe('true')

  fireEvent.keyDown(screen.getByRole('button', { name: '20170105_EXP_42' }), { key: 'Enter' })
  expect(within(inspector).getByText('20170105_EXP_42')).toBeTruthy()
  expect(within(inspector).getAllByText('13.9').length).toBeGreaterThan(0)
  expect(screen.getByRole('button', { name: '20170105_EXP_42' }).getAttribute('aria-pressed')).toBe('true')

  const nextPoint = screen.getByRole('button', { name: '20170104_EXP_56' })
  fireEvent.keyDown(nextPoint, { key: ' ' })
  expect(nextPoint.getAttribute('aria-pressed')).toBe('true')
  expect(within(inspector).getByText('20170104_EXP_56')).toBeTruthy()
})

it('selects a run from the lookup and keeps chart selection in sync', () => {
  render(<MemoryRouter initialEntries={['/']}><App /></MemoryRouter>)
  const lookup = screen.getByRole('combobox', { name: 'Find an experiment' })
  const inspector = screen.getByRole('complementary', { name: 'Selected experiment' })

  fireEvent.change(lookup, { target: { value: '20170104_EXP_56' } })
  expect(within(inspector).getByText('20170105_EXP_42')).toBeTruthy()
  fireEvent.keyDown(lookup, { key: 'Enter' })
  expect(screen.getByRole('button', { name: '20170104_EXP_56' }).getAttribute('aria-pressed')).toBe('true')
  expect(within(inspector).getAllByText('13.7').length).toBeGreaterThan(0)

  fireEvent.click(screen.getByRole('button', { name: '20170105_EXP_42' }))
  expect(within(inspector).getByText('20170105_EXP_42')).toBeTruthy()
})

it('offers a route home from an unknown page', () => {
  expect(renderPage('/missing')).toContain('<h1>Page Not Found</h1>')
})

it('clears an open overlap chooser when selecting via lookup or keyboard', () => {
  render(<MemoryRouter initialEntries={['/']}><App /></MemoryRouter>)
  fireEvent.change(screen.getByRole('combobox', { name: 'Horizontal axis' }), { target: { value: 'Oven Temperature' } })
  fireEvent.change(screen.getByRole('combobox', { name: 'Vertical axis' }), { target: { value: 'Silica Filler 2' } })

  fireEvent.click(screen.getByRole('button', { name: '20170117_EXP_74' }))
  expect(screen.getByRole('group', { name: 'Experiments at this point' })).toBeTruthy()

  const lookup = screen.getByRole('combobox', { name: 'Find an experiment' })
  fireEvent.change(lookup, { target: { value: '20170104_EXP_56' } })
  fireEvent.keyDown(lookup, { key: 'Enter' })
  expect(screen.queryByRole('group', { name: 'Experiments at this point' })).toBeNull()
  expect(within(screen.getByRole('complementary', { name: 'Selected experiment' })).getByText('20170104_EXP_56')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: '20170117_EXP_74' }))
  expect(screen.getByRole('group', { name: 'Experiments at this point' })).toBeTruthy()
  fireEvent.keyDown(screen.getByRole('button', { name: '20170104_EXP_46' }), { key: 'Enter' })
  expect(screen.queryByRole('group', { name: 'Experiments at this point' })).toBeNull()
  expect(within(screen.getByRole('complementary', { name: 'Selected experiment' })).getByText('20170104_EXP_46')).toBeTruthy()
})

it('restores explorer and compare selections from URL search parameters and ignores invalid params', () => {
  render(<MemoryRouter initialEntries={['/?run=20170104_EXP_56&x=Oven+Temperature&y=Cure+Time']}><App /></MemoryRouter>)
  expect(screen.getByRole('combobox', { name: 'Horizontal axis' }).getAttribute('value') ?? (screen.getByRole('combobox', { name: 'Horizontal axis' }) as HTMLSelectElement).value).toBe('Oven Temperature')
  expect((screen.getByRole('combobox', { name: 'Vertical axis' }) as HTMLSelectElement).value).toBe('Cure Time')
  expect(screen.getByRole('button', { name: '20170104_EXP_56' }).getAttribute('aria-pressed')).toBe('true')
  cleanup()

  render(<MemoryRouter initialEntries={['/?run=UNKNOWN&x=Bad&y=Bad']}><App /></MemoryRouter>)
  expect((screen.getByRole('combobox', { name: 'Horizontal axis' }) as HTMLSelectElement).value).toBe('Silica Filler 2')
  expect((screen.getByRole('combobox', { name: 'Vertical axis' }) as HTMLSelectElement).value).toBe('Tensile Strength')
  expect(screen.getByRole('button', { name: '20170105_EXP_42' }).getAttribute('aria-pressed')).toBe('true')
  cleanup()

  render(<MemoryRouter initialEntries={['/compare?first=20170112_EXP_14&second=20170112_EXP_60']}><App /></MemoryRouter>)
  expect((screen.getByLabelText('First run') as HTMLSelectElement).value).toBe('20170112_EXP_14')
  expect((screen.getByLabelText('Second run') as HTMLSelectElement).value).toBe('20170112_EXP_60')
  expect(screen.getByRole('row', { name: /Cure Time/ })).toBeTruthy()
})
