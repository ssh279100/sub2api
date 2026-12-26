<template>
  <article class="monitor-card" @click="emit('click')">
    <div class="flex w-full items-start gap-3">
      <div class="provider"><ProviderIcon :provider="item.provider" :size="22" /></div>
      <div class="min-w-0 flex-1">
        <button type="button" class="block max-w-full truncate font-bold" :title="item.name">
          {{ item.name }}
        </button>
        <div class="metadata">
          <span class="truncate" :title="model">{{ model }}</span>
          <span v-if="item.group_name" class="rate" :title="item.group_name">
            {{ rate != null ? t('channelStatus.multiplier') + ' x' + rate : item.group_name }}
          </span>
        </div>
      </div>
      <span class="status" :data-status="item.primary_status">
        {{ statusLabel(item.primary_status) }}
      </span>
    </div>

    <div class="metrics">
      <div>
        {{ t('channelStatus.average') }}
        <strong>{{ average.value }}<small>{{ average.unit }}</small></strong>
        <span>{{ t('channelStatus.samples') }}</span>
      </div>
      <div>
        {{ t('channelStatus.availability') }}
        <strong>{{ availabilityValue?.toFixed(2) ?? '—' }}<small v-if="availabilityValue != null">%</small></strong>
        <span>{{ t(`channelStatus.windowTab.${window}`) }}</span>
      </div>
      <div>
        {{ t('channelStatus.cache') }}
        <strong>—</strong>
        <span>{{ t('channelStatus.noStats') }}</span>
      </div>
    </div>
    <MonitorQuotaView v-if="quotaVisible" :snapshot="item.latest_quota" class="mt-2" />
    <div class="mt-auto">
      <MonitorTimeline :buckets="item.timeline">
        <span v-if="item.extra_models?.length">{{ t('monitorCommon.extraModelsCount', { n: item.extra_models.length }) }}</span>
      </MonitorTimeline>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { UserMonitorView } from '@/api/channelMonitor'
import { useChannelMonitorFormat } from '@/composables/useChannelMonitorFormat'
import { isChannelMonitorQuotaVisible } from '@/utils/featureFlags'
import ProviderIcon from './ProviderIcon.vue'
import MonitorTimeline from './MonitorTimeline.vue'
import MonitorQuotaView from '@/components/common/MonitorQuotaView.vue'
import { averageLatency, duration } from './probeMetrics'

const props = defineProps<{
  item: UserMonitorView
  window: '7d' | '15d' | '30d'
  availabilityValue: number | null
  rate?: number
}>()
const emit = defineEmits<{ (e: 'click'): void }>()
const { t } = useI18n()
const { statusLabel, providerLabel, formatMonitorModel } = useChannelMonitorFormat()
const model = computed(() => `${providerLabel(props.item.provider)} · ${formatMonitorModel(props.item.primary_model)}`)
const average = computed(() => duration(averageLatency(props.item)))
const quotaVisible = computed(() => isChannelMonitorQuotaVisible() && !!props.item.latest_quota)
</script>

<style scoped>
.monitor-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 20px;
  border-radius: 16px;
  background: var(--console-panel);
  color: var(--console-text);
  border: 1px solid var(--console-border);
  box-shadow: var(--console-shadow);
  cursor: pointer;
  transition: border-color .18s, box-shadow .18s;
  container-type: inline-size;
}
.monitor-card:is(:hover, :focus-within) {
  border-color: color-mix(in srgb, var(--console-accent) 40%, var(--console-border));
  box-shadow: 0 8px 22px #071b3412;
}
.provider {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 13px;
  background: var(--console-soft);
}
.metadata {
  margin-top: 3px;
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  color: var(--console-muted);
}
.rate {
  max-width: 56%;
  flex-shrink: 0;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  padding: 1px 6px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 650;
  color: #7050b8;
  background: #9566ff20;
}
.dark .rate { color: #c7b5ff; }
.status {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-top: 2px;
  font-size: 12px;
  font-weight: 700;
  color: var(--console-muted);
}
.status::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.status[data-status="operational"] { color: #00855e; }
.status[data-status="degraded"] { color: #996219; }
.status:is([data-status="failed"], [data-status="error"]) { color: #be3349; }
.dark .status[data-status="operational"] { color: #34d7a5; }
.dark .status[data-status="degraded"] { color: #ffc160; }
.dark .status:is([data-status="failed"], [data-status="error"]) { color: #ff7380; }
.metrics {
  display: grid;
  grid-template-columns: 32% 37% 31%;
  border-top: 1px solid var(--console-border);
  margin-top: 20px;
  padding-top: 16px;
  font-size: 12px;
  color: var(--console-muted);
}
.metrics > div + div {
  padding-left: clamp(8px, 3.5cqw, 16px);
  border-left: 1px solid var(--console-border);
}
.metrics strong {
  display: block;
  margin: 5px 0 3px;
  font-size: clamp(18px, 7.6cqw, 26px);
  font-variant-numeric: tabular-nums;
  letter-spacing: -.04em;
  color: var(--console-text);
  line-height: 1.2;
}
.metrics small { font-size: 12px; font-weight: 500; margin-left: 2px; color: var(--console-muted); }
.metrics span { font-size: 11px; }
@container (max-width: 285px) {
  .metrics strong { font-size: 6.5cqw; }
  .metrics small, .metrics, .rate { font-size: 10px; }
  .provider { width: 36px; height: 36px; }
  .metadata { font-size: 11px; }
}
@media (max-width: 390px) { .monitor-card { padding: 15px; } }
</style>
