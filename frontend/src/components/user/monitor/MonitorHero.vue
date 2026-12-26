<template>
  <section class="py-3 md:py-4">
    <div class="flex items-center justify-end gap-3 flex-wrap">
      <span
        v-if="items.length"
        class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tracking-wider uppercase"
        :class="overallChipClass"
      >
        <span
          class="w-1.5 h-1.5 rounded-full mr-1.5"
          :class="overallDotClass"
        ></span>
        {{ overallLabel }}
      </span>

      <button
        type="button"
        class="h-8 w-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-dark-700 transition-colors disabled:opacity-50"
        :disabled="loading"
        :title="t('common.refresh')"
        @click="emit('refresh')"
      >
        <Icon name="refresh" size="md" :class="loading ? 'animate-spin' : ''" />
      </button>

      <AutoRefreshButton
        v-if="autoRefresh"
        :enabled="autoRefresh.enabled.value"
        :interval-seconds="autoRefresh.intervalSeconds.value"
        :countdown="autoRefresh.countdown.value"
        :intervals="autoRefresh.intervals"
        @update:enabled="autoRefresh.setEnabled"
        @update:interval="autoRefresh.setInterval"
      />
    </div>
    <div class="filters">
      <div class="filter-row">
        <div class="platforms" role="group" :aria-label="t('channelStatus.allProviders')">
          <button v-for="option in platforms" :key="option.id" type="button"
                  :aria-pressed="provider === option.id" @click="emit('update:provider', option.id)">
            <ProviderIcon v-if="option.icon" :provider="option.icon" :size="14" />
            {{ option.label }} <small>{{ option.count }}</small>
          </button>
        </div>
        <label class="search">
          <Icon name="search" size="sm" />
          <input type="search" :value="query" :placeholder="t('channelStatus.searchPlaceholder')"
                 :aria-label="t('channelStatus.searchPlaceholder')"
                 @input="emit('update:query', ($event.target as HTMLInputElement).value)" />
        </label>
      </div>
      <div class="filter-row">
        <div class="options" role="group" :aria-label="t('dashboard.timeRange')">
          <span>{{ t('dashboard.timeRange') }}</span>
          <button v-for="opt in windowOptions" :key="opt.value" type="button"
                  :aria-pressed="window === opt.value" @click="emit('update:window', opt.value)">
            {{ opt.label }}
          </button>
        </div>
        <div class="options" role="group" :aria-label="t('channelStatus.sort')">
          <span>{{ t('channelStatus.sort') }}</span>
          <button v-for="key in sorts" :key="key" type="button" :aria-pressed="sort.key === key"
                  @click="emit('update:sort', { key, desc: key === sort.key ? !sort.desc : key === 'availability' })">
            {{ t(`channelStatus.${key}`) }}
            <template v-if="key !== 'defaultSort'">{{ (sort.key === key ? sort.desc : key === 'availability') ? '↓' : '↑' }}</template>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Icon from '@/components/icons/Icon.vue'
import AutoRefreshButton from '@/components/common/AutoRefreshButton.vue'
import { useChannelMonitorFormat } from '@/composables/useChannelMonitorFormat'
import type { UserMonitorView } from '@/api/channelMonitor'
import ProviderIcon from './ProviderIcon.vue'
import { platformKey, primaryPlatforms } from './probeMetrics'
const sorts = ['defaultSort', 'multiplier', 'availability', 'average', 'status'] as const
export type MonitorSort = { key: typeof sorts[number]; desc: boolean }
export type MonitorWindow = '7d' | '15d' | '30d'
export type OverallStatus = 'operational' | 'degraded'

const props = defineProps<{
  items: UserMonitorView[]
  query: string
  provider: string
  sort: MonitorSort
  overallStatus: OverallStatus
  window: MonitorWindow
  loading: boolean
  autoRefresh?: {
    enabled: { value: boolean }
    intervalSeconds: { value: number }
    countdown: { value: number }
    intervals: readonly number[]
    setEnabled: (v: boolean) => void
    setInterval: (v: number) => void
  }
}>()

const emit = defineEmits<{
  (e: 'update:provider', value: string): void
  (e: 'update:query', value: string): void
  (e: 'update:sort', value: MonitorSort): void
  (e: 'update:window', value: MonitorWindow): void
  (e: 'refresh'): void
}>()

const { t } = useI18n()
const { providerLabel } = useChannelMonitorFormat()
const platforms = computed(() => {
  const counts = new Map<string, number>()
  for (const item of props.items) {
    const key = platformKey(item.provider)
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  return [
    { id: '', label: t('channelStatus.allProviders'), count: props.items.length, icon: null },
    ...primaryPlatforms.map(id => ({ id, label: providerLabel(id), count: counts.get(id) || 0, icon: id })),
    { id: 'other', label: t('channelStatus.other'), count: counts.get('other') || 0, icon: null }
  ]
})

const windowOptions = computed<{ value: MonitorWindow; label: string }[]>(() => [
  { value: '7d', label: t('channelStatus.windowTab.7d') },
  { value: '15d', label: t('channelStatus.windowTab.15d') },
  { value: '30d', label: t('channelStatus.windowTab.30d') },
])

const overallLabel = computed(() => t(`channelStatus.overall.${props.overallStatus}`))

const overallChipClass = computed(() => {
  switch (props.overallStatus) {
    case 'operational':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
    case 'degraded':
    default:
      return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
  }
})

const overallDotClass = computed(() => {
  switch (props.overallStatus) {
    case 'operational':
      return 'bg-emerald-500 animate-pulse'
    case 'degraded':
    default:
      return 'bg-amber-500 animate-pulse'
  }
})

</script>

<style scoped>
.filters {
  margin-top: 16px;
  padding: 16px 22px;
  border: 1px solid var(--console-border);
  border-radius: 22px;
  color: var(--console-muted);
  background: var(--console-panel);
  box-shadow: var(--console-shadow);
}
.filter-row, .platforms, .options, .search, .platforms button {
  display: flex;
  align-items: center;
  gap: 5px;
}
.filter-row, .options, .platforms { flex-wrap: wrap; }
.filter-row { justify-content: space-between; gap: 12px; }
.filter-row + .filter-row { margin-top: 14px; }
.platforms button { font-size: 14px; font-weight: 500; padding: 6px 10px; border-radius: 20px; }
.platforms small { opacity: .8; }
.filters button:hover { color: var(--console-text); background: var(--console-soft); }
.filters button[aria-pressed="true"] { color: var(--console-accent); background: var(--console-active); font-weight: 600; }
.search {
  min-width: 0;
  flex: 1 1 200px;
  max-width: 300px;
  padding: 7px 11px;
  border: 1px solid var(--console-border);
  border-radius: 10px;
  font-size: 13px;
}
.search:focus-within { border-color: var(--console-accent); }
.search input { background: transparent; width: 100%; min-width: 0; outline: none; }
.options { font-size: 12px; }
.options button { padding: 4px 9px; border-radius: 7px; }
@media (max-width: 860px) {
  .filters { padding: 14px; border-radius: 16px; }
  .search { max-width: none; }
  .platforms button { font-size: 13px; padding: 5px 7px; }
  .options button { padding: 5px; }
}
</style>
