<template>
  <div class="ticker">
    <span aria-hidden="true">✦</span>
    <span aria-hidden="true" class="typed">{{ phrases[index].slice(0, length) }}</span>
    <span class="sr-only">{{ phrases[0] }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const props = defineProps<{ subtitle?: string }>()
const phrases = computed(() => {
  const lines = [t('home.hero.models'), t('home.hero.failover'), t('home.hero.cost')]
  const subtitle = props.subtitle?.trim()
  if (subtitle && !['AI API Gateway Platform', 'Subscription to API Conversion Platform'].includes(subtitle)) {
    lines.unshift(subtitle)
  }
  return lines
})
const index = ref(0)
const length = ref(phrases.value[0].length)
let timer: number
let deleting = true

function tick() {
  length.value += deleting ? -1 : 1
  if (length.value <= 0) {
    index.value = (index.value + 1) % phrases.value.length
    deleting = false
  } else if (length.value >= phrases.value[index.value].length) {
    deleting = true
    timer = window.setTimeout(tick, 3000)
    return
  }
  timer = window.setTimeout(tick, deleting ? 32 : 74)
}

onMounted(() => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    timer = window.setTimeout(tick, 3000)
  }
})
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<style scoped>
.ticker {
  display: flex;
  gap: 9px;
  color: var(--gold);
  font: 500 clamp(13px, 1.2vw, 16px)/1.6 ui-monospace, Consolas, monospace;
  margin-top: 24px;
  min-height: 1.6em;
}
.ticker > span:first-child { color: #d680d7; }
.typed::after { content: ''; border-right: 2px solid; margin-left: 2px; animation: blink .9s steps(2) infinite; }
@keyframes blink { 50% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .typed::after { display: none; } }
</style>
