'use client';
import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import { PRODUCTS, CATEGORIES, NEON_COLORS } from '@/data/products';
import { Zap, ArrowRight, Search } from 'lucide-react';

export default function ProductsPage() {
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const filtered = PRODUCTS.filter(p => (cat === 'all' || p.category === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="min-h-screen"><Navbar />
      <div className="pt-24 pb-12 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0" style={{ background:'radial-gradient(ellipse 60% 40% at 50% 0%,rgba(0,229,255,0.06),transparent)' }} />
        <div className="relative">
          <h1 className="text-4xl md:text-5xl font-display mb-4">Ready-Made <span className="text-neon-cyan">Signs</span></h1>
          <p className="text-white/40 max-w-md mx-auto text-sm">Browse or customize in color and size.</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 pb-20">
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input placeholder="Search..." value={q} onChange={e => setQ(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-dark-800 border border-white/10 rounded-xl text-white text-sm placeholder:text-white/25 focus:outline-none" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map(c => (
              <button key={c.id} onClick={() => setCat(c.id)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${cat === c.id ? 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30' : 'glass border border-white/8 text-white/50 hover:text-white'}`}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(p => {
            const c = NEON_COLORS[p.color] ?? NEON_COLORS.pink;
            return (
              <div key={p.id} className="group glass rounded-3xl border border-white/5 hover:border-white/12 transition-all hover:-translate-y-1 overflow-hidden">
                <div className="relative h-48 flex items-center justify-center" style={{ background:'#050508' }}>
                  <span className="font-display text-3xl text-center px-6 group-hover:scale-105 transition-all" style={{ color:c.hex, textShadow:`0 0 10px ${c.hex},0 0 25px ${c.hex}80` }}>{p.name}</span>
                  {p.popular && <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-medium" style={{ background:`${c.hex}20`, color:c.hex }}>⭐ Popular</div>}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div><h3 className="text-white font-medium">{p.name}</h3><p className="text-white/30 text-xs capitalize">{p.category} · {p.widthCm}×{p.heightCm}cm</p></div>
                    <div className="text-right ml-4"><p className="text-xl font-mono font-bold text-white">{p.price}</p><p className="text-white/30 text-xs">TND</p></div>
                  </div>
                  <p className="text-white/40 text-sm mb-5">{p.description}</p>
                  <div className="flex gap-2">
                    <Link href="/customize" className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium border" style={{ borderColor:`${c.hex}35`, color:c.hex, background:`${c.hex}08` }}>
                      <Zap className="w-3.5 h-3.5" />Customize
                    </Link>
                    <a href={`https://wa.me/21654861084?text=${encodeURIComponent(`Hi! Interested in "${p.name}" at ${p.price} TND.`)}`}
                       target="_blank" rel="noopener noreferrer"
                       className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium bg-[#25D366]/10 text-[#25D366] border border-[#25D366]/25">
                      Order<ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <WhatsAppButton /><Footer />
    </div>
  );
}
