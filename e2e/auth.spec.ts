import { expect, test } from '@playwright/test'
import { DEMO, signInExisting } from './helpers'

test.describe('Landing', () => {
  test('"Join as a Creator" and "Get Started" open sign in', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Join as a Creator' }).click()
    await expect(page).toHaveURL(/\/signin$/)
    await expect(page.getByRole('heading', { name: 'Welcome to Creators.app' })).toBeVisible()

    await page.goto('/')
    await page.getByRole('link', { name: 'Get Started' }).click()
    await expect(page).toHaveURL(/\/signin$/)
  })

  test('unknown address goes back to the landing page', async ({ page }) => {
    await page.goto('/does-not-exist')
    await expect(page).toHaveURL(/\/$/)
  })
})

test.describe('Sign in with email', () => {
  test('button stays disabled until something is typed, invalid email shows an error that clears on typing', async ({ page }) => {
    await page.goto('/signin')
    const cont = page.getByRole('button', { name: 'Continue with Email' })
    await expect(cont).toBeDisabled()

    await page.getByPlaceholder('you@email.com').fill('aanya@')
    await cont.click()
    await expect(page.getByRole('alert')).toHaveText('Please enter a valid email address.')

    await page.getByPlaceholder('you@email.com').fill('aanya@example')
    await expect(page.getByRole('alert')).toHaveCount(0)
    await cont.click()
    await expect(page.getByRole('alert')).toBeVisible() // still no top-level domain
  })

  test('existing account: wrong password, show/hide password, then log in to Bookings', async ({ page }) => {
    await page.goto('/signin')
    await page.getByPlaceholder('you@email.com').fill('  AANYA@example.com ') // case and spaces are ignored
    await page.getByRole('button', { name: 'Continue with Email' }).click()
    await expect(page).toHaveURL(/\/signin\/password$/)
    await expect(page.getByText(DEMO.email)).toBeVisible()

    const pw = page.getByPlaceholder('Enter your password')
    await pw.fill('wrong-pass')
    await page.getByRole('button', { name: 'Log In' }).click()
    await expect(page.getByRole('alert')).toHaveText('Incorrect password. Try again or reset it.')

    await page.getByRole('button', { name: 'Show password' }).click()
    await expect(pw).toHaveAttribute('type', 'text')
    await page.getByRole('button', { name: 'Hide password' }).click()
    await expect(pw).toHaveAttribute('type', 'password')

    await pw.fill(DEMO.password)
    await expect(page.getByRole('alert')).toHaveCount(0)
    await page.getByRole('button', { name: 'Log In' }).click()
    await expect(page).toHaveURL(/\/bookings$/)
    await expect(page.getByText('NEEDS YOUR RESPONSE')).toBeVisible()
  })

  test('back button returns to the email step', async ({ page }) => {
    await page.goto('/signin')
    await page.getByPlaceholder('you@email.com').fill(DEMO.email)
    await page.getByRole('button', { name: 'Continue with Email' }).click()
    await page.getByRole('button', { name: 'Back' }).click()
    await expect(page).toHaveURL(/\/signin$/)
  })

  test('forgot password: reset request → check inbox → resend → back to log in', async ({ page }) => {
    await page.goto('/signin')
    await page.getByPlaceholder('you@email.com').fill(DEMO.email)
    await page.getByRole('button', { name: 'Continue with Email' }).click()
    await page.getByRole('button', { name: 'Forgot password?' }).click()
    await expect(page).toHaveURL(/\/signin\/reset$/)
    await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible()

    await page.getByRole('button', { name: 'Send Reset Link' }).click()
    await expect(page).toHaveURL(/\/signin\/check-inbox$/)
    await expect(page.getByText(`We've sent a password reset link to ${DEMO.email}.`)).toBeVisible()

    await page.getByRole('button', { name: 'Resend link' }).click()
    await expect(page.getByText('New link sent. Check your inbox again.')).toBeVisible()

    await page.getByRole('button', { name: 'Back to Log In' }).click()
    await expect(page).toHaveURL(/\/signin\/password$/)
  })

  test('password pages without an email go back to sign in', async ({ page }) => {
    for (const path of ['/signin/password', '/signin/reset', '/signin/check-inbox', '/signup/password']) {
      await page.goto(path)
      await expect(page).toHaveURL(/\/signin$/)
    }
  })
})

test.describe('Create account with email', () => {
  test('weak password is rejected, strong password continues to the profile', async ({ page }) => {
    await page.goto('/signin')
    await page.getByPlaceholder('you@email.com').fill('fresh@example.com')
    await page.getByRole('button', { name: 'Continue with Email' }).click()
    await expect(page).toHaveURL(/\/signup\/password$/)
    await expect(page.getByText('Use 8+ characters with a mix of letters, numbers & symbols.')).toBeVisible()

    const pw = page.getByPlaceholder('Create a password')
    const create = page.getByRole('button', { name: 'Create Account' })
    for (const weak of ['short1!', 'longpassword', 'longpass123', 'longpass!!!']) {
      await pw.fill(weak)
      await create.click()
      await expect(page.getByRole('alert')).toContainText('Password must be 8+ characters')
      await expect(create).toBeDisabled()
    }
    await pw.fill('Str0ng!pass')
    await expect(create).toBeEnabled()
    await create.click()
    await expect(page).toHaveURL(/\/onboarding\/profile$/)
  })
})

test.describe('Sign in with mobile number', () => {
  test('invalid number, then OTP: wrong code, typing, paste, resend timer', async ({ page }) => {
    await page.goto('/signin')
    await page.getByRole('button', { name: 'Use Mobile Number' }).click()
    await expect(page).toHaveURL(/\/signin\/phone$/)

    const phone = page.getByPlaceholder('+91 00000 00000')
    await phone.fill('12345')
    await page.getByRole('button', { name: 'Send Code' }).click()
    await expect(page.getByRole('alert')).toHaveText('Please enter a valid 10-digit mobile number.')

    await phone.fill(`+91 ${DEMO.phone}`)
    await page.getByRole('button', { name: 'Send Code' }).click()
    await expect(page).toHaveURL(/\/verify$/)

    const verify = page.getByRole('button', { name: 'Verify' })
    await expect(verify).toBeDisabled()
    await expect(page.getByText(/Resend in 00:(30|29)/)).toBeVisible()

    // Typing moves focus from box to box.
    await page.getByLabel('Digit 1').click()
    await page.keyboard.type('111111')
    await expect(page.getByLabel('Digit 6')).toHaveValue('1')
    await verify.click()
    await expect(page.getByRole('alert')).toHaveText("That code didn't match. Try again.")

    // Pasting a full code fills every box.
    await page.getByLabel('Digit 1').evaluate((el, code) => {
      const dt = new DataTransfer()
      dt.setData('text/plain', code)
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }))
    }, DEMO.otp)
    await expect(page.getByLabel('Digit 6')).toHaveValue('6')
    await expect(page.getByText(/Resend in 00:2\d/)).toBeVisible() // countdown is running
    await verify.click()
    await expect(page).toHaveURL(/\/onboarding\/profile$/)
  })

  test('"Use Email" switches back, OTP page without a number goes to the phone step', async ({ page }) => {
    await page.goto('/signin/phone')
    await page.getByRole('button', { name: /Use Email/ }).click()
    await expect(page).toHaveURL(/\/signin$/)
    await page.goto('/verify')
    await expect(page).toHaveURL(/\/signin\/phone$/)
  })
})

test('Google and Apple sign-in start a new creator profile', async ({ page }) => {
  for (const name of ['Sign in with Google', 'Sign in with Apple']) {
    await page.goto('/signin')
    await page.getByRole('button', { name }).click()
    await expect(page).toHaveURL(/\/onboarding\/profile$/)
  }
})

test('dashboard pages need a signed-in creator', async ({ page }) => {
  for (const path of ['/home', '/bookings', '/bookings/availability', '/website', '/messages']) {
    await page.goto(path)
    await expect(page).toHaveURL(/\/signin$/)
  }
  await signInExisting(page)
  await page.goto('/bookings/availability')
  await expect(page).toHaveURL(/\/bookings\/availability$/)
})
