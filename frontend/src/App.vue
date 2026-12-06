<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import Wordmark from './components/Wordmark.vue'
import { gameModeOf } from './lib/scoring'
import { themePreviewMode } from './lib/theme'
import { useGameStore } from './stores/game'
import { DEFAULT_GAME_MODE, type GameMode } from './types'

const route = useRoute()
const store = useGameStore()
let stopWatch: (() => void) | undefined

const statusLabel: Record<string, string> = {
  offline: 'Offline',
  error: 'Sync fehlgeschlagen',
}

const showSyncError = computed(
  () => store.syncStatus === 'offline' || store.syncStatus === 'error',
)

const backTo = computed(() => {
  if (route.name === 'round') return `/games/${String(route.params.id)}`
  if (route.name === 'game' || route.name === 'new') return '/'
  return null
})

const title = computed(() => {
  if (route.name === 'new') return 'Neues Spiel'
  if (route.name === 'round') return `Runde`
  if (route.name === 'game') return 'Flip 7'
  return null
})

const activeThemeMode = computed<GameMode>(() => {
  if (route.name === 'new') return themePreviewMode.value ?? DEFAULT_GAME_MODE
  if (route.name === 'game' || route.name === 'round') {
    return gameModeOf(store.games[String(route.params.id)])
  }
  return DEFAULT_GAME_MODE
})

const isVollFiesTheme = computed(() => activeThemeMode.value === 'voll-fies')

watch(
  activeThemeMode,
  (mode) => {
    document.documentElement.dataset.mode = mode
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', mode === 'voll-fies' ? '#091f36' : '#3db7e4')
  },
  { immediate: true },
)

onMounted(() => {
  void store.hydrate()
  stopWatch = store.startOnlineWatch()
})

onUnmounted(() => {
  stopWatch?.()
})
</script>

<template>
  <div
    class="app-shell"
    :class="{
      'new-game-shell': route.name === 'new',
      'mode-voll-fies': isVollFiesTheme,
    }"
  >
    <header v-if="route.name !== 'home'" class="topbar">
      <RouterLink v-if="backTo" class="back-link" :to="backTo">← {{ title }}</RouterLink>
      <span v-else></span>
      <div class="topbar-status">
        <span
          v-if="showSyncError"
          class="sync-pill"
          :class="store.syncStatus"
          role="status"
        >
          {{ statusLabel[store.syncStatus] }}
        </span>
        <RouterLink class="compact-wordmark-link" to="/" aria-label="Zur Startseite">
          <Wordmark compact :voll-fies="isVollFiesTheme" />
        </RouterLink>
      </div>
    </header>
    <RouterView />
  </div>
</template>
