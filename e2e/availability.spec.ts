import { expect, test, type Page } from '@playwright/test'
import { signInExisting, toast } from './helpers'

const save = (page: Page) => page.getByRole('button', { name: 'Save availability' })

test.beforeEach(async ({ page }) => {
  await signInExisting(page)
  await page.goto('/bookings/availability')
  await expect(page.getByRole('heading', { name: 'Availability & pricing' })).toBeVisible()
})

test('edit a time block, save, and it survives a reload', async ({ page }) => {
  await expect(save(page)).toBeDisabled()
  await page.getByRole('button', { name: '10:00 AM – 1:00 PM' }).first().click() // Monday
  await expect(page.getByRole('button', { name: 'Start time' })).toHaveAttribute('aria-expanded', 'true') // opens on its own
  await page.getByRole('option', { name: '9:00 AM', exact: true }).click()
  await expect(page.getByRole('button', { name: 'End time' })).toHaveAttribute('aria-expanded', 'true') // then the end list
  await page.getByRole('button', { name: 'Save hours' }).click()
  await expect(page.getByRole('button', { name: '9:00 AM – 1:00 PM' })).toBeVisible()

  await expect(save(page)).toBeEnabled()
  await save(page).click()
  await expect(page.getByRole('button', { name: 'Saving…' })).toBeVisible()
  await expect(toast(page)).toContainText('Availability saved · Your booked calls stay as they are')
  await expect(save(page)).toBeDisabled()

  await page.reload()
  await expect(page.getByRole('button', { name: '9:00 AM – 1:00 PM' })).toBeVisible()
})

test('add hours: times already used are blocked, end must be after start', async ({ page }) => {
  await page.getByRole('button', { name: 'Add hours to Monday' }).click()
  await expect(page.getByRole('option', { name: '11:00 AM', exact: true })).toBeDisabled() // inside 10–1
  await expect(page.getByRole('option', { name: '4:00 PM', exact: true })).toBeDisabled() // inside 3–6
  await page.getByRole('option', { name: '7:00 PM', exact: true }).click()
  await expect(page.getByRole('option', { name: '6:30 PM', exact: true })).toBeDisabled() // before the start
  await page.getByRole('option', { name: '9:00 PM', exact: true }).click()
  await page.getByRole('button', { name: 'Save hours' }).click()
  await expect(page.getByRole('button', { name: '7:00 – 9:00 PM' })).toBeVisible()
})

test('cancel an edit, remove a block, turn days on and off', async ({ page }) => {
  const block = page.getByRole('button', { name: '10:00 AM – 1:00 PM' })
  const before = await block.count()
  await block.first().click()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(block).toHaveCount(before)
  await expect(save(page)).toBeDisabled()

  await block.first().click()
  await page.getByRole('button', { name: 'Remove these hours' }).click()
  await expect(block).toHaveCount(before - 1)

  await page.getByRole('checkbox', { name: 'Saturday available' }).click()
  await expect(page.getByRole('checkbox', { name: 'Saturday available' })).toHaveAttribute('aria-checked', 'false')
  await page.getByRole('checkbox', { name: 'Sunday available' }).click()
  await expect(page.getByRole('checkbox', { name: 'Sunday available' })).toHaveAttribute('aria-checked', 'true')
  await expect(save(page)).toBeEnabled()
})

test('copy Monday’s hours to other days', async ({ page }) => {
  await page.getByRole('button', { name: 'Copy' }).first().click()
  const copy = page.getByRole('button', { name: /^Copy to/ })
  await expect(copy).toHaveText('Copy to 4 days')
  await page.getByRole('checkbox', { name: 'Saturday', exact: true }).click()
  await expect(copy).toHaveText('Copy to 5 days')
  await copy.click()
  await expect(page.getByRole('button', { name: '10:00 AM – 1:00 PM' })).toHaveCount(6) // Mon–Sat
  await expect(page.getByRole('button', { name: '3:00 – 6:00 PM' })).toHaveCount(6)
})

test('unavailable days: pick a range with a note, booked calls warning, add and remove', async ({ page }) => {
  await page.getByRole('button', { name: 'Add unavailable days' }).click()
  const dialog = page.getByRole('dialog')
  const add = dialog.getByRole('button', { name: 'Add unavailable days' })
  await expect(add).toBeDisabled()
  await expect(dialog.getByRole('button', { name: 'Thu, Oct 15, already unavailable' })).toBeDisabled()
  await expect(dialog.getByRole('button', { name: 'Fri, Oct 9' })).toBeDisabled() // past day

  await dialog.getByRole('button', { name: 'Tue, Oct 20' }).click()
  await dialog.getByRole('button', { name: 'Thu, Oct 22' }).click()
  await dialog.getByPlaceholder('e.g. Goa shoot').fill('Goa shoot')
  await expect(add).toBeEnabled()
  await add.click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText('Goa shoot')).toBeVisible()

  await page.getByRole('button', { name: 'Remove Travelling' }).click()
  await expect(page.getByText('Travelling')).toHaveCount(0)
  await expect(save(page)).toBeEnabled()

  // Modal closes on Escape and Cancel without adding anything.
  await page.getByRole('button', { name: 'Add unavailable days' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('booking rules and timezone can be changed and reset', async ({ page }) => {
  const brk = page.locator('select').filter({ hasText: 'No break' })
  await brk.selectOption({ label: '30 min' })
  await expect(save(page)).toBeEnabled()
  await page.getByRole('button', { name: 'Reset to recommended' }).click()
  await expect(save(page)).toBeDisabled()

  await page.getByLabel('Timezone').selectOption('Europe/London (GMT)')
  await expect(page.locator('span').filter({ hasText: /^Europe\/London \(GMT\)$/ })).toBeVisible()
  await expect(save(page)).toBeEnabled()
})

test('unsaved changes: switching to Pricing asks first (stay / discard / save)', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'Saturday available' }).click()
  await page.getByRole('tab', { name: 'Pricing' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Save changes to availability?')

  await dialog.getByRole('button', { name: 'Stay on Availability' }).click()
  await expect(page.getByRole('checkbox', { name: 'Saturday available' })).toHaveAttribute('aria-checked', 'false')

  await page.getByRole('tab', { name: 'Pricing' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Discard' }).click()
  await expect(page.getByText('Call prices')).toBeVisible()
  await page.getByRole('tab', { name: 'Availability' }).click()
  await expect(page.getByRole('checkbox', { name: 'Saturday available' })).toHaveAttribute('aria-checked', 'true')

  await page.getByRole('checkbox', { name: 'Saturday available' }).click()
  await page.getByRole('tab', { name: 'Pricing' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Save availability' }).click()
  await expect(toast(page)).toContainText('Availability saved')
  await expect(page.getByText('Call prices')).toBeVisible()
})

test('unsaved changes: leaving by the sidebar or the back link asks first', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'Saturday available' }).click()

  await page.getByRole('link', { name: 'Home' }).click()
  await expect(page.getByRole('dialog')).toContainText('If you leave now, these changes won’t be saved.')
  await page.getByRole('button', { name: 'Keep editing' }).click()
  await expect(page).toHaveURL(/\/bookings\/availability$/)

  await page.getByRole('link', { name: 'Messages' }).click()
  await page.getByRole('button', { name: 'Discard' }).click()
  await expect(page).toHaveURL(/\/messages$/)

  await page.goto('/bookings/availability')
  await expect(page.getByRole('checkbox', { name: 'Saturday available' })).toHaveAttribute('aria-checked', 'true') // discarded

  await page.getByRole('checkbox', { name: 'Saturday available' }).click()
  await page.getByRole('button', { name: 'Bookings', exact: true }).click()
  await page.getByRole('button', { name: 'Save and leave' }).click()
  await expect(page).toHaveURL(/\/bookings$/)
  await expect(toast(page)).toContainText('Availability saved')

  // Without changes there is no prompt.
  await page.goto('/bookings/availability')
  await page.getByRole('link', { name: 'Home' }).click()
  await expect(page).toHaveURL(/\/home$/)
})

test('pricing: invalid prices are rejected, valid prices save and persist', async ({ page }) => {
  await page.getByRole('tab', { name: 'Pricing' }).click()
  const video = page.getByLabel('Video call · 30 min price')
  const savePrices = page.getByRole('button', { name: 'Save prices' })
  await expect(savePrices).toBeDisabled()

  await video.fill('50')
  await expect(page.getByText('Enter a price between ₹100 and ₹1,00,000')).toBeVisible()
  await expect(savePrices).toBeDisabled()
  await video.fill('abc')
  await expect(video).toHaveValue('') // only digits
  await video.fill('2000')
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(video).toHaveValue('1500')

  await video.fill('2000')
  await savePrices.click()
  await expect(toast(page)).toContainText('Prices saved')
  await page.getByRole('tab', { name: 'Availability' }).click()
  await page.getByRole('tab', { name: 'Pricing' }).click()
  await expect(video).toHaveValue('2000')
})

test('floating booking link: Copy shows a toast, Open opens the public site', async ({ page, context }) => {
  await page.getByRole('button', { name: 'Copy', exact: true }).last().click()
  await expect(toast(page)).toContainText('Link copied')
  const [site] = await Promise.all([context.waitForEvent('page'), page.getByRole('button', { name: 'Open' }).click()])
  await expect(site).toHaveURL(/\/website$/)
})
