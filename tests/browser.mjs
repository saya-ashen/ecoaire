// Exercise the production bundle under the Pages subpath. No network backend is needed.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { after, test } from 'node:test'

const snapshots = process.argv.includes('--screenshots')
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
)
const server = await preview({ base: '/ecoaire/', preview: { host: '127.0.0.1' } })
after(async () => {
  await browser.close()
  await server.close()
})

const base = server.resolvedUrls.local[0]
function scenario(name, run, viewport = { width: 1440, height: 992 }, touch = false) {
  test(name, async (t) => {
    const page = await browser.newPage({ viewport, hasTouch: touch, isMobile: touch })
    t.after(() => page.close())
    page.setDefaultTimeout(5000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`)
    })
    const tab = (name) => page.getByRole('tab', { name })
    const button = (name) => page.getByRole('button', { name })
    const radio = (name) => page.getByRole('radio', { name, exact: true })
    const nav = (hash) => page.locator(`nav a[href="#${hash}"]`).click()
    const drawer = page.getByRole('dialog')
    const slider = page.getByRole('slider')
    const inspector = page.locator('.inspector')
    const pick = async (name) => {
      const control = radio(name)
      await control.locator('..').click()
      assert(await control.isChecked(), name)
    }
    async function visit(query = '') {
      await page.goto(base + query)
      await page.locator('h1').waitFor()
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all([...document.images].map((img) => img.decode()))
      })
    }
    async function fits() {
      const overflow = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            'body,main,section,table,[role=tablist],dialog[open],.inspector,.legend,.matrix,.coefficients,.plot-heading,.choices',
          ),
        ]
          .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.id || el.className || el.tagName),
      )
      assert.deepEqual(overflow, [], `${page.viewportSize().width}px overflow: ${overflow}`)
    }
    async function capture(name) {
      if (!snapshots) return
      await page.mouse.move(0, 0)
      await page.evaluate(() => {
        document.activeElement?.blur()
        window.scrollTo(0, 0)
      })
      await page.screenshot({
        path: `docs/${name}.png`,
        animations: 'disabled',
        fullPage: ['direct', 'comparison', 'records'].includes(name),
      })
    }
    async function checkGuide(mpd, low, high) {
      await inspector.getByText(`At MPD ${mpd}`).waitFor()
      assert.deepEqual(await inspector.locator('dd').allTextContents(), [`≈ ${low}%`, `≈ ${high}%`])
      assert.equal(await page.locator('.guide').textContent(), mpd)
      assert.equal(await page.locator('.marker[data-guide=true]').count(), 2)
    }

    await run({
      page,
      tab,
      button,
      radio,
      nav,
      drawer,
      slider,
      inspector,
      pick,
      visit,
      fits,
      capture,
      checkGuide,
    })
    assert.deepEqual(errors, [])
  })
}

scenario(
  'conditional predictions: keyboard, mouse, reload and history',
  async ({ page, tab, button, radio, drawer, slider, pick, visit, capture, checkGuide }) => {
    await visit()
    assert.match(page.url(), /\/ecoaire\/$/)
    await checkGuide('0.60', '56.8', '26.5')
    await capture('desktop')
    const initialHistory = await page.evaluate(() => history.length)
    await pick('Completeness')
    await checkGuide('0.60', '33.6', '73.5')
    await slider.press('ArrowRight')
    await checkGuide('0.65', '34.9', '59.5')
    await page.reload()
    await checkGuide('0.65', '34.9', '59.5')
    await slider.press('End')
    await checkGuide('0.90', '41.7', '5.6')
    const rect = await slider.boundingBox()
    await page.mouse.move(rect.x + rect.width - 2, rect.y + 80)
    await page.mouse.down()
    await page.mouse.move(rect.x + rect.width / 2, rect.y + 80, { steps: 6 })
    await page.mouse.up()
    await checkGuide('0.60', '33.6', '73.5')
    await page.getByText('View plotted values').click()
    await pick('10th')
    assert.match(await page.locator('.model details').innerText(), /Direction matches prediction/)
    assert.equal(await page.locator('.model tbody tr').count(), 13)
    assert.equal(await page.locator('.model tbody td').count(), 65)
    assert.equal(await page.evaluate(() => history.length), initialHistory)
    await page.reload()
    await radio('10th').waitFor({ state: 'visible' })
    assert(await radio('10th').isChecked())
    await tab(/Xu.*2022/).click()
    await page.goBack()
    await checkGuide('0.60', '33.6', '73.5')
    await page.goForward()
    await radio('Nearest').waitFor({ state: 'attached' })
    await page.goBack()
    await button(/View evidence/).click()
    assert.match(await drawer.innerText(), /SE 1.350/)
    assert.match(await drawer.innerText(), /-3.914.*-6.484.*-1.345/)
    assert.match(await drawer.innerText(), /-1.859.*0.008/)
    assert.match(await drawer.innerText(), /cannot verify which sample/)
    await page.keyboard.press('Escape')
    assert(await button(/View evidence/).evaluate((el) => document.activeElement === el))
    await pick('90th')
    await page.reload()
    await radio('90th').waitFor({ state: 'visible' })
    assert(await radio('90th').isChecked())
    await pick('30th')
    await page.locator('.model summary').click()
    await page.waitForURL(/values=closed/)
    await page.reload()
    await page.locator('.model summary').waitFor()
    assert.equal(await page.locator('.model details').evaluate((el) => el.open), false)
  },
)

scenario(
  'direct tests retain uncertainty and distinguish occurrence',
  async ({ page, tab, button, radio, drawer, inspector, pick, visit, capture }) => {
    await visit()
    await tab(/Xu.*2022/).click()
    assert.equal(await page.locator('.interval').count(), 4)
    assert(await page.locator('.plate').isVisible())
    assert.match(await inspector.innerText(), /−0.41/)
    assert.match(await inspector.locator('.primary').getAttribute('href'), /s002/)
    await pick('Body shape')
    await page.locator('img[src$="shape.svg"]').evaluate((img) => img.decode())
    await pick('Nearest')
    await inspector.getByText(/the result is neutral/).waitFor()
    assert.match(await inspector.innerText(), /−0.12/)
    assert.match(await inspector.locator('.primary').getAttribute('href'), /s001/)
    const filter = page.getByRole('checkbox', { name: 'Direct tests only' })
    await filter.press('Space')
    assert(await filter.isChecked())
    await page.reload()
    await inspector.getByText(/the result is neutral/).waitFor()
    assert(await filter.isChecked())
    assert.equal(await page.locator('.interval').count(), 2)
    assert.equal(await page.locator('.plate img').getAttribute('src'), './ancestry.svg')
    assert.equal(await radio('Body shape').count(), 0)
    assert.equal(await inspector.locator('dd').count(), 1)
    await capture('direct')
    await tab(/Xu.*2022/).press('ArrowDown')
    await page.getByText('Absence does not establish failure').waitFor()
    await button(/Turn off the filter/).click()
    assert.equal(await page.getByRole('checkbox').isChecked(), false)
    assert(await inspector.locator('.reading h3').evaluate((el) => document.activeElement === el))
    assert(await page.locator('.regional').isVisible())
    assert.equal(await page.locator('.regional tbody tr').count(), 6)
    await pick('Translocated')
    assert.match(await page.locator('.intervals').innerText(), /−4.96/)
    await pick('Exotic')
    await button(/View evidence/).click()
    assert.match(await drawer.innerText(), /61,039/)
    await button('Close').click()
  },
)

scenario(
  'comparison matrix, rule, paper anchors and neutral finding',
  async ({ page, button, nav, drawer, pick, visit, capture }) => {
    await visit()
    await nav('compare')
    await page.getByRole('combobox').selectOption('2022-2026')
    await pick('Measures')
    assert.equal(await page.locator('.note').count(), 8)
    const rule = page.locator('.interpretation summary')
    await rule.press('Enter')
    assert.match(await page.locator('.interpretation details').innerText(), /closest relative/)
    await rule.press('Space')
    await button(/Explain measures · Zhang/).click()
    for (const id of ['s7', 's8', 's9'])
      assert.equal(await drawer.locator(`a[href$="#${id}"]`).count(), 1)
    assert.match(await drawer.innerText(), /observed \/ dark/)
    await page.keyboard.press('Escape')
    await page.getByRole('combobox').selectOption('all')
    await capture('comparison')
    assert.equal(await page.locator('.note').count(), 12)
    await pick('Evidence')
    for (const anchor of ['gcb16360-fig-0003', 'gcb16360-fig-0004', 'Fig3', 'Fig4', 'fig03'])
      assert.equal(
        await page
          .locator(
            `.note:has([aria-label^="Explain evidence"]) dialog .references a[href$="#${anchor}"]`,
          )
          .count(),
        1,
      )
    await button(/Explain evidence · Xu et al. 2022/).click()
    await drawer.getByText('Neutral', { exact: true }).waitFor()
    await page.keyboard.press('Escape')
  },
)

scenario(
  'comparison from evidence includes the current paper without resetting compatible pairs',
  async ({ page, tab, nav, button, drawer, visit }) => {
    await visit('?dimension=O#compare')
    const pairs = page.getByLabel('Papers to compare')
    await pairs.selectOption('2022-2026')
    await nav('studies')
    await tab(/Xu.*2024/).click()
    await nav('compare')
    assert.equal(await pairs.inputValue(), '2022-2026')
    for (const expected of ['all', '2022-2024']) {
      if (expected !== 'all') await pairs.selectOption(expected)
      await nav('studies')
      await button(/View evidence/).click()
      await drawer.getByRole('link', { name: /Compare studies/ }).click()
      await page.locator('.paper-heading h2').filter({ hasText: 'Xu et al. 2024' }).waitFor()
      assert.equal(await pairs.inputValue(), expected)
      assert.equal(new URL(page.url()).searchParams.get('dimension'), 'O')
    }
  },
)

scenario(
  'Fig. S8 link reveals the selection rules and focuses the disclosure on reload too',
  async ({ page, button, drawer, visit }) => {
    await visit()
    await button(/View evidence/).click()
    await drawer.getByRole('link', { name: /Check the two selection rules/ }).click()
    await page.waitForURL(/#fig-s8$/)
    const summary = page.locator('details[open] > #fig-s8:focus')
    const checkRules = async () => {
      await summary.waitFor()
      const box = await summary.boundingBox()
      assert(box.y >= 0 && box.y + box.height < page.viewportSize().height)
      assert.match(await page.locator('.recount details').innerText(), /516 rows.*368 names/)
    }
    await checkRules()
    await page.reload()
    await checkRules()
    await summary.press('Enter')
    assert.equal(await page.locator('details[open] > #fig-s8').count(), 0)
  },
  { width: 1366, height: 668 },
)

scenario(
  'history changes close the dialog describing the previous selection',
  async ({ page, button, drawer, visit }) => {
    await visit('#compare')
    await page.getByRole('combobox').selectOption('2022-2026')
    await button(/Explain context · Zhang/).click()
    await drawer.locator('a[href*=figshare]').first().waitFor()
    assert.equal(await drawer.locator('a[href*=figshare]').count(), 2)
    await page.goBack()
    await drawer.waitFor({ state: 'hidden' })
    assert.equal(await page.getByRole('combobox').inputValue(), 'all')
    assert.equal(await page.locator('.note').count(), 12)
  },
)

scenario(
  'Swedish audit, download recovery, evidence provenance and workbook links',
  async ({ page, button, radio, nav, pick, visit, capture }) => {
    await visit('?dimension=E#compare')
    await page.locator('.comparison a[href="#records"]').click()
    await page.locator('.audit').waitFor()
    assert.equal(await page.locator('.locators a[href*="ndownloader"]').count(), 2)
    await page.locator('.recount summary').click()
    await capture('records')
    await pick('Paper wording: ≥ 3 species')
    await page.getByText(/adds 117 introductions/).waitFor()
    assert.match(
      await page.locator('.recount p[aria-live]').innerText(),
      /104 lakes.*89 lakes.*15 still/,
    )
    assert.match(await page.locator('.recount details').innerText(), /516 rows.*368 names/)
    await page.locator('.sources summary').click()
    assert.match(await page.locator('.sources details').innerText(), /Rows 45 and 53/)
    async function download(name) {
      const pending = page.waitForEvent('download')
      await button(name).click()
      const file = await pending
      return readFile(await file.path(), 'utf8')
    }
    await page.evaluate(() => {
      const create = URL.createObjectURL
      URL.createObjectURL = () => {
        URL.createObjectURL = create
        throw new Error('Simulated export failure')
      }
    })
    await button(/JSON/).click()
    await page.getByText(/Could not start the JSON/).waitFor()
    const data = JSON.parse(await download(/JSON/))
    await page.getByText(/JSON download requested/).waitFor()
    const csv = await download(/CSV/)
    assert.equal(data.studies.length, 3)
    assert.equal(csv.trim().split('\r\n').length, 13)
    for (const study of data.studies) for (const n of study.notes) assert(csv.includes(n.url))
    const zhang = data.studies.find((s) => s.doi === '10.1073/pnas.2604929123')
    assert.equal(data.modelRecords[zhang.doi].audit.atLeastThree.events, 865)
    assert.match(csv, /ndownloader.figshare.com\/files\/63687153/)
    const lake = data.studies.find((s) => s.doi === '10.1111/gcb.16360')
    assert.equal(lake.assessments.find((a) => a.term === 'MNTD').alignment, 'Neutral')
    await page.goBack()
    await page.locator('.matrix').waitFor()
    assert(await radio('Evidence').isChecked())
    await nav('sources')
    await page.locator('.sources summary').click()
    await page.getByRole('link', { name: 'Compare 2022 and 2026 measures' }).click()
    await page.locator('.matrix').waitFor()
    assert.equal(await page.getByRole('combobox').inputValue(), '2022-2026')
    assert(await radio('Measures').isChecked())
  },
)

scenario(
  'responsive controls and overflow across all pages',
  async ({ page, tab, button, nav, slider, visit, fits, capture, checkGuide }) => {
    for (const width of [1440, 1280, 1024, 810, 768, 390, 320]) {
      await page.setViewportSize({ width, height: width === 390 ? 1120 : 1024 })
      await visit()
      await fits()
      if (width <= 768) {
        const prediction = await page.getByText(/Darwin’s prediction:/).boundingBox()
        const filter = await page.getByRole('checkbox').boundingBox()
        assert(prediction.y >= 0 && prediction.y + prediction.height <= filter.y)
      }
      if (width === 390) await capture('mobile')
      await slider.press('Home')
      await checkGuide('0.30', '92.6', '4.7')
      await page.locator('.model summary').click()
      await fits()
      const selectStudy = async (year) => {
        if (width <= 768) await page.getByLabel('Choose study').selectOption(year)
        else await tab(new RegExp(year)).click()
      }
      await selectStudy('2022')
      await fits()
      await selectStudy('2024')
      await page.locator('.regional').waitFor()
      await fits()
      await button(/View evidence/).click()
      await fits()
      await button('Close').click()
      await nav('compare')
      await page.locator('.matrix').waitFor()
      assert.equal(await page.locator('.row-headings').isVisible(), width > 768)
      assert.equal(await page.locator('.mobile-label:visible').count(), width > 768 ? 0 : 12)
      await page.locator('.interpretation summary').click()
      await fits()
      await nav('sources')
      await page.locator('.recount summary').click()
      await page.locator('.sources summary').click()
      await fits()
      await page.locator('.brand').click()
      await page.getByRole('heading', { name: 'Occurrence in river basins' }).waitFor()
    }
  },
)

scenario(
  'desktop first screen, linked guides and illustrations at 24 study sizes',
  async ({ page, tab, button, drawer, slider, inspector, visit, fits, capture }) => {
    // Check actual scroll-free reading, not just whether the page is as wide as the screen.
    const desktops = [
      [1280, 620],
      [1366, 668],
      [1440, 800],
      [1536, 764],
      [1600, 900],
      [1800, 1230],
      [1920, 980],
      [2560, 1340],
    ]
    for (const [width, height] of desktops) {
      await page.setViewportSize({ width, height })
      await visit()
      for (const year of [2026, 2022, 2024]) {
        await tab(new RegExp(String(year))).click()
        await fits()
        const metrics = await page.evaluate(() => {
          const rect = (s) => document.querySelector(s).getBoundingClientRect()
          const charts = [...document.querySelectorAll('.plot')].map(
            (el) => el.getBoundingClientRect().bottom,
          )
          const collisions = [...document.querySelectorAll('.prediction')].some((figure) => {
            const labels = [...figure.querySelectorAll('.end-label')]
              .map((el) => el.getBoundingClientRect())
              .sort((a, b) => a.top - b.top)
            return labels.some((r, i) => i > 0 && labels[i - 1].bottom > r.top + 1)
          })
          return {
            width: rect('.masthead').width,
            charts,
            collisions,
            bottom: Math.max(
              ...[
                '.direct-filter',
                '.x-title, .intervals',
                '.reading p',
                '.inspector .primary',
              ].map((s) => rect(s).bottom + scrollY),
            ),
          }
        })
        const context = `${year} ${width}×${height}: ${JSON.stringify(metrics)}`
        assert(metrics.width >= width * 0.89, context)
        assert(metrics.bottom <= height, context)
        assert(!metrics.collisions, context)
        assert.equal(
          await page.locator('.prediction').count(),
          year === 2026 ? (width >= 2200 ? 2 : 1) : 0,
        )
        if (year === 2026) {
          for (const input of await slider.all()) {
            const hint = page.locator(`[id="${await input.getAttribute('aria-describedby')}"]`)
            assert(await hint.isVisible(), context)
            assert.match(await hint.innerText(), /Drag the guide/)
          }
        }
        if (width === 1366 && year === 2026) await capture('laptop')
        if (width === 2560 && year === 2026) {
          assert.equal(metrics.charts.length, 2)
          assert.equal(metrics.charts[0], metrics.charts[1])
          await capture('wide')
          await slider.last().press('ArrowRight')
          assert.deepEqual(await page.locator('.guide').allTextContents(), ['0.65', '0.65'])
          assert.deepEqual(await inspector.locator('dd span').allTextContents(), [
            '≈ 47.4%',
            '≈ 33.4%',
            '≈ 34.9%',
            '≈ 59.5%',
          ])
          await slider.first().press('ArrowLeft')
          assert.deepEqual(await page.locator('.guide').allTextContents(), ['0.60', '0.60'])
          await page.locator('.model summary').last().click()
          await button(/View evidence · Fig. 3C/).click()
          assert.match(await drawer.innerText(), /SE 1.350/)
          await page.keyboard.press('Escape')
          await fits()
        }
        if (width === 1920 && year === 2022) await capture('distances')
        if (width === 2560 && year === 2022) assert.equal(await page.locator('.plate').count(), 2)
        if (width === 2560 && year === 2024) {
          await capture('origins')
          assert.equal(await page.locator('.regional tbody tr').count(), 12)
          assert.equal(await page.locator('.interval').count(), 4)
          await button(/View evidence · Translocated/).click()
          assert.match(await drawer.innerText(), /62,951/)
          await page.keyboard.press('Escape')
        }
      }
    }
  },
)

scenario(
  'paired tables reopen independently of the shared percentile',
  async ({ page, visit }) => {
    await visit()
    const summaries = page.locator('.model summary')
    await summaries.last().click()
    await page.waitForURL(/values=completeness/)
    await summaries.first().click()
    await page.waitForURL(/values=both/)
    await page.reload()
    await page.locator('.model details[open]').last().waitFor()
    assert.equal(await page.locator('.model details[open]').count(), 2)
    await summaries.last().click()
    await page.waitForURL(/values=pool/)
    await page.reload()
    await page.locator('.model details[open]').waitFor()
    assert.equal(
      await page.locator('.model details[open] summary').innerText(),
      'View plotted values · Fig. 3B',
    )
  },
  { width: 2560, height: 1340 },
)

scenario(
  'paired illustrations and resizing back to one plot',
  async ({ page, visit, checkGuide }) => {
    await page.setViewportSize({ width: 2560, height: 1340 })
    // Include browser chrome and scrollbar variations around the 1440p desktop layout.
    await visit('?study=2022#studies')
    for (const [width, height] of [
      [2560, 1340],
      [2543, 1308],
      [2524, 1300],
      [2200, 1080],
    ]) {
      await page.setViewportSize({ width, height })
      const overflow = await page.evaluate(() => {
        const root = document.documentElement
        return root.scrollHeight - root.clientHeight
      })
      assert.equal(overflow, 0, `Paired illustrations overflow at ${width}×${height}`)
    }
    await visit('?gradient=completeness&mpd=0.65')
    await page.setViewportSize({ width: 1920, height: 980 })
    await checkGuide('0.65', '34.9', '59.5')
  },
)

scenario(
  'touch input snaps to a sampled MPD',
  async ({ page, slider, visit }) => {
    await visit()
    const prediction = await page.getByText(/Darwin’s prediction:/).boundingBox()
    const hint = await page.getByText('Drag the guide or use the arrow keys').boundingBox()
    const box = await slider.boundingBox()
    assert(prediction.y >= 0 && prediction.y < hint.y && hint.y + hint.height <= box.y)
    assert(box.y + box.height <= page.viewportSize().height)
    await page.touchscreen.tap(box.x + box.width * 0.75, box.y + box.height / 2)
    await page.getByText('At MPD 0.75').waitFor()
  },
  { width: 390, height: 844 },
  true,
)
