<script setup lang="ts">
defineProps<{
  compact?: boolean
  vollFies?: boolean
}>()
</script>

<template>
  <div class="wordmark" :class="{ compact, 'voll-fies': vollFies }">
    <div class="wordmark-main">
      <span class="flip">FLIP</span>
      <span class="seven">7</span>
    </div>
    <div v-if="vollFies" class="fies-lockup" aria-label="Voll fies">
      <span class="fies-banner">VOLL FIES!</span>
      <span v-if="!compact" class="fies-sub">JETZT ERST RECHT</span>
    </div>
  </div>
</template>

<style scoped>
.wordmark {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 0.78;
  text-align: center;
}

.wordmark-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 0.78;
}

.flip {
  font-family: var(--font-display);
  font-size: 42px;
  letter-spacing: 0.04em;
  color: var(--yellow);
  text-shadow:
    2px 0 0 #fff,
    -2px 0 0 #fff,
    0 2px 0 #fff,
    0 -2px 0 #fff,
    3px 4px 0 var(--ink);
  font-style: italic;
}

.seven {
  font-family: var(--font-display);
  font-size: 58px;
  color: var(--yellow);
  text-shadow:
    2px 0 0 #fff,
    -2px 0 0 #fff,
    0 2px 0 #fff,
    0 -2px 0 #fff,
    3px 4px 0 var(--red);
}

.voll-fies .flip {
  text-shadow:
    2px 0 0 #fff,
    -2px 0 0 #fff,
    0 2px 0 #fff,
    0 -2px 0 #fff,
    3px 4px 0 #060e1a;
}

.fies-lockup {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 2px;
  transform: rotate(-3deg);
}

.fies-banner {
  display: inline-block;
  padding: 3px 14px 1px;
  background: var(--red);
  color: #fffdf8;
  border: 3px solid #060e1a;
  box-shadow: 2px 3px 0 #060e1a;
  font-family: var(--font-display);
  font-size: 26px;
  font-style: italic;
  line-height: 1;
  letter-spacing: 0.08em;
}

.fies-sub {
  display: inline-block;
  margin-top: -2px;
  padding: 2px 10px 1px;
  background: #0b182b;
  color: var(--yellow);
  border: 2px solid #060e1a;
  font-family: var(--font-display);
  font-size: 13px;
  line-height: 1;
  letter-spacing: 0.14em;
}

.compact {
  flex-direction: row;
  align-items: center;
  gap: 8px;
  line-height: 1;
}

.compact .wordmark-main {
  flex-direction: row;
  align-items: center;
  gap: 4px;
  line-height: 1;
}

.compact .flip {
  font-size: 26px;
  text-shadow:
    1px 0 0 #fff,
    -1px 0 0 #fff,
    0 1px 0 #fff,
    0 -1px 0 #fff,
    2px 2px 0 var(--ink);
}

.compact .seven {
  font-size: 34px;
  text-shadow:
    1px 0 0 #fff,
    -1px 0 0 #fff,
    0 1px 0 #fff,
    0 -1px 0 #fff,
    2px 2px 0 var(--red);
}

.compact.voll-fies .flip {
  text-shadow:
    1px 0 0 #fff,
    -1px 0 0 #fff,
    0 1px 0 #fff,
    0 -1px 0 #fff,
    2px 2px 0 #060e1a;
}

.compact .fies-lockup {
  margin-top: 0;
  transform: rotate(-4deg);
}

.compact .fies-banner {
  padding: 2px 8px 1px;
  border-width: 2px;
  box-shadow: 2px 2px 0 #060e1a;
  font-size: 16px;
  letter-spacing: 0.06em;
}
</style>
