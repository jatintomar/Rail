import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Code2,
  DownloadCloud,
  Eye,
  Play,
  Plus,
  RotateCcw,
  ScanSearch,
  Search,
  Sparkles,
  Train,
  Trash2,
  X,
} from 'lucide-react';
import {
  BookingFormProfile,
  DEFAULT_SELECTORS,
  LOGICAL_KEY_LABELS,
} from '../data/androidFiles';
import { LocaleBundle } from '../data/i18n';
import {
  AutoFillReport,
  executeSimulatorAutoFill,
  executeSimulatorCapture,
  executeSimulatorScan,
  ScanTraceItem,
} from '../utils/scannerRuntime';

type MockPageId = 'journey' | 'login' | 'passenger' | 'payment' | 'custom';

interface MockPageMeta {
  id: MockPageId;
  indexLabel: string;
  title: string;
  url: string;
  description: string;
}

const MOCK_PAGES: MockPageMeta[] = [
  {
    id: 'journey',
    indexLabel: '01',
    title: 'eTicket Search',
    url: 'https://www.irctc.co.in/eticket/train-search',
    description:
      'Primary portal: tests <p-autocomplete>, <p-calendar>, Boarding Stn, Quota (TQ/PT/GN), Class, and Save from Website.',
  },
  {
    id: 'login',
    indexLabel: '02',
    title: 'Login Portal',
    url: 'https://www.irctc.co.in/eticket/auth/login',
    description:
      'Tests [formcontrolname], security answer, loginManually guard, and auto-ID filtering (pr_id_*, mat-input-*).',
  },
  {
    id: 'passenger',
    indexLabel: '03',
    title: 'Passenger + Child',
    url: 'https://www.irctc.co.in/eticket/booking/psgninput',
    description:
      'Tests adult + child row expansion, <p-dropdown> berth, meal, nationality, and GSTIN.',
  },
  {
    id: 'payment',
    indexLabel: '04',
    title: 'UPI & App Payment',
    url: 'https://www.irctc.co.in/eticket/payment/upi',
    description:
      'Tests Payment App mode (GPay/PhonePe/Paytm/BHIM), UPI VPA [name]/#id tiers, and Pay button.',
  },
  {
    id: 'custom',
    indexLabel: '05',
    title: 'Custom Angular HTML',
    url: 'about:custom-dom-sandbox',
    description: 'Paste any real Angular form snippet to verify scanner.js and capture.js extraction.',
  },
];

const SAMPLE_TRAIN_RESULTS = [
  {
    number: '12155',
    name: 'SHAN-E-BHOPAL EXP',
    dep: '02:35',
    duration: '0h 27m',
    arr: '03:02',
    classes: [
      { code: '3A', status: 'AVL 42', fare: '₹505', isAvl: true },
      { code: '2A', status: 'AVL 16', fare: '₹710', isAvl: true },
      { code: 'SL', status: 'WL 8', fare: '₹175', isAvl: false },
    ],
  },
  {
    number: '12001',
    name: 'NDLS SHATABDI',
    dep: '19:15',
    duration: '0h 25m',
    arr: '19:40',
    classes: [
      { code: 'CC', status: 'AVL 68', fare: '₹490', isAvl: true },
      { code: 'EC', status: 'AVL 11', fare: '₹945', isAvl: true },
    ],
  },
  {
    number: '11057',
    name: 'CSMT ASR EXP',
    dep: '16:12',
    duration: '0h 31m',
    arr: '16:43',
    classes: [
      { code: '3E', status: 'AVL 19', fare: '₹475', isAvl: true },
      { code: '3A', status: 'WL 4', fare: '₹505', isAvl: false },
      { code: 'SL', status: 'AVL 53', fare: '₹175', isAvl: true },
    ],
  },
];

const DEFAULT_CUSTOM_HTML = `<form class="space-y-4">
  <div>
    <label for="ng-99">User ID</label>
    <input id="ng-99" formcontrolname="userLoginId" placeholder="Enter User Name" type="text" class="w-full rounded border border-violet-800 bg-[#1E1E2E] px-3 py-2 text-white" />
  </div>
  <div>
    <label for="mat-input-7">Password</label>
    <input id="mat-input-7" placeholder="Password" type="password" class="w-full rounded border border-violet-800 bg-[#1E1E2E] px-3 py-2 text-white" />
  </div>
  <div>
    <input id="pr_id_44_input" name="captchaAnswer" placeholder="Enter Captcha" type="text" class="w-full rounded border border-violet-800 bg-[#1E1E2E] px-3 py-2 text-white" />
  </div>
  <button id="loginSubmitBtn" type="submit" class="rounded bg-violet-600 px-4 py-2 text-white">SIGN IN</button>
</form>`;

function extractStationCode(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'SRC';
  if (trimmed.includes(' - ')) {
    const parts = trimmed.split(' - ');
    return parts[parts.length - 1].trim().toUpperCase();
  }
  return trimmed.slice(0, 4).toUpperCase();
}

function getLiveIstClockText(): string {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utcMs + 5.5 * 3600 * 1000);
  const hh = ist.getHours();
  const mm = String(ist.getMinutes()).padStart(2, '0');
  const ss = String(ist.getSeconds()).padStart(2, '0');
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h12 = String(hh % 12 || 12).padStart(2, '0');
  const suffix = hh >= 10 && hh <= 11 ? ' (Tatkal)' : hh === 8 ? ' (General)' : '';
  return `${h12}:${mm}:${ss} ${ampm}${suffix}`;
}

interface LiveSimulatorViewProps {
  selectors: Record<string, string>;
  scannedKeys: Set<string>;
  profiles: BookingFormProfile[];
  activeProfile: BookingFormProfile;
  locale: LocaleBundle;
  autoFillOnLoad: boolean;
  onSelectProfile: (id: string) => void;
  onUpdateActiveProfile: (patch: Partial<BookingFormProfile>) => void;
  onToggleAutoFillOnLoad: (enabled: boolean) => void;
  onSelectorsMerged: (detectedMap: Record<string, string>) => number;
  onFormCaptured: (captured: Partial<BookingFormProfile>) => number;
  onOpenViewSelectors: () => void;
  onToast: (message: string) => void;
}

export const LiveSimulatorView: React.FC<LiveSimulatorViewProps> = ({
  selectors,
  scannedKeys,
  profiles,
  activeProfile,
  locale,
  autoFillOnLoad,
  onSelectProfile,
  onUpdateActiveProfile,
  onToggleAutoFillOnLoad,
  onSelectorsMerged,
  onFormCaptured,
  onOpenViewSelectors,
  onToast,
}) => {
  const [activePage, setActivePage] = useState<MockPageId>('journey');
  const [androidTab, setAndroidTab] = useState<'website' | 'railconnect' | 'betaweb'>('website');
  const [mutatedDom, setMutatedDom] = useState(false);
  const [passengerRowCount, setPassengerRowCount] = useState(1);
  const [childRowCount, setChildRowCount] = useState(0);
  const [formKey, setFormKey] = useState(0);
  const [showTrainPicker, setShowTrainPicker] = useState(false);
  const [istClock, setIstClock] = useState(getLiveIstClockText);

  const [customHtmlInput, setCustomHtmlInput] = useState(DEFAULT_CUSTOM_HTML);
  const [renderedCustomHtml, setRenderedCustomHtml] = useState(DEFAULT_CUSTOM_HTML);

  const [lastTrace, setLastTrace] = useState<ScanTraceItem[]>([]);
  const [lastAutoFillReport, setLastAutoFillReport] = useState<AutoFillReport | null>(null);

  const domContainerRef = useRef<HTMLDivElement | null>(null);
  const currentPageMeta = MOCK_PAGES.find((p) => p.id === activePage) || MOCK_PAGES[0];

  useEffect(() => {
    const timer = setInterval(() => setIstClock(getLiveIstClockText()), 1000);
    return () => clearInterval(timer);
  }, []);

  const highlightElements = useCallback((selectorsList: string[], className: string) => {
    const root = domContainerRef.current;
    if (!root) return;
    for (const sel of selectorsList) {
      try {
        const nodes = root.querySelectorAll(sel);
        nodes.forEach((node) => {
          node.classList.remove(className);
          void (node as HTMLElement).offsetWidth;
          node.classList.add(className);
          setTimeout(() => node.classList.remove(className), 1100);
        });
      } catch {
        // Ignore invalid selector syntax during preview highlight
      }
    }
  }, []);

  const handleAutoScan = useCallback(() => {
    const root = domContainerRef.current;
    if (!root) return;
    if (androidTab === 'railconnect') {
      setAndroidTab('website');
    }

    const result = executeSimulatorScan(root);
    setLastTrace(result.trace);

    const updatedCount = onSelectorsMerged(result.detectedMap);
    highlightElements(Object.values(result.detectedMap), 'dom-scan-highlight');

    if (updatedCount > 0) {
      onToast(`Updated ${updatedCount} selectors for this page!`);
    } else {
      onToast('No matching selectors detected on this page.');
    }
  }, [androidTab, highlightElements, onSelectorsMerged, onToast]);

  const handleSaveFromWebsite = useCallback(() => {
    const root = domContainerRef.current;
    if (!root) return;
    const capture = executeSimulatorCapture(root, selectors);
    if (capture.capturedCount === 0) {
      onToast('Fill in some fields on the webpage first before saving.');
      return;
    }
    const mergedCount = onFormCaptured(capture.capturedData);
    highlightElements(
      capture.capturedKeys
        .map((k) => selectors[k])
        .filter((s): s is string => Boolean(s)),
      'dom-scan-highlight'
    );
    onToast(`Saved ${mergedCount || capture.capturedCount} field(s) from Website into "${activeProfile.formName}".`);
  }, [activeProfile.formName, highlightElements, onFormCaptured, onToast, selectors]);

  const handleRunAutoFill = useCallback(() => {
    const root = domContainerRef.current;
    if (!root) return;

    const report = executeSimulatorAutoFill(root, activeProfile, selectors);
    setLastAutoFillReport(report);

    const filledSelectors: string[] = [];
    for (const field of report.filledFields) {
      const baseKey = field.replace(/\[\d+\]$/, '');
      if (selectors[baseKey]) {
        filledSelectors.push(selectors[baseKey]);
      }
    }
    highlightElements(filledSelectors, 'dom-autofill-highlight');

    if (report.clickedActions.includes('add_psgn_btn')) {
      const delayMs = Math.max(1, activeProfile.passengers.length) * 140;
      setTimeout(() => {
        const psgnKeys = ['psgn_name', 'psgn_age', 'psgn_gender', 'psgn_berth', 'psgn_meal'];
        const psgnSelectors = psgnKeys
          .map((k) => selectors[k])
          .filter((s): s is string => Boolean(s));
        highlightElements(psgnSelectors, 'dom-autofill-highlight');
        setLastAutoFillReport((prev) => {
          if (!prev) return prev;
          const expandedFields = [...prev.filledFields];
          activeProfile.passengers.forEach((_, idx) => {
            psgnKeys.forEach((pk) => {
              const token = `${pk}[${idx}]`;
              if (!expandedFields.includes(token)) {
                expandedFields.push(token);
              }
            });
          });
          return { ...prev, filledFields: expandedFields };
        });
      }, delayMs);
    }
  }, [activeProfile, highlightElements, selectors]);

  useEffect(() => {
    if (androidTab === 'railconnect' || !autoFillOnLoad || activePage === 'custom') {
      return;
    }
    const timer = setTimeout(() => {
      handleRunAutoFill();
    }, 150);
    return () => clearTimeout(timer);
  }, [activePage, androidTab, autoFillOnLoad, formKey, handleRunAutoFill]);

  const handleSwitchPage = (pageId: MockPageId) => {
    setActivePage(pageId);
    if (androidTab === 'railconnect') setAndroidTab('website');
    setPassengerRowCount(1);
    setChildRowCount(activeProfile.children?.length ? 1 : 0);
    setLastTrace([]);
    setLastAutoFillReport(null);
    setFormKey((k) => k + 1);
  };

  const handleResetPageInputs = () => {
    setPassengerRowCount(1);
    setChildRowCount(0);
    setLastAutoFillReport(null);
    setFormKey((k) => k + 1);
  };

  const srcCode = extractStationCode(activeProfile.srcStation);
  const dstCode = extractStationCode(activeProfile.dstStation);

  const darkInputClass =
    'mt-1.5 w-full rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
      {/* Left Workspace Sidebar */}
      <aside className="space-y-6">
        <div className="rounded-xl border border-violet-900/50 bg-[#141422] p-4">
          <label className="block text-xs font-semibold text-white">
            Active Booking Profile
          </label>
          <select
            value={activeProfile.id}
            onChange={(e) => {
              onSelectProfile(e.target.value);
              setPassengerRowCount(1);
              setFormKey((k) => k + 1);
            }}
            className="mt-2 w-full rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-2.5 py-2 text-xs font-medium text-white focus:border-violet-500 focus:outline-none"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.formName}
              </option>
            ))}
          </select>

          <h2 className="mt-5 font-display text-sm font-semibold text-white">
            IRCTC eTicket Pages
          </h2>

          <div className="mt-2.5 space-y-1">
            {MOCK_PAGES.map((page) => {
              const isActive = activePage === page.id;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => handleSwitchPage(page.id)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    isActive
                      ? 'border-violet-600/60 bg-violet-950/60 text-violet-200'
                      : 'border-transparent text-slate-300 hover:bg-[#1E1E2E] hover:text-white'
                  }`}
                >
                  <span className="truncate">
                    {page.indexLabel}. {page.title}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-violet-400">
                    {isActive ? 'Active' : ''}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 border-t border-violet-950/80 pt-3">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={mutatedDom}
                onChange={(e) => {
                  setMutatedDom(e.target.checked);
                  setFormKey((k) => k + 1);
                  setLastTrace([]);
                  setLastAutoFillReport(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-violet-800 bg-[#1E1E2E] text-violet-600"
              />
              <span>
                <span className="font-medium text-white">Simulate Website Update</span>
                <span className="block text-[11px] text-slate-400">
                  Changes Angular attributes &amp; injects pr_id_* / mat-input-* IDs until Auto-Scan runs.
                </span>
              </span>
            </label>
          </div>
        </div>

        {/* Selector Coverage Table */}
        <div className="rounded-xl border border-violet-900/50 bg-[#141422] p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-white">
              Selector Store Status
            </h2>
            <span className="font-mono text-xs tabular-nums text-violet-300">
              {scannedKeys.size}/{Object.keys(DEFAULT_SELECTORS).length} scanned
            </span>
          </div>

          <div className="mt-3 max-h-[380px] divide-y divide-violet-950/70 overflow-y-auto pr-1">
            {Object.keys(LOGICAL_KEY_LABELS).map((key) => {
              const meta = LOGICAL_KEY_LABELS[key];
              const isScanned = scannedKeys.has(key);
              const val = selectors[key] || '';
              return (
                <div key={key} className="py-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-medium text-slate-200 truncate">{key}</span>
                    <span
                      className={`text-[11px] font-medium shrink-0 ${
                        isScanned ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      {isScanned ? 'Scanned' : `Default · ${meta.page}`}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500" title={val}>
                    {val}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Android Device Preview & Telemetry */}
      <div className="space-y-6">
        <section className="overflow-hidden rounded-xl border border-violet-900/60 bg-[#141422]">
          {/* Simulated Dark Obsidian Toolbar + Live IST Clock */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-violet-950/80 bg-[#0B0B14] px-5 py-3 text-white">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-display text-base font-bold tracking-tight whitespace-nowrap shrink-0">
                {locale.appTitle}
              </span>
              <span className="font-mono text-xs tabular-nums text-violet-300">
                {istClock} · {srcCode} → {dstCode}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowTrainPicker(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-800/60 bg-[#1E1E2E] px-3 py-1.5 text-xs font-medium text-violet-200 transition-colors hover:border-violet-500 hover:text-white whitespace-nowrap shrink-0"
              >
                <Search className="h-3.5 w-3.5" />
                Train Picker
              </button>
              <button
                type="button"
                onClick={handleSaveFromWebsite}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/60 bg-emerald-950/50 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-900/60 whitespace-nowrap shrink-0"
              >
                <DownloadCloud className="h-3.5 w-3.5" />
                {locale.saveFromWeb}
              </button>
              <button
                type="button"
                onClick={onOpenViewSelectors}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-[#1E1E2E] hover:text-white whitespace-nowrap shrink-0"
              >
                <Eye className="h-3.5 w-3.5" />
                {locale.viewSelectors}
              </button>
              <button
                type="button"
                onClick={handleAutoScan}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0"
              >
                <ScanSearch className="h-3.5 w-3.5" />
                {locale.autoScan}
              </button>
            </div>
          </div>

          {/* Simulated 3-Tab Layout: WEBSITE | RAILCONNECT | BETA WEB */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-violet-950/80 bg-[#141422] px-5">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setAndroidTab('website')}
                className={`border-b-2 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  androidTab === 'website'
                    ? 'border-violet-500 text-violet-300'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                {locale.tabWebsite}
              </button>
              <button
                type="button"
                onClick={() => setAndroidTab('railconnect')}
                className={`border-b-2 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  androidTab === 'railconnect'
                    ? 'border-violet-500 text-violet-300'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                {locale.tabRailConnect}
              </button>
              <button
                type="button"
                onClick={() => setAndroidTab('betaweb')}
                className={`border-b-2 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  androidTab === 'betaweb'
                    ? 'border-violet-500 text-violet-300'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                {locale.tabBetaWeb}
              </button>
            </div>

            <div className="flex items-center gap-3 py-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300 whitespace-nowrap shrink-0">
                <input
                  type="checkbox"
                  checked={autoFillOnLoad}
                  onChange={(e) => onToggleAutoFillOnLoad(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-violet-800 bg-[#1E1E2E] text-violet-600"
                />
                Auto-fill on page load
              </label>

              <button
                type="button"
                onClick={handleResetPageInputs}
                className="inline-flex items-center gap-1 rounded-md border border-violet-900/60 bg-[#1E1E2E] px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-violet-500 hover:text-white whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </button>

              <button
                type="button"
                onClick={handleRunAutoFill}
                className="inline-flex items-center gap-1.5 rounded-md bg-violet-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0"
              >
                <Play className="h-3 w-3" />
                {locale.bookNow} / Auto-Fill
              </button>
            </div>
          </div>

          {androidTab !== 'railconnect' ? (
            <div className="bg-[#0E0E1A] p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  <span className="font-mono text-violet-300">{currentPageMeta.url}</span> ·{' '}
                  {currentPageMeta.description}
                </span>
                {mutatedDom && activePage !== 'custom' && (
                  <span className="font-medium text-amber-400">
                    Mutated Angular DOM Active (default selectors outdated)
                  </span>
                )}
              </div>

              {activePage === 'custom' && (
                <div className="mb-5 rounded-lg border border-violet-900/60 bg-[#141422] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                      <Code2 className="h-3.5 w-3.5 text-violet-400" />
                      Custom Angular HTML Snippet
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setRenderedCustomHtml(customHtmlInput);
                        setLastTrace([]);
                      }}
                      className="rounded-md bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-500 whitespace-nowrap shrink-0"
                    >
                      Render HTML
                    </button>
                  </div>
                  <textarea
                    value={customHtmlInput}
                    onChange={(e) => setCustomHtmlInput(e.target.value)}
                    rows={6}
                    spellCheck={false}
                    className="mt-3 w-full rounded-lg border border-violet-900/60 bg-[#0B0B14] p-3 font-mono text-xs text-slate-200 focus:border-violet-500 focus:outline-none"
                  />
                </div>
              )}

              {/* Live Scannable Angular DOM Container */}
              <div
                key={`${activePage}-${mutatedDom}-${formKey}`}
                ref={domContainerRef}
                className="rounded-xl border border-violet-900/60 bg-[#141422] p-6"
              >
                {activePage === 'journey' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onToast('Search Trains availability triggered in simulator.');
                    }}
                    className="mx-auto max-w-2xl space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-semibold text-white">
                          IRCTC eTicket — Train Search ({androidTab === 'betaweb' ? 'Beta Web Mode' : 'Website Mode'})
                        </h3>
                        <p className="text-xs text-slate-400">
                          Type into any box and click <strong className="text-emerald-300">Save from Website</strong> to capture directly into your form.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-300">From Station</label>
                        {React.createElement(
                          'p-autocomplete',
                          {
                            id: 'pr_id_101',
                            className: 'mt-1.5 block',
                            ...(mutatedDom
                              ? { formcontrolname: 'fromStationCode' }
                              : { formcontrolname: 'origin' }),
                          },
                          <input
                            type="text"
                            placeholder="From Station"
                            className="w-full rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
                          />
                        )}
                      </div>

                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-300">To Station</label>
                        {React.createElement(
                          'p-autocomplete',
                          {
                            id: 'pr_id_102',
                            className: 'mt-1.5 block',
                            ...(mutatedDom
                              ? { 'aria-label': 'Destination Station Code' }
                              : { formcontrolname: 'destination' }),
                          },
                          <input
                            type="text"
                            placeholder="To Station"
                            className="w-full rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
                          />
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
                      <div className="p-field">
                        <label htmlFor="mat-input-date-9" className="block text-xs font-medium text-slate-300">
                          Journey Date
                        </label>
                        {React.createElement(
                          'p-calendar',
                          {
                            id: 'pr_id_cal_9',
                            className: 'mt-1.5 block',
                            ...(mutatedDom
                              ? { name: 'journeyDateInput' }
                              : { formcontrolname: 'jDate' }),
                          },
                          <input
                            id="mat-input-date-9"
                            type="text"
                            placeholder="DD/MM/YYYY"
                            className="w-full rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
                          />
                        )}
                      </div>

                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-300">Train No.</label>
                        <input
                          id="pr_id_train_1"
                          type="text"
                          {...(mutatedDom
                            ? { placeholder: 'Train Number' }
                            : { formcontrolname: 'trainNumber' })}
                          className={`${darkInputClass} font-mono`}
                        />
                      </div>

                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-300">Boarding Stn</label>
                        <input
                          id="pr_id_board_1"
                          type="text"
                          placeholder="Boarding Station"
                          {...(mutatedDom
                            ? { name: 'boardingStationCode' }
                            : { formcontrolname: 'boardingStation' })}
                          className={darkInputClass}
                        />
                      </div>

                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-300">Quota</label>
                        <select
                          id="pr_id_quota_1"
                          defaultValue=""
                          {...(mutatedDom
                            ? { 'aria-label': 'Select Quota' }
                            : { formcontrolname: 'journeyQuota' })}
                          className={darkInputClass}
                        >
                          <option value="">Select</option>
                          <option value="GN">General (GN)</option>
                          <option value="TQ">Tatkal (TQ)</option>
                          <option value="PT">Premium Tatkal (PT)</option>
                          <option value="HP">Divyangjan (HP)</option>
                          <option value="DP">Duty Pass (DP)</option>
                          <option value="LD">Ladies (LD)</option>
                          <option value="SS">Senior Citizen (SS)</option>
                        </select>
                      </div>

                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-300">Class</label>
                        <select
                          id="pr_id_class_1"
                          defaultValue=""
                          {...(mutatedDom
                            ? { 'aria-label': 'Travel Class' }
                            : { formcontrolname: 'journeyClass' })}
                          className={darkInputClass}
                        >
                          <option value="">All Classes</option>
                          <option value="2S">2S</option>
                          <option value="SL">SL</option>
                          <option value="3E">3E</option>
                          <option value="3A">3A</option>
                          <option value="2A">2A</option>
                          <option value="1A">1A</option>
                          <option value="CC">CC</option>
                          <option value="EC">EC</option>
                          <option value="EA">EA</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-500"
                      >
                        Search Trains
                      </button>
                    </div>
                  </form>
                )}

                {activePage === 'login' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onToast('Login form submitted in simulator.');
                    }}
                    className="mx-auto max-w-md space-y-4"
                  >
                    <div>
                      <h3 className="font-display text-base font-semibold text-white">
                        IRCTC eTicket Sign In
                      </h3>
                      <p className="text-xs text-slate-400">
                        {activeProfile.loginManually
                          ? 'Login Manually is enabled — auto-fill skips credentials.'
                          : 'Angular Reactive Form with Security Question & auto-generated IDs.'}
                      </p>
                    </div>

                    <div className="p-field">
                      <label htmlFor={mutatedDom ? 'pr_id_14' : 'ng-user-1'} className="block text-xs font-medium text-slate-300">
                        User Name
                      </label>
                      <input
                        id={mutatedDom ? 'pr_id_14' : 'ng-user-1'}
                        type="text"
                        {...(mutatedDom
                          ? { formcontrolname: 'irctcUserId' }
                          : { formcontrolname: 'userid' })}
                        placeholder="User Name"
                        className={darkInputClass}
                      />
                    </div>

                    <div className="mat-form-field">
                      <label htmlFor={mutatedDom ? 'mat-input-2' : 'ng-pass-1'} className="block text-xs font-medium text-slate-300">
                        Password
                      </label>
                      <input
                        id={mutatedDom ? 'mat-input-2' : 'ng-pass-1'}
                        type="password"
                        {...(mutatedDom
                          ? { placeholder: 'Enter Account Password' }
                          : { formcontrolname: 'password', placeholder: 'Password' })}
                        className={darkInputClass}
                      />
                    </div>

                    <div className="p-field">
                      <label htmlFor="pr_id_sec_ans" className="block text-xs font-medium text-slate-300">
                        Security Question (Birthplace / Pet)
                      </label>
                      <input
                        id="pr_id_sec_ans"
                        type="text"
                        {...(mutatedDom
                          ? { placeholder: 'Security Answer' }
                          : { formcontrolname: 'securityAnswer', placeholder: 'Enter Security Answer' })}
                        className={darkInputClass}
                      />
                    </div>

                    <div className="p-field">
                      <label htmlFor="pr_id_88_captcha" className="block text-xs font-medium text-slate-300">
                        Captcha Verification
                      </label>
                      <div className="mt-1.5 flex items-center gap-3">
                        <div className="rounded-lg border border-violet-800 bg-[#0B0B14] px-4 py-2 font-mono text-sm font-semibold tracking-widest text-violet-300 select-none">
                          7K9M2
                        </div>
                        <input
                          id="pr_id_88_captcha"
                          type="text"
                          {...(mutatedDom
                            ? { 'aria-label': 'Enter Captcha Code', name: 'nlpCaptchaInput' }
                            : { formcontrolname: 'captcha', placeholder: 'Enter Captcha' })}
                          className="flex-1 rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      id={mutatedDom ? 'ng-btn-login' : 'loginSignInBtn'}
                      type="submit"
                      {...(mutatedDom ? { 'aria-label': 'Authenticate Sign In' } : {})}
                      className="w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-500"
                    >
                      SIGN IN
                    </button>
                  </form>
                )}

                {activePage === 'passenger' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-semibold text-white">
                          Passenger &amp; Child Details ({passengerRowCount} adult, {childRowCount} child)
                        </h3>
                        <p className="text-xs text-slate-400">
                          autofill.js clicks Add Passenger / Add Infant automatically and fills Nationality, Berth, and Meal.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPassengerRowCount((c) => c + 1)}
                          {...(mutatedDom
                            ? { id: 'addTravelerBtn', 'aria-label': 'Add Passenger Row' }
                            : { 'aria-label': 'Add Passenger' })}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-violet-700/60 bg-violet-950/60 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-900/60 whitespace-nowrap shrink-0"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          + Add Passenger
                        </button>
                        <button
                          type="button"
                          onClick={() => setChildRowCount((c) => Math.min(2, c + 1))}
                          aria-label="Add Infant"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-violet-800/60 bg-[#1E1E2E] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-violet-500 whitespace-nowrap shrink-0"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          + Add Infant
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {Array.from({ length: passengerRowCount }).map((_, idx) => (
                        <div
                          key={idx}
                          className="passenger-row grid grid-cols-1 gap-3 rounded-lg border border-violet-900/50 bg-[#0B0B14] p-4 sm:grid-cols-12"
                        >
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-medium text-slate-400">
                              Passenger {idx + 1} Name
                            </label>
                            <input
                              id={`pr_id_psgn_${idx}`}
                              type="text"
                              {...(mutatedDom
                                ? { placeholder: 'Passenger Full Name', name: 'paxFullName' }
                                : { formcontrolname: 'passengerName', placeholder: 'Passenger Name' })}
                              className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-3 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-slate-400">Age</label>
                            <input
                              id={`mat-input-age-${idx}`}
                              type="number"
                              {...(mutatedDom
                                ? { 'aria-label': 'Passenger Age Years' }
                                : { formcontrolname: 'passengerAge', placeholder: 'Age' })}
                              className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-3 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-slate-400">Gender</label>
                            <select
                              id={`ng-gender-${idx}`}
                              defaultValue=""
                              {...(mutatedDom
                                ? { name: 'paxGenderSelect' }
                                : { formcontrolname: 'passengerGender' })}
                              className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-2.5 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                            >
                              <option value="">Select</option>
                              <option value="M">M</option>
                              <option value="F">F</option>
                              <option value="T">T</option>
                            </select>
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-medium text-slate-400">Berth</label>
                            {React.createElement(
                              'p-dropdown',
                              {
                                id: `pr_id_berth_${idx}`,
                                className: 'mt-1 block',
                                ...(mutatedDom
                                  ? { 'aria-label': 'Berth Preference Dropdown' }
                                  : { formcontrolname: 'passengerBerthChoice' }),
                              },
                              <select
                                defaultValue=""
                                className="w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-2.5 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                              >
                                <option value="">No Choice</option>
                                <option value="LB">LB</option>
                                <option value="MB">MB</option>
                                <option value="UB">UB</option>
                                <option value="SL">SL</option>
                                <option value="SU">SU</option>
                              </select>
                            )}
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-slate-400">Meal</label>
                            <select
                              id={`pr_id_meal_${idx}`}
                              defaultValue=""
                              {...(mutatedDom
                                ? { 'aria-label': 'Meal Food Choice' }
                                : { formcontrolname: 'passengerFoodChoice' })}
                              className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-2 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                            >
                              <option value="">None</option>
                              <option value="V">Veg (V)</option>
                              <option value="N">Non-Veg (N)</option>
                              <option value="D">No Food (D)</option>
                            </select>
                          </div>
                        </div>
                      ))}

                      {Array.from({ length: childRowCount }).map((_, idx) => (
                        <div
                          key={`child-${idx}`}
                          className="grid grid-cols-1 gap-3 rounded-lg border border-violet-900/50 bg-[#0B0B14] p-4 sm:grid-cols-12"
                        >
                          <div className="sm:col-span-6">
                            <label className="block text-[11px] font-medium text-slate-400">
                              Child {idx + 1} Name
                            </label>
                            <input
                              type="text"
                              {...({ formcontrolname: 'infantName' } as Record<string, string>)}
                              placeholder="Infant / Child Name"
                              className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-3 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-medium text-slate-400">Age</label>
                            <input
                              type="number"
                              {...({ formcontrolname: 'infantAge' } as Record<string, string>)}
                              placeholder="Age"
                              className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-3 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-medium text-slate-400">Gender</label>
                            <select
                              defaultValue=""
                              {...({ formcontrolname: 'infantGender' } as Record<string, string>)}
                              className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-2.5 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                            >
                              <option value="">Select</option>
                              <option value="M">M</option>
                              <option value="F">F</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-3 border-t border-violet-950/80 pt-3 sm:grid-cols-2">
                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-300">Optional GSTIN</label>
                        <input
                          id="pr_id_gst_1"
                          type="text"
                          {...(mutatedDom
                            ? { placeholder: 'Enter GST Number' }
                            : { formcontrolname: 'gstNumber', placeholder: 'GSTIN (Optional)' })}
                          className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-3 py-1.5 font-mono text-sm text-white focus:border-violet-500 focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col justify-end gap-2">
                        <label className="flex items-center gap-2 text-xs text-slate-300">
                          <input
                            id="pr_id_upgrade_chk"
                            type="checkbox"
                            {...(mutatedDom
                              ? { 'aria-label': 'Consider for Auto Upgradation' }
                              : { formcontrolname: 'autoUpgradation' })}
                            className="h-4 w-4 rounded border-violet-800 bg-[#1E1E2E] text-violet-600"
                          />
                          Consider for Auto Upgradation
                        </label>
                        <label className="flex items-center gap-2 text-xs text-slate-300">
                          <input
                            id="pr_id_confirm_chk"
                            type="checkbox"
                            {...(mutatedDom
                              ? { 'aria-label': 'Book only if confirm berths' }
                              : { formcontrolname: 'bookOnlyIfConfirm' })}
                            className="h-4 w-4 rounded border-violet-800 bg-[#1E1E2E] text-violet-600"
                          />
                          Book only if confirm berths allotted
                        </label>
                      </div>
                    </div>

                    {passengerRowCount > 1 && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setPassengerRowCount((c) => Math.max(1, c - 1))}
                          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-400"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove last passenger row
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {activePage === 'payment' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onToast('UPI payment triggered in simulator.');
                    }}
                    className="mx-auto max-w-md space-y-4"
                  >
                    <div>
                      <h3 className="font-display text-base font-semibold text-white">
                        BHIM / UPI &amp; Wallet Instant Pay
                      </h3>
                      <p className="text-xs text-slate-400">
                        Selects UPI App mode (GPay / PhonePe / Paytm / BHIM) &amp; fills VPA
                      </p>
                    </div>

                    <div className="p-field">
                      <label className="block text-xs font-medium text-slate-300">
                        Payment App / Mode
                      </label>
                      <select
                        id="pr_id_pay_mode"
                        defaultValue=""
                        {...(mutatedDom
                          ? { 'aria-label': 'Payment Method App' }
                          : { formcontrolname: 'paymentMethod' })}
                        className={darkInputClass}
                      >
                        <option value="">Choose Payment App</option>
                        <option value="BHIM_UPI">BHIM / Direct UPI</option>
                        <option value="GPAY">Google Pay (GPay)</option>
                        <option value="PHONEPE">PhonePe</option>
                        <option value="PAYTM">Paytm</option>
                      </select>
                    </div>

                    <div className="p-field">
                      <label htmlFor="upiVpaAddress" className="block text-xs font-medium text-slate-300">
                        Enter UPI ID / VPA
                      </label>
                      <input
                        id={mutatedDom ? 'upiVpaField' : 'pr_id_upi_1'}
                        type="text"
                        {...(mutatedDom
                          ? { placeholder: 'example@okaxis' }
                          : { formcontrolname: 'upiId', placeholder: 'Enter UPI / VPA ID' })}
                        className={darkInputClass}
                      />
                    </div>

                    <button
                      id={mutatedDom ? 'confirmUpiPayButton' : 'payBtn'}
                      type="submit"
                      {...(mutatedDom ? { name: 'verifyAndPayBtn' } : { 'aria-label': 'Pay' })}
                      className="w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-500"
                    >
                      Verify &amp; Pay
                    </button>
                  </form>
                )}

                {activePage === 'custom' && (
                  <div
                    className="space-y-3"
                    dangerouslySetInnerHTML={{ __html: renderedCustomHtml }}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#0E0E1A] p-6">
              <div className="rounded-xl border border-violet-900/60 bg-[#141422] p-5">
                <div className="flex items-center gap-2">
                  <Train className="h-4 w-4 text-violet-400" />
                  <h3 className="font-display text-sm font-semibold text-white">
                    IRCTC Rail Connect Native App Automation ({activeProfile.formName})
                  </h3>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Targets <span className="font-mono text-violet-300">cris.org.in.prs.ima</span> via{' '}
                  <span className="font-mono text-slate-200">TatkalAccessibilityService.kt</span> using your active encrypted profile.
                </p>
                <pre className="mt-4 max-h-80 overflow-auto rounded-lg border border-violet-900/50 bg-[#080810] p-4 font-mono text-xs text-slate-200">
                  {JSON.stringify(activeProfile, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </section>

        {/* Scan Detection Trace & Auto-Fill Report */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <section className="rounded-xl border border-violet-900/50 bg-[#141422] p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-white">
                Heuristic Scan Trace
              </h3>
              <span className="font-mono text-xs tabular-nums text-violet-300">
                {lastTrace.length} matched
              </span>
            </div>

            {lastTrace.length === 0 ? (
              <div className="mt-4 rounded-lg border border-dashed border-violet-900/60 bg-[#0B0B14] p-6 text-center">
                <Sparkles className="mx-auto h-5 w-5 text-violet-400" />
                <p className="mt-2 text-xs font-medium text-slate-200">
                  Click Auto-Scan in the toolbar above
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Runs assets/scanner.js on the active DOM and records which priority tier resolved each selector.
                </p>
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-violet-950/80 text-slate-400">
                      <th className="py-2 pr-3 font-medium">Logical Key</th>
                      <th className="py-2 pr-3 font-medium">Tier</th>
                      <th className="py-2 font-medium">Generated Selector</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-violet-950/60">
                    {lastTrace.map((item) => (
                      <tr key={item.key}>
                        <td className="py-2 pr-3 font-mono font-medium text-slate-200">{item.key}</td>
                        <td className="py-2 pr-3 font-mono text-violet-300">{item.tier}</td>
                        <td className="py-2 font-mono text-slate-400">{item.selector}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-violet-900/50 bg-[#141422] p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-white">
                Dynamic Auto-Fill Report
              </h3>
              <span className="font-mono text-xs tabular-nums text-emerald-400">
                {lastAutoFillReport ? `${lastAutoFillReport.filledFields.length} filled` : 'Idle'}
              </span>
            </div>

            {!lastAutoFillReport ? (
              <div className="mt-4 rounded-lg border border-dashed border-violet-900/60 bg-[#0B0B14] p-6 text-center">
                <Play className="mx-auto h-5 w-5 text-violet-400" />
                <p className="mt-2 text-xs font-medium text-slate-200">
                  Run Auto-Fill or edit values &amp; Save from Website
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Dispatches native input, change, and Angular blur events across React/PrimeNG controls.
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-3 text-xs">
                <div>
                  <div className="font-medium text-slate-300">Filled Fields</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {lastAutoFillReport.filledFields.length > 0 ? (
                      lastAutoFillReport.filledFields.map((field) => (
                        <span
                          key={field}
                          className="rounded border border-emerald-700/60 bg-emerald-950/40 px-2 py-0.5 font-mono text-[11px] text-emerald-300"
                        >
                          {field}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500">No matching fields on current page.</span>
                    )}
                  </div>
                </div>

                {lastAutoFillReport.clickedActions.length > 0 && (
                  <div>
                    <div className="font-medium text-slate-300">Triggered Actions</div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {lastAutoFillReport.clickedActions.map((act) => (
                        <span
                          key={act}
                          className="rounded border border-violet-700/60 bg-violet-950/50 px-2 py-0.5 font-mono text-[11px] text-violet-300"
                        >
                          {act}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Native Train Search & Class Fare Picker Preview Modal */}
      {showTrainPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-xl border border-violet-900/60 bg-[#141422] shadow-2xl">
            <div className="flex items-center justify-between border-b border-violet-950/80 px-5 py-4">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Train Search &amp; Fare Picker ({srcCode} → {dstCode})
                </h2>
                <p className="text-xs text-slate-400">
                  Tap any class box to select Train No &amp; Class for {activeProfile.formName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTrainPicker(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1E1E2E] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[420px] space-y-3 overflow-y-auto p-5">
              {SAMPLE_TRAIN_RESULTS.map((train) => (
                <div
                  key={train.number}
                  className="rounded-xl border border-violet-900/50 bg-[#0B0B14] p-4"
                >
                  <div className="flex items-center justify-between text-sm font-semibold text-white">
                    <span>
                      {train.number} · {train.name}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {train.dep} → {train.arr} ({train.duration})
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {train.classes.map((cls) => (
                      <button
                        key={cls.code}
                        type="button"
                        onClick={() => {
                          onUpdateActiveProfile({
                            trainNumber: train.number,
                            travelClass: cls.code,
                          });
                          setShowTrainPicker(false);
                          setFormKey((k) => k + 1);
                          onToast(`Selected ${train.number} (${cls.code}) into active form.`);
                        }}
                        className="rounded-lg border border-violet-800/70 bg-[#1E1E2E] px-3 py-2 text-left transition-colors hover:border-violet-500 hover:bg-violet-950/60"
                      >
                        <div className="flex items-center justify-between gap-3 text-xs font-bold text-white">
                          <span>{cls.code}</span>
                          <span className="text-slate-300 tabular-nums">{cls.fare}</span>
                        </div>
                        <div
                          className={`mt-0.5 text-[11px] font-semibold ${
                            cls.isAvl ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {cls.status}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
