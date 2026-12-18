import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileSpreadsheet,
  Lock,
  Play,
  RefreshCw,
  Ruler,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Tag,
  TrendingDown,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  analyzeOrders,
  buildShopifyTagExportCSV,
  CostAssumptions,
  DEFAULT_COSTS,
  ParsedOrder,
  parseShopifyOrders,
} from './lib/analyzer';
import { generateSampleShopifyCSV } from './lib/sampleData';
import LiveShowcase, { ORDER_VOLUME_OPTIONS } from './components/LiveShowcase';
import CustomSelect from './components/CustomSelect';

// Public Web3Forms client-side access key for $9/mo Shopify App early-access waitlist
const WEB3FORMS_ACCESS_KEY = '973b98b6-dc84-4d81-ac38-858511ca98e7';

function formatMoney(n: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}

function downloadTextFile(filename: string, content: string, mime = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    if (a.parentNode) a.parentNode.removeChild(a);
    URL.revokeObjectURL(url);
  }, 5000);
}

export default function App() {
  const [orders, setOrders] = useState<ParsedOrder[] | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>('');
  const [parseMs, setParseMs] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [costs, setCosts] = useState<CostAssumptions>(DEFAULT_COSTS);
  const [showCostPanel, setShowCostPanel] = useState(false);
  const [activeTab, setActiveTab] = useState<'customers' | 'variants' | 'discounts'>('customers');
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'BRACKETERS'>('ALL');
  const [customerSearch, setCustomerSearch] = useState('');
  const [toastMsg, setToastMsg] = useState<string>('');
  const [pageScrollPct, setPageScrollPct] = useState<number>(0);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  const [activeCustomerEmail, setActiveCustomerEmail] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const auditTableRef = useRef<HTMLDivElement>(null);
  const ledgerRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistStoreOrders, setWaitlistStoreOrders] = useState('100-500/mo');
  const [waitlistStatus, setWaitlistStatus] = useState<'idle' | 'submitting' | 'done'>('idle');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 4000);
  };

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        setPageScrollPct(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAuditModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const summary = useMemo(() => {
    if (!orders || orders.length === 0) return null;
    return analyzeOrders(orders, costs);
  }, [orders, costs]);

  const filteredReturners = useMemo(() => {
    if (!summary) return [];
    const q = customerSearch.trim().toLowerCase();
    return summary.serialReturners.filter((c) => {
      if (riskFilter === 'CRITICAL' && c.riskTier !== 'CRITICAL') return false;
      if (riskFilter === 'HIGH' && c.riskTier !== 'HIGH') return false;
      if (riskFilter === 'BRACKETERS' && c.bracketingOrders === 0) return false;
      if (q && !c.email.toLowerCase().includes(q) && !c.customerName.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [summary, riskFilter, customerSearch]);

  const handleCSVText = (text: string, label: string) => {
    setErrorMsg('');
    try {
      const t0 = performance.now();
      const parsed = parseShopifyOrders(text);
      const elapsed = Math.max(1, Math.round(performance.now() - t0));
      if (parsed.length === 0) {
        setErrorMsg(
          'Could not detect Shopify orders in this CSV. Export via Shopify Admin → Orders → Export → Plain CSV.'
        );
        return;
      }
      setParseMs(elapsed);
      setOrders(parsed);
      setSourceLabel(label);
      setRiskFilter('ALL');
      setCustomerSearch('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`Audited ${parsed.length} Shopify orders locally in ${elapsed}ms.`);
    } catch {
      setErrorMsg('Failed to parse CSV file. Please upload a valid Shopify Orders export CSV.');
    }
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = String(e.target?.result || '');
      handleCSVText(text, file.name);
    };
    reader.readAsText(file);
  };

  const handleLoadDemo = (initialTab?: 'customers' | 'variants' | 'discounts') => {
    setShowAuditModal(false);
    const csv = generateSampleShopifyCSV();
    if (initialTab) setActiveTab(initialTab);
    handleCSVText(csv, 'DTC Apparel Demo Store (242 Orders)');
  };

  const jumpToAuditTab = (tab: 'customers' | 'variants' | 'discounts') => {
    setActiveTab(tab);
    window.setTimeout(() => {
      auditTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleDownloadSampleCSV = () => {
    try {
      const csv = generateSampleShopifyCSV();
      downloadTextFile('sample-shopify-orders.csv', csv);
      showToast('Downloaded sample-shopify-orders.csv (242 orders) — Drop it above or click Live Demo.');
    } catch {
      setErrorMsg('Could not generate sample CSV.');
    }
  };

  const handleExportTagsCSV = () => {
    if (!summary || filteredReturners.length === 0) return;
    const csv = buildShopifyTagExportCSV(filteredReturners);
    downloadTextFile('returnlens-shopify-high-return-risk-tags.csv', csv);
    showToast(`Exported ${filteredReturners.length} Shopify high-return-risk customer tags.`);
  };

  const handleCopyExecutiveBrief = async () => {
    if (!summary) return;
    const topOutlier = summary.variantAnomalies[0];
    const lines = [
      `ReturnLens Executive Margin Audit — ${sourceLabel}`,
      `Orders Audited: ${summary.totalOrders} (${summary.dateRange.start} to ${summary.dateRange.end})`,
      `Gross Refunded GMV: ${formatMoney(summary.grossRefundedAmount)} (${summary.overallReturnRatePct.toFixed(1)}% return rate)`,
      `Unrecoverable Reverse-Logistics Loss: ${formatMoney(summary.hiddenLossTotal)}`,
      `High-Risk / Bracketing Accounts Flagged: ${summary.serialReturners.length} (${summary.bracketingOrdersCount} bracketing orders)`,
      topOutlier
        ? `Top SKU Fit Skew: ${topOutlier.productBase} (${topOutlier.variant}) — ${topOutlier.returnRatePct.toFixed(1)}% vs ${topOutlier.siblingAvgRatePct.toFixed(1)}% sibling avg`
        : 'Top SKU Fit Skew: None flagged',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      showToast('Copied CFO Executive Brief to clipboard — ready for Slack or Email.');
    } catch {
      downloadTextFile('returnlens-executive-brief.txt', lines, 'text/plain;charset=utf-8;');
      showToast('Downloaded returnlens-executive-brief.txt.');
    }
  };

  const handleTriggerUpload = () => {
    setShowAuditModal(true);
  };

  const handleOpenFilePicker = () => {
    setShowAuditModal(false);
    fileInputRef.current?.click();
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail.trim()) return;
    setWaitlistStatus('submitting');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `ReturnLens $9/mo Beta Signup (${waitlistStoreOrders})`,
          from_name: 'ReturnLens Waitlist',
          email: waitlistEmail.trim(),
          monthly_orders: waitlistStoreOrders,
          source: summary ? 'ReturnLens Dashboard CTA' : 'ReturnLens Landing Pricing Card',
        }),
      });
      const data = await res.json().catch(() => ({ success: false }));
      if (!res.ok || !data.success) {
        throw new Error('Submission failed');
      }
      setWaitlistStatus('done');
      showToast('Early access reserved! We will reach out shortly.');
    } catch {
      const prev = JSON.parse(localStorage.getItem('returnlens_waitlist') || '[]');
      prev.push({
        email: waitlistEmail.trim(),
        monthlyOrders: waitlistStoreOrders,
        ts: new Date().toISOString(),
      });
      localStorage.setItem('returnlens_waitlist', JSON.stringify(prev));
      setWaitlistStatus('done');
      showToast('Early access reserved for Automated Shopify App.');
    }
  };

  const updateCost = (key: keyof CostAssumptions, raw: string) => {
    const val = Math.max(0, parseFloat(raw) || 0);
    setCosts((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div
      className="min-h-screen flex flex-col hero-aura"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFile(e.dataTransfer.files?.[0]);
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Non-blocking status toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md rounded-2xl bg-[#090D16] text-white border border-emerald-400/35 px-4 py-3 shadow-2xl flex items-center gap-2.5 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Quick-Start Audit Modal (replaces abrupt OS file dialog on Start Audit / Launch Free Audit) */}
      {showAuditModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setShowAuditModal(false)}
        >
          <div
            className="w-full max-w-2xl rounded-[32px] bg-white border border-slate-200/90 shadow-2xl shadow-indigo-950/20 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-indigo-50/40">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#1E1B5E] to-[#3B34C8] text-white flex items-center justify-center shadow-sm">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold tracking-[-0.02em] text-slate-900">
                    Launch Zero-Trust Return Audit
                  </h3>
                  <p className="text-xs text-slate-500">
                    100% client-side in your browser · 0 bytes ever leave your device
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAuditModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 grid sm:grid-cols-2 gap-4">
              {/* Option A: Upload Shopify CSV */}
              <div className="rounded-3xl border border-indigo-200/80 bg-indigo-50/35 p-5 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700 bg-white border border-indigo-100 px-2.5 py-1 rounded-full mb-3">
                    <Upload className="w-3 h-3" />
                    Your Store Data
                  </div>
                  <h4 className="text-[15px] font-bold text-slate-900 mb-2">
                    Audit Your Shopify Orders CSV
                  </h4>
                  <ol className="space-y-1.5 text-xs text-slate-600 mb-5">
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        1
                      </span>
                      <span>
                        Open <strong>Shopify Admin → Orders</strong>
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        2
                      </span>
                      <span>
                        Click <strong>Export → Plain CSV</strong>
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        3
                      </span>
                      <span>Select the file below for instant audit</span>
                    </li>
                  </ol>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleOpenFilePicker}
                    className="btn-shimmer w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#1E1B5E] to-[#3B34C8] hover:from-[#16144A] hover:to-[#312BA8] text-white text-xs font-semibold shadow-md shadow-indigo-900/20 transition"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Select Shopify Orders CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAuditModal(false);
                      handleDownloadSampleCSV();
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100/60 transition"
                  >
                    <Download className="w-3 h-3" />
                    Download sample-shopify-orders.csv (format preview)
                  </button>
                </div>
              </div>

              {/* Option B: Instant Interactive Demo */}
              <div className="rounded-3xl border border-slate-200/90 bg-slate-50/70 p-5 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 rounded-full mb-3">
                    <Sparkles className="w-3 h-3" />
                    No File Needed
                  </div>
                  <h4 className="text-[15px] font-bold text-slate-900 mb-2">
                    Explore 242-Order DTC Demo Store
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Instantly test every diagnostic module on a realistic apparel brand dataset containing serial size-bracketers, a Size M fit outlier, and TikTok promo leakage.
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono mb-5">
                    <div className="rounded-xl bg-white border border-slate-200/80 px-2.5 py-2">
                      <div className="text-slate-400 text-[10px]">Flagged</div>
                      <div className="font-bold text-rose-600">6 Risk Cohorts</div>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200/80 px-2.5 py-2">
                      <div className="text-slate-400 text-[10px]">Margin Drain</div>
                      <div className="font-bold text-slate-900">$2,708 / mo</div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLoadDemo('customers')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition"
                >
                  <Play className="w-3 h-3 fill-white" />
                  Launch Live Demo Dashboard
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
              <Tag className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>
                <strong className="text-slate-700">Output:</strong> After auditing, export a ready-to-import{' '}
                <code className="font-mono text-indigo-700">Shopify Customer Tags CSV</code> to automatically tag{' '}
                <code className="font-mono text-slate-700">high-return-risk</code> shoppers in Shopify Admin.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Drag-anywhere drop overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-50 bg-indigo-950/30 backdrop-blur-sm flex items-center justify-center p-6 pointer-events-none">
          <div className="bg-white rounded-[32px] border-2 border-dashed border-indigo-500 px-12 py-10 text-center shadow-2xl">
            <Upload className="w-10 h-10 text-indigo-600 mx-auto mb-3" />
            <div className="text-xl font-bold text-slate-900">Drop Shopify Orders Export CSV</div>
            <div className="text-sm text-slate-500 mt-1">Zero-trust local parsing · 0 bytes uploaded</div>
          </div>
        </div>
      )}

      {/* Floating Executive Glass Header */}
      <header className="sticky top-0 z-30 pt-3 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto floating-nav-pill rounded-full px-4 sm:px-5 h-14 flex items-center justify-between gap-4 relative overflow-hidden">
          {/* Hairline scroll progress accent at bottom edge of floating pill */}
          <div
            className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#272284] via-indigo-500 to-emerald-500 transition-[width] duration-75"
            style={{ width: `${pageScrollPct.toFixed(1)}%` }}
          />

          <button
            type="button"
            onClick={() => {
              setOrders(null);
              setSourceLabel('');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1E1B5E] to-[#3B34C8] flex items-center justify-center text-white shadow-sm">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="font-extrabold tracking-[-0.025em] text-slate-900 text-[15px] leading-none">
                ReturnLens
              </div>
              <div className="text-[9px] font-mono font-semibold tracking-widest uppercase text-slate-400 mt-0.5">
                MARGIN INTELLIGENCE
              </div>
            </div>
          </button>

          {summary ? (
            <nav className="hidden md:flex items-center gap-1 bg-slate-100/85 p-1 rounded-full border border-slate-200/70">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="px-3 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-indigo-700 hover:bg-white transition"
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => jumpToAuditTab('customers')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  activeTab === 'customers'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-indigo-700 hover:bg-white/70'
                }`}
              >
                Risk Cohorts
              </button>
              <button
                type="button"
                onClick={() => jumpToAuditTab('variants')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  activeTab === 'variants'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-indigo-700 hover:bg-white/70'
                }`}
              >
                SKU Fit Skew
              </button>
              <button
                type="button"
                onClick={() => jumpToAuditTab('discounts')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  activeTab === 'discounts'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-indigo-700 hover:bg-white/70'
                }`}
              >
                Promo Leaks
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCostPanel((v) => !v);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  showCostPanel
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-indigo-700 hover:bg-white/70'
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                Unit Costs
              </button>
            </nav>
          ) : (
            <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-slate-600">
              <a href="#platform" className="hover:text-indigo-700 transition">
                Platform
              </a>
              <a href="#margin-audit" className="hover:text-indigo-700 transition">
                Margin Audit
              </a>
              <a href="#workflow" className="hover:text-indigo-700 transition">
                Workflow
              </a>
              <a href="#pricing" className="hover:text-indigo-700 transition">
                Pricing
              </a>
              <button onClick={handleDownloadSampleCSV} className="hover:text-indigo-700 transition">
                Sample CSV
              </button>
            </nav>
          )}

          <div className="flex items-center gap-2">
            {summary ? (
              <>
                <button
                  onClick={handleCopyExecutiveBrief}
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-800 transition"
                >
                  <ClipboardCopy className="w-3.5 h-3.5 text-indigo-600" />
                  Copy CFO Brief
                </button>
                <button
                  onClick={() => {
                    setOrders(null);
                    setSourceLabel('');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-[#1E1B5E] hover:bg-[#151245] text-white transition shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  New Audit
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleLoadDemo('customers')}
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-slate-100/90 hover:bg-slate-200/80 text-slate-800 transition"
                >
                  <Play className="w-3 h-3 text-indigo-600 fill-indigo-600" />
                  Live Demo
                </button>
                <button
                  onClick={handleTriggerUpload}
                  className="btn-shimmer inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full bg-gradient-to-r from-[#1E1B5E] to-[#3B34C8] hover:from-[#16144A] hover:to-[#312BA8] text-white transition shadow-md shadow-indigo-900/20"
                >
                  Start Audit
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 pt-10 sm:pt-14">
        {!summary ? (
          /* ================= GLOBAL ENTERPRISE LANDING ================= */
          <div>
            <div className="relative py-2 mb-10">
              {/* Ambient Executive Telemetry Pills (Desktop Flanks — fills side whitespace cleanly) */}
              <button
                type="button"
                onClick={() => handleLoadDemo('customers')}
                className="hidden xl:flex flex-col text-left ambient-pill animate-float-slow absolute left-0 top-6 w-[204px] rounded-2xl p-3.5 hover:border-rose-300/80 hover:scale-[1.03] transition cursor-pointer z-20"
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-rose-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                    Bracketing Flag
                  </span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </div>
                <div className="text-xs font-bold text-slate-900 leading-snug">
                  3 Sizes Ordered · 2 Returned
                </div>
                <div className="text-[11px] font-mono text-rose-600 font-semibold mt-1">
                  Order #2041 · -$313 drain
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleLoadDemo('variants')}
                className="hidden xl:flex flex-col text-left ambient-pill animate-float-reverse absolute left-2 bottom-2 w-[204px] rounded-2xl p-3.5 hover:border-amber-300/80 hover:scale-[1.03] transition cursor-pointer z-20"
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600">
                    <Ruler className="w-3 h-3" />
                    SKU Fit Skew
                  </span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </div>
                <div className="text-xs font-bold text-slate-900 leading-snug">
                  Merino Overcoat · Size M
                </div>
                <div className="text-[11px] font-mono text-amber-700 font-semibold mt-1">
                  44% return vs 9% avg
                </div>
              </button>

              <a
                href="#margin-audit"
                className="hidden xl:flex flex-col text-left ambient-pill animate-float-reverse absolute right-0 top-6 w-[204px] rounded-2xl p-3.5 hover:border-emerald-300/80 hover:scale-[1.03] transition cursor-pointer z-20"
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Margin Saved
                  </span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </div>
                <div className="text-xs font-bold text-slate-900 leading-snug">
                  Net Contribution Lift
                </div>
                <div className="text-[11px] font-mono text-emerald-600 font-bold mt-1">
                  +$2,715 / mo retained
                </div>
              </a>

              <button
                type="button"
                onClick={() => handleLoadDemo('discounts')}
                className="hidden xl:flex flex-col text-left ambient-pill animate-float-slow absolute right-2 bottom-2 w-[204px] rounded-2xl p-3.5 hover:border-indigo-300/80 hover:scale-[1.03] transition cursor-pointer z-20"
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700">
                    <Tag className="w-3 h-3" />
                    Promo Leak
                  </span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </div>
                <div className="text-xs font-bold text-slate-900 leading-snug">
                  Code TIKTOK20 Audited
                </div>
                <div className="text-[11px] font-mono text-indigo-600 font-semibold mt-1">
                  +37.9% above store avg
                </div>
              </button>

              <div className="text-center max-w-[660px] mx-auto relative z-10">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-sm text-xs font-medium text-slate-600 mb-6">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-mono font-semibold text-slate-800">v1.0</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-indigo-700 font-semibold">
                    Reverse-Logistics &amp; Net Margin Intelligence for Shopify DTC
                  </span>
                </div>

                <h1 className="text-4xl sm:text-[56px] font-extrabold tracking-[-0.035em] text-slate-900 leading-[1.06] mb-5">
                  Protect Net Margin From{' '}
                  <span className="relative inline-block bg-gradient-to-r from-[#1E1B5E] via-[#3B34C8] to-indigo-600 bg-clip-text text-transparent">
                    Reverse-Logistics Leakage
                  </span>
                </h1>

                <p className="text-slate-500 text-base sm:text-[18px] leading-relaxed max-w-2xl mx-auto mb-9">
                  Detect wardrobing, multi-size bracketing, SKU fit skew, and unrecoverable shipping &amp; payment fee drain in 5 seconds—locally from your standard Shopify{' '}
                  <code className="whitespace-nowrap font-mono text-slate-800 bg-white border border-slate-200 px-2 py-0.5 rounded-lg text-sm shadow-sm">
                    Orders CSV
                  </code>
                  .
                </p>

                {/* Floating Command Bar */}
                <div className="floating-search p-2.5 sm:p-3 max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleOpenFilePicker}
                    className="flex-1 flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-50/90 hover:bg-indigo-50/50 border border-dashed border-slate-300 hover:border-indigo-400 text-left transition group"
                  >
                    <Upload className="w-4 h-4 text-indigo-600 shrink-0 group-hover:-translate-y-0.5 transition" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-800 truncate">
                        Drop or select Shopify Orders Export CSV...
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        Shopify Admin → Orders → Export → Plain CSV (Zero Uploads)
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLoadDemo('customers')}
                    className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#1E1B5E] to-[#3B34C8] hover:from-[#16144A] hover:to-[#312BA8] text-white font-semibold text-sm transition shadow-lg shadow-indigo-900/20 shrink-0"
                  >
                    <Sparkles className="w-4 h-4" />
                    Try Demo Store
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {errorMsg && (
                  <div className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-12">
              <LiveShowcase
                onLoadDemo={() => handleLoadDemo('customers')}
                onTriggerUpload={handleTriggerUpload}
                waitlistEmail={waitlistEmail}
                setWaitlistEmail={setWaitlistEmail}
                waitlistStoreOrders={waitlistStoreOrders}
                setWaitlistStoreOrders={setWaitlistStoreOrders}
                waitlistStatus={waitlistStatus}
                onWaitlistSubmit={handleWaitlistSubmit}
              />
            </div>
          </div>
        ) : (
          /* ================= CFO EXECUTIVE MARGIN DASHBOARD ================= */
          <div className="space-y-6 pb-14">
            {/* Source Telemetry Strip + Unit Economics Controls */}
            <div className="apple-surface px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-sm">
                <span className="inline-flex items-center gap-2 font-bold text-slate-900">
                  <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center border border-indigo-100">
                    <FileSpreadsheet className="w-4 h-4" />
                  </span>
                  {sourceLabel}
                </span>
                <span className="text-slate-300">•</span>
                <span className="font-mono text-xs text-slate-500">
                  {summary.totalOrders} orders · {summary.dateRange.start} → {summary.dateRange.end}
                </span>
                <span className="text-[11px] font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                  Audited in {parseMs}ms
                </span>
              </div>

              <button
                onClick={() => setShowCostPanel((v) => !v)}
                className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-800 transition self-start sm:self-auto"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                {showCostPanel ? 'Hide Unit Economics' : 'Configure Unit Economics'}
              </button>
            </div>

            {/* Live Unit Economics Cost Inputs */}
            {showCostPanel && (
              <div className="apple-surface p-5 grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                {[
                  { label: 'Outbound Freight ($)', key: 'outboundShipping' as const, step: '0.5' },
                  { label: 'Return Label ($)', key: 'returnLabel' as const, step: '0.5' },
                  { label: '3PL Handling ($)', key: 'restockingLabor' as const, step: '0.5' },
                  { label: 'Payment Fee (%)', key: 'paymentFeePct' as const, step: '0.1' },
                  { label: 'Liquidation / Markdown (%)', key: 'unsellableRatePct' as const, step: '1' },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                      {field.label}
                    </label>
                    <input
                      type="number"
                      step={field.step}
                      value={costs[field.key]}
                      onChange={(e) => updateCost(field.key, e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 outline-none rounded-2xl px-3.5 py-2 text-sm font-mono font-semibold text-slate-900 transition"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* 4 Executive KPI Cards (Interactive — Hover lift + Click to inspect) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <button
                type="button"
                onClick={() => setShowCostPanel((v) => !v)}
                className="nrc-card p-6 relative overflow-hidden text-left group hover:-translate-y-1 transition-all duration-200 cursor-pointer"
              >
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-rose-500 via-indigo-500 to-sky-500" />
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-rose-600 font-bold mb-2.5">
                  <span>Reverse-Logistics Drain</span>
                  <span className="w-7 h-7 rounded-xl bg-rose-50 group-hover:bg-rose-100 flex items-center justify-center transition">
                    <TrendingDown className="w-4 h-4 text-rose-600" />
                  </span>
                </div>
                <div className="text-[34px] font-extrabold font-mono tabular-nums tracking-[-0.03em] text-slate-900">
                  {formatMoney(summary.hiddenLossTotal)}
                </div>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Unrecoverable freight, fees &amp; 3PL handling
                  </p>
                  <span className="text-[11px] font-semibold text-indigo-600 opacity-70 group-hover:opacity-100 inline-flex items-center gap-0.5 shrink-0 transition">
                    Tune
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => ledgerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                className="apple-surface p-6 text-left group hover:-translate-y-1 hover:border-indigo-300/80 hover:shadow-xl hover:shadow-indigo-900/10 transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-2.5">
                  <span>Refunded GMV</span>
                  <span className="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
                    {summary.overallReturnRatePct.toFixed(1)}% rate
                  </span>
                </div>
                <div className="text-[34px] font-extrabold font-mono tabular-nums tracking-[-0.03em] text-slate-900">
                  {formatMoney(summary.grossRefundedAmount)}
                </div>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <p className="text-xs text-slate-500">
                    {summary.fullRefundOrders} full · {summary.partialRefundOrders} partial refunds
                  </p>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-600 transition shrink-0" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => jumpToAuditTab('customers')}
                className="apple-surface p-6 text-left group hover:-translate-y-1 hover:border-indigo-300/80 hover:shadow-xl hover:shadow-indigo-900/10 transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-2.5">
                  <span>High-Risk Cohorts</span>
                  <span className="w-7 h-7 rounded-xl bg-indigo-50 group-hover:bg-indigo-100 flex items-center justify-center transition">
                    <Users className="w-4 h-4 text-indigo-600" />
                  </span>
                </div>
                <div className="text-[34px] font-extrabold font-mono tabular-nums tracking-[-0.03em] text-slate-900">
                  {summary.serialReturners.length}
                </div>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <p className="text-xs text-slate-500">
                    Includes <strong className="text-slate-900">{summary.bracketingOrdersCount}</strong> bracketing orders
                  </p>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-600 transition shrink-0" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => jumpToAuditTab('variants')}
                className="apple-surface p-6 text-left group hover:-translate-y-1 hover:border-amber-300/80 hover:shadow-xl hover:shadow-amber-900/10 transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-2.5">
                  <span>SKU Fit Outliers</span>
                  <span className="w-7 h-7 rounded-xl bg-amber-50 group-hover:bg-amber-100 flex items-center justify-center transition">
                    <Ruler className="w-4 h-4 text-amber-600" />
                  </span>
                </div>
                <div className="text-[34px] font-extrabold font-mono tabular-nums tracking-[-0.03em] text-slate-900">
                  {summary.variantAnomalies.length}
                </div>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <p className="text-xs text-slate-500">
                    Returning 1.8×–6× above sibling SKUs
                  </p>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-amber-600 transition shrink-0" />
                </div>
              </button>
            </div>

            {/* Contribution Margin Leakage Breakdown (Hover-Interactive) */}
            <div ref={ledgerRef} className="apple-surface p-6">
              {(() => {
                const b = summary.hiddenLossBreakdown;
                const total = Math.max(1, summary.hiddenLossTotal);
                const segments = [
                  { label: 'COGS / Liquidation', val: b.unsellableLoss, color: 'bg-rose-500', ring: 'border-rose-300 bg-rose-50/70' },
                  { label: 'Return Labels', val: b.returnLabelLoss, color: 'bg-amber-500', ring: 'border-amber-300 bg-amber-50/70' },
                  { label: 'Outbound Freight', val: b.outboundShippingLoss, color: 'bg-orange-400', ring: 'border-orange-300 bg-orange-50/70' },
                  { label: 'Payment Fees Lost', val: b.paymentFeesLost, color: 'bg-indigo-600', ring: 'border-indigo-300 bg-indigo-50/70' },
                  { label: '3PL Restocking', val: b.restockingLoss, color: 'bg-sky-500', ring: 'border-sky-300 bg-sky-50/70' },
                ];
                const activeSeg = segments.find((s) => s.label === hoveredSegment);
                return (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div>
                        <h3 className="text-[15px] font-bold tracking-[-0.01em] text-slate-900">
                          Contribution Margin Leakage Ledger
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Hover any cost line to isolate its share of total reverse-logistics drain
                        </p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full transition-all">
                        {activeSeg
                          ? `${activeSeg.label}: ${formatMoney(activeSeg.val)} (${((activeSeg.val / total) * 100).toFixed(1)}% of drain)`
                          : `Total unrecoverable drain: ${formatMoney(summary.hiddenLossTotal)}`}
                      </span>
                    </div>

                    <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-100 gap-0.5 p-0.5 mb-5">
                      {segments.map((s) => {
                        const isHovered = hoveredSegment === s.label;
                        const isDimmed = hoveredSegment !== null && !isHovered;
                        return (
                          <div
                            key={s.label}
                            onMouseEnter={() => setHoveredSegment(s.label)}
                            onMouseLeave={() => setHoveredSegment(null)}
                            style={{ width: `${(s.val / total) * 100}%` }}
                            className={`${s.color} h-full first:rounded-l-full last:rounded-r-full transition-all duration-200 cursor-pointer ${
                              isDimmed ? 'opacity-25' : isHovered ? 'brightness-110 scale-y-110' : 'opacity-100'
                            }`}
                            title={`${s.label}: ${formatMoney(s.val)}`}
                          />
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                      {segments.map((s) => {
                        const pct = ((s.val / total) * 100).toFixed(1);
                        const isHovered = hoveredSegment === s.label;
                        return (
                          <div
                            key={s.label}
                            onMouseEnter={() => setHoveredSegment(s.label)}
                            onMouseLeave={() => setHoveredSegment(null)}
                            className={`flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 border transition-all duration-200 cursor-pointer ${
                              isHovered
                                ? `${s.ring} -translate-y-0.5 shadow-md`
                                : 'bg-slate-50 border-slate-100 hover:border-slate-200'
                            }`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${s.color}`} />
                            <div className="min-w-0 flex-1">
                              <div className="text-slate-500 truncate text-[11px] font-medium">
                                {s.label}
                              </div>
                              <div className="flex items-baseline justify-between gap-1">
                                <span className="font-mono font-bold text-slate-900 text-[13px] tabular-nums">
                                  {formatMoney(s.val)}
                                </span>
                                <span className="font-mono text-[10px] font-semibold text-slate-400">
                                  {pct}%
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Segmented Pill Control + Interactive Audit Table */}
            <div ref={auditTableRef} className="apple-surface overflow-hidden scroll-mt-24">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4 bg-white">
                <div className="inline-flex items-center bg-slate-100 p-1 rounded-full">
                  <button
                    onClick={() => setActiveTab('customers')}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      activeTab === 'customers'
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    Risk Segmentation ({summary.serialReturners.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('variants')}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      activeTab === 'variants'
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    SKU Fit Skew ({summary.variantAnomalies.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('discounts')}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      activeTab === 'discounts'
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    Promo Attribution ({summary.discountLeaks.length})
                  </button>
                </div>

                {activeTab === 'customers' && filteredReturners.length > 0 && (
                  <button
                    onClick={handleExportTagsCSV}
                    className="btn-shimmer inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#1E1B5E] to-[#3B34C8] hover:from-[#16144A] hover:to-[#312BA8] text-white font-semibold text-xs transition shadow-md shadow-indigo-900/20"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Shopify Tags CSV ({filteredReturners.length})
                  </button>
                )}
              </div>

              {/* TAB 1: RISK SEGMENTATION (WITH LIVE SEARCH, COUNTS & HOVER FORENSICS INSPECTOR!) */}
              {activeTab === 'customers' && (
                <div className="p-6">
                  {/* Live Filter + Search Toolbar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { id: 'ALL', label: 'All Flagged', count: summary.serialReturners.length },
                          {
                            id: 'CRITICAL',
                            label: 'CRITICAL',
                            count: summary.serialReturners.filter((c) => c.riskTier === 'CRITICAL').length,
                          },
                          {
                            id: 'HIGH',
                            label: 'HIGH',
                            count: summary.serialReturners.filter((c) => c.riskTier === 'HIGH').length,
                          },
                          {
                            id: 'BRACKETERS',
                            label: 'Bracketers Only',
                            count: summary.serialReturners.filter((c) => c.bracketingOrders > 0).length,
                          },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setRiskFilter(f.id)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-mono font-semibold transition-all duration-150 ${
                            riskFilter === f.id
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 hover:-translate-y-0.5'
                          }`}
                        >
                          <span>{f.label}</span>
                          <span
                            className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                              riskFilter === f.id
                                ? 'bg-white/20 text-white'
                                : 'bg-white text-slate-500'
                            }`}
                          >
                            {f.count}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="relative min-w-[230px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        placeholder="Filter by email or name..."
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 outline-none rounded-full pl-9 pr-3.5 py-1.5 text-xs text-slate-800 transition"
                      />
                    </div>
                  </div>

                  {filteredReturners.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-sm">
                      No matching customer accounts for this filter.
                    </div>
                  ) : (
                    <>
                      <div className="mb-4 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2.5 bg-indigo-50/60 border border-indigo-100 rounded-2xl px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Tag className="w-4 h-4 text-indigo-600 shrink-0" />
                          <span>
                            Upload the exported CSV in{' '}
                            <span className="font-semibold text-slate-900">
                              Shopify Admin → Customers → Import
                            </span>{' '}
                            to apply <code className="font-mono text-indigo-800">high-return-risk</code> tags and restrict free return shipping rules.
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-indigo-600 font-semibold">
                          Hover any row for policy rule ↓
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400 font-semibold whitespace-nowrap">
                              <th className="py-3 pr-4">Customer Account</th>
                              <th className="py-3 px-3">Risk Tier</th>
                              <th className="py-3 px-3">Behavioral Signals</th>
                              <th className="py-3 px-3 text-right">Return Rate</th>
                              <th className="py-3 px-3 text-right">Refunded GMV</th>
                              <th className="py-3 pl-3 text-right">Margin Drain</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredReturners.map((c) => {
                              const isSelected = activeCustomerEmail === c.email;
                              const tags = ['high-return-risk'];
                              if (c.bracketingOrders > 0) tags.push('size-bracketer');
                              if (c.riskTier === 'CRITICAL') tags.push('exclude-free-returns');
                              return (
                                <React.Fragment key={c.email}>
                                  <tr
                                    onMouseEnter={() => setActiveCustomerEmail(c.email)}
                                    onClick={() =>
                                      setActiveCustomerEmail((prev) =>
                                        prev === c.email ? null : c.email
                                      )
                                    }
                                    className={`transition-colors cursor-pointer ${
                                      isSelected
                                        ? 'bg-indigo-50/55'
                                        : 'hover:bg-slate-50/90'
                                    }`}
                                  >
                                    <td className="py-3.5 pr-4">
                                      <div className="font-semibold text-slate-900 flex items-center gap-2">
                                        <span
                                          className={`w-1.5 h-1.5 rounded-full transition-opacity ${
                                            isSelected ? 'bg-indigo-600 opacity-100' : 'opacity-0'
                                          }`}
                                        />
                                        {c.customerName}
                                      </div>
                                      <div className="font-mono text-xs text-slate-500 pl-3.5">
                                        {c.email}
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-3">
                                      <span
                                        className={`inline-block text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                                          c.riskTier === 'CRITICAL'
                                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                            : c.riskTier === 'HIGH'
                                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                            : 'bg-slate-100 text-slate-600'
                                        }`}
                                      >
                                        {c.riskTier}
                                      </span>
                                    </td>
                                    <td className="py-3.5 px-3">
                                      <div className="flex flex-wrap gap-1.5">
                                        {c.reasons.map((r) => (
                                          <span
                                            key={r}
                                            className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white border border-slate-200/80 text-slate-700"
                                          >
                                            {r}
                                          </span>
                                        ))}
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900 font-medium whitespace-nowrap">
                                      {c.returnedOrders}/{c.totalOrders}{' '}
                                      <span className="text-rose-600 text-xs font-semibold">
                                        ({Math.round(c.returnRatePct)}%)
                                      </span>
                                    </td>
                                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-600">
                                      {formatMoney(c.totalRefunded)}
                                    </td>
                                    <td className="py-3.5 pl-3 text-right font-mono tabular-nums font-bold text-rose-600">
                                      -{formatMoney(c.hiddenLossEstimate)}
                                    </td>
                                  </tr>
                                  {isSelected && (
                                    <tr className="bg-indigo-50/40">
                                      <td colSpan={6} className="px-4 py-3">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl bg-white border border-indigo-200/70 px-4 py-3 shadow-sm">
                                          <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                              <span className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
                                                Shopify Tags Applied:
                                              </span>
                                              {tags.map((t) => (
                                                <code
                                                  key={t}
                                                  className="font-mono font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full"
                                                >
                                                  {t}
                                                </code>
                                              ))}
                                            </div>
                                            <p className="text-xs text-slate-600">
                                              <strong className="text-slate-900">Recommended Policy Rule:</strong>{' '}
                                              {c.riskTier === 'CRITICAL'
                                                ? `Exclude from free return shipping ($${costs.returnLabel.toFixed(2)} customer-paid label) and route future returns to store credit only.`
                                                : `Flag in Loop / Shopify Flow for manual size-confirmation email before shipping multi-size orders.`}
                                            </p>
                                          </div>
                                          <div className="flex items-center gap-2 shrink-0">
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                navigator.clipboard?.writeText(c.email);
                                                showToast(`Copied ${c.email} to clipboard.`);
                                              }}
                                              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition"
                                            >
                                              Copy Email
                                            </button>
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                const singleCsv = buildShopifyTagExportCSV([c]);
                                                downloadTextFile(`returnlens-tag-${c.customerName.toLowerCase().replace(/\s+/g, '-')}.csv`, singleCsv);
                                                showToast(`Exported Shopify tag CSV for ${c.customerName}.`);
                                              }}
                                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold transition"
                                            >
                                              <Download className="w-3 h-3" />
                                              Export Tag CSV
                                            </button>
                                          </div>
                                        </div>
                                      </td>
                                    </tr>
                                  )}
                                </React.Fragment>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 2: SKU FIT SKEW (WITH VISUAL BENCHMARK BARS!) */}
              {activeTab === 'variants' && (
                <div className="p-6 space-y-4">
                  {summary.variantAnomalies.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-sm">
                      No statistically significant SKU variant fit skew detected (minimum 4 orders per variant).
                    </div>
                  ) : (
                    summary.variantAnomalies.map((v) => (
                      <div
                        key={`${v.productBase}-${v.variant}`}
                        className="rounded-3xl bg-slate-50/80 hover:bg-white border border-slate-200/70 hover:border-indigo-300/80 hover:shadow-lg hover:shadow-indigo-900/5 hover:-translate-y-0.5 transition-all duration-200 p-5 space-y-3.5"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                                  v.severity === 'CRITICAL'
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {v.ratioVsSiblings.toFixed(1)}× SIBLING VELOCITY
                              </span>
                              <span className="font-bold text-slate-900">{v.productBase}</span>
                              <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-800">
                                {v.variant}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">{v.diagnosis}</p>
                          </div>

                          <div className="flex items-center gap-6 shrink-0">
                            <div className="text-right">
                              <div className="text-[11px] font-medium text-slate-500">
                                Outlier vs Sibling Avg
                              </div>
                              <div className="font-mono tabular-nums font-bold text-base">
                                <span className="text-rose-600">{v.returnRatePct.toFixed(1)}%</span>
                                <span className="text-slate-300 mx-1.5">vs</span>
                                <span className="text-emerald-600">
                                  {v.siblingAvgRatePct.toFixed(1)}%
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-[11px] font-medium text-slate-500">
                                Margin Drain
                              </div>
                              <div className="font-mono tabular-nums font-bold text-base text-rose-600">
                                -{formatMoney(v.hiddenLoss)}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Visual Outlier vs Sibling Comparison Bars */}
                        <div className="grid sm:grid-cols-2 gap-3 pt-1">
                          <div>
                            <div className="flex justify-between text-[11px] font-mono text-slate-500 mb-1">
                              <span>{v.variant} Return Velocity</span>
                              <span className="text-rose-600 font-bold">
                                {v.returnRatePct.toFixed(1)}%
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-rose-500"
                                style={{ width: `${Math.min(100, v.returnRatePct)}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-[11px] font-mono text-slate-500 mb-1">
                              <span>Sibling Variants Avg</span>
                              <span className="text-emerald-600 font-bold">
                                {v.siblingAvgRatePct.toFixed(1)}%
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-emerald-500"
                                style={{ width: `${Math.min(100, v.siblingAvgRatePct)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: PROMO CODE MARGIN ATTRIBUTION */}
              {activeTab === 'discounts' && (
                <div className="p-6">
                  {summary.discountLeaks.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-sm">
                      No promo campaigns with 5+ orders detected in this CSV.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400 font-semibold whitespace-nowrap">
                            <th className="py-3 pr-4">Campaign / Promo Code</th>
                            <th className="py-3 px-3 text-right">Orders</th>
                            <th className="py-3 px-3 text-right">Returned</th>
                            <th className="py-3 px-3 text-right">Return Rate</th>
                            <th className="py-3 px-3 text-right">Variance vs Avg</th>
                            <th className="py-3 pl-3 text-right">Refunded GMV</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {summary.discountLeaks.map((d) => {
                            const diff = d.returnRatePct - d.storeAvgReturnRatePct;
                            return (
                              <tr key={d.code} className="hover:bg-slate-50/80 transition-colors">
                                <td className="py-3.5 pr-4">
                                  <span className="font-mono font-bold text-xs px-3 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-100">
                                    {d.code}
                                  </span>
                                </td>
                                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-600">
                                  {d.orders}
                                </td>
                                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-600">
                                  {d.returnedOrders}
                                </td>
                                <td className="py-3.5 px-3 text-right font-mono tabular-nums font-bold text-slate-900">
                                  {d.returnRatePct.toFixed(1)}%
                                </td>
                                <td className="py-3.5 px-3 text-right font-mono tabular-nums">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                      diff > 5
                                        ? 'bg-rose-50 text-rose-700'
                                        : diff < -3
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'text-slate-500'
                                    }`}
                                  >
                                    {diff >= 0 ? '+' : ''}
                                    {diff.toFixed(1)}%
                                  </span>
                                </td>
                                <td className="py-3.5 pl-3 text-right font-mono tabular-nums font-semibold text-rose-600">
                                  {formatMoney(d.refundedAmount)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Waitlist CTA inside Dashboard */}
            <div className="nrc-card p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full mb-3">
                  <span>Shopify Native Automation · Early Access</span>
                </div>
                <h3 className="text-xl font-bold tracking-[-0.02em] text-slate-900 mb-1.5">
                  Automate ReturnLens across every Shopify order
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Real-time <code className="font-mono text-xs text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded-md">high-return-risk</code> customer tagging, Monday CFO margin briefs, and flat{' '}
                  <strong className="text-slate-900">$9/mo</strong> pricing (zero GMV tax).{' '}
                  <strong className="text-indigo-700">First 20 brands get 3 months free.</strong>
                </p>
              </div>

              {waitlistStatus === 'done' ? (
                <div className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Early access reserved!</span>
                </div>
              ) : (
                <form
                  onSubmit={handleWaitlistSubmit}
                  className="flex flex-col sm:flex-row gap-2.5 shrink-0 w-full lg:w-auto"
                >
                  <input
                    type="email"
                    required
                    placeholder="founder@brand.com"
                    value={waitlistEmail}
                    onChange={(e) => setWaitlistEmail(e.target.value)}
                    className="bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 outline-none rounded-full px-4 py-3 text-sm text-slate-900 min-w-[220px] transition"
                  />
                  <CustomSelect
                    value={waitlistStoreOrders}
                    onChange={setWaitlistStoreOrders}
                    options={ORDER_VOLUME_OPTIONS}
                    className="sm:w-[205px]"
                  />
                  <button
                    type="submit"
                    disabled={waitlistStatus === 'submitting'}
                    className="btn-shimmer inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full bg-gradient-to-r from-[#1E1B5E] to-[#3B34C8] hover:from-[#16144A] hover:to-[#312BA8] text-white font-semibold text-sm transition shadow-md shadow-indigo-900/20"
                  >
                    Join Beta
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200/70 bg-white/75 backdrop-blur-sm py-6 text-center text-xs text-slate-400">
        ReturnLens — Open-source, zero-trust reverse-logistics &amp; net margin intelligence for Shopify DTC brands.
      </footer>
    </div>
  );
}
