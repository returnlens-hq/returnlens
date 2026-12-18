import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Lock,
  Ruler,
  ShieldCheck,
  Sparkles,
  Tag,
  TrendingDown,
  Users,
  Zap,
} from 'lucide-react';
import CinematicScrollReel from './CinematicScrollReel';
import CustomSelect, { SelectOption } from './CustomSelect';

export const ORDER_VOLUME_OPTIONS: SelectOption[] = [
  { value: '<100/mo', label: '< 100 orders / mo', sub: 'Early-stage DTC brand' },
  { value: '100-500/mo', label: '100 – 500 orders / mo', sub: 'Growing Shopify store' },
  { value: '500-2k/mo', label: '500 – 2,000 orders / mo', sub: 'Scaling apparel / multi-SKU' },
  { value: '2k+/mo', label: '2,000+ orders / mo', sub: 'High-volume / Shopify Plus' },
];

interface LiveShowcaseProps {
  onLoadDemo: () => void;
  onTriggerUpload: () => void;
  waitlistEmail: string;
  setWaitlistEmail: (v: string) => void;
  waitlistStoreOrders: string;
  setWaitlistStoreOrders: (v: string) => void;
  waitlistStatus: 'idle' | 'submitting' | 'done';
  onWaitlistSubmit: (e: React.FormEvent) => void;
}

function RevealSection({
  children,
  className = '',
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Physical 3D Paper-Lift Card with mouse-tracking tilt, specular sheen & lifted drop shadow.
 */
function TiltLiftCard({
  children,
  className = '',
  glowColor = 'rgba(79, 70, 229, 0.24)',
  liftPx = 16,
  tiltStrength = 1,
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  liftPx?: number;
  tiltStrength?: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hoverState, setHoverState] = useState({
    active: false,
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * 15 * tiltStrength;
    const rx = (0.5 - y) * 13 * tiltStrength;
    setHoverState({
      active: true,
      rx,
      ry,
      gx: x * 100,
      gy: y * 100,
    });
  };

  const handleMouseLeave = () => {
    setHoverState({ active: false, rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <div className="relative h-full" style={{ perspective: '1150px' }}>
      <div
        className="pointer-events-none absolute inset-4 rounded-[30px] transition-all duration-500"
        style={{
          background: glowColor,
          filter: hoverState.active ? 'blur(34px)' : 'blur(16px)',
          opacity: hoverState.active ? 0.65 : 0.14,
          transform: hoverState.active
            ? 'translateY(26px) scale(0.96)'
            : 'translateY(8px) scale(0.98)',
        }}
      />

      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`relative rounded-[28px] h-full ${className}`}
        style={{
          transformStyle: hoverState.active ? 'preserve-3d' : 'flat',
          willChange: hoverState.active ? 'transform' : 'auto',
          transform: hoverState.active
            ? `translateY(-${liftPx}px) rotateX(${hoverState.rx.toFixed(
                2
              )}deg) rotateY(${hoverState.ry.toFixed(2)}deg) scale(1.018)`
            : 'none',
          boxShadow: hoverState.active
            ? '0 32px 70px -14px rgba(15, 23, 42, 0.22), 0 12px 28px -8px rgba(79, 70, 229, 0.18)'
            : '0 4px 16px rgba(15, 23, 42, 0.04), 0 16px 40px -12px rgba(79, 70, 229, 0.10)',
          transition: hoverState.active
            ? 'transform 0.12s ease-out, box-shadow 0.3s ease'
            : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.45s ease',
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300"
          style={{
            opacity: hoverState.active ? 1 : 0,
            background: `radial-gradient(circle 340px at ${hoverState.gx}% ${hoverState.gy}%, rgba(255,255,255,0.72), rgba(99,102,241,0.06) 45%, transparent 72%)`,
          }}
        />
        <div className="relative z-10 h-full flex flex-col justify-between">
          {children}
        </div>
      </div>
    </div>
  );
}

const LIVE_FEED_ORDERS = [
  { id: '#2041', name: 'Claire B.', items: 'Overcoat · S + M + L', tag: 'SIZE BRACKETING', loss: '-$313' },
  { id: '#2044', name: 'Marcus V.', items: 'Runner US 9 · 80% ret.', tag: 'WARDROBING RISK', loss: '-$189' },
  { id: '#2049', name: 'Hannah B.', items: 'Trousers · 32 + 34', tag: 'SIZE BRACKETING', loss: '-$169' },
  { id: '#2052', name: 'Sophia C.', items: 'Campaign TIKTOK20', tag: 'HIGH-RISK COHORT', loss: '-$144' },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Zero-Trust Local CSV Ingestion',
    subtitle: 'Drop your native Shopify Orders export—processed strictly in local browser memory with zero API tokens.',
    badge: 'Zero-Trust',
    bullets: [
      'Compatible with Shopify Admin → Orders → Plain CSV',
      'Reconstructs multi-line SKU orders & partial refund splits',
      'Audits 10,000+ transactions in under 1 second client-side',
    ],
  },
  {
    step: '02',
    title: 'Contribution Margin & Fit-Skew Audit',
    subtitle: 'Quantifies reverse-logistics costs Shopify omits: dual freight, non-refundable 2.9% processing fees, and 3PL labor.',
    badge: 'CFO Telemetry',
    bullets: [
      'Scores customer cohorts for wardrobing & multi-size bracketing',
      'Benchmarks SKU variant return velocity against sibling sizes',
      'Attributes return spikes directly to acquisition promo codes',
    ],
  },
  {
    step: '03',
    title: 'Direct Shopify Risk-Tag Deployment',
    subtitle: 'Export an import-ready Customer Tags CSV to restrict free return shipping for repeat margin abusers.',
    badge: '1-Click Action',
    bullets: [
      'Generates native Shopify Customer Import CSV (`high-return-risk`)',
      'Upload directly in Shopify Admin → Customers → Import',
      'Replaces $150+/mo enterprise return analytics at $9/mo flat',
    ],
  },
];

export default function LiveShowcase({
  onLoadDemo,
  onTriggerUpload,
  waitlistEmail,
  setWaitlistEmail,
  waitlistStoreOrders,
  setWaitlistStoreOrders,
  waitlistStatus,
  onWaitlistSubmit,
}: LiveShowcaseProps) {
  const [activeScanIdx, setActiveScanIdx] = useState(0);
  const [activeStoryStep, setActiveStoryStep] = useState(0);
  const [estMonthlyOrders, setEstMonthlyOrders] = useState(450);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveScanIdx((i) => (i + 1) % LIVE_FEED_ORDERS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  const estReturns = Math.round(estMonthlyOrders * 0.21);
  const estMonthlyHiddenDrain = Math.round(estReturns * 28.5);
  const estYearlyDrain = estMonthlyHiddenDrain * 12;

  return (
    <div className="space-y-24 pb-16">
      {/* ================= EXECUTIVE BENCHMARK / TRUST STRIP ================= */}
      <RevealSection className="max-w-5xl mx-auto space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { icon: Lock, label: '0 Bytes Transmitted', sub: '100% Client-Side Engine' },
            { icon: Zap, label: '< 50ms Audit Speed', sub: 'Multi-Line Shopify CSV' },
            { icon: ShieldCheck, label: 'Built for DTC Brands', sub: 'Apparel · Footwear · Multi-SKU' },
            { icon: Tag, label: '0% GMV Volume Tax', sub: 'Flat $9/mo Automation' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl bg-white border border-slate-200/80 px-4 py-3.5 flex items-center gap-3 shadow-sm hover:border-indigo-300/80 hover:-translate-y-1 hover:shadow-md transition-all"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center shrink-0">
                <item.icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">{item.label}</div>
                <div className="text-[11px] text-slate-500 truncate">{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-mono text-slate-400 pt-1">
          <span className="uppercase tracking-widest text-slate-400/90">WORKS SEAMLESSLY WITH</span>
          {['Shopify Basic', 'Shopify Grow', 'Shopify Advanced', 'Shopify Plus', 'Loop / AfterShip Exports'].map(
            (badge) => (
              <span
                key={badge}
                className="font-sans font-semibold text-slate-500 hover:text-indigo-700 transition cursor-default"
              >
                {badge}
              </span>
            )
          )}
        </div>
      </RevealSection>

      {/* ================= TWIN 3D PAPER-LIFT PLATFORM CARDS ================= */}
      <section id="platform" className="max-w-5xl mx-auto scroll-mt-24">
        <RevealSection className="grid md:grid-cols-2 gap-8 py-2">
          {/* Card 1: Customer Risk Segmentation & Bracketing Engine */}
          <TiltLiftCard
            glowColor="rgba(79, 70, 229, 0.28)"
            liftPx={15}
            tiltStrength={0.85}
            className="bg-white border border-indigo-200/60 p-7"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700">
                  <Users className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full">
                  COHORT RISK ENGINE
                </span>
              </div>
              <h3 className="text-xl font-bold tracking-[-0.02em] text-slate-900 mb-2">
                Wardrobing &amp; Size-Bracketing Detection
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Identifies repeat shoppers ordering multiple sizes to return the rest—and exports Shopify-native <code className="font-mono text-xs font-semibold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded-md">high-return-risk</code> tags to protect free shipping policies.
              </p>
            </div>

            <div className="relative rounded-[20px] bg-[#090D16] p-4 border border-slate-800 overflow-hidden shadow-inner">
              <div className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-indigo-500/20 to-transparent animate-scan" />

              <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-800/90">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 text-[11px] font-mono text-slate-400">
                    risk-segmentation.returnlens
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  ACTIVE
                </span>
              </div>

              <div className="space-y-2">
                {LIVE_FEED_ORDERS.map((row, idx) => {
                  const isActive = idx === activeScanIdx;
                  return (
                    <div
                      key={row.id}
                      onMouseEnter={() => setActiveScanIdx(idx)}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs transition-colors duration-200 cursor-default ${
                        isActive
                          ? 'bg-indigo-500/20 border-indigo-400/60 shadow-lg shadow-indigo-500/15'
                          : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-indigo-300">{row.id}</span>
                          <span className="font-semibold text-white truncate">{row.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-300 truncate">{row.items}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-rose-500/25 text-rose-100 border border-rose-400/50'
                              : 'bg-slate-800 text-slate-200 border border-slate-700'
                          }`}
                        >
                          {row.tag}
                        </span>
                        <span className="font-mono font-bold text-rose-400">{row.loss}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </TiltLiftCard>

          {/* Card 2: SKU Fit Skew & Reverse-Logistics Cost Ledger */}
          <TiltLiftCard
            glowColor="rgba(14, 165, 233, 0.28)"
            liftPx={15}
            tiltStrength={0.85}
            className="bg-white border border-indigo-200/60 p-7"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center text-indigo-700">
                  <Ruler className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-100 px-2.5 py-1 rounded-full">
                  SKU FIT TELEMETRY
                </span>
              </div>
              <h3 className="text-xl font-bold tracking-[-0.02em] text-slate-900 mb-2">
                Variant Fit Skew &amp; Margin Attribution
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Isolates factory sizing defects by benchmarking each variant against sibling SKUs—while calculating true reverse-logistics COGS erosion.
              </p>
            </div>

            <div className="relative rounded-[20px] bg-[#090D16] p-5 border border-slate-800 overflow-hidden shadow-inner">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-indigo-300 mb-1">
                    FIT SKEW ALERT · MERINO OVERCOAT
                  </div>
                  <div className="text-sm font-bold text-white">
                    Size M velocity <span className="text-rose-400">4.8× higher</span> than L
                  </div>
                </div>
                <div className="relative flex items-center justify-center w-16 h-16 shrink-0 animate-float-slow">
                  <span className="absolute inset-0 rounded-full border-2 border-rose-500/40 animate-pulse-ring" />
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500/20 to-indigo-600/20 border border-rose-400/40 flex flex-col items-center justify-center">
                    <span className="font-mono font-extrabold text-lg text-white leading-none">
                      44%
                    </span>
                    <span className="text-[9px] font-mono text-rose-300 mt-0.5">SIZE M</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                {[
                  { label: 'Size S · Baseline', pct: 8, bad: false },
                  { label: 'Size M · Fit Skew Outlier', pct: 44, bad: true },
                  { label: 'Size L · Baseline', pct: 9, bad: false },
                  { label: 'Size XL · Baseline', pct: 11, bad: false },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className={bar.bad ? 'text-rose-300 font-semibold' : 'text-slate-400'}>
                        {bar.label}
                      </span>
                      <span className={bar.bad ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                        {bar.pct}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        style={{ width: `${Math.min(100, bar.pct * 2)}%` }}
                        className={`h-full rounded-full transition-all duration-700 ${
                          bar.bad
                            ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                            : 'bg-emerald-500/75'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TiltLiftCard>
        </RevealSection>
      </section>

      {/* ================= STICKY PINNED 3D BEFORE -> AFTER CFO CONSOLE ================= */}
      <CinematicScrollReel onLoadDemo={onLoadDemo} />

      {/* ================= HOVER-DRIVEN 3-STEP EXECUTIVE WORKFLOW ================= */}
      <section id="workflow" className="max-w-5xl mx-auto scroll-mt-24">
        <RevealSection className="text-center mb-12">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3.5 py-1.5 rounded-full mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            OPERATIONAL WORKFLOW · HOVER TO INSPECT
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-slate-900 mb-3">
            From raw Shopify export to protected net margin
          </h2>
          <p className="text-slate-500 max-w-xl mx-auto text-sm sm:text-base">
            Hover across each stage to see how DTC operators uncover margin leaks in seconds without onboarding enterprise portals.
          </p>
        </RevealSection>

        <RevealSection className="grid lg:grid-cols-12 gap-7 items-stretch">
          <div className="lg:col-span-5 space-y-3.5" style={{ perspective: '900px' }}>
            {WORKFLOW_STEPS.map((s, idx) => {
              const active = idx === activeStoryStep;
              return (
                <div
                  key={s.step}
                  role="button"
                  tabIndex={0}
                  onMouseEnter={() => setActiveStoryStep(idx)}
                  onFocus={() => setActiveStoryStep(idx)}
                  onClick={() => setActiveStoryStep(idx)}
                  className={`w-full text-left p-5 rounded-[24px] border cursor-pointer transition-all duration-300 will-change-transform ${
                    active
                      ? 'bg-white border-indigo-500/45 shadow-2xl shadow-indigo-600/15 -translate-y-1.5 translate-x-2 scale-[1.03]'
                      : 'bg-white/70 border-slate-200/80 hover:bg-white hover:border-indigo-300/60 hover:-translate-y-1 hover:translate-x-1.5'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-full transition-colors duration-300 ${
                        active
                          ? 'bg-gradient-to-r from-[#1E1B5E] to-[#3B34C8] text-white shadow-sm'
                          : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      STAGE {s.step}
                    </span>
                    <span
                      className={`text-[11px] font-semibold transition-colors ${
                        active ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    >
                      {s.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base mb-1">{s.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{s.subtitle}</p>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <TiltLiftCard
              glowColor="rgba(79, 70, 229, 0.22)"
              liftPx={10}
              tiltStrength={0.55}
              className="p-7 bg-gradient-to-br from-white via-white to-indigo-50/45 border border-indigo-200/60"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="inline-flex items-center gap-2 text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
                    <Zap className="w-3.5 h-3.5" />
                    ENGINE PREVIEW · STAGE {WORKFLOW_STEPS[activeStoryStep].step}
                  </span>
                  <span className="text-xs text-slate-400">Hover stages on left</span>
                </div>

                <div className="rounded-2xl bg-[#090D16] text-white p-6 mb-6 border border-slate-800 min-h-[210px] flex flex-col justify-center transition-all duration-300">
                  {activeStoryStep === 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
                          <FileSpreadsheet className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-mono text-sm font-semibold">shopify_orders_90d.csv</div>
                          <div className="text-xs text-slate-400">
                            Parsed client-side in 38ms · 0 bytes transmitted
                          </div>
                        </div>
                        <span className="ml-auto text-xs font-mono text-emerald-400 bg-emerald-500/15 px-2.5 py-1 rounded-full">
                          ZERO-TRUST
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2.5 pt-2">
                        {['Multi-Line Grouping', 'GMV vs Refund Split', 'SKU Variant Parser'].map(
                          (pill) => (
                            <div
                              key={pill}
                              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-[11px] font-medium text-slate-300 flex items-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>{pill}</span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {activeStoryStep === 1 && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4">
                        <div className="text-[10px] font-mono text-rose-300 mb-1">
                          REVERSE-LOGISTICS DRAIN
                        </div>
                        <div className="text-2xl font-mono font-extrabold text-white">$2,715</div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          Dual freight + 2.9% payment fees + 3PL restocking
                        </div>
                      </div>
                      <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4">
                        <div className="text-[10px] font-mono text-amber-300 mb-1">
                          SKU FIT SKEW DETECTED
                        </div>
                        <div className="text-2xl font-mono font-extrabold text-white">3 Variants</div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          Size M &amp; US 9 returning 3×–5× above sibling velocity
                        </div>
                      </div>
                    </div>
                  )}

                  {activeStoryStep === 2 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3.5">
                        <div className="flex items-center gap-2.5">
                          <Tag className="w-4 h-4 text-emerald-400" />
                          <span className="font-mono text-xs text-emerald-200">
                            returnlens-shopify-high-return-risk-tags.csv
                          </span>
                        </div>
                        <Download className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div className="font-mono text-[11px] text-slate-400 bg-slate-900 rounded-xl p-3 border border-slate-800">
                        <div className="text-slate-500">Email,Tags</div>
                        <div className="text-emerald-300">
                          claire.bennett92@gmail.com,&quot;high-return-risk, size-bracketer&quot;
                        </div>
                        <div className="text-emerald-300">
                          marcus.vance@outlook.com,&quot;high-return-risk, exclude-free-returns&quot;
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <ul className="space-y-2 mb-6">
                  {WORKFLOW_STEPS[activeStoryStep].bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={onLoadDemo}
                  className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#1E1B5E] to-[#3B34C8] hover:from-[#16144A] hover:to-[#312BA8] text-white font-semibold text-sm transition shadow-lg shadow-indigo-900/20"
                >
                  Launch Interactive Audit
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={onTriggerUpload}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold text-sm transition"
                >
                  Import Store CSV
                </button>
              </div>
            </TiltLiftCard>
          </div>
        </RevealSection>
      </section>

      {/* ================= CFO REVERSE-LOGISTICS MARGIN SIMULATOR ================= */}
      <RevealSection className="max-w-5xl mx-auto">
        <div className="rounded-[32px] bg-gradient-to-br from-[#0F172A] via-[#1E1B5E] to-[#172554] text-white p-8 sm:p-11 shadow-2xl shadow-indigo-950/25 relative overflow-hidden border border-white/10">
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-400/15 blur-3xl" />

          <div className="relative grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-indigo-200 bg-white/10 px-3 py-1 rounded-full">
                <TrendingDown className="w-3.5 h-3.5" />
                CONTRIBUTION MARGIN SIMULATOR
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-tight">
                Estimate your store&apos;s annual reverse-logistics leakage
              </h2>
              <p className="text-slate-300 text-sm">
                Benchmark calibrated to DTC apparel averages (21% return velocity × $28.50 blended outbound freight, return label, unrefunded 2.9% payment fee &amp; 3PL restocking):
              </p>

              <div className="pt-2">
                <div className="flex justify-between text-xs font-mono text-indigo-200 mb-2">
                  <span>Monthly Order Volume</span>
                  <span className="font-bold text-white text-sm">
                    {estMonthlyOrders.toLocaleString('en-US')} orders / mo
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={3000}
                  step={50}
                  value={estMonthlyOrders}
                  onChange={(e) => setEstMonthlyOrders(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer h-2 bg-white/20 rounded-full"
                />
                <div className="flex justify-between text-[11px] font-mono text-indigo-300/70 mt-1.5">
                  <span>50</span>
                  <span>1,000</span>
                  <span>2,000</span>
                  <span>3,000+</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-[24px] bg-white/10 backdrop-blur-md border border-white/15 p-6 text-center">
              <div className="text-xs font-mono uppercase tracking-wider text-indigo-200 mb-1">
                Est. Unrecoverable Drain
              </div>
              <div className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums text-white mb-1">
                ${estMonthlyHiddenDrain.toLocaleString('en-US')}
                <span className="text-lg font-medium text-indigo-200">/mo</span>
              </div>
              <div className="text-xs font-mono text-rose-300 mb-5">
                ≈ ${estYearlyDrain.toLocaleString('en-US')} / year in lost EBIT
              </div>
              <button
                onClick={onTriggerUpload}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-indigo-50 text-[#1E1B5E] font-bold text-sm transition shadow-lg"
              >
                Run Exact Audit on Your CSV
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* ================= TRANSPARENT PRICING (3D PAPER-LIFT CARDS) ================= */}
      <section id="pricing" className="max-w-5xl mx-auto scroll-mt-24">
        <RevealSection className="text-center mb-12">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3.5 py-1.5 rounded-full mb-3">
            TRANSPARENT PRICING
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-slate-900 mb-2">
            Zero order-volume tax. Flat pricing at every scale.
          </h2>
          <p className="text-slate-500 text-sm sm:text-base">
            Audit your store free in your browser today, or join early access for continuous Shopify margin protection.
          </p>
        </RevealSection>

        <RevealSection className="grid md:grid-cols-2 gap-8 py-4">
          <TiltLiftCard
            glowColor="rgba(16, 185, 129, 0.22)"
            className="bg-white border border-slate-200/90 p-8"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-slate-900 text-lg">Self-Serve CSV Audit</span>
                <span className="text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  OPEN SOURCE
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 mb-6">
                <span className="text-5xl font-extrabold font-mono tracking-tight text-slate-900">
                  $0
                </span>
                <span className="text-sm text-slate-500">/ forever · unlimited rows</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-600 mb-8">
                {[
                  'Full reverse-logistics cost & GMV loss ledger',
                  'Wardrobing & multi-size bracketing risk scoring',
                  '1-click Shopify Customer Tags CSV export',
                  'SKU variant fit-skew & promo attribution reports',
                  '100% browser-local execution · zero data stored',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={onTriggerUpload}
              className="w-full py-3.5 rounded-full bg-slate-900 hover:bg-black text-white font-semibold text-sm transition shadow-md"
            >
              Launch Free Audit
            </button>
          </TiltLiftCard>

          <TiltLiftCard
            glowColor="rgba(79, 70, 229, 0.30)"
            className="bg-gradient-to-b from-white via-white to-indigo-50/45 border border-indigo-300/60 p-8"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-slate-900 text-lg">Shopify Native Automation</span>
                <span className="text-xs font-mono font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
                  FIRST 20: 3 MO FREE
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 mb-6">
                <span className="text-5xl font-extrabold font-mono tracking-tight text-[#272284]">
                  $9
                </span>
                <span className="text-sm text-slate-500">/ month flat · unlimited GMV</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-600 mb-7">
                {[
                  'Direct Shopify Admin sync — zero manual exports',
                  'Real-time auto-tagging of high-return-risk cohorts',
                  'Weekly executive margin brief via Slack & Email',
                  'Automated SKU fit-skew alerts after new product drops',
                  'Replaces $150+/mo enterprise return analytics suites',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {waitlistStatus === 'done' ? (
              <div className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Early access reserved — check your inbox soon!</span>
              </div>
            ) : (
              <form onSubmit={onWaitlistSubmit} className="space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    required
                    placeholder="founder@brand.com"
                    value={waitlistEmail}
                    onChange={(e) => setWaitlistEmail(e.target.value)}
                    className="flex-1 bg-white border border-slate-200 focus:border-indigo-500 outline-none rounded-full px-4 py-3 text-sm text-slate-900"
                  />
                  <CustomSelect
                    value={waitlistStoreOrders}
                    onChange={setWaitlistStoreOrders}
                    options={ORDER_VOLUME_OPTIONS}
                    className="sm:w-44"
                  />
                </div>
                <button
                  type="submit"
                  disabled={waitlistStatus === 'submitting'}
                  className="btn-shimmer w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-gradient-to-r from-[#1E1B5E] to-[#3B34C8] hover:from-[#16144A] hover:to-[#312BA8] text-white font-semibold text-sm transition shadow-lg shadow-indigo-900/20"
                >
                  Reserve 3 Months Free
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </TiltLiftCard>
        </RevealSection>
      </section>
    </div>
  );
}
