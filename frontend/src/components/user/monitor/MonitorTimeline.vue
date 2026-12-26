<template>
  <div class="history">
    <div class="mb-2 flex justify-between gap-2">
      <span>{{ t('monitorCommon.history60pts', { n: length }) }}</span>
      <slot />
    </div>
    <div v-if="maintenance" class="text-center">{{ t('monitorCommon.maintenancePaused') }}</div>
    <div v-else ref="track" class="track" @mouseleave="dismiss" @keydown.esc.stop="dismiss">
      <span v-for="n in length - bars.length" :key="'empty-' + n" class="segment"
            aria-hidden="true" @mouseenter="dismiss" @click.stop="dismiss"></span>
      <span
        v-for="(bar, i) in bars"
        :key="bar.point.checked_at"
        class="segment"
        role="img"
        :data-status="bar.point.status"
        :class="{ highlighted: active === bar }"
        :tabindex="i === bars.length - 1 ? 0 : -1"
        :aria-label="bar.heading + ' · ' + bar.details"
        @mouseenter="show($event, bar)"
        @focus="show($event, bar)"
        @blur="dismiss"
        @keydown.left.prevent="step($event, -1)"
        @keydown.right.prevent="step($event, 1)"
        @click.stop="show($event, bar)"
      ></span>
    </div>
    <div class="mt-1.5 flex justify-between text-[11px]">
      <span>{{ t('monitorCommon.past') }}</span>
      <span>{{ t('monitorCommon.now') }}</span>
    </div>
    <Teleport to="body">
      <div v-if="active" ref="tooltip" role="tooltip" class="probe-tooltip" :style="position">
        <strong>{{ active.heading }}</strong>
        <div>{{ active.details }}</div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef, nextTick, onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { MonitorTimelinePoint } from '@/api/channelMonitor'
import { useChannelMonitorFormat } from '@/composables/useChannelMonitorFormat'
import { duration, historyLength } from './probeMetrics'

const props = withDefaults(defineProps<{
  buckets?: MonitorTimelinePoint[]
  length?: number
  maintenance?: boolean
}>(), {
  buckets: () => [],
  length: historyLength,
  maintenance: false
})

const { t } = useI18n()
const { statusLabel } = useChannelMonitorFormat()
const track = ref<HTMLElement>()
const tooltip = ref<HTMLElement>()
const position = ref({ left: '', top: '', transform: '' })

function timestamp(iso: string) {
  const date = new Date(iso)
  if (!Number.isFinite(date.getTime())) return '—'
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// 接口按时间倒序返回，右端固定为最新检测。空位不生成提示。
const bars = computed(() => (props.buckets ?? []).slice(0, props.length).reverse().map(point => {
  const latency = duration(point.latency_ms)
  const ping = duration(point.ping_latency_ms)
  return {
    point,
    heading: `${timestamp(point.checked_at)} · ${statusLabel(point.status)}`,
    details: `${t('channelStatus.latency')} ${latency.value}${latency.unit} · Ping ${ping.value}${ping.unit}`
  }
}))
type Bar = typeof bars.value[number]
const active = shallowRef<Bar>()

async function show(event: Event, bar: Bar) {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const below = rect.top < 84
  position.value = {
    left: `${rect.left + rect.width / 2}px`,
    top: `${below ? rect.bottom + 10 : rect.top - 10}px`,
    transform: below ? 'translateX(-50%)' : 'translate(-50%, -100%)'
  }
  active.value = bar
  await nextTick()
  if (!tooltip.value || active.value !== bar) return
  const margin = tooltip.value.offsetWidth / 2 + 8
  const center = Math.max(margin, Math.min(rect.left + rect.width / 2, document.documentElement.clientWidth - margin))
  position.value.left = `${center}px`
}

function step(event: KeyboardEvent, delta: number) {
  const el = event.currentTarget as HTMLElement
  const sibling = delta < 0 ? el.previousElementSibling : el.nextElementSibling
  if (sibling instanceof HTMLElement && sibling.hasAttribute('data-status')) sibling.focus()
}

function dismiss() { active.value = undefined }
function outside(event: Event) {
  if (!track.value?.contains(event.target as Node)) dismiss()
}

// 仅在提示打开时监听窗口变化，避免每张卡片长期绑定全局事件。
function removeListeners() {
  window.removeEventListener('scroll', dismiss, true)
  window.removeEventListener('resize', dismiss)
  document.removeEventListener('pointerdown', outside)
}
watch(active, (bar, previous) => {
  if (!bar) removeListeners()
  else if (!previous) {
    window.addEventListener('scroll', dismiss, true)
    window.addEventListener('resize', dismiss)
    document.addEventListener('pointerdown', outside)
  }
})
watch([bars, () => props.maintenance], dismiss)
onBeforeUnmount(removeListeners)
</script>

<style scoped>
.history {
  width: 100%;
  border-top: 1px solid var(--console-border);
  margin-top: 16px;
  padding-top: 16px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--console-muted);
}
.track { display: flex; height: 20px; margin-inline: -1.5px; }
.segment { flex: 1; min-width: 0; padding-inline: 1.5px; outline: none; }
.segment::before {
  content: '';
  display: block;
  height: 100%;
  border-radius: 4px;
  background: var(--console-border);
}
.segment[data-status] { cursor: help; }
.segment[data-status="operational"]::before { background: #159771; }
.segment[data-status="degraded"]::before { background: #da971f; }
.segment:is([data-status="failed"], [data-status="error"])::before { background: #d24c52; }
.segment:is(.highlighted, :focus-visible)::before {
  position: relative;
  z-index: 1;
  transform: scaleY(1.12);
  box-shadow: 0 0 0 2px #d7d9ff, 0 0 0 4px #7168e0;
}
.probe-tooltip {
  position: fixed;
  z-index: 1000;
  pointer-events: none;
  width: max-content;
  max-width: calc(100vw - 16px);
  padding: 9px 12px;
  border-radius: 12px;
  background: #202330;
  color: #e6e9f0;
  font-size: 13px;
  line-height: 1.5;
  box-shadow: 0 8px 24px #03081738;
}
.probe-tooltip strong { display: block; color: white; margin-bottom: 3px; }
</style>
