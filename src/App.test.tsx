import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import App from './App'

function renderPage(path: string) {
  return renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

it('opens the relationship explorer with its navigation link selected', () => {
  const html = renderPage('/')
  expect(html).toContain('<h1>Relationship explorer</h1>')
  expect(html).toContain('aria-current="page"')
})

it('offers a route home from an unknown page', () => {
  expect(renderPage('/missing')).toContain('<h1>Page not found</h1>')
})
