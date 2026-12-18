import { expect, test } from '@playwright/test'
import { signUpToProfile, uploadPhoto } from './helpers'

test.describe('Profile completion', () => {
  test.beforeEach(async ({ page }) => {
    await signUpToProfile(page)
  })

  test('Continue without a photo asks for one', async ({ page }) => {
    await page.getByPlaceholder('First name').fill('Meera')
    await page.getByPlaceholder('Last name').fill('Shah')
    await page.getByPlaceholder('Choose a username').fill('meerashah')
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page.getByRole('alert')).toHaveText('A profile photo is required')
    await expect(page).toHaveURL(/\/onboarding\/profile$/)
  })

  test('wrong file type, too large, and a broken image are all handled', async ({ page }) => {
    const input = page.locator('input[type=file]')

    await input.setInputFiles({ name: 'notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') })
    await expect(page.getByRole('alert')).toHaveText('Unsupported file. Please use a PNG or JPG under 5MB.')

    await input.setInputFiles({ name: 'big.png', mimeType: 'image/png', buffer: Buffer.alloc(6 * 1024 * 1024) })
    await expect(page.getByRole('alert')).toHaveText('This file is too large. Please use a PNG or JPG under 5MB.')

    await input.setInputFiles({ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from([1, 2, 3, 4]) })
    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('Upload failed')
    await expect(dialog.getByRole('button', { name: 'Try Again' })).toBeVisible()
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await expect(dialog).toHaveCount(0)
  })

  test('crop dialog: cancel keeps the placeholder, save sets the photo, photo can be replaced', async ({ page }) => {
    await page.locator('input[type=file]').setInputFiles('public/figma/avatar-aanya.png')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('Crop your photo')
    await dialog.getByLabel('Zoom').fill('2')
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByRole('button', { name: 'Upload profile photo' })).toBeVisible()

    await uploadPhoto(page)
    await expect(page.getByRole('img', { name: 'Your profile photo' })).toBeVisible()
    await uploadPhoto(page) // Replace Photo opens the same picker
  })

  test('taken username shows suggestions; picking one fixes it; link preview follows the username', async ({ page }) => {
    await uploadPhoto(page)
    await page.getByPlaceholder('First name').fill('Aanya')
    await page.getByPlaceholder('Last name').fill('Kapoor')
    const username = page.getByPlaceholder('Choose a username')
    await username.fill('Aanya') // checked without case
    await expect(page.getByText('creators.app/aanya')).toBeVisible()
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page.getByText('This username is already taken.')).toBeVisible()

    await page.getByRole('button', { name: 'aanya.kapoor' }).click()
    await expect(username).toHaveValue('aanya.kapoor')
    await expect(page.getByText('This username is already taken.')).toHaveCount(0)

    await username.fill('with space')
    await expect(username).toHaveValue('withspace') // spaces are not allowed

    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page).toHaveURL(/\/onboarding\/website$/)
  })
})

test.describe('Your website', () => {
  test.beforeEach(async ({ page }) => {
    await signUpToProfile(page)
    await uploadPhoto(page)
    await page.getByPlaceholder('First name').fill('Meera')
    await page.getByPlaceholder('Last name').fill('Shah')
    await page.getByPlaceholder('Choose a username').fill('meerashah')
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page).toHaveURL(/\/onboarding\/website$/)
  })

  test('colour and font change the live preview and the button', async ({ page }) => {
    await expect(page.getByText('creators.app/meerashah')).toBeVisible()
    const preview = page.getByRole('img', { name: 'Preview of creators.app/meerashah' })
    await expect(preview.locator('svg')).toBeAttached()

    await page.getByRole('radio', { name: 'Orange' }).click()
    await expect(page.getByRole('radio', { name: 'Orange' })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByRole('radio', { name: 'Purple' })).toHaveAttribute('aria-checked', 'false')
    expect(await preview.innerHTML()).toContain('#ff4d00')
    await expect(page.getByRole('button', { name: 'Complete Building the Website' })).toHaveCSS('background-color', 'rgb(255, 77, 0)')

    await page.getByRole('radio', { name: /DM Sans/ }).click()
    expect(await preview.innerHTML()).toContain('font-family="DM Sans')

    await page.getByRole('button', { name: 'Complete Building the Website' }).click()
    await expect(page).toHaveURL(/\/bookings$/)
    await expect(page.getByRole('button', { name: 'Set up bookings' })).toBeVisible() // first-time intro

    // The chosen look is kept on the public site page.
    await page.goto('/website')
    expect(await page.getByRole('img', { name: 'creators.app/meerashah' }).innerHTML()).toContain('#ff4d00')
  })

  test('"Skip to Dashboard" also lands on the Bookings intro', async ({ page }) => {
    await page.getByRole('button', { name: 'Skip to Dashboard' }).click()
    await expect(page).toHaveURL(/\/bookings$/)
    await expect(page.getByRole('button', { name: 'Set up bookings' })).toBeVisible()
  })
})

test('onboarding steps cannot be skipped', async ({ page }) => {
  await page.goto('/onboarding/website')
  await expect(page).toHaveURL(/\/signin$/) // website → needs profile → needs an email/phone
  await page.goto('/onboarding/profile')
  await expect(page).toHaveURL(/\/signin$/)
})
