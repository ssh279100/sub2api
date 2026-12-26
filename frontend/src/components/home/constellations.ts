export type Scene = 'brand' | 'orbit' | 'field' | 'chart' | 'terminal' | 'star'
export type Point = { x: number; y: number }

const tau = Math.PI * 2

// 所有轮廓共用 500 × 500 坐标系，粒子可以在不同形状之间连续移动。
function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(radius, radius)
  ctx.lineWidth = 2 / radius
  ctx.stroke(new Path2D('M0 -1 Q.07 -.1 1 0 Q.07 .1 0 1 Q-.07 .1 -1 0 Q-.07 -.1 0 -1Z'))
  ctx.restore()
}

function monogram(ctx: CanvasRenderingContext2D) {
  // 粒子标识使用品牌指定的小写字母，独立于后台站点名称。
  const initials = 'bm'
  ctx.save()
  ctx.font = '900 300px "Arial Black", Arial, sans-serif'
  const metrics = ctx.measureText(initials)
  const width = metrics.actualBoundingBoxRight + metrics.actualBoundingBoxLeft
  const height = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent
  ctx.translate(8, 364)
  ctx.transform(Math.min(425 / width, 1.5), 0, -.21, 230 / height, 0, 0)
  ctx.strokeText(initials, metrics.actualBoundingBoxLeft, -metrics.actualBoundingBoxDescent)
  ctx.restore()
  sparkle(ctx, 454, 83, 46)
}

// 从离屏画布的描边抽样。只在进入首页时计算一次，动画期间不再读取像素。
export function createShapes(count: number) {
  const mask = document.createElement('canvas')
  mask.width = mask.height = 500
  const ctx = mask.getContext('2d', { willReadFrequently: true })!
  ctx.lineWidth = 2
  ctx.lineJoin = 'round'

  function sample() {
    const pixels = ctx.getImageData(0, 0, 500, 500).data
    const outline: number[] = []
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 90) outline.push(i >> 2)
    }
    ctx.clearRect(0, 0, 500, 500)
    return Array.from({ length: count }, () => {
      const n = outline[Math.floor(Math.random() * outline.length)]
      return { x: n % 500, y: Math.floor(n / 500) }
    })
  }

  monogram(ctx)
  const brand = sample()

  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.ellipse(250, 250, 229, 98, Math.PI / 2 + i * Math.PI / 3, 0, tau)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(250, 250, 27, 0, tau)
  ctx.stroke()
  const orbit = sample()

  const heights = [148, 257, 201, 372]
  heights.forEach((height, i) => ctx.strokeRect(6 + i * 136, 451 - height, 79, height))
  ctx.stroke(new Path2D('M45 274 L182 163 L318 221 L454 45'))
  const chart = sample()

  ctx.stroke(new Path2D('M75 94 L270 250 L75 406 L49 370 L201 250 L49 130 Z M290 341 H459 V377 H290 Z'))
  const terminal = sample()

  sparkle(ctx, 250, 250, 197)
  ctx.beginPath()
  ctx.ellipse(250, 250, 245, 78, -.4, -.32, Math.PI + .65)
  ctx.stroke()
  const star = sample()
  const field = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random() }))
  return { brand, orbit, chart, terminal, star, field }
}

// 三颗小星体沿各自的椭圆公转。
export function satellites(time: number) {
  return [0, 1, 2].map(i => {
    const tilt = Math.PI / 2 + i * Math.PI / 3
    const phase = time * (.42 + i * .08) + i * 2.6
    const x = 229 * Math.cos(phase)
    const y = 98 * Math.sin(phase)
    return {
      x: 250 + x * Math.cos(tilt) - y * Math.sin(tilt),
      y: 250 + x * Math.sin(tilt) + y * Math.cos(tilt)
    }
  })
}
