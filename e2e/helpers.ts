import { expect, type Page } from '@playwright/test'

/** Test data built into the app (src/lib/auth.ts). */
export const DEMO = { email: 'aanya@example.com', password: 'Creator@123', otp: '123456', phone: '9876543210' }
export const PHOTO = 'public/figma/avatar-aanya.png'

export async function signInExisting(page: Page) {
  await page.goto('/signin')
  await page.getByPlaceholder('you@email.com').fill(DEMO.email)
  await page.getByRole('button', { name: 'Continue with Email' }).click()
  await page.getByPlaceholder('Enter your password').fill(DEMO.password)
  await page.getByRole('button', { name: 'Log In' }).click()
  await expect(page).toHaveURL(/\/bookings$/)
}

export async function signUpToProfile(page: Page, email = 'new.creator@example.com') {
  await page.goto('/signin')
  await page.getByPlaceholder('you@email.com').fill(email)
  await page.getByRole('button', { name: 'Continue with Email' }).click()
  await expect(page).toHaveURL(/\/signup\/password$/)
  await page.getByPlaceholder('Create a password').fill('Str0ng!pass')
  await page.getByRole('button', { name: 'Create Account' }).click()
  await expect(page).toHaveURL(/\/onboarding\/profile$/)
}

export async function uploadPhoto(page: Page) {
  await page.locator('input[type=file]').setInputFiles(PHOTO)
  await expect(page.getByRole('dialog')).toContainText('Crop your photo')
  await page.getByRole('button', { name: 'Save Photo' }).click()
  await expect(page.getByRole('button', { name: 'Replace Photo' })).toBeVisible()
}

/** New creator all the way to the dashboard (profile + website). */
export async function signUpToDashboard(page: Page) {
  await signUpToProfile(page)
  await uploadPhoto(page)
  await page.getByPlaceholder('First name').fill('Meera')
  await page.getByPlaceholder('Last name').fill('Shah')
  await page.getByPlaceholder('Choose a username').fill('meerashah')
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page).toHaveURL(/\/onboarding\/website$/)
  await page.getByRole('button', { name: 'Complete Building the Website' }).click()
  await expect(page).toHaveURL(/\/bookings$/)
}

export const toast = (page: Page) => page.getByRole('status')
