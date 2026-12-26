<template>
  <div class="endpoint">Base URL <strong>{{ baseUrl }}</strong></div>
  <div ref="terminal" class="terminal-container" :class="{ revealed }">
    <div class="toolbar">
      <div class="lights" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="example-options" role="group" :aria-label="t('home.connect.label')">
        <button v-for="name in tabs" :key="name" :aria-pressed="name === selected" @click="selected = name">
          {{ name }}
        </button>
      </div>
      <button class="copy" @click="copyToClipboard(code)">
        <Icon :name="copied ? 'check' : 'copy'" size="xs" />
        {{ copied ? t('common.copied') : t('common.copy') }}
      </button>
    </div>
    <pre :key="selected" tabindex="0"><code><span v-if="selected === 'cURL'" class="prompt" aria-hidden="true">$ </span><span
      v-for="(token, i) in tokens" :key="i" :class="token.style"
    >{{ token.text }}</span></code><span class="cursor" aria-hidden="true"></span></pre>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Icon from '@/components/icons/Icon.vue'
import { useClipboard } from '@/composables/useClipboard'

const { t } = useI18n()
const { copied, copyToClipboard } = useClipboard()
const props = defineProps<{ baseUrl: string }>()
const tabs = ['cURL', 'Python', 'Claude Code'] as const
const selected = ref<typeof tabs[number]>('cURL')
const terminal = ref<HTMLElement>()
const revealed = ref(false)
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!terminal.value || !window.IntersectionObserver) return
  observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    revealed.value = true
    observer?.disconnect()
  }, { threshold: .2 })
  observer.observe(terminal.value)
})
onBeforeUnmount(() => observer?.disconnect())

// 示例仅使用环境变量，不读取用户真实密钥。复制内容与展示内容共用同一份文本。
const code = computed(() => {
  const url = props.baseUrl.replace(/'/g, '%27')
  switch (selected.value) {
    case 'Python':
      return `import os
from anthropic import Anthropic

client = Anthropic(
    base_url='${url}', api_key=os.environ["API_KEY"]
)
reply = client.messages.create(
    model="claude-sonnet-4-5", max_tokens=256,
    messages=[{"role": "user", "content": "Hello, stars"}]
)
print(reply.content[0].text)`
    case 'Claude Code':
      return `export ANTHROPIC_BASE_URL='${url}'
export ANTHROPIC_AUTH_TOKEN="$API_KEY"

claude`
    default:
      return `curl '${url}/v1/messages' \\
    -H "x-api-key: $API_KEY" \\
    -H "anthropic-version: 2023-06-01" \\
    -H "content-type: application/json" \\
    -d '{"model":"claude-sonnet-4-5","max_tokens":256,
         "messages":[{"role":"user","content":"Hello, stars"}]}'`
  }
})

const tokens = computed(() => code.value.split(/("[^"]*"|'[^']*'|\b(?:curl|import|from|export|print|claude)\b|-[Hd]\b)/g)
  .map(text => ({
    text,
    style: /^["']/.test(text) ? 'string' : /^-[Hd]$/.test(text) ? 'flag' : /^\w+$/.test(text) ? 'command' : ''
  })))
</script>

<style scoped>
.endpoint {
  display: inline-block;
  max-width: 100%;
  margin-block: 24px;
  color: var(--subtle);
  font: 13px/1.5 ui-monospace, Consolas, monospace;
  border: 1px solid var(--line);
  background: var(--panel);
  border-radius: 12px;
  padding: 10px 16px;
}
.endpoint strong { color: var(--gold); margin-left: 4px; }
.terminal-container {
  border-radius: 20px;
  border: 1px solid #ffffff1a;
  background: linear-gradient(155deg, #101529ea, #050819fa);
  color: #e4edf9;
  box-shadow: 0 18px 45px -12px #5854cf55;
  overflow: hidden;
}
.toolbar, .example-options, .lights, .copy { display: flex; align-items: center; gap: 6px; }
.toolbar {
  min-height: 48px;
  padding-inline: 16px;
  font-size: 13px;
  background: #ffffff09;
  border-bottom: 1px solid #ffffff0d;
  color: #aeb8d0;
}
.lights { margin-right: 14px; }
.lights i { width: 12px; height: 12px; border-radius: 50%; background: #ed6576; }
.lights i:nth-child(2) { background: #e0b641; }
.lights i:last-child { background: #36bd8a; }
.example-options button { border-radius: 7px; padding: 4px 11px; }
.example-options button[aria-pressed="true"], .example-options button:hover { color: white; background: #ffffff16; }
.copy { margin-left: auto; padding-block: 9px; }
.copy:hover { color: white; }
pre {
  margin: 0;
  padding: 20px 24px;
  height: 270px;
  overflow-x: auto;
  font: 13px/20px ui-monospace, Consolas, monospace;
}
.command { color: #c5b7fa; }
.flag { color: #77ccf7; }
.string { color: #8df4c1; }
.prompt { color: #ffdc69; user-select: none; }
.cursor {
  display: inline-block;
  width: 7px;
  height: 14px;
  margin-left: 3px;
  vertical-align: middle;
  background: #ffdc69;
}
@media (prefers-reduced-motion: no-preference) {
  .revealed pre { animation: print-lines .65s steps(11); }
  .cursor { animation: blink 1s steps(2) infinite; }
}
@keyframes blink { 50% { opacity: 0; } }
@keyframes print-lines { from { clip-path: inset(0 0 100%); } to { clip-path: inset(0); } }
@media (max-width: 1070px) {
  .lights { display: none; }
  .toolbar { padding-inline: 10px; font-size: 12px; }
  .example-options { gap: 2px; }
  .example-options button { padding: 6px; }
  pre { padding: 14px; font-size: 12px; height: 260px; }
}
@media (max-width: 360px) { .copy svg { display: none; } }
</style>
