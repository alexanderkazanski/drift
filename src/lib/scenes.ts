// Procedural session atmospheres — each scene renders on a <canvas> behind
// the breathing guide. No image assets; everything is drawn per frame.

export type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  a: number // base alpha
  seed: number
}

export type Scene = {
  id: string
  name: string
  hint: string
  swatch: string // CSS gradient for the picker chip
  seed: (w: number, h: number) => Particle[]
  render: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, ps: Particle[]) => void
}

const R = (a: number, b: number) => a + Math.random() * (b - a)

function dots(n: number, w: number, h: number, opts: Partial<Particle> = {}): Particle[] {
  return Array.from({ length: n }, () => ({
    x: R(0, w),
    y: R(0, h),
    vx: opts.vx ?? 0,
    vy: opts.vy ?? 0,
    r: opts.r ?? R(0.8, 2.2),
    a: opts.a ?? R(0.3, 0.9),
    seed: R(0, Math.PI * 2),
  }))
}

function vGradient(ctx: CanvasRenderingContext2D, h: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  for (const [o, c] of stops) g.addColorStop(o, c)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, ctx.canvas.width, h)
}

function rays(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, n: number, color: string) {
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  for (let i = 0; i < n; i++) {
    const x = w * (0.2 + 0.6 * (i / n)) + Math.sin(t * 0.1 + i * 2.1) * w * 0.05
    const spread = w * (0.06 + 0.04 * Math.sin(t * 0.07 + i))
    const g = ctx.createLinearGradient(x, 0, x + spread * 2, h)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(x, -20)
    ctx.lineTo(x + spread, -20)
    ctx.lineTo(x + spread * 3.2, h)
    ctx.lineTo(x - spread * 1.4, h)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

export const scenes: Scene[] = [
  {
    id: 'forest',
    name: 'Rainforest',
    hint: 'Light through the canopy, drifting motes',
    swatch: 'linear-gradient(180deg,#0a2e22,#1a4a35)',
    seed: (w, h) => dots(34, w, h, { r: 1.6, a: R(0.4, 0.9) }),
    render(ctx, w, h, t, ps) {
      vGradient(ctx, h, [
        [0, '#071f17'],
        [0.55, '#0d3326'],
        [1, '#123f2c'],
      ])
      // canopy silhouettes
      ctx.fillStyle = 'rgba(4,18,13,0.85)'
      for (const [y, s] of [
        [0, 1],
        [-14, 0.75],
        [-30, 0.5],
      ] as const) {
        ctx.beginPath()
        for (let x = -40; x < w + 80; x += 130 * s) {
          ctx.ellipse(x + ((y * 7) % 60), y + 30, 90 * s, 46 * s, 0, 0, Math.PI * 2)
        }
        ctx.fill()
      }
      rays(ctx, w, h, t, 4, 'rgba(160,230,190,0.10)')
      // fireflies / pollen
      for (const p of ps) {
        p.x += Math.sin(t * 0.3 + p.seed) * 0.3 + 0.08
        p.y += Math.cos(t * 0.23 + p.seed) * 0.25
        if (p.x > w + 10) p.x = -10
        if (p.y < -10) p.y = h + 10
        if (p.y > h + 10) p.y = -10
        const a = p.a * (0.45 + 0.55 * Math.sin(t * 1.4 + p.seed * 3))
        ctx.fillStyle = `rgba(212,255,190,${Math.max(0, a)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
    },
  },
  {
    id: 'ocean',
    name: 'Deep Water',
    hint: 'Sunlight columns, rising bubbles',
    swatch: 'linear-gradient(180deg,#06202e,#134a63)',
    seed: (w, h) => dots(36, w, h, { r: R(1, 3.4), a: R(0.25, 0.6) }),
    render(ctx, w, h, t, ps) {
      vGradient(ctx, h, [
        [0, '#041a28'],
        [0.5, '#0a2f47'],
        [1, '#12475f'],
      ])
      rays(ctx, w, h, t, 3, 'rgba(140,210,235,0.09)')
      for (const p of ps) {
        p.y -= 0.35 + p.r * 0.12
        p.x += Math.sin(t * 0.8 + p.seed) * 0.35
        if (p.y < -8) {
          p.y = h + 8
          p.x = R(0, w)
        }
        const a = p.a * (0.5 + 0.5 * Math.sin(t + p.seed))
        ctx.strokeStyle = `rgba(180,225,245,${Math.max(0, a)})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.stroke()
      }
    },
  },
  {
    id: 'night',
    name: 'Night Sky',
    hint: 'Slow aurora over a quiet starfield',
    swatch: 'linear-gradient(180deg,#070b1a,#141d3f)',
    seed: (w, h) => dots(130, w, h, { r: R(0.4, 1.5), a: R(0.3, 1) }),
    render(ctx, w, h, t, ps) {
      vGradient(ctx, h, [
        [0, '#050914'],
        [0.6, '#0b1329'],
        [1, '#141d3f'],
      ])
      for (const p of ps) {
        const a = p.a * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + p.seed * 7)))
        ctx.fillStyle = `rgba(235,240,255,${a})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      // aurora ribbons
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      for (const [color, off, speed] of [
        ['rgba(90,220,180,0.13)', 0, 0.05],
        ['rgba(120,150,255,0.09)', 2.1, 0.035],
      ] as const) {
        ctx.fillStyle = color
        ctx.beginPath()
        const base = h * 0.16
        ctx.moveTo(-20, base + Math.sin(off) * 30)
        for (let x = 0; x <= w + 40; x += 24) {
          ctx.lineTo(x, base + Math.sin(x * 0.008 + t * speed * 10 + off) * h * 0.07 + Math.sin(x * 0.02 + t * 0.3 + off) * 12)
        }
        for (let x = w + 40; x >= -20; x -= 24) {
          ctx.lineTo(x, base + 120 + Math.sin(x * 0.006 + t * speed * 8 + off + 1) * h * 0.05)
        }
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()
    },
  },
  {
    id: 'meadow',
    name: 'First Light',
    hint: 'Dawn over a field, drifting seeds',
    swatch: 'linear-gradient(180deg,#e8956a,#7ba05a)',
    seed: (w, h) => dots(28, w, h, { r: R(1, 2.4), a: R(0.3, 0.75) }),
    render(ctx, w, h, t, ps) {
      vGradient(ctx, h, [
        [0, '#f2b575'],
        [0.45, '#d98f68'],
        [0.8, '#6d9154'],
        [1, '#4e7340'],
      ])
      // sun glow
      const sg = ctx.createRadialGradient(w * 0.3, h * 0.62, 10, w * 0.3, h * 0.62, h * 0.55)
      sg.addColorStop(0, 'rgba(255,230,170,0.55)')
      sg.addColorStop(1, 'transparent')
      ctx.fillStyle = sg
      ctx.fillRect(0, 0, w, h)
      // hills
      ctx.fillStyle = 'rgba(46,74,38,0.9)'
      ctx.beginPath()
      ctx.ellipse(w * 0.2, h * 1.05, w * 0.7, h * 0.28, 0, Math.PI, 0)
      ctx.ellipse(w * 0.85, h * 1.08, w * 0.75, h * 0.32, 0, Math.PI, 0)
      ctx.fill()
      // drifting seeds / pollen
      for (const p of ps) {
        p.x += 0.25 + Math.sin(t * 0.5 + p.seed) * 0.3
        p.y -= 0.12
        if (p.x > w + 8) p.x = -8
        if (p.y < -8) p.y = h + 8
        const a = p.a * (0.4 + 0.6 * Math.sin(t * 1.2 + p.seed * 5))
        ctx.fillStyle = `rgba(255,240,200,${Math.max(0, a)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
    },
  },
  {
    id: 'ember',
    name: 'Campfire',
    hint: 'Rising embers in the dark',
    swatch: 'linear-gradient(180deg,#120b08,#2a140c)',
    seed: (w, h) => dots(40, w, h, { r: R(0.8, 2.6), a: R(0.4, 1) }),
    render(ctx, w, h, t, ps) {
      vGradient(ctx, h, [
        [0, '#0d0705'],
        [0.6, '#180d08'],
        [1, '#2a140c'],
      ])
      const g = ctx.createRadialGradient(w / 2, h * 1.05, 10, w / 2, h * 1.05, h * 0.8)
      g.addColorStop(0, 'rgba(255,140,50,0.35)')
      g.addColorStop(1, 'transparent')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      for (const p of ps) {
        p.y -= 0.5 + p.r * 0.3
        p.x += Math.sin(t * 1.1 + p.seed) * 0.5
        if (p.y < -6) {
          p.y = h + 6
          p.x = R(w * 0.2, w * 0.8)
        }
        const life = Math.max(0, 1 - (h - p.y) / h) // dim as they rise
        const a = p.a * life * (0.5 + 0.5 * Math.sin(t * 3 + p.seed * 9))
        ctx.fillStyle = `rgba(255,${140 + Math.floor(80 * life)},60,${Math.max(0, a)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * (0.5 + life * 0.5), 0, Math.PI * 2)
        ctx.fill()
      }
    },
  },
]

export function sceneById(id: string | undefined): Scene {
  return scenes.find((s) => s.id === id) ?? scenes[0]
}
