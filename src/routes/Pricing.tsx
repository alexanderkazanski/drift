import { Link } from 'react-router-dom'
import { Moon, Check, Sparkles, Infinity as InfinityIcon, ShieldCheck, AudioLines, LineChart, Layers } from 'lucide-react'
import { sceneById } from '../lib/scenes'
import { SceneCanvas } from '../components/SceneCanvas'
import { STRIPE_LINKS, paymentsReady } from '../lib/payments'

const PRO_FEATURES = [
  { icon: AudioLines, t: 'Every soundscape, forever', d: 'All six tonight — every new one the day it ships. Rain, ocean, forest, brown noise, fire, wind, and what comes next.' },
  { icon: InfinityIcon, t: 'All-night sessions', d: 'No timer ceiling. Let the sound run until you wake, or let the 60-second fade do its thing whenever you set it.' },
  { icon: LineChart, t: 'The full sleep picture', d: 'Long-range trends in your sleep ratings — see what actually moves your mornings, not just last night.' },
  { icon: Layers, t: 'Every scene unlocked', d: 'All procedural atmospheres behind the player, plus first access to new releases.' },
]

const FAQ = [
  { q: 'Do I lose my sessions if I cancel?', a: 'No. Everything you\'ve logged stays on your device (and in your account if you sync). Pro just stops unlocking new stuff.' },
  { q: 'Can I cancel anytime?', a: 'Yes — one link in your Stripe receipt. No emails, no retention call, no dark patterns.' },
  { q: 'What does the Pass unlock?', a: 'Every Pro feature in every Stick Around Life app — Drift, Stillpoint, Attention Gate, Still Waters, and everything that ships later. One subscription, all of it.' },
]

export function Pricing() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <SceneCanvas scene={sceneById('night')} />
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <header className="relative max-w-5xl mx-auto px-5 py-5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold text-white">
            <Moon size={20} className="text-drift" />
            <span className="display text-lg">Drift</span>
          </Link>
          <Link to="/app" className="text-sm font-medium text-white/80 hover:text-white">
            Open app →
          </Link>
        </header>
        <div className="relative max-w-5xl mx-auto px-5 pt-16 pb-20 text-center">
          <p className="eyebrow mb-4">Drift Pro</p>
          <h1 className="display text-4xl sm:text-6xl text-white leading-tight mb-5">
            Sleep deeper.
            <br />
            Every single night.
          </h1>
          <p className="text-white/70 max-w-xl mx-auto text-lg">
            Everything you love stays free. Pro unlocks the rest — every sound,
            all night, and the full picture of how you sleep.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 py-16">
        <div className="grid sm:grid-cols-3 gap-4 items-stretch">
          <div className="card p-6 flex flex-col">
            <p className="eyebrow mb-2" style={{ color: 'var(--color-mist)' }}>Free</p>
            <p className="display text-4xl mb-4">$0</p>
            <ul className="space-y-2.5 text-sm text-mist flex-1">
              {['All 6 soundscapes', 'Timers up to 90 minutes', 'Sleep log + morning check-in', 'Coach insights', 'Works fully as a guest'].map((f) => (
                <li key={f} className="flex gap-2"><Check size={16} className="text-mist shrink-0 mt-0.5" />{f}</li>
              ))}
            </ul>
            <Link to="/app" className="btn-ghost justify-center mt-6">Keep it free</Link>
          </div>

          <div className="card p-6 flex flex-col relative" style={{ borderColor: 'var(--color-drift)' }}>
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[0.65rem] font-bold tracking-widest uppercase px-3 py-1 rounded-full" style={{ background: 'var(--color-drift)', color: '#0b0f1c' }}>
              Most popular
            </span>
            <p className="eyebrow mb-2">Drift Pro</p>
            <p className="display text-4xl mb-1">$3.99<span className="text-lg text-mist">/mo</span></p>
            <p className="text-mist text-xs mb-4">or $29/year — two months free</p>
            <ul className="space-y-2.5 text-sm flex-1">
              {['Everything in Free', 'Unlimited session length', 'Long-range sleep trends', 'Every scene + new releases', 'Future soundscapes included'].map((f) => (
                <li key={f} className="flex gap-2"><Check size={16} className="text-drift shrink-0 mt-0.5" />{f}</li>
              ))}
            </ul>
            <a href={STRIPE_LINKS.pro} target="_blank" rel="noreferrer" className="btn-primary justify-center mt-6" style={{ opacity: paymentsReady ? 1 : 0.6 }}>
              Go Pro
            </a>
            <a href={STRIPE_LINKS.proAnnual} target="_blank" rel="noreferrer" className="text-center text-xs text-mist mt-3 hover:text-ink" style={{ opacity: paymentsReady ? 1 : 0.6 }}>
              or get the annual plan →
            </a>
          </div>

          <div className="card p-6 flex flex-col">
            <p className="eyebrow mb-2" style={{ color: 'var(--color-mist)' }}>Life Pass</p>
            <p className="display text-4xl mb-1">$7.99<span className="text-lg text-mist">/mo</span></p>
            <p className="text-mist text-xs mb-4">or $59/year</p>
            <ul className="space-y-2.5 text-sm text-mist flex-1">
              {['Drift Pro, included', 'Stillpoint Pro — breathing', 'Attention Gate Pro — pings', 'Still Waters supporter', 'Every future app, Pro on day one'].map((f) => (
                <li key={f} className="flex gap-2"><Sparkles size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--color-drift)' }} />{f}</li>
              ))}
            </ul>
            <a href={STRIPE_LINKS.pass} target="_blank" rel="noreferrer" className="btn-ghost justify-center mt-6" style={{ opacity: paymentsReady ? 1 : 0.6 }}>
              Get the Pass
            </a>
          </div>
        </div>

        <p className="text-center text-xs text-mist mt-6 flex items-center justify-center gap-1.5">
          <ShieldCheck size={14} /> Secure checkout via Stripe · cancel anytime · no card stored here
        </p>
        {!paymentsReady && (
          <p className="text-center text-xs mt-2" style={{ color: 'var(--color-drift)' }}>
            Checkout links go live shortly — check back in a day or grab the free tier meanwhile.
          </p>
        )}
      </section>

      <section className="max-w-5xl mx-auto px-5 pb-16">
        <p className="eyebrow mb-2">What Pro feels like</p>
        <h2 className="display text-3xl mb-8">Small unlocks, real difference</h2>
        <div className="card p-8 grid sm:grid-cols-2 gap-6">
          {PRO_FEATURES.map(({ icon: FIcon, t, d }) => (
            <div key={t} className="flex gap-4">
              <FIcon size={22} className="text-drift shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold mb-1">{t}</h3>
                <p className="text-sm text-mist leading-relaxed">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-5 pb-20">
        <p className="eyebrow mb-2">Fair questions</p>
        <h2 className="display text-3xl mb-8">Before you decide</h2>
        <div className="space-y-4">
          {FAQ.map(({ q, a }) => (
            <div key={q} className="card p-5">
              <h3 className="font-semibold mb-1.5">{q}</h3>
              <p className="text-sm text-mist leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
        <p className="text-center text-mist text-sm mt-10">
          Less than one latte a month — vs $14.99/mo for the big sleep apps.
        </p>
      </section>
    </div>
  )
}
