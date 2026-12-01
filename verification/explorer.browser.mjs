import { expect, test } from '@playwright/test'

const initialRun = '20170105_EXP_42'
const pickedRun = '20170104_EXP_56'

function point(page, id) {
  return page.getByRole('button', { name: id, exact: true })
}

function inspector(page) {
  return page.getByRole('complementary', { name: 'Selected experiment' })
}

async function openExplorer(page) {
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Experiment relationships' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Experiment scatterplot' }).getByRole('button')).toHaveCount(25)
  await expect(point(page, initialRun)).toHaveAttribute('aria-pressed', 'true')
}

async function capture(page, testInfo, name) {
  await page.screenshot({ path: testInfo.outputPath(`${name}.png`), fullPage: true })
}

async function selectionOffset(page) {
  const panel = inspector(page)
  const panelBox = await panel.boundingBox()
  const selectionBox = await panel.getByRole('group', { name: 'Current selection' }).boundingBox()
  return selectionBox.y - panelBox.y
}

async function expectResultsOverlay(page, closedOffset) {
  const lookupBox = await page.getByRole('combobox', { name: 'Find an experiment' }).boundingBox()
  const listBox = await page.getByRole('listbox', { name: 'Matching experiments' }).boundingBox()
  const selectionBox = await inspector(page).getByRole('group', { name: 'Current selection' }).boundingBox()
  expect(await selectionOffset(page)).toBeCloseTo(closedOffset)
  expect(listBox.y).toBeGreaterThanOrEqual(lookupBox.y + lookupBox.height)
  expect(listBox.y + listBox.height).toBeGreaterThan(selectionBox.y)
}

test('doctor opens a fresh explorer with the bundled experiments', async ({ page }) => {
  await openExplorer(page)
})

test('navigation recovers from an unknown page', async ({ page }, testInfo) => {
  await page.goto('/unknown')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.getByRole('link', { name: 'Return to explorer' }).click()
  await expect(page.getByRole('region', { name: 'Experiment relationships' })).toBeVisible()
  const nav = page.getByRole('navigation', { name: 'Views' })
  await nav.getByRole('link', { name: 'Relationships' }).click()
  await expect(nav.getByRole('link', { name: 'Relationships' })).toHaveAttribute('aria-current', 'page')
  await expect(point(page, initialRun)).toHaveAttribute('aria-pressed', 'true')
  await capture(page, testInfo, 'recovered-explorer')
})

test('plot selection follows clicks and keyboard activation', async ({ page }, testInfo) => {
  await openExplorer(page)
  await expect(page.getByText('+0.81', { exact: true })).toBeVisible()
  const other = point(page, pickedRun)
  await other.click()
  await expect(other).toHaveAttribute('aria-pressed', 'true')
  await expect(inspector(page).getByText('13.7', { exact: true })).toBeVisible()
  await point(page, initialRun).press('Enter')
  await expect(point(page, initialRun)).toHaveAttribute('aria-pressed', 'true')
  await expect(inspector(page).getByText('13.9', { exact: true })).toBeVisible()
  await other.press('Space')
  await expect(other).toHaveAttribute('aria-pressed', 'true')
  await expect(inspector(page).getByText(pickedRun, { exact: true })).toBeVisible()
  await capture(page, testInfo, 'point-selected')
})

test('axis selectors redraw the plot and preserve the selected experiment', async ({ page }, testInfo) => {
  await openExplorer(page)
  const horizontal = page.getByRole('combobox', { name: 'Horizontal axis' })
  const vertical = page.getByRole('combobox', { name: 'Vertical axis' })
  const coordinates = page.getByLabel('Selected point coordinates')
  const initialCoordinates = await coordinates.textContent()

  await horizontal.selectOption({ label: 'Oven Temperature' })
  await vertical.selectOption({ label: 'Cure Time' })

  await expect(point(page, initialRun)).toHaveAttribute('aria-pressed', 'true')
  const axisTitles = page.locator('.chart-axis-title')
  await expect(axisTitles.first()).toHaveText('Cure Time')
  await expect(axisTitles.last()).toHaveText('Oven Temperature')
  await expect(coordinates).toHaveText('Selected point: 350, 3.05')
  await expect(coordinates).not.toHaveText(initialCoordinates)
  await expect(inspector(page).getByText(initialRun, { exact: true })).toBeVisible()

  await horizontal.selectOption({ label: 'Silica Filler 2' })
  await vertical.selectOption({ label: 'Tensile Strength' })
  await expect(point(page, initialRun)).toHaveAttribute('aria-pressed', 'true')
  await expect(coordinates).toHaveText('Selected point: 0, 13.9')
  await capture(page, testInfo, 'axes-restored')
})

test('lookup clears abandoned text and keeps the selected run', async ({ page }, testInfo) => {
  await openExplorer(page)
  const lookup = page.getByRole('combobox', { name: 'Find an experiment' })
  await lookup.fill('EXP_56')
  await lookup.press('ControlOrMeta+A')
  await lookup.press('Backspace')
  await page.getByRole('region', { name: 'Experiment relationships' }).click()
  await expect(lookup).toHaveValue('')
  await expect(point(page, initialRun)).toHaveAttribute('aria-pressed', 'true')

  await lookup.fill('no-such-run')
  await expect(page.getByText('No matching experiments')).toBeVisible()
  await capture(page, testInfo, 'no-search-matches')
  await lookup.press('Tab')
  await expect(lookup).toHaveValue('')
  await expect(page.getByRole('listbox')).toBeHidden()
  await expect(inspector(page).getByText(initialRun, { exact: true })).toBeVisible()

  await lookup.fill('EXP_56')
  await lookup.press('ArrowDown')
  await lookup.press('Escape')
  await expect(lookup).toHaveValue('')
  await expect(page.getByRole('listbox')).toBeHidden()
  await expect(point(page, initialRun)).toHaveAttribute('aria-pressed', 'true')
})

test('lookup distinguishes repeated IDs and selects by keyboard or pointer', async ({ page }, testInfo) => {
  await openExplorer(page)
  const lookup = page.getByRole('combobox', { name: 'Find an experiment' })
  const closedOffset = await selectionOffset(page)
  await page.getByRole('group', { name: 'Experiment scatterplot' }).getByRole('button').last().focus()
  await page.keyboard.press('Tab')
  await expect(lookup).toBeFocused()
  await lookup.pressSequentially('exp_56')
  await expect(page.getByRole('option', { name: '20170102_EXP_56', exact: true })).toBeVisible()
  await expect(page.getByRole('option', { name: pickedRun, exact: true })).toBeVisible()
  await expect(point(page, initialRun)).toHaveAttribute('aria-pressed', 'true')

  await lookup.press('ArrowDown')
  await lookup.press('ArrowDown')
  await expect(page.getByRole('option', { name: pickedRun, exact: true })).toHaveAttribute('aria-selected', 'true')
  await expectResultsOverlay(page, closedOffset)
  await capture(page, testInfo, 'keyboard-search-results')
  await lookup.press('Enter')
  await expect(point(page, pickedRun)).toHaveAttribute('aria-pressed', 'true')
  await expect(inspector(page).getByText('13.7', { exact: true })).toBeVisible()
  await expect(lookup).toHaveValue('')
  await expect(page.getByRole('listbox')).toBeHidden()

  await lookup.fill(initialRun)
  await page.getByRole('option', { name: initialRun, exact: true }).click()
  await expect(point(page, initialRun)).toHaveAttribute('aria-pressed', 'true')
  await expect(inspector(page).getByText(initialRun, { exact: true })).toBeVisible()
  await lookup.fill('EXP_42')
  await point(page, pickedRun).click()
  await expect(lookup).toHaveValue('')
  await expect(inspector(page).getByText(pickedRun, { exact: true })).toBeVisible()
})

test.describe('phone viewport', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true })

  test('lookup results overlay the inspector without shifting it at phone width', async ({ page }, testInfo) => {
    await openExplorer(page)
    const lookup = page.getByRole('combobox', { name: 'Find an experiment' })
    const closedOffset = await selectionOffset(page)
    await lookup.tap()
    const list = page.getByRole('listbox', { name: 'Matching experiments' })
    await expect(list.getByRole('option')).toHaveCount(25)
    await expectResultsOverlay(page, closedOffset)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    await expect.poll(() => list.evaluate(node => node.scrollHeight > node.clientHeight)).toBe(true)
    await capture(page, testInfo, 'phone-open-search')
    await lookup.fill('EXP_56')
    await list.getByRole('option', { name: pickedRun, exact: true }).tap()
    await expect(point(page, pickedRun)).toHaveAttribute('aria-pressed', 'true')
  })
})
