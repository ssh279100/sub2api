import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createI18n } from 'vue-i18n'
import type { MonitorTimelinePoint, UserMonitorView } from '@/api/channelMonitor'
import zh from '@/i18n/locales/zh/dashboard'
import MonitorTimeline from '../monitor/MonitorTimeline.vue'
import MonitorCardGrid from '../monitor/MonitorCardGrid.vue'
import { averageLatency } from '../monitor/probeMetrics'

vi.mock('@/utils/featureFlags', () => ({ isChannelMonitorQuotaVisible: () => false }))
enableAutoUnmount(afterEach)

function options() {
  return {
    plugins: [createI18n({ legacy: false, locale: 'zh', messages: { zh } })],
    stubs: { ProviderIcon: true }
  }
}

function sample(index: number, latency: number | null = 1190): MonitorTimelinePoint {
  return {
    checked_at: new Date(2026, 11, 26, 10, 53 - index).toISOString(),
    status: 'operational', latency_ms: latency, ping_latency_ms: 12
  }
}

const tip = () => document.querySelector('[role="tooltip"]')?.textContent

describe('渠道检测条', () => {
  it('只展示最近 30 次，最右侧显示最新检测的本地时间、状态和两种延迟', async () => {
    const buckets = Array.from({ length: 31 }, (_, i) => sample(i, i === 30 ? 8000 : 1190))
    const view = mount(MonitorTimeline, { props: { buckets }, global: options() })
    const bars = view.findAll('[data-status]')
    expect(bars).toHaveLength(30)
    await bars[0].trigger('mouseenter')
    expect(tip()).toContain('12-26 10:24')
    await bars[29].trigger('mouseenter')
    expect(tip()).toContain('12-26 10:53 · 正常')
    expect(tip()).toContain('延迟 1.19s · Ping 12ms')
    await view.get('.track').trigger('mouseleave')
    expect(tip()).toBeUndefined()
  })

  it('无数据的空格不显示提示，失败记录保留缺失值', async () => {
    const buckets: MonitorTimelinePoint[] = [{ ...sample(0, null), status: 'failed', ping_latency_ms: null }]
    const view = mount(MonitorTimeline, { props: { buckets }, global: options() })
    expect(view.findAll('[aria-hidden]')).toHaveLength(29)
    await view.get('[data-status]').trigger('click')
    expect(tip()).toContain('失败')
    expect(tip()).toContain('延迟 — · Ping —')
    await view.get('[aria-hidden]').trigger('mouseenter')
    expect(tip()).toBeUndefined()
    await view.setProps({ buckets: [] })
    expect(view.findAll('[data-status]')).toHaveLength(0)
  })

  it('方向键切换记录，退出键和刷新关闭提示', async () => {
    const buckets: MonitorTimelinePoint[] = [sample(0), { ...sample(1, 0), status: 'degraded' }]
    const view = mount(MonitorTimeline, { props: { buckets }, attachTo: document.body, global: options() })
    const [oldest, latest] = view.findAll('[data-status]')
    await latest.trigger('keydown', { key: 'ArrowLeft' })
    expect(tip()).toContain('降级')
    expect(tip()).toContain('延迟 0ms')
    await oldest.trigger('keydown', { key: 'Escape' })
    expect(tip()).toBeUndefined()
    await latest.trigger('mouseenter')
    await view.setProps({ buckets: [sample(0)] })
    expect(tip()).toBeUndefined()
  })
})

function channel(id: number, provider: UserMonitorView['provider'], latency: number | null): UserMonitorView {
  return {
    id, provider, name: '线路' + id, group_name: '分组' + id,
    primary_model: 'model-' + id, primary_status: 'operational',
    primary_latency_ms: latency, primary_ping_latency_ms: null,
    availability_7d: 100, timeline: [sample(0, latency)],
    extra_models: [{ model: 'Extra-' + id, status: 'operational', latency_ms: null }]
  }
}

function grid() {
  return mount(MonitorCardGrid, {
    props: {
      items: [channel(1, 'openai', null), channel(2, 'kimi', 400), channel(3, 'openai', 800)],
      rates: new Map([['分组2', 0.8], ['分组3', 0.2]]),
      window: '7d', sort: { key: 'defaultSort', desc: false }, provider: '', query: '',
      loading: false, detailCache: {}
    },
    global: options()
  })
}

describe('渠道卡片', () => {
  it('仅用最近 30 次中的有效延迟计算平均值', () => {
    const item = channel(1, 'openai', null)
    item.timeline = Array.from({ length: 31 }, (_, i) => sample(i, i === 30 ? 9000 : null))
    expect(averageLatency(item)).toBeNull()
    item.timeline[0] = sample(0, 100)
    item.timeline[1] = sample(1, 300)
    expect(averageLatency(item)).toBe(200)
  })

  it('组合平台和附加模型搜索，可清除空结果', async () => {
    const view = grid()
    await view.setProps({ provider: 'other', query: ' extra-2 ' })
    expect(view.findAll('article')).toHaveLength(1)
    expect(view.text()).toContain('线路2')
    await view.setProps({ provider: 'openai' })
    expect(view.text()).toContain('没有匹配的渠道')
    await view.get('button').trigger('click')
    expect(view.emitted('reset')).toHaveLength(1)
  })

  it('倍率和延迟都能双向排序，缺少数据的排在最后', async () => {
    const view = grid()
    const names = () => view.findAll('article button').map(button => button.text())
    for (const key of ['multiplier', 'average'] as const) {
      const expected = key === 'multiplier' ? ['线路3', '线路2'] : ['线路2', '线路3']
      await view.setProps({ sort: { key, desc: false } })
      expect(names()).toEqual([...expected, '线路1'])
      await view.setProps({ sort: { key, desc: true } })
      expect(names()).toEqual([...expected.reverse(), '线路1'])
    }
  })

  it('点击状态条仅显示浮窗，点击标题打开详情', async () => {
    const view = grid()
    await view.get('.track [data-status]').trigger('click')
    expect(tip()).toContain('Ping 12ms')
    expect(view.emitted('cardClick')).toBeUndefined()
    await view.get('article button').trigger('click')
    expect(view.emitted('cardClick')).toHaveLength(1)
  })
})
