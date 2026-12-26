<template>
  <div>
    <div
      v-if="loading && items.length === 0"
      class="monitor-grid"
    >
      <div
        v-for="i in 6"
        :key="i"
        class="p-5 rounded-2xl min-h-[280px] bg-white/70 dark:bg-dark-800/60 border border-gray-200/80 dark:border-dark-700/70 animate-pulse"
      >
        <div class="flex items-start gap-3">
          <div class="w-9 h-9 rounded-xl bg-gray-200 dark:bg-dark-700"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 w-2/3 rounded bg-gray-200 dark:bg-dark-700"></div>
            <div class="h-3 w-1/2 rounded bg-gray-200 dark:bg-dark-700"></div>
          </div>
          <div class="h-6 w-16 rounded-full bg-gray-200 dark:bg-dark-700"></div>
        </div>
        <div class="mt-5 grid grid-cols-2 gap-2">
          <div class="h-16 rounded-xl bg-gray-100 dark:bg-dark-900/40"></div>
          <div class="h-16 rounded-xl bg-gray-100 dark:bg-dark-900/40"></div>
        </div>
        <div class="mt-6 h-5 w-full rounded bg-gray-100 dark:bg-dark-900/40"></div>
      </div>
    </div>

    <EmptyState
      v-else-if="items.length === 0"
      :title="t('channelStatus.empty.title')"
      :description="t('channelStatus.empty.description')"
    />

    <div v-else-if="!rows.length" class="card p-10 text-center text-sm">
      <p>{{ t('channelStatus.noMatches') }}</p>
      <button class="btn btn-secondary mt-4" @click="emit('reset')">{{ t('channelStatus.reset') }}</button>
    </div>
    <div v-else class="monitor-grid">
      <MonitorCard
        v-for="{ item, availability, rate } in rows"
        :key="item.id"
        :item="item"
        :window="window"
        :availability-value="availability"
        :rate="rate"
        @click="emit('cardClick', item)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'
import type { MonitorSort } from './MonitorHero.vue'
import { averageLatency, platformKey } from './probeMetrics'
import type { UserMonitorView, UserMonitorDetail } from '@/api/channelMonitor'
import EmptyState from '@/components/common/EmptyState.vue'
import MonitorCard from './MonitorCard.vue'

const props = defineProps<{
  items: UserMonitorView[]
  window: '7d' | '15d' | '30d'
  query: string
  provider: string
  sort: MonitorSort
  rates: Map<string, number>
  loading: boolean
  detailCache: Record<number, UserMonitorDetail>
}>()

const emit = defineEmits<{
  (e: 'reset'): void
  (e: 'cardClick', item: UserMonitorView): void
}>()

const { t } = useI18n()
const rank = { operational: 0, degraded: 1, failed: 2, error: 3 }
const rows = computed(() => {
  const q = props.query.trim().toLowerCase()
  const { key, desc } = props.sort
  const result = props.items
    .filter(item => !props.provider || platformKey(item.provider) === props.provider)
    .filter(item => !q || [item.name, item.primary_model, item.group_name, item.provider, ...(item.extra_models || []).map(m => m.model)]
      .some(value => value?.toLowerCase().includes(q)))
    .map(item => {
      const availability = resolveAvailability(item)
      const rate = props.rates.get(item.group_name?.trim())
      const values = {
        defaultSort: 0,
        availability,
        multiplier: rate,
        status: rank[item.primary_status],
        average: key === 'average' ? averageLatency(item) : null
      }
      return { item, availability, rate, value: values[key] }
    })
  if (key === 'defaultSort') return result
  return result.sort((a, b) => {
    if (a.value == null || b.value == null) return Number(a.value == null) - Number(b.value == null)
    return desc ? b.value - a.value : a.value - b.value
  })
})

function resolveAvailability(item: UserMonitorView): number | null {
  if (props.window === '7d') {
    return item.availability_7d ?? null
  }
  const detail = props.detailCache[item.id]
  if (!detail) return null
  const primary = detail.models.find(m => m.model === item.primary_model)
  if (!primary) return null
  return props.window === '15d' ? primary.availability_15d ?? null : primary.availability_30d ?? null
}
</script>

<style scoped>
.monitor-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 328px), 1fr));
  gap: 16px;
}
</style>
