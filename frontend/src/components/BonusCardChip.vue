<script setup lang="ts">
defineProps<{
  label: string
  selected: boolean
  disabled?: boolean
  variant?: 'bonus' | 'double' | 'malus' | 'divide'
}>()

const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <button
    type="button"
    class="chip"
    :class="[variant ?? 'bonus', { selected }]"
    :disabled="disabled"
    :aria-pressed="selected"
    @click="emit('toggle')"
  >
    <span class="num">{{ label }}</span>
  </button>
</template>
