'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Zap } from 'lucide-react';

const LINKS = [
  { href:'/', label:'Home' }, { href:'/products', label:'Products' },
  { href:'/customize', label:'Customize', hl:true },
  { href:'/about', label:'About' }, { href:'/contact', label:'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', h); return () => window.removeEventListener('scroll', h);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass-dark border-b border-white/5' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 group">
          <Zap className="w-6 h-6 text-neon-pink group-hover:scale-110 transition-transform" style={{ filter:'drop-shadow(0 0 6px #FF2D78)' }} />
          <span className="font-display text-2xl tracking-wide" style={{ textShadow:'0 0 20px rgba(255,45,120,0.5)' }}>Dhawily</span>
        </Link>
        <div className="hidden md:flex items-center gap-1">
          {LINKS.map(l => (
            <Link key={l.href} href={l.href}
              className={`px-4 py-2 text-sm font-medium tracking-wide rounded-lg transition-all ${
                l.hl ? 'bg-neon-pink/10 text-neon-pink border border-neon-pink/30 hover:bg-neon-pink/20'
                : path === l.href ? 'text-white' : 'text-white/60 hover:text-white'}`}>
              {l.label}
            </Link>
          ))}
        </div>
        <button className="md:hidden text-white/70 hover:text-white p-2" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
      {open && (
        <div className="md:hidden glass-dark border-t border-white/5 px-6 py-4 flex flex-col gap-2">
          {LINKS.map(l => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
              className={`px-4 py-3 rounded-lg text-sm font-medium ${l.hl ? 'text-neon-pink bg-neon-pink/10' : path === l.href ? 'text-white bg-white/5' : 'text-white/60'}`}>
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
