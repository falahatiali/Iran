import { expect, hydrated, test } from './fixtures'

const ROUTES = ['/scripts', '/decisions', '/capitals', '/chapar'] as const

test('all 4 Wave 1 interactive pages render cleanly with zero horizontal overflow', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))

  for (const path of ROUTES) {
    await page.goto(path)
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0)
  }

  expect(errors).toEqual([])
})

test('/scripts: typing Persian text updates cuneiform, pahlavi and avestan live', async ({ page }) => {
  await page.goto('/scripts')
  await hydrated(page)

  const input = page.getByTestId('scripts-input')
  await expect(page.getByTestId('cuneiform-output')).toContainText('𐎠𐎼𐎹𐎠𐎴𐎠𐎶')

  await input.fill('کوروش')
  await expect(page.getByTestId('cuneiform-output')).toContainText('𐎤𐎢𐎽𐎢𐏁')

  await input.fill('آزادی')
  await expect(page.getByTestId('pahlavi-output')).not.toBeEmpty()
  await expect(page.getByTestId('avestan-output')).not.toBeEmpty()
})

test('/decisions: choosing a policy updates meters and reveals real history', async ({ page }) => {
  await page.goto('/decisions')
  await hydrated(page)

  await expect(page.getByTestId('meter-treasury')).toContainText('50')
  await page.getByTestId('decision-choice-0').click()
  await expect(page.getByTestId('decision-outcome')).toBeVisible()
  await expect(page.getByTestId('meter-treasury')).toContainText('64')
})

test('/capitals: stepping through capitals updates active capital and dynasty link', async ({ page }) => {
  await page.goto('/capitals')
  await hydrated(page)

  await expect(page.getByTestId('active-capital-name')).toContainText('شوش')
  await page.getByTestId('capitals-next-btn').click()
  await expect(page.getByTestId('active-capital-name')).toContainText('انشان')

  await page.getByTestId('capitals-slider').fill('15')
  await expect(page.getByTestId('active-capital-name')).toContainText('اصفهان')
})

test('/chapar: switching routes and modes updates travel duration and starts journey', async ({ page }) => {
  await page.goto('/chapar')
  await hydrated(page)

  const initialDuration = await page.getByTestId('chapar-duration').textContent()
  await page.getByTestId('chapar-mode-silk-caravan').click()
  const caravanDuration = await page.getByTestId('chapar-duration').textContent()
  expect(caravanDuration).not.toEqual(initialDuration)

  await page.getByTestId('chapar-route-desert-caravanserai').click()
  await page.getByTestId('chapar-start-btn').click()
  await expect(page.getByTestId('chapar-start-btn')).toContainText('توقف سفر')
})
