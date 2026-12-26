import type { Provider, UserMonitorView } from '@/api/channelMonitor'

export const historyLength = 30
export const primaryPlatforms: Provider[] = ['openai', 'anthropic', 'gemini', 'deepseek', 'grok']
export const platformKey = (provider: Provider) => primaryPlatforms.includes(provider) ? provider : 'other'

export function duration(ms: number | null | undefined) {
  if (ms == null || !Number.isFinite(ms) || ms < 0) return { value: '—', unit: '' }
  return ms >= 1000
    ? { value: (ms / 1000).toFixed(2), unit: 's' }
    : { value: String(Math.round(ms)), unit: 'ms' }
}

// 与状态条使用相同的采样窗口。缺失的延迟不计入分母。
export function averageLatency(item: UserMonitorView) {
  const samples = item.timeline?.slice(0, historyLength)
    .map(point => point.latency_ms)
    .filter((ms): ms is number => ms != null && Number.isFinite(ms) && ms >= 0) ?? []
  return samples.length ? samples.reduce((sum, ms) => sum + ms, 0) / samples.length : null
}
