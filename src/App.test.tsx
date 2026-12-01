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
  expect(within(inspector).getByText('30')).toBeTruthy()
  expect(within(inspector).getByText('13.7')).toBeTruthy()
  expect(screen.getByRole('button', { name: '20170104_EXP_56' }).getAttribute('aria-pressed')).toBe('true')

  fireEvent.keyDown(screen.getByRole('button', { name: '20170105_EXP_42' }), { key: 'Enter' })
  expect(within(inspector).getByText('20170105_EXP_42')).toBeTruthy()
  expect(within(inspector).getByText('13.9')).toBeTruthy()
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
  expect(within(inspector).getByText('13.7')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: '20170105_EXP_42' }))
  expect(within(inspector).getByText('20170105_EXP_42')).toBeTruthy()
})

it('offers a route home from an unknown page', () => {
  expect(renderPage('/missing')).toContain('<h1>Page Not Found</h1>')
})
