// Procedural sleep soundscapes — every sound is synthesized from filtered
// noise and oscillators, no audio files. Works fully offline.

export type Soundscape = {
  id: string
  name: string
  tagline: string
  description: string
  sceneId: string // default atmosphere from scenes.ts
}

export const SOUNDSCAPES: Soundscape[] = [
  {
    id: 'rain',
    name: 'Rainfall',
    tagline: 'Steady rain on leaves',
    description:
      'A soft, even patter with a low rumble underneath. The classic sleep sound — masks chatter, traffic, and racing thoughts.',
    sceneId: 'forest',
  },
  {
    id: 'ocean',
    name: 'Night Tide',
    tagline: 'Slow waves rolling in',
    description:
      'Deep swells that rise and fall about every ten seconds — close to a resting breath rate, so your body follows it down.',
    sceneId: 'ocean',
  },
  {
    id: 'forest',
    name: 'Night Forest',
    tagline: 'Still air, distant crickets',
    description:
      'A quiet bed of night air with crickets chirping far off. For people who find pure noise too artificial.',
    sceneId: 'night',
  },
  {
    id: 'brown',
    name: 'Deep Noise',
    tagline: 'Low, warm, unbroken',
    description:
      'Brown noise — deeper and softer than white noise. Like standing inside a distant waterfall. Very effective masking.',
    sceneId: 'night',
  },
  {
    id: 'fire',
    name: 'Campfire',
    tagline: 'Crackles over a warm bed',
    description:
      'A low glowing bed with soft crackles and pops. Ancient comfort — fire sounds predate every sleep app by millennia.',
    sceneId: 'ember',
  },
  {
    id: 'wind',
    name: 'Night Wind',
    tagline: 'Gusts rising and falling',
    description:
      'Wind that comes and goes in slow gusts, the way it sounds through a window on a cold night.',
    sceneId: 'night',
  },
]

export function soundscapeById(id: string): Soundscape {
  return SOUNDSCAPES.find((s) => s.id === id) ?? SOUNDSCAPES[0]
}

export const TIMER_OPTIONS = [
  { label: '15 min', seconds: 15 * 60 },
  { label: '30 min', seconds: 30 * 60 },
  { label: '45 min', seconds: 45 * 60 },
  { label: '1 hour', seconds: 60 * 60 },
  { label: '90 min', seconds: 90 * 60 },
  { label: 'All night', seconds: 8 * 60 * 60, pro: true },
]

// How long the fade-to-silence takes when the timer ends.
export const FADE_SECONDS = 60

// ---------- noise buffers ----------

function noiseBuffer(ctx: AudioContext, kind: 'white' | 'pink' | 'brown'): AudioBuffer {
  const len = ctx.sampleRate * 3
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    if (kind === 'white') {
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
    } else if (kind === 'pink') {
      // Paul Kellet's economical pink filter
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1
        b0 = 0.99886 * b0 + w * 0.0555179
        b1 = 0.99332 * b1 + w * 0.0750759
        b2 = 0.969 * b2 + w * 0.153852
        b3 = 0.8665 * b3 + w * 0.3104856
        b4 = 0.55 * b4 + w * 0.5329522
        b5 = -0.7616 * b5 - w * 0.016898
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11
        b6 = w * 0.115926
      }
    } else {
      let last = 0
      for (let i = 0; i < len; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
        d[i] = last * 3.5
      }
    }
  }
  return buf
}

// ---------- engine ----------

type Emitter = { next: number; schedule: (at: number) => number }

// A looping noise source through a filter chain into a gain node.
function layer(
  ctx: AudioContext,
  out: AudioNode,
  kind: 'white' | 'pink' | 'brown',
  filter: { type: BiquadFilterType; freq: number; q?: number },
  gain: number,
): { source: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode } {
  const source = ctx.createBufferSource()
  source.buffer = noiseBuffer(ctx, kind)
  source.loop = true
  const f = ctx.createBiquadFilter()
  f.type = filter.type
  f.frequency.value = filter.freq
  f.Q.value = filter.q ?? 1
  const g = ctx.createGain()
  g.gain.value = gain
  source.connect(f).connect(g).connect(out)
  source.start()
  return { source, gain: g, filter: f }
}

// Slow sine modulation of an AudioParam around its base value.
function modulate(ctx: AudioContext, param: AudioParam, freq: number, depth: number): OscillatorNode {
  const osc = ctx.createOscillator()
  osc.frequency.value = freq
  const g = ctx.createGain()
  g.gain.value = depth
  osc.connect(g).connect(param)
  osc.start()
  return osc
}

// One short filtered noise burst (droplet / crackle / chirp body).
function burst(
  ctx: AudioContext,
  out: AudioNode,
  at: number,
  opts: { freq: number; q?: number; peak: number; decay: number; kind?: 'white' | 'pink' | 'brown'; rate?: number },
) {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, opts.kind ?? 'white')
  src.playbackRate.value = opts.rate ?? 1
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = opts.freq
  f.Q.value = opts.q ?? 1.5
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(opts.peak, at + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, at + opts.decay)
  src.connect(f).connect(g).connect(out)
  src.start(at)
  src.stop(at + opts.decay + 0.05)
}

// A cricket chirp: a few short sine pulses at ~4.2 kHz.
function cricket(ctx: AudioContext, out: AudioNode, at: number) {
  const freq = 4000 + Math.random() * 500
  const pan = ctx.createStereoPanner()
  pan.pan.value = Math.random() * 1.6 - 0.8
  pan.connect(out)
  for (let i = 0; i < 3; i++) {
    const t = at + i * 0.09
    const osc = ctx.createOscillator()
    osc.frequency.value = freq
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.035, t + 0.015)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06)
    osc.connect(g).connect(pan)
    osc.start(t)
    osc.stop(t + 0.08)
  }
}

export class SleepEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private ticker: number | null = null
  private emitters: Emitter[] = []
  private stopped = false

  start(id: string, volume: number) {
    this.stopNow()
    this.stopped = false
    const ctx = new AudioContext()
    const master = ctx.createGain()
    master.gain.value = 0
    // gentle 3 s fade-in so it doesn't startle
    master.gain.setTargetAtTime(volume, ctx.currentTime, 1.2)
    master.connect(ctx.destination)
    this.ctx = ctx
    this.master = master
    const out = master
    const e: Emitter[] = []

    if (id === 'rain') {
      layer(ctx, out, 'pink', { type: 'lowpass', freq: 420 }, 0.5)
      layer(ctx, out, 'white', { type: 'bandpass', freq: 1500, q: 0.4 }, 0.32)
      e.push({
        next: ctx.currentTime + 0.3,
        schedule: (at) => {
          burst(ctx, out, at, { freq: 2400 + Math.random() * 1400, q: 2, peak: 0.05 + Math.random() * 0.08, decay: 0.09 })
          return 0.25 + Math.random() * 0.9
        },
      })
    } else if (id === 'ocean') {
      const swell = layer(ctx, out, 'brown', { type: 'lowpass', freq: 380 }, 0.3)
      modulate(ctx, swell.gain.gain, 0.09, 0.22)
      modulate(ctx, swell.gain.gain, 0.055, 0.1)
      const foam = layer(ctx, out, 'white', { type: 'highpass', freq: 2600 }, 0.04)
      modulate(ctx, foam.gain.gain, 0.09, 0.05)
      modulate(ctx, foam.gain.gain, 0.031, 0.02)
    } else if (id === 'forest') {
      layer(ctx, out, 'pink', { type: 'lowpass', freq: 550 }, 0.16)
      e.push({
        next: ctx.currentTime + 1,
        schedule: (at) => {
          cricket(ctx, out, at)
          return 1.4 + Math.random() * 3.2
        },
      })
      e.push({
        next: ctx.currentTime + 2.5,
        schedule: (at) => {
          // faint leaf-rustle swell
          burst(ctx, out, at, { freq: 900 + Math.random() * 500, q: 0.6, peak: 0.05, decay: 0.9, kind: 'pink' })
          return 4 + Math.random() * 8
        },
      })
    } else if (id === 'brown') {
      const bed = layer(ctx, out, 'brown', { type: 'lowpass', freq: 340 }, 0.85)
      modulate(ctx, bed.gain.gain, 0.05, 0.06)
    } else if (id === 'fire') {
      layer(ctx, out, 'brown', { type: 'lowpass', freq: 260 }, 0.55)
      e.push({
        next: ctx.currentTime + 0.1,
        schedule: (at) => {
          burst(ctx, out, at, {
            freq: 1400 + Math.random() * 2400,
            q: 2.5,
            peak: 0.04 + Math.random() * 0.22,
            decay: 0.02 + Math.random() * 0.1,
          })
          return 0.05 + Math.random() * 0.45
        },
      })
      e.push({
        next: ctx.currentTime + 3,
        schedule: (at) => {
          burst(ctx, out, at, { freq: 300 + Math.random() * 200, q: 1, peak: 0.14, decay: 0.35, kind: 'pink' })
          return 6 + Math.random() * 14
        },
      })
    } else if (id === 'wind') {
      const body = layer(ctx, out, 'brown', { type: 'bandpass', freq: 450, q: 0.5 }, 0.55)
      modulate(ctx, body.filter.frequency, 0.045, 160)
      modulate(ctx, body.gain.gain, 0.075, 0.22)
      modulate(ctx, body.gain.gain, 0.031, 0.12)
      const whistle = layer(ctx, out, 'white', { type: 'bandpass', freq: 950, q: 9 }, 0.015)
      modulate(ctx, whistle.gain.gain, 0.06, 0.014)
      modulate(ctx, whistle.filter.frequency, 0.023, 220)
    }

    this.emitters = e
    if (e.length > 0) {
      this.ticker = window.setInterval(() => {
        if (!this.ctx || this.stopped) return
        const horizon = this.ctx.currentTime + 1.5
        for (const em of this.emitters) {
          while (em.next < horizon) em.next += em.schedule(em.next)
        }
      }, 250)
    }
  }

  setVolume(v: number) {
    if (this.ctx && this.master)
      this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.15)
  }

  // Ramp to silence over `seconds`, then tear down. Wall-clock driven —
  // AudioContext keeps running when the tab is backgrounded.
  fadeOutAndStop(seconds: number) {
    if (!this.ctx || !this.master || this.stopped) return
    this.stopped = true
    const ctx = this.ctx
    this.master.gain.setTargetAtTime(0, ctx.currentTime, seconds / 3)
    window.setTimeout(() => this.stopNow(), seconds * 1000 + 500)
  }

  stopNow() {
    if (this.ticker !== null) {
      clearInterval(this.ticker)
      this.ticker = null
    }
    if (this.ctx) {
      void this.ctx.close()
      this.ctx = null
      this.master = null
    }
    this.stopped = true
  }
}
