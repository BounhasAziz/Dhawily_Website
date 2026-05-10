'use client';
import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle, Instagram } from 'lucide-react';

export default function ContactPage() {
  const [f, setF] = useState({ name:'', email:'', phone:'', subject:'', message:'' });
  const [status, setStatus] = useState<'idle'|'loading'|'success'|'error'>('idle');

  const submit = async () => {
    if (!f.name || !f.email || !f.message) return;
    setStatus('loading');
    try {
      const r = await fetch('/api/contact', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(f) });
      if (r.ok) { setStatus('success'); setF({ name:'',email:'',phone:'',subject:'',message:'' }); } else setStatus('error');
    } catch { setStatus('error'); }
  };

  const ic = 'w-full bg-dark-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-neon-pink/40 transition-all';

  return (
    <div className="min-h-screen"><Navbar />
      <div className="pt-24 pb-12 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0" style={{ background:'radial-gradient(ellipse 50% 35% at 50% 0%,rgba(255,45,120,0.06),transparent)' }} />
        <div className="relative">
          <h1 className="text-4xl md:text-5xl font-display mb-4">Let&apos;s <span className="text-neon-pink">Talk</span></h1>
          <p className="text-white/40 max-w-md mx-auto text-sm">Questions, quotes, or just saying hi.</p>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-6 pb-20 grid grid-cols-1 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass rounded-2xl p-6 border border-white/5 space-y-5">
            {[
              { i:MapPin, l:'Address', v:'Tunis, Tunisia', sub:'Workshop visits by appointment' },
              { i:Phone, l:'Phone / WhatsApp', v:'+216 54 861 084', sub:'9am–6pm', href:'tel:+21654861084' },
              { i:Phone, l:'Phone / WhatsApp', v:'+216 99 056 970', sub:'9am–6pm', href:'tel:+21699056970' },
              { i:Mail, l:'Email', v:'dhawily.tunisie@gmail.com', sub:'Reply within 24h', href:'mailto:dhawily.tunisie@gmail.com' },
              { i:Instagram, l:'Instagram', v:'@dhawily.tunisie', sub:'Follow us!', href:'https://www.instagram.com/dhawily.tunisie/' },
              { i:Clock, l:'Hours', v:'Mon–Sat, 9am–6pm', sub:'Closed Sundays' },
            ].map(({ i:Icon, l, v, sub, href }) => (
              <div key={l} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background:'rgba(255,45,120,0.1)' }}>
                  <Icon className="w-4 h-4 text-neon-pink" />
                </div>
                <div>
                  <p className="text-white/40 text-xs uppercase tracking-wider mb-0.5">{l}</p>
                  {href
                    ? <a href={href} target={href.startsWith('http')?'_blank':undefined} rel="noopener noreferrer" className="text-white text-sm font-medium hover:text-neon-pink transition-colors">{v}</a>
                    : <p className="text-white text-sm font-medium">{v}</p>
                  }
                  <p className="text-white/30 text-xs">{sub}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="glass rounded-2xl p-5 border border-[#25D366]/20 text-center">
            <p className="text-white/50 text-sm mb-3">Prefer chat?</p>
            <WhatsAppButton variant="inline" className="w-full justify-center" />
          </div>
        </div>
        <div className="lg:col-span-3">
          <div className="glass rounded-2xl p-6 md:p-8 border border-white/5">
            {status === 'success' ? (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 text-neon-green mx-auto mb-4" style={{ filter:'drop-shadow(0 0 12px #00FF88)' }} />
                <h3 className="text-xl font-medium text-white mb-2">Sent!</h3>
                <p className="text-white/40 text-sm">We&apos;ll reply within 24h.</p>
                <button onClick={() => setStatus('idle')} className="mt-6 text-neon-pink text-sm hover:underline">Send another</button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">Name *</label><input className={ic} placeholder="Your name" value={f.name} onChange={e=>setF(p=>({...p,name:e.target.value}))} /></div>
                  <div><label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">Email *</label><input className={ic} type="email" placeholder="your@email.com" value={f.email} onChange={e=>setF(p=>({...p,email:e.target.value}))} /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">Phone</label><input className={ic} placeholder="+216" value={f.phone} onChange={e=>setF(p=>({...p,phone:e.target.value}))} /></div>
                  <div><label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">Subject</label>
                    <select className={ic+' cursor-pointer'} value={f.subject} onChange={e=>setF(p=>({...p,subject:e.target.value}))}>
                      <option value="">Select</option><option>Custom Quote</option><option>Order Status</option><option>Other</option>
                    </select>
                  </div>
                </div>
                <div><label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">Message *</label>
                  <textarea className={ic+' resize-none h-36'} placeholder="Describe what you need…" value={f.message} onChange={e=>setF(p=>({...p,message:e.target.value}))} />
                </div>
                {status==='error' && <p className="text-red-400 text-sm">Something went wrong. Try again.</p>}
                <button onClick={submit} disabled={status==='loading'||!f.name||!f.email||!f.message}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-medium text-sm text-dark-950 disabled:opacity-40 hover:scale-[1.01] transition-all"
                  style={{ background:'linear-gradient(135deg,#FF2D78,#FF6BAA)', boxShadow:'0 0 20px rgba(255,45,120,0.3)' }}>
                  {status==='loading' ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <><Send className="w-4 h-4" />Send</>}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <WhatsAppButton /><Footer />
    </div>
  );
}
