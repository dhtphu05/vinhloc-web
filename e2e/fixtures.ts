import { test as base, type Locator } from '@playwright/test'

type InputFixtures = { activate: (control: Locator) => Promise<void> }

export const test = base.extend<InputFixtures>({
  activate: async ({ hasTouch }, use) => {
    await use(control => hasTouch ? control.tap() : control.click())
  },
})
