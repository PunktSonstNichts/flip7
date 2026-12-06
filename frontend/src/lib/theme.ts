import { ref } from 'vue'
import type { GameMode } from '../types'

export const themePreviewMode = ref<GameMode | null>(null)

export function setThemePreviewMode(mode: GameMode | null): void {
  themePreviewMode.value = mode
}
