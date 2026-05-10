'use client';
import { useState, useCallback, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import NeonPreview, { NeonMetrics, cutBreakdown } from '@/components/builder/NeonPreview';
import PriceBreakdown from '@/components/builder/PriceBreakdown';
import ColorPicker from '@/components/builder/ColorPicker';
import FontSelector from '@/components/builder/FontSelector';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import { FONT_OPTIONS } from '@/data/products';
import { computePrice, PriceResult } from '@/lib/pricing';
import {
  Upload, Type, Image as ImageIcon, ChevronRight,
  AlertCircle, AlertTriangle, Eye, EyeOff, Ruler, SquareAsterisk, Home,
} from 'lucide-react';

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULTS = {
  mode: 'text' as 'text' | 'logo',
  text: 'Dhawily',
  color: 'red',
  fontId: 'chunky-retro',
  widthCm: 60,
  svgContent: null as string | null,
  svgFileName: '',
  showPlexi: true,
  bgImage: null as string | null,
  roomWidthCm: 0,
  roomHeightCm: 0,
};

const WIDTH_MIN = 5;
const WIDTH_MAX = 200;

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CustomizePage() {
  const [s, setS] = useState(DEFAULTS);
  const [metrics, setMetrics] = useState<NeonMetrics | null>(null);
  const [bd, setBd] = useState<PriceResult | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [svgErr, setSvgErr] = useState('');
  const [widthInput, setWidthInput] = useState(String(DEFAULTS.widthCm));
  const [bgDragOver, setBgDragOver] = useState(false);

  // Current font config
  const font = FONT_OPTIONS.find(f => f.id === s.fontId) ?? FONT_OPTIONS[0];

  // Auto-derived height comes from metrics (which uses geometry aspect ratio)
  const heightCm = metrics?.heightCm ?? s.widthCm * 0.4;

  // Recompute pricing whenever metrics change — pricing is ALWAYS visible
  // (it just reflects whatever the current state is, including invalid sizes)
  useEffect(() => {
    if (!metrics) {
      setBd(null);
      return;
    }
    // Always compute price, even if size is invalid — UI shows the warning separately
    setBd(computePrice({
      width_cm: metrics.widthCm,
      height_cm: metrics.heightCm,
      path_length_cm: Math.max(metrics.lengthCm, 1),
      cuts: Math.max(metrics.paths, 1),
    }));
  }, [metrics]);

  // Keep text input in sync when slider changes widthCm externally
  useEffect(() => {
    setWidthInput(String(s.widthCm));
  }, [s.widthCm]);

  const handleMetrics = useCallback((m: NeonMetrics) => setMetrics(m), []);

  const set = <K extends keyof typeof DEFAULTS>(k: K, v: (typeof DEFAULTS)[K]) =>
    setS(prev => ({ ...prev, [k]: v }));

  const handleSvg = (file: File) => {
    setSvgErr('');
    if (!file.name.toLowerCase().endsWith('.svg')) { setSvgErr('SVG files only'); return; }
    if (file.size > 800 * 1024) { setSvgErr('Max 800 KB'); return; }
    const r = new FileReader();
    r.onload = e => setS(prev => ({ ...prev, svgContent: e.target?.result as string, svgFileName: file.name, mode: 'logo' }));
    r.readAsText(file);
  };

  const handleBgImage = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const r = new FileReader();
    r.onload = e => set('bgImage', e.target?.result as string);
    r.readAsDataURL(file);
  };

  const waMsg = bd && metrics
    ? `Hello Dhawily! 👋\n\n📝 ${s.mode==='text' ? 'Text: '+s.text : 'Logo: '+s.svgFileName}\n🎨 Color: ${s.color}\n📐 ${(metrics.widthCm ?? 0).toFixed(1)} × ${(metrics.heightCm ?? 0).toFixed(1)} cm\n📏 Area: ${(metrics.areaCm2 ?? 0).toFixed(0)} cm²\n💡 Neon: ${bd.neonLengthM.toFixed(2)} m\n✂️ Cuts: ${bd.numberOfCuts}\n💰 Total: ${bd.total.toFixed(0)} TND\n\nPlease confirm!`
    : undefined;

  const ic = 'w-full bg-dark-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-neon-pink/50 transition-all';
  const sizeInvalid = metrics && !metrics.sizeValid;

  return (
    <div className="min-h-screen"><Navbar />

      <div className="pt-24 pb-8 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 hero-bg" />
        <div className="relative">
          <p className="text-neon-pink text-xs tracking-widest uppercase mb-3 font-mono">Live Builder</p>
          <h1 className="text-4xl md:text-5xl font-display mb-3">Design Your <span className="text-neon-pink">Neon</span></h1>
          <p className="text-white/40 max-w-lg mx-auto text-sm">
            Real vector geometry · Boolean union · CNC-ready paths
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* ═══ LEFT — Controls ═══ */}
          <div className="lg:col-span-2 space-y-4">

            {/* Mode toggle */}
            <div className="glass rounded-2xl p-5 border border-white/5">
              <label className="block text-xs text-white/40 uppercase tracking-widest mb-3">Sign Type</label>
              <div className="grid grid-cols-2 gap-2">
                {(['text','logo'] as const).map(m => (
                  <button key={m} onClick={() => set('mode', m)}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-all
                    ${s.mode===m
                      ? m==='text' ? 'border-neon-pink/50 bg-neon-pink/10 text-neon-pink'
                                   : 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan'
                      : 'border-white/10 text-white/50 hover:text-white'}`}>
                    {m==='text' ? <Type className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                    {m==='text' ? 'Text Sign' : 'Logo / SVG'}
                  </button>
                ))}
              </div>
            </div>

            {/* Text or SVG input */}
            <div className="glass rounded-2xl p-5 border border-white/5">
              {s.mode==='text' ? (
                <>
                  <label className="block text-xs text-white/40 uppercase tracking-widest mb-3">Your Text</label>
                  <input className={ic+' text-lg'} placeholder="Enter text…" value={s.text} maxLength={24}
                    onChange={e => set('text', e.target.value)} />
                  <p className="text-white/20 text-xs mt-1.5 text-right">{s.text.length}/24</p>
                </>
              ) : (
                <>
                  <label className="block text-xs text-white/40 uppercase tracking-widest mb-3">Upload SVG</label>
                  <label htmlFor="svg-up"
                    onDragOver={e=>{e.preventDefault();setDragOver(true)}} onDragLeave={()=>setDragOver(false)}
                    onDrop={e=>{e.preventDefault();setDragOver(false);const f=e.dataTransfer.files[0];if(f)handleSvg(f)}}
                    className={`flex flex-col items-center gap-3 border-2 border-dashed rounded-2xl p-8 cursor-pointer transition-all
                    ${dragOver ? 'border-neon-cyan/60 bg-neon-cyan/5'
                      : s.svgContent ? 'border-neon-green/40 bg-neon-green/5'
                      : 'border-white/15 hover:border-white/30'}`}>
                    <input id="svg-up" type="file" accept=".svg" className="hidden"
                      onChange={e=>{const f=e.target.files?.[0];if(f)handleSvg(f)}} />
                    <Upload className={`w-8 h-8 ${s.svgContent?'text-neon-green':'text-white/30'}`} />
                    {s.svgContent
                      ? <p className="text-neon-green text-sm">✓ {s.svgFileName}</p>
                      : <p className="text-white/50 text-sm">Drop SVG or click</p>}
                  </label>
                  {svgErr && <p className="flex items-center gap-2 mt-2 text-red-400 text-xs"><AlertCircle className="w-3.5 h-3.5" />{svgErr}</p>}
                  {s.svgContent && (
                    <button onClick={()=>setS(p=>({...p,svgContent:null,svgFileName:'',mode:'text'}))}
                      className="mt-2 text-white/30 text-xs underline">Remove</button>
                  )}
                </>
              )}
            </div>

            {/* Font selector */}
            {s.mode==='text' && (
              <div className="glass rounded-2xl p-5 border border-white/5">
                <FontSelector value={s.fontId} onChange={v=>set('fontId',v)} previewText={s.text||'Neon'} />
              </div>
            )}

            {/* Color picker */}
            <div className="glass rounded-2xl p-5 border border-white/5">
              <ColorPicker value={s.color} onChange={v=>set('color',v)} />
            </div>

            {/* Width — ONE input only, height auto-derived */}
            <div className="glass rounded-2xl p-5 border border-white/5">
              <div className="flex items-center justify-between mb-4">
                <label className="text-xs text-white/40 uppercase tracking-widest flex items-center gap-2">
                  <Ruler className="w-3.5 h-3.5" />Sign Width
                </label>
                <span className="font-mono text-neon-pink text-sm font-bold">{s.widthCm} cm</span>
              </div>

              <input type="range" min={WIDTH_MIN} max={WIDTH_MAX} step={1} value={s.widthCm}
                onChange={e=>set('widthCm',Number(e.target.value))} className="w-full" />
              <div className="flex justify-between text-[10px] text-white/20 mt-1.5">
                <span>{WIDTH_MIN} cm</span><span>{WIDTH_MAX} cm</span>
              </div>

              <input type="number" min={WIDTH_MIN} max={WIDTH_MAX} value={widthInput}
                onChange={e => {
                  setWidthInput(e.target.value);
                  const n = Number(e.target.value);
                  if (n >= WIDTH_MIN && n <= WIDTH_MAX) set('widthCm', n);
                }}
                onBlur={() => {
                  const n = Math.min(WIDTH_MAX, Math.max(WIDTH_MIN, Number(widthInput) || WIDTH_MIN));
                  set('widthCm', n);
                  setWidthInput(String(n));
                }}
                className="w-full mt-3 bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white text-base font-mono font-bold text-center focus:outline-none focus:border-neon-pink/50 transition-all" />

              {/* Auto-derived height + surface area */}
              {metrics && (
                <div className="mt-4 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-dark-800 rounded-xl px-3 py-2.5 border border-white/5">
                      <p className="text-[9px] text-white/30 uppercase tracking-wider mb-1">Width</p>
                      <p className="font-mono text-white text-base font-bold">
                        {(metrics.widthCm ?? 0).toFixed(1)} <span className="text-xs font-normal text-neon-pink">cm</span>
                      </p>
                    </div>
                    <div className="bg-dark-800 rounded-xl px-3 py-2.5 border border-white/5">
                      <p className="text-[9px] text-white/30 uppercase tracking-wider mb-1">Height (auto)</p>
                      <p className="font-mono text-white text-base font-bold">
                        {(metrics.heightCm ?? 0).toFixed(1)} <span className="text-xs font-normal text-neon-cyan">cm</span>
                      </p>
                    </div>
                  </div>

                  <div className={`bg-dark-800 rounded-xl px-3 py-2.5 border ${sizeInvalid ? 'border-red-500/40' : 'border-white/5'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <SquareAsterisk className="w-3 h-3 text-white/30" />
                      <p className="text-[9px] text-white/30 uppercase tracking-wider">Surface Area</p>
                    </div>
                    <p className={`font-mono text-base font-bold ${sizeInvalid ? 'text-red-400' : 'text-white'}`}>
                      {(metrics.areaCm2 ?? 0).toFixed(0)} cm²
                      <span className="text-xs font-normal text-white/30 ml-2">
                        ({((metrics.areaCm2 ?? 0) / 10000).toFixed(4)} m²)
                      </span>
                    </p>
                    <p className="text-[9px] text-white/25 mt-1">Allowed: 20 cm² – 2 m²</p>
                  </div>
                </div>
              )}

              {/* Size validation errors inline */}
              {sizeInvalid && metrics?.sizeErrors.map((err, i) => (
                <div key={i} className="flex items-start gap-2 mt-3 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/25">
                  <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                  <p className="text-red-400 text-xs">{err}</p>
                </div>
              ))}
            </div>

            {/* CNC per-character breakdown */}
            {metrics && metrics.paths > 0 && s.mode === 'text' && (
              <div className="glass rounded-2xl p-4 border border-white/5">
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-3">
                  CNC Cuts · {font.name}
                </label>
                {/* Per-character badges */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {cutBreakdown(s.text || '', s.fontId).map((p, i) => (
                    <div key={i} className="flex flex-col items-center px-2.5 py-1.5 rounded-lg bg-dark-800 border border-white/5 min-w-[34px]">
                      <span className="text-white/80 text-sm font-mono font-bold">{p.char}</span>
                      <span className={`text-[9px] font-mono font-bold ${p.paths > 1 ? 'text-yellow-400' : 'text-white/30'}`}>
                        {p.paths}
                      </span>
                    </div>
                  ))}
                </div>
                {/* Totals */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-dark-800 rounded-lg py-2 border border-white/5">
                    <p className="text-xl font-mono font-bold text-white">{metrics.paths}</p>
                    <p className="text-[9px] text-white/30">Total Cuts</p>
                  </div>
                  <div className="bg-dark-800 rounded-lg py-2 border border-white/5">
                    <p className="text-xl font-mono font-bold text-neon-cyan">{(metrics.lengthCm ?? 0).toFixed(0)}</p>
                    <p className="text-[9px] text-white/30">Neon cm</p>
                  </div>
                  <div className="bg-dark-800 rounded-lg py-2 border border-white/5">
                    <p className="text-xl font-mono font-bold text-neon-pink">{(metrics.areaCm2 ?? 0).toFixed(0)}</p>
                    <p className="text-[9px] text-white/30">Area cm²</p>
                  </div>
                </div>
                <p className="text-[10px] text-white/25 mt-2 text-center">
                  Cuts vary by font — holes in {font.name}: {font.id === 'chunky-retro' ? 'filled solid (no counters)' : 'O→2, B→3, i→2'}
                </p>
              </div>
            )}

            {/* Plexi toggle */}
            <div className="glass rounded-2xl p-4 border border-white/5">
              <button onClick={()=>set('showPlexi',!s.showPlexi)} className="w-full flex items-center justify-between">
                <span className={`text-sm flex items-center gap-2 ${s.showPlexi?'text-white':'text-white/40'}`}>
                  {s.showPlexi ? <Eye className="w-4 h-4 text-neon-cyan" /> : <EyeOff className="w-4 h-4" />}
                  Show Plexiglass
                </span>
                <div className={`relative w-10 h-5 rounded-full transition-all ${s.showPlexi?'bg-neon-cyan/20 border border-neon-cyan/40':'bg-white/10 border border-white/15'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full transition-all shadow-sm ${s.showPlexi?'left-5 bg-neon-cyan':'left-0.5 bg-white/30'}`} />
                </div>
              </button>
            </div>

            {/* Room / Environment */}
            <div className="glass rounded-2xl p-5 border border-white/5">
              <label className="block text-xs text-white/40 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Home className="w-3.5 h-3.5" />Room / Environment
              </label>

              {/* Background image upload */}
              <label htmlFor="bg-up"
                onDragOver={e=>{e.preventDefault();setBgDragOver(true)}}
                onDragLeave={()=>setBgDragOver(false)}
                onDrop={e=>{e.preventDefault();setBgDragOver(false);const f=e.dataTransfer.files[0];if(f)handleBgImage(f)}}
                className={`flex flex-col items-center gap-2 border-2 border-dashed rounded-xl p-4 cursor-pointer transition-all mb-3
                  ${bgDragOver ? 'border-neon-pink/60 bg-neon-pink/5'
                    : s.bgImage ? 'border-neon-cyan/40 bg-neon-cyan/5'
                    : 'border-white/15 hover:border-white/30'}`}>
                <input id="bg-up" type="file" accept="image/*" className="hidden"
                  onChange={e=>{const f=e.target.files?.[0];if(f)handleBgImage(f)}} />
                <Upload className={`w-6 h-6 ${s.bgImage?'text-neon-cyan':'text-white/30'}`} />
                <p className="text-xs text-white/50 text-center">
                  {s.bgImage ? '✓ Background uploaded' : 'Add a photo of your space'}
                </p>
              </label>
              {s.bgImage && (
                <button onClick={()=>set('bgImage', null)}
                  className="text-white/30 text-xs underline mb-3 block">Remove background</button>
              )}

              {/* Room dimensions */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-wider mb-1.5">Room Width (cm)</p>
                  <input type="number" min={50} max={2000}
                    value={s.roomWidthCm || ''}
                    placeholder="e.g. 400"
                    onChange={e=>set('roomWidthCm', Math.max(0, Number(e.target.value) || 0))}
                    className={ic} />
                </div>
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-wider mb-1.5">Room Height (cm)</p>
                  <input type="number" min={50} max={1000}
                    value={s.roomHeightCm || ''}
                    placeholder="e.g. 250"
                    onChange={e=>set('roomHeightCm', Math.max(0, Number(e.target.value) || 0))}
                    className={ic} />
                </div>
              </div>
              {s.roomWidthCm > 0 && (
                <p className="text-[10px] text-white/25 mt-2">
                  Sign will preview at scale: {((s.widthCm / s.roomWidthCm) * 100).toFixed(0)}% of room width
                </p>
              )}
            </div>
          </div>

          {/* ═══ RIGHT — Preview + Pricing ═══ */}
          <div className="lg:col-span-3 space-y-5">

            {/* Preview — width drives scale, height comes from geometry */}
            <NeonPreview
              text={s.text}
              colorKey={s.color}
              fontId={s.fontId}
              widthCm={s.widthCm}
              heightCm={heightCm}
              svgContent={s.svgContent}
              mode={s.mode}
              showPlexi={s.showPlexi}
              onMetricsChange={handleMetrics}
              bgImage={s.bgImage}
              roomWidthCm={s.roomWidthCm > 0 ? s.roomWidthCm : undefined}
              roomHeightCm={s.roomHeightCm > 0 ? s.roomHeightCm : undefined}
            />

            {/* Size error banner (prominent) */}
            {sizeInvalid && (
              <div className="rounded-2xl p-5 border border-red-500/30 bg-red-500/8">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  <p className="text-red-400 font-semibold text-sm">Size Constraint Violation</p>
                </div>
                {metrics?.sizeErrors.map((err, i) => (
                  <p key={i} className="text-red-300/70 text-sm ml-7">{err}</p>
                ))}
                <p className="text-white/30 text-xs mt-3 ml-7">
                  Manufacturing range: 20 cm² minimum, 2 m² maximum. Adjust the width slider.
                </p>
              </div>
            )}

            {/* Price breakdown — ALWAYS VISIBLE */}
            <PriceBreakdown breakdown={bd} />

            {/* Order CTAs (only shown when size is valid) */}
            {bd && (
              <div className="flex flex-col sm:flex-row gap-3">
                <WhatsAppButton
                  variant="inline"
                  message={waMsg}
                  label={`Order for ${bd.total.toFixed(0)} TND`}
                  className="flex-1 justify-center py-4 text-base rounded-2xl"
                />
                <a href="/contact"
                   className="flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border border-white/15 text-white/70 hover:text-white text-sm transition-all">
                  Request Quote<ChevronRight className="w-4 h-4" />
                </a>
              </div>
            )}

            {/* Disclaimer */}
            <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-white/3 border border-white/5">
              <AlertCircle className="w-4 h-4 text-white/25 mt-0.5 shrink-0" />
              <p className="text-white/25 text-xs leading-relaxed">
                Vector geometry via opentype.js + paper.js boolean union. CNC-ready paths with correct inner holes
                (O→2, B→3, i→2). Min. price 100 TND. Neon length rounded to 2.5 cm. Final price confirmed after review.
              </p>
            </div>
          </div>
        </div>
      </div>

      <WhatsAppButton message={waMsg} /><Footer />
    </div>
  );
}
