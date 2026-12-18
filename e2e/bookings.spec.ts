import { expect, test, type Page } from '@playwright/test'
import { signInExisting, signUpToDashboard, toast } from './helpers'

const requestCard = (page: Page, name: string) => page.getByRole('article').filter({ hasText: name })

test.describe('Bookings home (existing creator)', () => {
  test.beforeEach(async ({ page }) => {
    await signInExisting(page)
  })

  test('shows stats, two requests, upcoming calls and the next call', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Bookings' })).toBeVisible()
    for (const s of ['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings']) {
      await expect(page.getByText(s)).toBeVisible()
    }
    await expect(page.getByRole('article')).toHaveCount(2)
    await expect(page.getByText('Kabir Singh').first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Opens at 3:50 PM' })).toBeDisabled()
  })

  test('accept a request, then undo', async ({ page }) => {
    await requestCard(page, 'Priya Sharma').getByRole('button', { name: 'Accept' }).click()
    await expect(toast(page)).toContainText('Request accepted · Priya is booked')
    await expect(page.getByRole('article')).toHaveCount(1)
    await toast(page).getByRole('button', { name: 'Undo' }).click()
    await expect(page.getByRole('article')).toHaveCount(2)
  })

  test('decline modal: cancel, reason, message limit, confirm, response stats, undo', async ({ page }) => {
    await requestCard(page, 'Priya Sharma').getByRole('button', { name: 'Decline' }).click()
    let dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('article')).toHaveCount(2)

    await requestCard(page, 'Priya Sharma').getByRole('button', { name: 'Decline' }).click()
    dialog = page.getByRole('dialog')
    await dialog.getByRole('radio', { name: 'Fully booked this week' }).click()
    await expect(dialog.getByRole('radio', { name: 'Fully booked this week' })).toHaveAttribute('aria-checked', 'true')
    const msg = dialog.locator('textarea')
    await msg.fill('x'.repeat(400))
    await expect(msg).toHaveValue('x'.repeat(300)) // capped at 300 characters
    await expect(dialog.getByText('300 / 300')).toBeVisible()
    await dialog.getByRole('button', { name: 'Decline request' }).click()
    await expect(dialog.getByRole('button', { name: 'Declining…' })).toBeVisible()
    await expect(toast(page)).toContainText('Request declined · Priya is refunded ₹1,500')
    await expect(page.getByRole('article')).toHaveCount(1)
    await expect(page.getByText('Response rate')).toBeVisible()

    await toast(page).getByRole('button', { name: 'Undo' }).click()
    await expect(page.getByRole('article')).toHaveCount(2)
  })

  test('request details panel: opens, closes with Escape and ✕, actions work from the panel', async ({ page }) => {
    await requestCard(page, 'Rohan Mehta').getByRole('button', { name: 'View details' }).click()
    let panel = page.getByRole('dialog')
    await expect(panel).toContainText('Rohan Mehta')
    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)

    await requestCard(page, 'Rohan Mehta').getByRole('button', { name: 'View details' }).click()
    panel = page.getByRole('dialog')
    await panel.getByRole('button', { name: 'Close' }).click()
    await expect(panel).toHaveCount(0)

    await requestCard(page, 'Rohan Mehta').getByRole('button', { name: 'View details' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Decline' }).click()
    await expect(page.getByRole('dialog')).toContainText('Decline request')
    await page.keyboard.press('Escape')

    await requestCard(page, 'Rohan Mehta').getByRole('button', { name: 'View details' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Accept' }).click()
    await expect(toast(page)).toContainText('Request accepted · Rohan is booked')
  })

  test('upcoming call details and the ⋯ menu: cancel all calls, then undo', async ({ page }) => {
    await page.getByRole('button', { name: 'Details', exact: true }).first().click()
    await expect(page.getByRole('dialog')).toContainText('Ananya Rao')
    await page.keyboard.press('Escape')

    await page.getByRole('button', { name: 'More actions for Kabir Singh' }).click()
    await page.getByRole('button', { name: 'Cancel all upcoming calls' }).click()
    await expect(toast(page)).toContainText('3 upcoming calls cancelled · Everyone is refunded')
    await expect(page.getByText('No upcoming calls. New bookings will show up here.')).toBeVisible()
    await toast(page).getByRole('button', { name: 'Undo' }).click()
    await expect(page.getByRole('button', { name: 'More actions for Kabir Singh' })).toBeVisible()

    // The menu closes on Escape and on an outside click.
    await page.getByRole('button', { name: 'More actions for Kabir Singh' }).click()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Cancel all upcoming calls' })).toHaveCount(0)
    await page.getByRole('button', { name: 'More actions for Kabir Singh' }).click()
    await page.getByRole('heading', { name: 'Bookings' }).click()
    await expect(page.getByRole('button', { name: 'Cancel all upcoming calls' })).toHaveCount(0)
  })

  test('"Past calls" and the AI agent "View all" open their lists', async ({ page }) => {
    await page.getByRole('button', { name: 'Past calls' }).click()
    await expect(page.getByRole('dialog', { name: 'Past calls' })).toContainText('Ishaan Verma')
    await page.keyboard.press('Escape')

    await page.getByRole('button', { name: 'View all' }).click()
    const agent = page.getByRole('dialog', { name: 'AI agent conversations' })
    await expect(agent).toContainText('Zomato')
    await expect(agent).toContainText('Lenskart')
    await agent.getByRole('button', { name: 'Open Brands & Work' }).click()
    await expect(page).toHaveURL(/\/brands$/)
  })

  test('"Manage availability & Pricing" opens Availability', async ({ page }) => {
    await page.getByRole('button', { name: 'Manage availability & Pricing' }).click()
    await expect(page).toHaveURL(/\/bookings\/availability$/)
  })
})

test.describe('Call starting soon / live', () => {
  test('call about to start: notification, remind me, Join → call room → leave', async ({ page }) => {
    await signInExisting(page)
    await page.goto('/home?call=soon')
    const note = page.getByRole('alert').filter({ hasText: 'STARTS IN 10 MIN' })
    await expect(note).toContainText('Your call with Kabir is coming up')
    await note.getByRole('button', { name: 'Remind me in 5 min' }).click()
    await expect(toast(page)).toContainText('We’ll remind you 5 min before the call')
    await expect(note).toHaveCount(0)

    await page.goto('/bookings')
    await page.getByRole('button', { name: 'Join call' }).click()
    const room = page.getByRole('dialog', { name: 'Call with Kabir Singh' })
    await expect(room).toContainText('Connecting to Kabir…')
    await expect(room).toContainText(/Connected · 00:0\d/)
    await room.getByRole('button', { name: 'Mute' }).click()
    await expect(room.getByRole('button', { name: 'Unmute' })).toBeVisible()
    await room.getByRole('button', { name: 'Turn camera off' }).click()
    await expect(room).toContainText('Camera off')
    await room.getByRole('button', { name: 'Leave call' }).click()
    await expect(room).toHaveCount(0)
    await expect(toast(page)).toContainText('Call ended')

    // The "Join" button on the upcoming row opens the same room.
    await page.getByRole('button', { name: 'Join', exact: true }).click()
    await expect(page.getByRole('dialog', { name: 'Call with Kabir Singh' })).toBeVisible()
  })

  test('call is live: notification Join now opens the call room; ✕ dismisses', async ({ page }) => {
    await signInExisting(page)
    await page.goto('/home?call=live')
    const note = page.getByRole('alert').filter({ hasText: 'LIVE NOW' })
    await expect(note).toBeVisible()
    await note.getByRole('button', { name: 'Join now' }).click()
    await expect(page.getByRole('dialog', { name: 'Call with Kabir Singh' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(note).toHaveCount(0)

    await page.goto('/bookings?call=live')
    await expect(page.getByText('Live now')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Join now' })).toHaveCount(2) // row + next-call card
  })
})

test('new creator sees the intro and can start setup', async ({ page }) => {
  await signUpToDashboard(page)
  await expect(page.getByText('GET STARTED · 2 STEPS + 1 OPTIONAL')).toBeVisible()
  await page.getByRole('button', { name: 'Set hours & prices' }).click()
  await expect(page).toHaveURL(/\/bookings\/availability$/)
  await page.getByRole('button', { name: 'Save availability' }).isDisabled()
})
