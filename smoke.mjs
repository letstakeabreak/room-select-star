import { chromium } from 'playwright'

const timeout = 15_000

async function smoke() {
  const landing = new URL(process.argv[2] ?? 'https://room-select-star.vercel.app')
  landing.hash = ''
  const join = new URL('#/join', landing)

  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    page.setDefaultTimeout(timeout)

    for (const [url, control, description] of [
      [landing, page.locator('main a[href="#/join"]'), 'join link'],
      [join, page.locator('main .picker').getByRole('button').first(), 'color picker'],
    ]) {
      const response = await page.goto(url.href, { waitUntil: 'domcontentloaded' })
      if (response && !response.ok()) {
        throw new Error(`${url.href}: HTTP ${response.status()}`)
      }
      try {
        await page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' })
        await control.waitFor({ state: 'visible' })
      } catch {
        throw new Error(`${url.href}: expected a visible heading and ${description}`)
      }
      console.log(`PASS ${url.href}`)
    }
  } finally {
    await browser.close()
  }
}

smoke().catch((error) => {
  console.error(`Smoke check failed: ${error.message}`)
  process.exitCode = 1
})
