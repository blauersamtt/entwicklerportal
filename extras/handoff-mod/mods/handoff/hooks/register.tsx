import { atom, read, update } from 'claude-code'
import type { Hook, Register } from 'claude-code'

import type { ClearPhase } from '../types'

type Host = Parameters<Hook<'session.start'>>[0]

const FILE = 'HANDOFF.md'
const PREV = 'HANDOFF.prev.md'
const MAX_LINES = 100

// When the row starts to nudge, and when it gets loud. Cost follows the
// absolute size of the context, so a token count triggers it as well as the
// share of the window: on a large window 50 % is already a lot to re-read.
const WARN_PERCENT = 50
const WARN_TOKENS = 200_000
const URGENT_PERCENT = 75
const URGENT_TOKENS = 400_000

const percent = atom({ plugin: 'handoff', key: 'percent' } as const, null)
const tokens = atom({ plugin: 'handoff', key: 'tokens' } as const, null)
const fileMtime = atom({ plugin: 'handoff', key: 'fileMtime' } as const, null)
const isReminded = atom({ plugin: 'handoff', key: 'isReminded' } as const, false)
const clearPhase = atom({ plugin: 'handoff', key: 'clearPhase' } as const, 'off')
const clearArmedAt = atom({ plugin: 'handoff', key: 'clearArmedAt' } as const, 0)

function handoffPrompt(note: string, willClear: boolean): string {
  return [
    `Write a handoff file named ${FILE} in the current working directory (overwrite it if it exists), so a fresh session with an empty context can pick up this work.`,
    `The previous ${FILE}, if there was one, has already been copied to ${PREV}: leave that file alone.`,
    '',
    'Use exactly these six sections, as Markdown headings:',
    '1. ## Goal: what the user is ultimately trying to achieve, in their terms.',
    '2. ## Current state: where things stand right now; what works, what does not.',
    '3. ## Key files: every file that matters, as paths, each with one line on its role.',
    '4. ## What changed: the changes already made in this session, concretely.',
    '5. ## What failed (and why): every approach that was tried and did not work, each marked **FAILED** with the reason and the evidence, so it is not tried again. Also list wrong assumptions that were ruled out.',
    '6. ## Next steps: exact, ordered, actionable steps to continue, starting with the very next one.',
    '',
    'Rules: be specific and factual, no filler. Do not carry forward assumptions you have not verified: label anything unverified as such. Check the current files rather than relying on memory where it matters.',
    `Keep the whole file under about ${MAX_LINES} lines: every line is re-read at each step of the next session. If the work is in a git repository, name the branch and the latest commit under "What changed" and say what is still uncommitted, rather than retelling line by line what \`git log\` and \`git diff\` already show. Never shorten "What failed" to fit: cut elsewhere first.`,
    willClear
      ? 'Put the date at the top. Afterwards, tell the user in one line that the file is ready. The chat is cleared automatically right after this turn, so do not ask them to run anything and do not start other work.'
      : 'Put the date at the top. Afterwards, tell the user in one or two lines that the file is ready and that they can now run /clear (or open a new session) and then /pickup.',
    note ? `\nExtra note from the user for the handoff: ${note}` : '',
  ].join('\n')
}

function pickupPrompt(note: string): string {
  return [
    `Read ${FILE} in the current working directory. It is a handoff from an earlier session.`,
    'Then check the current state of the key files it lists, since things may have changed since it was written.',
    'Treat every approach marked FAILED as ruled out: do not retry it unless you find new evidence, and say so if you do.',
    'Summarize in a few lines where things stand and what the next step is, then continue with that next step.',
    `If ${FILE} does not exist, say so and stop.`,
    note ? `\nExtra note from the user: ${note}` : '',
  ].join('\n')
}

function isOver(
  p: number | null,
  t: number | null,
  percentLimit: number,
  tokenLimit: number,
): boolean {
  return (p ?? 0) >= percentLimit || (t ?? 0) >= tokenLimit
}

function age(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60_000))

  if (minutes < 1) {
    return 'just now'
  }

  if (minutes < 60) {
    return `${minutes}m ago`
  }

  const hours = Math.round(minutes / 60)

  return hours < 48 ? `${hours}h ago` : `${Math.round(hours / 24)}d ago`
}

/** When the handoff file was last written, or null where there is none. */
async function statFile($: Host): Promise<number | null> {
  const stat = await $.fs.stat(FILE).catch(() => undefined)

  return stat?.kind === 'file' ? stat.mtimeMs : null
}

async function refreshFile($: Host): Promise<number | null> {
  const mtime = await statFile($)
  await update($, fileMtime, () => mtime)

  return mtime
}

async function refreshUsage($: Host): Promise<void> {
  const { context } = await $.session.usage()
  await update($, percent, () => context.percent ?? null)
  await update($, tokens, () => context.tokens ?? null)
}

/** Keeps the handoff that is about to be overwritten as HANDOFF.prev.md. */
async function keepPrevious($: Host): Promise<void> {
  if ((await statFile($)) === null) {
    return
  }

  try {
    await $.fs.write(PREV, await $.fs.read(FILE))
  } catch (err) {
    $.ui.toast(`Could not keep the old ${FILE} as ${PREV}: ${String(err)}`)
  }
}

async function save($: Host, note: string, consent: string, willClear: boolean) {
  await keepPrevious($)

  if (willClear) {
    const now = await $.clock.now()
    await update($, clearArmedAt, () => now)
    await update($, clearPhase, (): ClearPhase => 'armed')
  }

  const sent = await $.prompt.submit({
    text: handoffPrompt(note, willClear),
    consent,
  })

  if (sent.drop !== undefined && willClear) {
    await update($, clearPhase, (): ClearPhase => 'off')
  }
}

/** Whether a turn still runs; false where the engine cannot say. */
async function isBusy($: Host): Promise<boolean> {
  try {
    return (await $.session.info()).state?.status === 'busy'
  } catch {
    return false
  }
}

/**
 * Clears the chat once the handoff turn is over: waits, for ten seconds at
 * most, until the session is no longer busy, then runs /clear.
 */
async function clearWhenIdle($: Host): Promise<void> {
  for (let tries = 0; tries < 40; tries += 1) {
    await $.clock.sleep(250)

    if (!(await isBusy($))) {
      break
    }
  }

  if ((await read($, clearPhase)) !== 'ready') {
    return
  }

  await update($, clearPhase, (): ClearPhase => 'off')

  try {
    await $.command.run({ command: 'clear', args: '' })
    $.ui.toast(`${FILE} saved and chat cleared. Press Pick up to continue.`)
  } catch (err) {
    $.ui.toast(`${FILE} is saved, but clearing failed: ${String(err)}. Type /clear.`)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'handover',
      description: `Have Claude write ${FILE} (goal, state, files, changes, failures, next steps) before /clear`,
      argumentHint: '[note]',
    })
    await $.command.register({
      name: 'pickup',
      description: `Resume work from ${FILE} in a fresh session`,
      argumentHint: '[note]',
    })

    await refreshFile($)
    await refreshUsage($)

    return next(e)
  })

  // /clear ends the conversation without a new session.start: start the row over.
  on('session.end', async ($, e, next) => {
    if (e.reason === 'clear') {
      await update($, percent, () => null)
      await update($, tokens, () => null)
      await update($, isReminded, () => false)
      await refreshFile($)
    }

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (!e.changed.includes('context')) {
      return next(e)
    }

    const p = e.context.percent ?? null
    const t = e.context.tokens ?? null
    await update($, percent, () => p)
    await update($, tokens, () => t)

    const isFull = isOver(p, t, WARN_PERCENT, WARN_TOKENS)
    const wasReminded = await read($, isReminded)

    if (isFull && !wasReminded) {
      await update($, isReminded, () => true)
      $.ui.toast(
        `Context is at ${p ?? '?'}%: a good moment to save a handover and start fresh.`,
      )
    }

    if (!isFull && wasReminded) {
      await update($, isReminded, () => false)
    }

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)

    if (e.agentId !== undefined) {
      return result
    }

    const mtime = await refreshFile($)

    if ((await read($, clearPhase)) !== 'armed') {
      return result
    }

    const isWritten = mtime !== null && mtime >= (await read($, clearArmedAt))

    if (e.isAborted || !isWritten) {
      await update($, clearPhase, (): ClearPhase => 'off')
      $.ui.toast(`${FILE} was not written, so the chat was not cleared.`)

      return result
    }

    await update($, clearPhase, (): ClearPhase => 'ready')
    // Not awaited: the turn has to end before the chat can be cleared.
    void clearWhenIdle($)

    return result
  })

  on('command.run', { command: 'handover' }, async ($, e) => {
    await save($, e.args.trim(), 'Typed /handover', false)

    return { text: `Writing ${FILE}…` }
  })

  on('command.run', { command: 'pickup' }, async ($, e) => {
    await $.prompt.submit({
      text: pickupPrompt(e.args.trim()),
      consent: 'Typed /pickup',
    })

    return { text: `Resuming from ${FILE}…` }
  })

  // A small row above the prompt: how full the context is, and the actions.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }

    const p = await read($, percent)
    const t = await read($, tokens)
    const mtime = await read($, fileMtime)
    const isClearing = (await read($, clearPhase)) !== 'off'
    const isWarn = isOver(p, t, WARN_PERCENT, WARN_TOKENS)
    const isUrgent = isOver(p, t, URGENT_PERCENT, URGENT_TOKENS)
    const now = await $.clock.now()
    const { Box, Button, Text } = $.ui.resolve(e)

    const fill =
      p === null ? '' : `${p}%${t === null ? '' : ` (${Math.round(t / 1000)}k)`}`

    return (
      <Box>
        <Text dimColor>Handoff: </Text>
        {fill !== '' && isWarn ? (
          <Text color={isUrgent ? 'error' : 'warning'}>{fill} </Text>
        ) : null}
        {fill !== '' && !isWarn ? <Text dimColor>{fill} </Text> : null}
        <Button
          key="handover"
          label="Save only"
          dimColor={!isWarn}
          onPress={() => save($, '', 'Pressed Save only', false)}
        />
        <Text> </Text>
        <Button
          key="handover-clear"
          label={isClearing ? 'Saving, then clearing…' : 'Save & clear'}
          dimColor={!isWarn}
          variant={isWarn ? 'primary' : undefined}
          onPress={async () => {
            if ((await read($, clearPhase)) !== 'off') {
              return
            }

            await save($, '', 'Pressed Save & clear', true)
          }}
        />
        {mtime === null ? null : <Text> </Text>}
        {mtime === null ? null : (
          <Button
            key="pickup"
            label={`Pick up (${age(now - mtime)})`}
            dimColor
            onPress={() =>
              $.prompt.submit({ text: pickupPrompt(''), consent: 'Pressed Pick up' })
            }
          />
        )}
      </Box>
    )
  })
}
