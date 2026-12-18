import { expect, test } from '@playwright/test'
import { signInExisting, signUpToDashboard } from './helpers'

const SIDEBAR = [
  { name: 'Home', url: /\/home$/, heading: /Good (morning|afternoon|evening), Aanya/ },
  { name: 'Bookings', url: /\/bookings$/, heading: 'Bookings' },
  { name: 'Messages', url: /\/messages$/, heading: 'Messages' },
  { name: 'Analytics', url: /\/analytics$/, heading: 'Analytics' },
  { name: 'Brands & Work', url: /\/brands$/, heading: 'Brands & Work' },
  { name: 'DM Automation', url: /\/dm-automation$/, heading: 'DM Automation' },
  { name: 'Scheduling Posts', url: /\/scheduling$/, heading: 'Scheduling Posts' },
  { name: 'Wallet & Earnings', url: /\/wallet$/, heading: 'Wallet & Earnings' },
  { name: 'Learn & Earn', url: /\/learn$/, heading: 'Learn & Earn' },
]

test.beforeEach(async ({ page }) => {
  await signInExisting(page)
})

test('every sidebar item opens its page and is marked as current', async ({ page }) => {
  for (const item of SIDEBAR) {
    const link = page.getByRole('link', { name: item.name })
    await link.click()
    await expect(page).toHaveURL(item.url)
    await expect(page.getByRole('heading', { level: 1, name: item.heading })).toBeVisible()
    await expect(link).toHaveAttribute('aria-current', 'page')
  }
  // Bookings stays highlighted on its Availability sub-page.
  await page.goto('/bookings/availability')
  await expect(page.getByRole('link', { name: 'Bookings' })).toHaveAttribute('aria-current', 'page')
})

test('browser back and forward work through the menu', async ({ page }) => {
  await page.getByRole('link', { name: 'Messages' }).click()
  await page.getByRole('link', { name: 'Wallet & Earnings' }).click()
  await page.goBack()
  await expect(page).toHaveURL(/\/messages$/)
  await page.goForward()
  await expect(page).toHaveURL(/\/wallet$/)
})

test('"Your website" card opens the public site, back returns to the dashboard', async ({ page }) => {
  await page.getByRole('button', { name: /creators\.app\/aanya/ }).click()
  await expect(page).toHaveURL(/\/website$/)
  await expect(page.getByRole('img', { name: 'creators.app/aanya' }).locator('svg')).toBeAttached()
  await page.getByRole('button', { name: 'Back to dashboard' }).click()
  await expect(page).toHaveURL(/\/bookings$/)
})

test('account menu: opens, closes on Escape / outside click, every item works', async ({ page }) => {
  const account = page.getByRole('button', { name: /Karina Dang/ })
  const menu = page.getByRole('menu', { name: 'Account' })

  await account.click()
  await expect(menu).toBeVisible()
  await expect(account).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)

  await account.click()
  await page.getByRole('heading', { name: 'Bookings' }).click()
  await expect(menu).toHaveCount(0)

  await account.click()
  await menu.getByRole('menuitem', { name: 'Availability settings' }).click()
  await expect(page).toHaveURL(/\/bookings\/availability$/)

  await account.click()
  await menu.getByRole('menuitem', { name: 'View your website' }).click()
  await expect(page).toHaveURL(/\/website$/)

  await page.getByRole('button', { name: 'Back to dashboard' }).click()
  await account.click()
  await menu.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/signin$/)
  await page.goto('/bookings')
  await expect(page).toHaveURL(/\/signin$/) // really signed out
})

test('a new creator sees their own name, initials and link in the sidebar', async ({ page }) => {
  await page.getByRole('button', { name: /Karina Dang/ }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await signUpToDashboard(page)
  await expect(page.getByRole('button', { name: /Meera Shah/ })).toContainText('MS')
  await expect(page.getByRole('button', { name: /creators\.app\/meerashah/ })).toBeVisible()
  await page.getByRole('link', { name: 'Home' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Meera')
})
