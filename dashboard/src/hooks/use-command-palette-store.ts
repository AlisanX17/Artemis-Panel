import { create } from 'zustand'

export type CommandCreateTarget = 'user' | 'group' | 'host' | 'node' | 'admin' | 'template' | 'core'

interface CommandPaletteState {
  open: boolean
  setOpen: (open: boolean | ((value: boolean) => boolean)) => void
  createTarget: CommandCreateTarget | null
  requestCreate: (target: CommandCreateTarget) => void
  consumeCreate: () => void
}

export const useCommandPaletteStore = create<CommandPaletteState>(set => ({
  open: false,
  setOpen: open =>
    set(state => {
      const nextOpen = typeof open === 'function' ? open(state.open) : open

      // Avoid leaving an Android/Chromium virtual keyboard behind the palette.
      // The mobile dialog intentionally focuses its container rather than the
      // search input, so dismiss any previously focused editor before opening.
      if (nextOpen && typeof document !== 'undefined') {
        const activeElement = document.activeElement
        if (
          activeElement instanceof HTMLElement &&
          activeElement.matches('input, textarea, select, [contenteditable=""], [contenteditable="true"]')
        ) {
          activeElement.blur()
        }
      }

      return { open: nextOpen }
    }),
  createTarget: null,
  requestCreate: target => set({ createTarget: target, open: false }),
  consumeCreate: () => set({ createTarget: null }),
}))
