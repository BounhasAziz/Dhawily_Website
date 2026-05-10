'use client';
import { PriceResult } from '@/lib/pricing';
import { Clock, Zap, Square, Scissors, Cable, Power } from 'lucide-react';

export default function PriceBreakdown({ breakdown }: { breakdown: PriceResult | null }) {
  if (!breakdown) return (
    <div className="glass rounded-2xl p-10 text-center text-white/25 border border-white/5">
      <Zap className="w-8 h-8 mx-auto mb-3 opacity-20" /><p className="text-sm">Configure your sign to see pricing</p>
    </div>
  );

  const rows: { icon: React.ElementType; label: string; detail: string; value: number; c: string }[] = [
    { icon: Square, label: 'Plexiglass', detail: `${breakdown.width_cm.toFixed(1)}×${breakdown.height_cm.toFixed(1)}cm = ${breakdown.area_m2.toFixed(4)} m²`, value: breakdown.costPlexi, c: '#00E5FF' },
    { icon: Zap, label: 'Neon Flex', detail: `${breakdown.neonLengthM.toFixed(2)} m`, value: breakdown.costNeon, c: '#FF2D78' },
    { icon: Power, label: 'Power Supply', detail: `≤${breakdown.neonLengthM.toFixed(1)}m`, value: breakdown.costPower, c: '#FFD700' },
    { icon: Scissors, label: `Cuts (${breakdown.numberOfCuts} paths)`, detail: '5 TND each', value: breakdown.costCuts, c: '#9B00FF' },
    { icon: Cable, label: 'Cables & Accessories', detail: 'Fixed', value: breakdown.costFixed, c: '#00FF88' },
  ];

  return (
    <div className="glass rounded-2xl overflow-hidden border border-white/5">
      {/* Chroma top bar */}
      <div className="h-0.5 mx-4 mt-4 rounded-full" style={{ background:'linear-gradient(90deg,#FF1A1A,#FF6A00,#FF2D78)', backgroundSize:'300% 100%' }} />
      <div className="px-5 py-3">
        <h3 className="text-xs font-semibold text-white/30 tracking-widest uppercase">Price Breakdown</h3>
      </div>
      <div className="px-3 pb-2 space-y-1">
        {rows.map(({ icon: Icon, label, detail, value, c }) => (
          <div key={label} className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/3 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${c}15`, border: `1px solid ${c}22` }}>
                <Icon className="w-3.5 h-3.5" style={{ color: c }} />
              </div>
              <div><p className="text-sm text-white/60">{label}</p><p className="text-[10px] text-white/25">{detail}</p></div>
            </div>
            <span className="font-mono text-sm font-semibold text-white/60">{value.toFixed(2)} TND</span>
          </div>
        ))}
      </div>
      <div className="mx-3 mb-3 rounded-2xl px-5 py-4" style={{ background:'linear-gradient(135deg,rgba(255,45,120,0.12),rgba(0,229,255,0.06))' }}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] text-white/35 uppercase tracking-widest mb-1">Total</p>
            <p className="text-3xl font-mono font-bold text-white">{breakdown.total.toFixed(2)} <span className="text-sm font-normal text-white/35">TND</span></p>
            {breakdown.isMinimumApplied && (
              <p className="text-[10px] text-neon-gold mt-1 flex items-center gap-1" style={{ textShadow:'0 0 6px rgba(255,255,0,0.3)' }}>
                ⚠ Minimum order price (100 TND) applied
              </p>
            )}
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1.5 text-white/35 text-[10px] mb-1"><Clock className="w-3 h-3" />Delivery</div>
            <p className="text-white font-semibold text-sm">{breakdown.delivery}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
