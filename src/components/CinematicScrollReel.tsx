import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Ruler,
  ShieldCheck,
  Sparkles,
  Tag,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';

interface CinematicScrollReelProps {
  onLoadDemo: () => void;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export default function CinematicScrollReel({ onLoadDemo }: CinematicScrollReelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = -rect.top;
      setProgress(clamp(scrolled / totalScrollable, 0, 1));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // 0: Unaudited Reverse Logistics (Margin Leakage)
  // 1: SKU & Cohort Diagnostics (5-Second Local Engine)
  // 2: Protected Contribution Margin (With ReturnLens)
  const phase = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;

  const rotateY =
    progress < 0.5
      ? -22 + (progress / 0.5) * 38
      : 16 - ((progress - 0.5) / 0.5) * 16;

  const rotateX =
    progress < 0.5
      ? 13 - (progress / 0.5) * 9
      : 4 - ((progress - 0.5) / 0.5) * 4;

  const scale = 0.96 + progress * 0.04;
  const explodeZ = Math.sin(progress * Math.PI) * 58;
  const sheenX = -40 + progress * 180;

  const scrubbedHiddenLoss = Math.round(clamp(progress * 1.4, 0, 1) * 2715);
  const scrubbedSavedYearly = Math.round(clamp((progress - 0.45) / 0.5, 0, 1) * 32580);
  const scrubbedReturnRate = (24.0 - clamp((progress - 0.5) / 0.45, 0, 1) * 12.6).toFixed(1);
  const scrubbedBarWidth = Math.round(20 + progress * 80);

  const phases = [
    {
      num: '01',
      label: 'UNAUDITED REVERSE LOGISTICS',
      title: 'Gross GMV hides your true return drain',
      desc: 'Native Shopify analytics report $8,622 in refunded GMV—while hiding $2,715 in unrecoverable outbound freight, return labels, 2.9% payment fees, and 3PL restocking.',
    },
    {
      num: '02',
      label: 'COHORT & SKU DIAGNOSTICS',
      title: 'Isolate size bracketing & variant fit skew',
      desc: 'Our local audit engine cross-references multi-line orders against sibling SKUs—pinpointing wardrobing accounts (-$313) and sizing defects like Size M (4.8× outlier).',
    },
    {
      num: '03',
      label: 'MARGIN PROTECTION ACTIVE',
      title: 'Recover up to +$32,580 in annual net profit',
      desc: 'Import risk-segmented customer tags directly into Shopify, remediate your top 3 SKU sizing charts, and compress return velocity from 24.0% down to 11.4%.',
    },
  ];

  const currentPhase = phases[phase];

  return (
    <section
      id="margin-audit"
      ref={containerRef}
      className="relative max-w-6xl mx-auto scroll-mt-16"
      style={{ height: '250vh' }}
      aria-label="Cinematic 3D Scroll Showcase"
    >
      <div className="sticky top-20 h-[calc(100vh-5rem)] min-h-[590px] flex flex-col justify-center overflow-hidden">
        {/* Top phase indicator pill + scroll progress rail */}
        <div className="flex items-center justify-between gap-4 mb-6 px-1">
          <div
            className={`inline-flex items-center gap-2 text-xs font-mono font-bold px-3.5 py-1.5 rounded-full border transition-colors duration-500 ${
              phase === 2
                ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                : phase === 1
                ? 'text-indigo-700 bg-indigo-50 border-indigo-200/80'
                : 'text-rose-700 bg-rose-50 border-rose-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {phase === 0
                ? '01 / 03 · BASELINE MARGIN LEAKAGE'
                : phase === 1
                ? '02 / 03 · REVERSE-LOGISTICS AUDIT'
                : '03 / 03 · NET MARGIN RECOVERED'}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            {phases.map((p, idx) => (
              <div
                key={p.num}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === phase
                    ? phase === 2
                      ? 'w-12 bg-emerald-500'
                      : 'w-12 bg-indigo-600'
                    : idx < phase
                    ? 'w-6 bg-indigo-300'
                    : 'w-6 bg-slate-200'
                }`}
              />
            ))}
            <span className="ml-2 text-[11px] font-mono text-slate-400">
              {Math.round(progress * 100)}%
            </span>
          </div>
        </div>

        {/* Main 2-Column Pinned Executive Stage */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div
              className={`inline-flex items-center gap-2 text-[11px] font-mono font-bold tracking-widest uppercase transition-colors duration-500 ${
                phase === 2
                  ? 'text-emerald-600'
                  : phase === 1
                  ? 'text-indigo-600'
                  : 'text-rose-600'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  phase === 2 ? 'bg-emerald-500' : phase === 1 ? 'bg-indigo-600' : 'bg-rose-500'
                }`}
              />
              {currentPhase.label}
            </div>

            <h2 className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.035em] text-slate-900 leading-[1.08]">
              {currentPhase.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
              {currentPhase.desc}
            </p>

            {/* Executive Before -> After Financial KPI Tiles */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div
                className={`rounded-2xl border p-4 shadow-sm transition-all duration-500 ${
                  phase === 2
                    ? 'bg-emerald-50/75 border-emerald-200'
                    : 'bg-white border-slate-200/80'
                }`}
              >
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                  {phase === 2 ? 'Annualized Net Savings' : 'Monthly Reverse-Log. Drain'}
                </div>
                <div
                  className={`text-2xl font-mono font-extrabold tabular-nums mt-1 ${
                    phase === 2 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {phase === 2
                    ? `+$${scrubbedSavedYearly.toLocaleString('en-US')}`
                    : `-$${scrubbedHiddenLoss.toLocaleString('en-US')}`}
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-sm">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                  Net Return Rate
                </div>
                <div
                  className={`text-2xl font-mono font-extrabold tabular-nums mt-1 transition-colors duration-500 ${
                    phase === 2 ? 'text-emerald-600' : 'text-slate-900'
                  }`}
                >
                  {scrubbedReturnRate}%
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={onLoadDemo}
                className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#1E1B5E] to-[#3B34C8] hover:from-[#16144A] hover:to-[#312BA8] text-white font-semibold text-xs sm:text-sm transition shadow-lg shadow-indigo-900/20"
              >
                Inspect Live Store Audit
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-slate-400">Scroll to simulate impact ↓</span>
            </div>
          </div>

          {/* Right Centerpiece: Scroll-Scrubbed 3D Hardware-Grade Profit Telemetry Console */}
          <div
            className="lg:col-span-7 relative flex items-center justify-center py-8 sm:py-12"
            style={{ perspective: '1400px' }}
          >
            <div
              className="pointer-events-none absolute w-[450px] h-[450px] rounded-full blur-3xl transition-colors duration-700"
              style={{
                background:
                  phase === 2
                    ? 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, rgba(14,165,233,0.12) 55%, transparent 75%)'
                    : 'radial-gradient(circle, rgba(79,70,229,0.24) 0%, rgba(244,63,94,0.12) 55%, transparent 75%)',
                transform: `scale(${0.92 + progress * 0.16})`,
              }}
            />

            <div
              className="relative w-full max-w-[480px]"
              style={{
                transformStyle: progress > 0.98 ? 'flat' : 'preserve-3d',
                transform:
                  progress > 0.98
                    ? 'none'
                    : `rotateY(${rotateY.toFixed(2)}deg) rotateX(${rotateX.toFixed(
                        2
                      )}deg) scale(${scale.toFixed(3)})`,
                transition: 'transform 0.08s linear',
              }}
            >
              <div
                className="absolute inset-0 rounded-[32px] bg-indigo-950/25 blur-2xl"
                style={{
                  transform: `translateZ(-42px) translateY(26px) scale(0.95)`,
                }}
              />

              <div
                className={`absolute inset-0 rounded-[30px] border transition-colors duration-700 ${
                  phase === 2
                    ? 'bg-gradient-to-br from-emerald-500/90 to-slate-900 border-emerald-400/40'
                    : 'bg-gradient-to-br from-indigo-600/90 to-slate-900 border-indigo-400/30'
                }`}
                style={{
                  transform: `translateZ(${(-16 - explodeZ * 0.35).toFixed(1)}px) translateX(${(
                    -10 * Math.sin(progress * Math.PI)
                  ).toFixed(1)}px)`,
                }}
              />

              <div
                className="relative rounded-[30px] bg-[#090D16] text-white p-6 sm:p-7 border border-white/15 shadow-2xl overflow-hidden"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div
                  className="pointer-events-none absolute inset-y-0 w-44 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12"
                  style={{ left: `${sheenX}%` }}
                />

                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors duration-500 ${
                        phase === 2
                          ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                          : 'bg-indigo-500/20 border border-indigo-400/40 text-indigo-300'
                      }`}
                    >
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold tracking-tight text-white">
                        ReturnLens CFO Console
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {phase === 2 ? 'CONTRIBUTION MARGIN SHIELD' : 'REVERSE-LOGISTICS LEDGER'}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border transition-colors duration-500 ${
                      phase === 2
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                        : 'bg-rose-500/20 text-rose-300 border-rose-400/40'
                    }`}
                  >
                    {phase === 2 ? 'MARGIN PROTECTED' : 'LEAKAGE ACTIVE'}
                  </span>
                </div>

                <div
                  className={`rounded-2xl border p-5 mb-5 transition-colors duration-500 ${
                    phase === 2
                      ? 'bg-emerald-500/[0.08] border-emerald-400/25'
                      : 'bg-white/[0.04] border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                    <span>
                      {phase === 2
                        ? 'ANNUALIZED CONTRIBUTION MARGIN RECOVERED'
                        : 'UNRECOVERABLE REVERSE-LOGISTICS COST'}
                    </span>
                    {phase === 2 ? (
                      <TrendingUp className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-rose-400" />
                    )}
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <div
                      className={`text-4xl font-mono font-extrabold tabular-nums transition-colors duration-500 ${
                        phase === 2 ? 'text-emerald-300' : 'text-white'
                      }`}
                    >
                      {phase === 2
                        ? `+$${scrubbedSavedYearly.toLocaleString('en-US')}`
                        : `-$${scrubbedHiddenLoss.toLocaleString('en-US')}`}
                    </div>
                    <div className="text-xs font-mono text-emerald-400">
                      {phase === 2 ? 'Return Rate 11.4% ✓' : '242 Orders Audited'}
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mt-4">
                    <div
                      className={`h-full rounded-full transition-colors duration-500 ${
                        phase === 2
                          ? 'bg-gradient-to-r from-emerald-400 to-teal-300'
                          : 'bg-gradient-to-r from-rose-500 via-amber-400 to-indigo-400'
                      }`}
                      style={{ width: `${scrubbedBarWidth}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                    <div className="text-[10px] font-mono text-slate-400">FREIGHT DRAIN</div>
                    <div
                      className={`text-xs font-mono font-bold mt-1 ${
                        phase === 2 ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {phase === 2 ? 'RISK SEGMENTED' : '-$870 / MO'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                    <div className="text-[10px] font-mono text-slate-400">SKU FIT SKEW</div>
                    <div
                      className={`text-xs font-mono font-bold mt-1 ${
                        phase === 2 ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {phase === 2 ? '3 SKUS RESOLVED' : '3 OUTLIERS'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                    <div className="text-[10px] font-mono text-slate-400">NET MARGIN</div>
                    <div
                      className={`text-xs font-mono font-bold mt-1 ${
                        phase === 2 ? 'text-teal-300' : 'text-indigo-300'
                      }`}
                    >
                      {phase === 2 ? '+14.8% EBIT LIFT' : '$320 FEES LOST'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating 3D Satellite Pill #1 */}
              <div
                className="hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200/90 shadow-xl shadow-slate-900/10 absolute -top-5 -right-8"
                style={{
                  transform: `translateZ(${(34 + explodeZ * 0.7).toFixed(1)}px) translateY(${(
                    -8 * progress
                  ).toFixed(1)}px)`,
                }}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    phase === 2 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                  }`}
                >
                  {phase === 2 ? <CheckCircle2 className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-900 leading-tight">
                    {phase === 2 ? '6 High-Risk Profiles Tagged' : 'Wardrobing / Bracketing'}
                  </div>
                  <div
                    className={`text-[10px] font-mono font-semibold ${
                      phase === 2 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {phase === 2 ? 'Free Return Labels Restricted' : 'Claire B. · 3 sizes · -$313'}
                  </div>
                </div>
              </div>

              {/* Floating 3D Satellite Pill #2 */}
              <div
                className="hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200/90 shadow-xl shadow-slate-900/10 absolute -bottom-5 -left-8"
                style={{
                  transform: `translateZ(${(28 + explodeZ * 0.6).toFixed(1)}px) translateY(${(
                    8 * (1 - progress)
                  ).toFixed(1)}px)`,
                }}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    phase === 2 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  <Ruler className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-900 leading-tight">
                    SKU Fit Skew · Size M
                  </div>
                  <div
                    className={`text-[10px] font-mono font-semibold ${
                      phase === 2 ? 'text-emerald-600' : 'text-amber-700'
                    }`}
                  >
                    {phase === 2 ? 'Sizing Spec Updated · -31%' : '44% Return Velocity (4.8×)'}
                  </div>
                </div>
              </div>

              {/* Floating 3D Emerald Shield Tag Badge on Phase 3 */}
              <div
                className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-600/30 absolute -bottom-5 right-6 transition-all duration-500"
                style={{
                  opacity: phase === 2 ? 1 : 0,
                  transform: `translateZ(${(50 + explodeZ * 0.5).toFixed(1)}px) translateY(${
                    phase === 2 ? '0px' : '12px'
                  })`,
                }}
              >
                <Tag className="w-3.5 h-3.5" />
                <span className="text-[11px] font-mono font-bold">+$2,715/MO RETAINED</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
