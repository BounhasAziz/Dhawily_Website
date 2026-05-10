import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import { PRODUCTS, NEON_COLORS, TESTIMONIALS } from '@/data/products';
import { ArrowRight, Zap, Shield, Clock, ChevronRight } from 'lucide-react';

const POPULAR = PRODUCTS.filter(p => p.popular).slice(0, 3);

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden hero-bg">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-[120px]" style={{ background:'#FF2D78' }} />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full opacity-10 blur-[100px]" style={{ background:'#00E5FF' }} />
        <div className="relative text-center px-6 max-w-5xl mx-auto pt-20">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-neon-pink/20 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-pink animate-pulse" style={{ boxShadow:'0 0 6px #FF2D78' }} />
            <span className="text-xs text-white/60 tracking-widest uppercase">Tunisia&apos;s #1 Custom Neon Sign Studio</span>
          </div>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display leading-tight mb-6">
            <span className="text-white">Make Your</span><br />
            <span className="text-neon-pink animate-flicker" style={{ textShadow:'0 0 20px #FF2D78,0 0 60px #FF2D78' }}>Space Glow</span>
          </h1>
          <p className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto mb-10">Custom neon flex signs crafted in Tunisia. Text, logos, any shape — designed online, delivered to your door.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/customize" className="group inline-flex items-center gap-3 px-8 py-4 rounded-2xl text-base font-medium text-dark-950 hover:scale-105 transition-all"
              style={{ background:'linear-gradient(135deg,#FF2D78,#FF6BAA)', boxShadow:'0 0 30px rgba(255,45,120,0.4)' }}>
              <Zap className="w-5 h-5" />Start Designing<ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/products" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-medium text-white/70 glass border border-white/10 hover:border-white/25 hover:text-white transition-all">
              Browse Products<ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-6 mt-16 max-w-xl mx-auto">
            {[{ v:'500+', l:'Signs Made' }, { v:'5–7', l:'Days Delivery' }, { v:'5★', l:'Rated' }].map(({ v, l }) => (
              <div key={l} className="text-center"><p className="text-2xl font-display text-neon-pink mb-1">{v}</p><p className="text-white/30 text-xs">{l}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-xs text-white/30 uppercase tracking-widest mb-3 font-mono">Popular Signs</p>
          <h2 className="text-4xl font-display">Customer <span className="text-neon-cyan">Favourites</span></h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {POPULAR.map(p => {
            const c = NEON_COLORS[p.color] ?? NEON_COLORS.pink;
            return (
              <div key={p.id} className="group glass rounded-3xl p-6 border border-white/5 hover:border-white/12 transition-all hover:-translate-y-1">
                <div className="relative rounded-2xl overflow-hidden mb-6 h-40" style={{ background:'#050508' }}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-display text-3xl group-hover:scale-105 transition-all" style={{ color:c.hex, textShadow:`0 0 10px ${c.hex},0 0 20px ${c.hex}` }}>{p.name}</span>
                  </div>
                </div>
                <div className="flex items-end justify-between mb-3">
                  <div><h3 className="text-white font-medium">{p.name}</h3><p className="text-white/30 text-xs mt-0.5">{p.widthCm}×{p.heightCm}cm</p></div>
                  <div className="text-right"><p className="text-xl font-mono font-bold text-white">{p.price}</p><p className="text-white/30 text-xs">TND</p></div>
                </div>
                <p className="text-white/40 text-sm">{p.description}</p>
              </div>
            );
          })}
        </div>
        <div className="text-center mt-10">
          <Link href="/products" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass border border-white/10 text-white/60 hover:text-white text-sm">View All<ArrowRight className="w-4 h-4" /></Link>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 max-w-7xl mx-auto border-t border-white/5">
        <div className="text-center mb-14"><h2 className="text-4xl font-display">3 Steps to Your <span className="text-neon-gold">Neon Sign</span></h2></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[{ s:'01', t:'Design Online', d:'Use our builder to enter text or upload logo.', c:'#FF2D78' },
            { s:'02', t:'Instant Quote', d:'See real-time price with neon length calculated.', c:'#00E5FF' },
            { s:'03', t:'We Craft & Deliver', d:'Handmade in 5–7 days, shipped across Tunisia.', c:'#FFD700' },
          ].map(({ s, t, d, c }) => (
            <div key={s} className="text-center">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl mb-6 border" style={{ background:`${c}10`, borderColor:`${c}25` }}>
                <span className="font-mono text-3xl font-bold" style={{ color:c }}>{s}</span>
              </div>
              <h3 className="text-white text-xl font-medium mb-3">{t}</h3><p className="text-white/40 text-sm">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-dark-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {[{ i:Zap, t:'Premium LED Neon', d:'Long-lasting, safe, energy-efficient.', c:'#FF2D78' },
            { i:Shield, t:'2-Year Warranty', d:'We stand behind every sign.', c:'#00E5FF' },
            { i:Clock, t:'Fast Turnaround', d:'5–7 days. Express available.', c:'#FFD700' },
          ].map(({ i:Icon, t, d, c }) => (
            <div key={t} className="glass rounded-2xl p-7 border border-white/5">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5" style={{ background:`${c}15`, border:`1px solid ${c}25` }}><Icon className="w-5 h-5" style={{ color:c }} /></div>
              <h3 className="text-white text-lg font-medium mb-3">{t}</h3><p className="text-white/40 text-sm">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-14"><h2 className="text-4xl font-display">Clients Who <span className="text-neon-pink">Glow</span></h2></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="glass rounded-2xl p-6 border border-white/5">
              <div className="flex gap-1 mb-4">{[...Array(t.rating)].map((_, j) => <span key={j} style={{ color:t.color }}>★</span>)}</div>
              <p className="text-white/60 text-sm mb-5 italic">&quot;{t.text}&quot;</p>
              <p className="text-white font-medium text-sm">{t.name}</p><p className="text-white/30 text-xs">{t.business}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 mx-6 mb-8 rounded-3xl text-center" style={{ background:'linear-gradient(135deg,rgba(255,45,120,0.12),rgba(0,229,255,0.06))' }}>
        <h2 className="text-4xl md:text-5xl font-display mb-4">Ready to <span className="text-neon-pink">Shine?</span></h2>
        <p className="text-white/50 mb-8">Free sign builder. No account needed.</p>
        <Link href="/customize" className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl text-dark-950 font-semibold text-lg hover:scale-105 transition-all"
          style={{ background:'linear-gradient(135deg,#FF2D78,#FF6BAA)', boxShadow:'0 0 40px rgba(255,45,120,0.5)' }}>
          <Zap className="w-5 h-5" />Design Your Sign
        </Link>
      </section>

      <WhatsAppButton />
      <Footer />
    </div>
  );
}
