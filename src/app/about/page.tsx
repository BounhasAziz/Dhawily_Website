import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import { TEAM } from '@/data/products';
import { Zap, Award, Users, Heart } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen"><Navbar />
      <div className="pt-24 pb-16 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0" style={{ background:'radial-gradient(ellipse 60% 40% at 50% 0%,rgba(155,0,255,0.07),transparent)' }} />
        <div className="relative">
          <h1 className="text-4xl md:text-6xl font-display mb-6">About <span className="text-neon-purple" style={{ textShadow:'0 0 15px #9B00FF' }}>Dhawily</span></h1>
          <p className="text-white/40 max-w-xl mx-auto">ضويلي — &quot;my little light&quot;. A Tunisian studio bringing neon art to businesses and homes.</p>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-6 pb-20 space-y-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-display mb-6">Light is <span className="text-neon-pink">Language</span></h2>
            <p className="text-white/50 leading-relaxed mb-4">A glowing sign tells your customers who you are before you say a word. We&apos;ve lit up 500+ spaces across Tunisia.</p>
            <div className="grid grid-cols-2 gap-4">
              {[{ i:Award, l:'Premium Quality' }, { i:Users, l:'500+ Clients' }, { i:Zap, l:'Fast Delivery' }, { i:Heart, l:'Made with Care' }].map(({ i:Icon, l }) => (
                <div key={l} className="glass rounded-xl p-4 border border-white/5"><Icon className="w-4 h-4 text-neon-pink mb-2" /><p className="text-white text-sm font-medium">{l}</p></div>
              ))}
            </div>
          </div>
          <div className="relative h-80 rounded-3xl overflow-hidden" style={{ background:'linear-gradient(135deg,#08080E,#0F0F1A)' }}>
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="font-display text-5xl text-neon-pink animate-flicker" style={{ textShadow:'0 0 20px #FF2D78,0 0 50px #FF2D78' }}>ضويلي</p>
            </div>
          </div>
        </div>
        <div>
          <div className="text-center mb-12"><h2 className="text-4xl font-display">The <span className="text-neon-gold" style={{ textShadow:'0 0 12px #FFD700' }}>Team</span></h2></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TEAM.map(m => (
              <div key={m.name} className="glass rounded-2xl p-6 border border-white/5 text-center">
                <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl" style={{ background:'rgba(255,45,120,0.1)' }}>{m.avatar}</div>
                <h3 className="text-white font-medium text-lg mb-1">{m.name}</h3>
                <p className="text-neon-pink text-xs mb-4 font-mono">{m.role}</p>
                <p className="text-white/40 text-sm">{m.bio}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl p-10 text-center" style={{ background:'linear-gradient(135deg,rgba(255,45,120,0.06),rgba(0,229,255,0.04))' }}>
          <h2 className="text-3xl font-display mb-4">Ready to Work With Us?</h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
            <Link href="/customize" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-medium text-dark-950" style={{ background:'linear-gradient(135deg,#FF2D78,#FF6BAA)' }}><Zap className="w-4 h-4" />Start Designing</Link>
            <Link href="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl glass border border-white/15 text-white/70 hover:text-white transition-all">Get in Touch</Link>
          </div>
        </div>
      </div>
      <WhatsAppButton /><Footer />
    </div>
  );
}
