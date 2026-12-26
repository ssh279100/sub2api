<template>
  <canvas ref="canvas" aria-hidden="true"></canvas>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { createShapes, satellites, type Scene } from './constellations'

const props = defineProps<{ dark: boolean }>()
const emit = defineEmits<{ 'scroll-state': [boolean] }>()
const canvas = ref<HTMLCanvasElement>()
let dispose: (() => void) | undefined

onMounted(() => {
  const el = canvas.value
  if (!el || !window.CanvasRenderingContext2D) return
  const canvasNode = el
  const context = canvasNode.getContext('2d')
  if (!context) return
  const ctx = context
  const sections = Array.from(el.parentElement!.querySelectorAll<HTMLElement>('[data-sky]'))
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const mobile = window.matchMedia('(max-width: 820px)')
  const count = mobile.matches ? 2400 : 4200
  const shapes = createShapes(count)
  const stars = Array.from({ length: 285 }, () => ({
    x: Math.random(), y: Math.random(), size: .5 + Math.random() * 1.6
  }))
  const dust = Array.from({ length: count }, (_, i) => ({
    x: 0, y: 0, phase: i * 2.4,
    dx: (Math.random() + Math.random() - 1) * 4,
    dy: (Math.random() + Math.random() - 1) * 4,
    size: .65 + Math.random() * 1.25
  }))
  const pointer = { x: -100, y: -100 }
  let scene: Scene = 'brand'
  let width = 0, height = 0, scale = 1, cx = 0, cy = 0
  let lastFrame = 0, frame = 0, changed = 0
  let scrolled = false

  function layout() {
    const previous = scene
    // 手机上的图案放在各段文字上方，桌面端固定在右侧。
    const limit = mobile.matches ? height * .69 : height * .5
    const active = sections.find(section => section.getBoundingClientRect().bottom > limit) || sections[sections.length - 1]
    const rect = active.getBoundingClientRect()
    scene = active.dataset.sky as Scene
    if (mobile.matches) {
      const textTop = active.querySelector('.copy-block')?.getBoundingClientRect().top
      const space = textTop ? textTop - rect.top - 95 : 0
      scale = Math.min(width * .8, 376) / 500
      cx = width / 2
      cy = rect.top + 75 + space / 2
    } else {
      scale = Math.min(rect.width * .425, height * .77) / 500
      cx = rect.left + rect.width * .755
      cy = height * .5
    }
    if (scene !== previous) changed = performance.now()
    if (scrolled !== (window.scrollY > 12)) {
      scrolled = !scrolled
      emit('scroll-state', scrolled)
    }
    if (reduced.matches) draw(performance.now(), true)
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    width = canvasNode.clientWidth
    height = canvasNode.clientHeight
    canvasNode.width = Math.round(width * ratio)
    canvasNode.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    layout()
    draw(performance.now(), true)
  }

  function draw(now: number, immediate = false) {
    const time = reduced.matches ? 0 : now / 1000
    const dt = Math.min(64, now - lastFrame)
    lastFrame = now
    ctx.clearRect(0, 0, width, height)
    const colors = props.dark ? ['#fffef5', '#ffe499', '#c6deff'] : ['#2f276d', '#b95512', '#683cbd']
    for (let i = 0; i < stars.length; i++) {
      const star = stars[i]
      const x = star.x * width, y = star.y * height
      ctx.fillStyle = colors[i % 3]
      ctx.globalAlpha = (.52 + .35 * Math.sin(i + time)) * (props.dark ? 1 : .6)
      ctx.fillRect(x, y, star.size, star.size)
      if (i % 9 === 0) {
        ctx.globalAlpha *= .13
        ctx.beginPath()
        ctx.arc(x, y, 4 + star.size * 2, 0, 2 * Math.PI)
        ctx.fill()
      }
    }

    const field = scene === 'field'
    const points = shapes[scene]
    const moons = scene === 'orbit' ? satellites(time) : null
    const age = now - changed
    const snap = immediate || reduced.matches || mobile.matches
    const drift = snap || age > 900 ? 0 : Math.sin(Math.PI * age / 900) * 35
    const blend = snap ? 1 : 1 - Math.exp(-dt / 105)
    const offset = Math.sin(time * .85) * 4
    const cursor = .55 + .45 * Math.cos(time * 4)
    for (let i = 0; i < dust.length; i++) {
      const p = dust[i]
      const target = points[i]
      let x = field ? target.x * width : cx + (target.x - 250) * scale
      let y = field ? target.y * height : cy + (target.y - 250) * scale
      if (moons && i < count * .15) {
        const moon = moons[i % 3]
        x = cx + (moon.x - 250 + 17 * Math.cos(p.phase)) * scale
        y = cy + (moon.y - 250 + 17 * Math.sin(p.phase)) * scale
      }
      x += p.dx * (1 + drift) + Math.sin(time + p.phase)
      y += p.dy * (1 + drift) + Math.cos(time + p.phase) + offset
      const dx = x - pointer.x, dy = y - pointer.y
      const distance = dx * dx + dy * dy
      if (distance < 6400 && !reduced.matches && !field) {
        const push = (1 - Math.sqrt(distance) / 80) ** 2 * 3
        x += dx * push
        y += dy * push
      }
      p.x += (x - p.x) * blend
      p.y += (y - p.y) * blend
      const blink = scene === 'terminal' && target.x > 280 && !reduced.matches ? cursor : 1
      ctx.globalAlpha = (.65 + .33 * Math.sin(time * 2 + p.phase)) * blink * (field ? .22 : 1)
      ctx.fillStyle = colors[Math.max(0, i % 5 - 2)]
      ctx.fillRect(p.x, p.y, p.size, p.size)
    }
    ctx.globalAlpha = 1
  }

  function animate(now: number) {
    if (now - lastFrame >= 30) draw(now)
    frame = requestAnimationFrame(animate)
  }
  function restart() {
    cancelAnimationFrame(frame)
    resize()
    if (!reduced.matches) frame = requestAnimationFrame(animate)
  }
  function move(event: PointerEvent) {
    pointer.x = event.clientX
    pointer.y = event.clientY
  }
  function leave() { pointer.x = pointer.y = -100 }

  restart()
  const stop = watch(() => props.dark, () => draw(performance.now(), true))
  window.addEventListener('scroll', layout, { passive: true })
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', move)
  document.addEventListener('pointerleave', leave)
  reduced.addEventListener('change', restart)
  dispose = () => {
    stop()
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', layout)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', move)
    document.removeEventListener('pointerleave', leave)
    reduced.removeEventListener('change', restart)
  }
})
onBeforeUnmount(() => dispose?.())
</script>

<style scoped>
canvas {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
}
</style>
