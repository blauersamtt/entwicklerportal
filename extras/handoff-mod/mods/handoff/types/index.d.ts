/** 'armed': a Save & clear turn runs; 'ready': its file is written, the clear is on its way. */
export type ClearPhase = 'off' | 'armed' | 'ready'

declare module 'claude-code' {
  interface PluginState {
    handoff: {
      /** The context window's fill, 0 to 100; null before the first reading. */
      percent: number | null
      /** Input tokens of the last response; null before the first reading. */
      tokens: number | null
      /** When HANDOFF.md was last written (ms since the epoch); null where there is none. */
      fileMtime: number | null
      /** Whether the "context is filling up" toast was shown for this fill. */
      isReminded: boolean
      clearPhase: ClearPhase
      /** When Save & clear was pressed, in `$.clock.now()`'s milliseconds. */
      clearArmedAt: number
    }
  }
}
