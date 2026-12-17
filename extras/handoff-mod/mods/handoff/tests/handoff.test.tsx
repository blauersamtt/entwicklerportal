import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'handoff',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 4,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 4 },
    view: {},
  },
} as const

const NOW = 1_800_000_000_000
const SURFACES = ['terminal', 'desktop'] as const

type TestOn = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>[1]
type Fixture = { hasFile: boolean; percent: number; tokens: number; mtimeMs?: number }

test('with no handoff file, Pick up is hidden and the fill is shown', async ($, on) => {
  const copies: string[] = []
  const prompts: string[] = []
  stand(on, { hasFile: false, percent: 30, tokens: 60_000 }, copies, prompts)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...BAND, surface })

    expect(await ui.find({ key: 'pickup' })).toBeUndefined()
    expect((await ui.find({ type: 'Text', text: /30%/ }))?.text).toBe('30% (60k) ')
    expect((await ui.find({ key: 'handover' }))?.text).toBe('Save only')
    await ui.unmount()
  }
})

test('with a handoff file, Pick up shows its age', async ($, on) => {
  const copies: string[] = []
  const prompts: string[] = []
  stand(on, { hasFile: true, percent: 60, tokens: 120_000 }, copies, prompts)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...BAND, surface })

    expect((await ui.find({ key: 'pickup' }))?.text).toBe('Pick up (2h ago)')
    await ui.unmount()
  }
})

test('Save & clear keeps the old file and says the chat clears itself', async ($, on) => {
  const copies: string[] = []
  const prompts: string[] = []
  stand(on, { hasFile: true, percent: 60, tokens: 120_000 }, copies, prompts)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await ui.press({ key: 'handover-clear' })

  expect(copies.length).toBe(1)
  expect(copies[0]?.endsWith('HANDOFF.prev.md')).toBe(true)
  expect(prompts.length).toBe(1)
  expect(/cleared automatically/.test(prompts[0] ?? '')).toBe(true)
  expect(/under about 100 lines/.test(prompts[0] ?? '')).toBe(true)
  await ui.unmount()
})

test('Save only without an old file copies nothing', async ($, on) => {
  const copies: string[] = []
  const prompts: string[] = []
  stand(on, { hasFile: false, percent: 10, tokens: 20_000 }, copies, prompts)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await ui.press({ key: 'handover' })

  expect(copies.length).toBe(0)
  expect(/then \/pickup/.test(prompts[0] ?? '')).toBe(true)
  await ui.unmount()
})

test('the chat is cleared only once the file was written in that turn', async ($, on) => {
  const copies: string[] = []
  const prompts: string[] = []
  const runs: string[] = []
  const fixture: Fixture = { hasFile: true, percent: 60, tokens: 120_000 }
  stand(on, fixture, copies, prompts)
  on('clock.sleep', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('command.run', (_, e) => {
    runs.push(e.command)

    return { text: '' }
  })
  on('turn.complete', () => ({ text: '' }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const turn = {
    reason: 'answer',
    answer: 'done',
    durationMs: 1,
    isAborted: false,
    turnId: 't1',
  } as const
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })

  // The old file is still the newest: nothing was written, so nothing clears.
  await ui.press({ key: 'handover-clear' })
  await $.turn.complete(turn)
  expect(runs.length).toBe(0)

  // Written during the turn: the clear follows.
  await ui.press({ key: 'handover-clear' })
  fixture.mtimeMs = NOW + 1
  await $.turn.complete({ ...turn, turnId: 't2' })
  await settle()
  expect(runs.join()).toBe('clear')
  await ui.unmount()
})

// Lets work the mod left running unawaited (the clear) run to its end.
async function settle(): Promise<void> {
  for (let i = 0; i < 200; i += 1) {
    await Promise.resolve()
  }
}

// The hooks here stand for the engine: nothing sits beneath the mod in a test.
function stand(
  on: TestOn,
  fixture: Fixture,
  copies: string[],
  prompts: string[],
): void {
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('clock.now', () => ({ value: NOW }))
  on('session.usage', () => ({
    value: {
      startedAt: NOW,
      context: {
        window: 200_000,
        tokens: fixture.tokens,
        percent: fixture.percent,
      },
      rateLimits: [],
    },
  }))
  on('fs.stat', () => {
    if (!fixture.hasFile) {
      throw new Error('stat failed: ENOENT')
    }

    return {
      value: {
        kind: 'file',
        size: 10,
        mtimeMs: fixture.mtimeMs ?? NOW - 2 * 3_600_000,
        isLink: false,
      },
    }
  })
  on('fs.read', (_, e) => ({ value: `old handoff from ${e.path}` }))
  on('fs.write', (_, e) => {
    copies.push(`${e.path}`)

    return { value: undefined }
  })
  on('prompt.submit', (_, e) => {
    prompts.push(e.text)

    return { text: e.text }
  })
}
