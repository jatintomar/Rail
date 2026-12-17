import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Code2,
  Eye,
  Play,
  Plus,
  RotateCcw,
  ScanSearch,
  Sparkles,
  Trash2,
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
  executeSimulatorScan,
  ScanTraceItem,
} from '../utils/scannerRuntime';

type MockPageId = 'login' | 'journey' | 'passenger' | 'payment' | 'custom';

interface MockPageMeta {
  id: MockPageId;
  indexLabel: string;
  title: string;
  url: string;
  description: string;
}

const MOCK_PAGES: MockPageMeta[] = [
  {
    id: 'login',
    indexLabel: '01',
    title: 'Login Portal',
    url: 'https://www.irctc.co.in/nget/auth/login',
    description: 'Tests [formcontrolname], security question, type=password, and auto-ID filtering (pr_id_*, mat-input-*).',
  },
  {
    id: 'journey',
    indexLabel: '02',
    title: 'Journey Search',
    url: 'https://www.irctc.co.in/nget/train-search',
    description: 'Tests PrimeNG <p-autocomplete>, Train No, Quota (TQ/PT), Class (3A/SL), and Date detection.',
  },
  {
    id: 'passenger',
    indexLabel: '03',
    title: 'Passenger Details',
    url: 'https://www.irctc.co.in/nget/booking/psgninput',
    description: 'Tests multi-passenger row expansion, <select>, <p-dropdown> berth, meal choice, and GSTIN.',
  },
  {
    id: 'payment',
    indexLabel: '04',
    title: 'UPI & App Payment',
    url: 'https://www.irctc.co.in/nget/payment/upi',
    description: 'Tests Payment App mode (GPay/PhonePe/Paytm/BHIM), UPI VPA [name]/#id tiers, and Pay button.',
  },
  {
    id: 'custom',
    indexLabel: '05',
    title: 'Custom Angular HTML',
    url: 'about:custom-dom-sandbox',
    description: 'Paste any real Angular form snippet to verify scanner.js selector extraction.',
  },
];

const DEFAULT_CUSTOM_HTML = `<form class="space-y-4">
  <div>
    <label for="ng-99">User ID</label>
    <input id="ng-99" formcontrolname="userLoginId" placeholder="Enter User Name" type="text" class="w-full rounded border px-3 py-2" />
  </div>
  <div>
    <label for="mat-input-7">Password</label>
    <input id="mat-input-7" placeholder="Password" type="password" class="w-full rounded border px-3 py-2" />
  </div>
  <div>
    <input id="pr_id_44_input" name="captchaAnswer" placeholder="Enter Captcha" type="text" class="w-full rounded border px-3 py-2" />
  </div>
  <button id="loginSubmitBtn" type="submit" class="rounded bg-slate-900 px-4 py-2 text-white">SIGN IN</button>
</form>`;

interface LiveSimulatorViewProps {
  selectors: Record<string, string>;
  scannedKeys: Set<string>;
  profiles: BookingFormProfile[];
  activeProfile: BookingFormProfile;
  locale: LocaleBundle;
  autoFillOnLoad: boolean;
  onSelectProfile: (id: string) => void;
  onToggleAutoFillOnLoad: (enabled: boolean) => void;
  onSelectorsMerged: (detectedMap: Record<string, string>) => number;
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
  onToggleAutoFillOnLoad,
  onSelectorsMerged,
  onOpenViewSelectors,
  onToast,
}) => {
  const [activePage, setActivePage] = useState<MockPageId>('login');
  const [androidTab, setAndroidTab] = useState<'webview' | 'config'>('webview');
  const [mutatedDom, setMutatedDom] = useState(false);
  const [passengerRowCount, setPassengerRowCount] = useState(1);
  const [formKey, setFormKey] = useState(0);

  const [customHtmlInput, setCustomHtmlInput] = useState(DEFAULT_CUSTOM_HTML);
  const [renderedCustomHtml, setRenderedCustomHtml] = useState(DEFAULT_CUSTOM_HTML);

  const [lastTrace, setLastTrace] = useState<ScanTraceItem[]>([]);
  const [lastAutoFillReport, setLastAutoFillReport] = useState<AutoFillReport | null>(null);

  const domContainerRef = useRef<HTMLDivElement | null>(null);

  const currentPageMeta = MOCK_PAGES.find((p) => p.id === activePage) || MOCK_PAGES[0];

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

    if (androidTab !== 'webview') {
      setAndroidTab('webview');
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

  // Simulate onPageFinished auto-fill when page or profile changes
  useEffect(() => {
    if (androidTab !== 'webview' || !autoFillOnLoad || activePage === 'custom') {
      return;
    }
    const timer = setTimeout(() => {
      handleRunAutoFill();
    }, 150);
    return () => clearTimeout(timer);
  }, [activePage, androidTab, autoFillOnLoad, formKey, handleRunAutoFill]);

  const handleSwitchPage = (pageId: MockPageId) => {
    setActivePage(pageId);
    setAndroidTab('webview');
    setPassengerRowCount(1);
    setLastTrace([]);
    setLastAutoFillReport(null);
    setFormKey((k) => k + 1);
  };

  const handleResetPageInputs = () => {
    setPassengerRowCount(1);
    setLastAutoFillReport(null);
    setFormKey((k) => k + 1);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
      {/* Left Workspace Sidebar */}
      <aside className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <label className="block text-xs font-semibold text-slate-900">
            Active Booking Profile
          </label>
          <select
            value={activeProfile.id}
            onChange={(e) => {
              onSelectProfile(e.target.value);
              setPassengerRowCount(1);
              setFormKey((k) => k + 1);
            }}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.formName}
              </option>
            ))}
          </select>

          <h2 className="mt-5 font-display text-sm font-semibold text-slate-900">
            Simulated Angular Pages
          </h2>

          <div className="mt-2.5 space-y-1">
            {MOCK_PAGES.map((page) => {
              const isActive = activePage === page.id;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => handleSwitchPage(page.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="truncate">
                    {page.indexLabel}. {page.title}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-400">
                    {isActive ? 'Active' : ''}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={mutatedDom}
                onChange={(e) => {
                  setMutatedDom(e.target.checked);
                  setFormKey((k) => k + 1);
                  setLastTrace([]);
                  setLastAutoFillReport(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>
                <span className="font-medium text-slate-900">Simulate Website Update</span>
                <span className="block text-[11px] text-slate-500">
                  Changes Angular attributes &amp; injects pr_id_* / mat-input-* IDs until Auto-Scan runs.
                </span>
              </span>
            </label>
          </div>
        </div>

        {/* Selector Coverage Table */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Selector Store Status
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {scannedKeys.size}/{Object.keys(DEFAULT_SELECTORS).length} scanned
            </span>
          </div>

          <div className="mt-3 divide-y divide-slate-100">
            {Object.keys(LOGICAL_KEY_LABELS).map((key) => {
              const meta = LOGICAL_KEY_LABELS[key];
              const isScanned = scannedKeys.has(key);
              const val = selectors[key] || '';
              return (
                <div key={key} className="py-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-medium text-slate-800 truncate">{key}</span>
                    <span
                      className={`text-[11px] font-medium shrink-0 ${
                        isScanned ? 'text-emerald-700' : 'text-slate-400'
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
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {/* Simulated MaterialToolbar (activity_main.xml) */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 px-5 py-3 text-white">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-display text-base font-semibold tracking-tight whitespace-nowrap shrink-0">
                {locale.appTitle}
              </span>
              <span className="hidden sm:inline text-xs text-slate-400 truncate font-mono">
                com.tatkal.auto · {currentPageMeta.url}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenViewSelectors}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0"
              >
                <Eye className="h-3.5 w-3.5" />
                {locale.viewSelectors}
              </button>
              <button
                type="button"
                onClick={handleAutoScan}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
              >
                <ScanSearch className="h-3.5 w-3.5" />
                {locale.autoScan}
              </button>
            </div>
          </div>

          {/* Simulated TabLayout + Simulator Execution Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setAndroidTab('webview')}
                className={`border-b-2 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  androidTab === 'webview'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {locale.tabWebView}
              </button>
              <button
                type="button"
                onClick={() => setAndroidTab('config')}
                className={`border-b-2 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  androidTab === 'config'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {locale.tabForms}
              </button>
            </div>

            <div className="flex items-center gap-4 py-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 whitespace-nowrap shrink-0">
                <input
                  type="checkbox"
                  checked={autoFillOnLoad}
                  onChange={(e) => onToggleAutoFillOnLoad(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                />
                Auto-fill on page load
              </label>

              <button
                type="button"
                onClick={handleResetPageInputs}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3 w-3" />
                Clear Form
              </button>

              <button
                type="button"
                onClick={handleRunAutoFill}
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
              >
                <Play className="h-3 w-3" />
                Run Auto-Fill
              </button>
            </div>
          </div>

          {androidTab === 'webview' ? (
            <div className="bg-slate-50 p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {currentPageMeta.title} · {currentPageMeta.description}
                </span>
                {mutatedDom && activePage !== 'custom' && (
                  <span className="font-medium text-amber-700">
                    Mutated Angular DOM Active (default selectors outdated)
                  </span>
                )}
              </div>

              {activePage === 'custom' && (
                <div className="mb-5 rounded-lg border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                      <Code2 className="h-3.5 w-3.5 text-blue-600" />
                      Custom Angular HTML Snippet
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setRenderedCustomHtml(customHtmlInput);
                        setLastTrace([]);
                      }}
                      className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      Render HTML
                    </button>
                  </div>
                  <textarea
                    value={customHtmlInput}
                    onChange={(e) => setCustomHtmlInput(e.target.value)}
                    rows={6}
                    spellCheck={false}
                    className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {/* Live Scannable Angular DOM Container */}
              <div
                key={`${activePage}-${mutatedDom}-${formKey}`}
                ref={domContainerRef}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                {activePage === 'login' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onToast('Login form submitted in simulator.');
                    }}
                    className="mx-auto max-w-md space-y-4"
                  >
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        Portal Sign In
                      </h3>
                      <p className="text-xs text-slate-500">
                        Angular Reactive Form with Security Question &amp; auto-generated IDs
                      </p>
                    </div>

                    <div className="p-field">
                      <label htmlFor={mutatedDom ? 'pr_id_14' : 'ng-user-1'} className="block text-xs font-medium text-slate-700">
                        User Name
                      </label>
                      <input
                        id={mutatedDom ? 'pr_id_14' : 'ng-user-1'}
                        type="text"
                        {...(mutatedDom
                          ? { formcontrolname: 'irctcUserId' }
                          : { formcontrolname: 'userid' })}
                        placeholder="User Name"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div className="mat-form-field">
                      <label htmlFor={mutatedDom ? 'mat-input-2' : 'ng-pass-1'} className="block text-xs font-medium text-slate-700">
                        Password
                      </label>
                      <input
                        id={mutatedDom ? 'mat-input-2' : 'ng-pass-1'}
                        type="password"
                        {...(mutatedDom
                          ? { placeholder: 'Enter Account Password' }
                          : { formcontrolname: 'password', placeholder: 'Password' })}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div className="p-field">
                      <label htmlFor="pr_id_sec_ans" className="block text-xs font-medium text-slate-700">
                        Security Question (What is your birthplace?)
                      </label>
                      <input
                        id="pr_id_sec_ans"
                        type="text"
                        {...(mutatedDom
                          ? { placeholder: 'Security Answer' }
                          : { formcontrolname: 'securityAnswer', placeholder: 'Enter Security Answer' })}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div className="p-field">
                      <label htmlFor="pr_id_88_captcha" className="block text-xs font-medium text-slate-700">
                        Captcha Verification
                      </label>
                      <div className="mt-1.5 flex items-center gap-3">
                        <div className="rounded-lg border border-slate-200 bg-slate-100 px-4 py-2 font-mono text-sm font-semibold tracking-widest text-slate-800 select-none">
                          7K9M2
                        </div>
                        <input
                          id="pr_id_88_captcha"
                          type="text"
                          {...(mutatedDom
                            ? { 'aria-label': 'Enter Captcha Code', name: 'nlpCaptchaInput' }
                            : { formcontrolname: 'captcha', placeholder: 'Enter Captcha' })}
                          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      id={mutatedDom ? 'ng-btn-login' : 'loginSignInBtn'}
                      type="submit"
                      {...(mutatedDom ? { 'aria-label': 'Authenticate Sign In' } : {})}
                      className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
                    >
                      SIGN IN
                    </button>
                  </form>
                )}

                {activePage === 'journey' && (
                  <div className="mx-auto max-w-2xl space-y-4">
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        Book Ticket — Journey Search (Tatkal / Quota / Class)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Uses PrimeNG &lt;p-autocomplete&gt;, Train Number, Quota, and Travel Class selectors
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-700">From Station</label>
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
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                        )}
                      </div>

                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-700">To Station</label>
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
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                      <div className="p-field">
                        <label htmlFor="mat-input-date-9" className="block text-xs font-medium text-slate-700">
                          Journey Date
                        </label>
                        <input
                          id="mat-input-date-9"
                          type="date"
                          {...(mutatedDom
                            ? { name: 'journeyDateInput', placeholder: 'DD/MM/YYYY' }
                            : { formcontrolname: 'jDate' })}
                          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-700">Train No.</label>
                        <input
                          id="pr_id_train_1"
                          type="text"
                          {...(mutatedDom
                            ? { placeholder: 'Train Number' }
                            : { formcontrolname: 'trainNumber' })}
                          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-700">Quota</label>
                        <select
                          id="pr_id_quota_1"
                          defaultValue=""
                          {...(mutatedDom
                            ? { 'aria-label': 'Select Quota' }
                            : { formcontrolname: 'journeyQuota' })}
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                        >
                          <option value="">Select Quota</option>
                          <option value="GN">General (GN)</option>
                          <option value="TQ">Tatkal (TQ)</option>
                          <option value="PT">Premium Tatkal (PT)</option>
                          <option value="LD">Ladies (LD)</option>
                          <option value="SS">Lower Berth (SS)</option>
                        </select>
                      </div>

                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-700">Travel Class</label>
                        <select
                          id="pr_id_class_1"
                          defaultValue=""
                          {...(mutatedDom
                            ? { 'aria-label': 'Travel Class' }
                            : { formcontrolname: 'journeyClass' })}
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                        >
                          <option value="">All Classes</option>
                          <option value="3A">AC 3 Tier (3A)</option>
                          <option value="2A">AC 2 Tier (2A)</option>
                          <option value="1A">First AC (1A)</option>
                          <option value="3E">AC 3 Economy (3E)</option>
                          <option value="SL">Sleeper (SL)</option>
                          <option value="CC">Chair Car (CC)</option>
                          <option value="2S">Second Sitting (2S)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {activePage === 'passenger' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-semibold text-slate-900">
                          Passenger Details ({passengerRowCount} {passengerRowCount === 1 ? 'row' : 'rows'} rendered)
                        </h3>
                        <p className="text-xs text-slate-500">
                          If active form has {activeProfile.passengers.length} passengers, autofill.js clicks Add Passenger automatically.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPassengerRowCount((c) => c + 1)}
                        {...(mutatedDom
                          ? { id: 'addTravelerBtn', 'aria-label': 'Add Passenger Row' }
                          : { 'aria-label': 'Add Passenger' })}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100 whitespace-nowrap shrink-0"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        + Add Passenger
                      </button>
                    </div>

                    <div className="space-y-3">
                      {Array.from({ length: passengerRowCount }).map((_, idx) => (
                        <div
                          key={idx}
                          className="passenger-row grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-12"
                        >
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-medium text-slate-600">
                              Passenger {idx + 1} Name
                            </label>
                            <input
                              id={`pr_id_psgn_${idx}`}
                              type="text"
                              {...(mutatedDom
                                ? { placeholder: 'Passenger Full Name', name: 'paxFullName' }
                                : { formcontrolname: 'passengerName', placeholder: 'Passenger Name' })}
                              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-slate-600">
                              Age
                            </label>
                            <input
                              id={`mat-input-age-${idx}`}
                              type="number"
                              {...(mutatedDom
                                ? { 'aria-label': 'Passenger Age Years' }
                                : { formcontrolname: 'passengerAge', placeholder: 'Age' })}
                              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-slate-600">
                              Gender
                            </label>
                            <select
                              id={`ng-gender-${idx}`}
                              defaultValue=""
                              {...(mutatedDom
                                ? { name: 'paxGenderSelect' }
                                : { formcontrolname: 'passengerGender' })}
                              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                            >
                              <option value="">Select</option>
                              <option value="M">Male (M)</option>
                              <option value="F">Female (F)</option>
                              <option value="T">Transgender (T)</option>
                            </select>
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-medium text-slate-600">
                              Berth Preference
                            </label>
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
                                className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                              >
                                <option value="">No Preference</option>
                                <option value="LB">Lower (LB)</option>
                                <option value="MB">Middle (MB)</option>
                                <option value="UB">Upper (UB)</option>
                                <option value="SL">Side Lower (SL)</option>
                                <option value="SU">Side Upper (SU)</option>
                              </select>
                            )}
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-slate-600">
                              Meal Choice
                            </label>
                            <select
                              id={`pr_id_meal_${idx}`}
                              defaultValue=""
                              {...(mutatedDom
                                ? { 'aria-label': 'Meal Food Choice' }
                                : { formcontrolname: 'passengerFoodChoice' })}
                              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                            >
                              <option value="">None</option>
                              <option value="V">Veg (V)</option>
                              <option value="N">Non-Veg (N)</option>
                              <option value="D">No Food (D)</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-3 sm:grid-cols-2">
                      <div className="p-field">
                        <label className="block text-xs font-medium text-slate-700">
                          Optional GSTIN
                        </label>
                        <input
                          id="pr_id_gst_1"
                          type="text"
                          {...(mutatedDom
                            ? { placeholder: 'Enter GST Number' }
                            : { formcontrolname: 'gstNumber', placeholder: 'GSTIN (Optional)' })}
                          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col justify-end gap-2">
                        <label className="flex items-center gap-2 text-xs text-slate-700">
                          <input
                            id="pr_id_upgrade_chk"
                            type="checkbox"
                            {...(mutatedDom
                              ? { 'aria-label': 'Consider for Auto Upgradation' }
                              : { formcontrolname: 'autoUpgradation' })}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600"
                          />
                          Consider for Auto Upgradation
                        </label>
                        <label className="flex items-center gap-2 text-xs text-slate-700">
                          <input
                            id="pr_id_confirm_chk"
                            type="checkbox"
                            {...(mutatedDom
                              ? { 'aria-label': 'Book only if confirm berths' }
                              : { formcontrolname: 'bookOnlyIfConfirm' })}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600"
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
                          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove last row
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
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        BHIM / UPI &amp; Wallet Instant Pay
                      </h3>
                      <p className="text-xs text-slate-500">
                        Selects UPI App mode (GPay / PhonePe / Paytm / BHIM) &amp; fills VPA
                      </p>
                    </div>

                    <div className="p-field">
                      <label className="block text-xs font-medium text-slate-700">
                        Payment App / Mode
                      </label>
                      <select
                        id="pr_id_pay_mode"
                        defaultValue=""
                        {...(mutatedDom
                          ? { 'aria-label': 'Payment Method App' }
                          : { formcontrolname: 'paymentMethod' })}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="">Choose Payment App</option>
                        <option value="BHIM_UPI">BHIM / Direct UPI</option>
                        <option value="GPAY">Google Pay (GPay)</option>
                        <option value="PHONEPE">PhonePe</option>
                        <option value="PAYTM">Paytm</option>
                      </select>
                    </div>

                    <div className="p-field">
                      <label htmlFor="upiVpaAddress" className="block text-xs font-medium text-slate-700">
                        Enter UPI ID / VPA
                      </label>
                      <input
                        id={mutatedDom ? 'upiVpaField' : 'pr_id_upi_1'}
                        type="text"
                        {...(mutatedDom
                          ? { placeholder: 'example@okaxis' }
                          : { formcontrolname: 'upiId', placeholder: 'Enter UPI / VPA ID' })}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <button
                      id={mutatedDom ? 'confirmUpiPayButton' : 'payBtn'}
                      type="submit"
                      {...(mutatedDom ? { name: 'verifyAndPayBtn' } : { 'aria-label': 'Pay' })}
                      className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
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
            <div className="bg-slate-50 p-6">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Active Encrypted Form Payload ({activeProfile.formName})
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Decrypted in memory from FormProfileManager.kt and injected into autofill.js on onPageFinished.
                </p>
                <pre className="mt-4 max-h-80 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800">
                  {JSON.stringify(activeProfile, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </section>

        {/* Scan Detection Trace & Auto-Fill Report */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Heuristic Scan Trace
              </h3>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {lastTrace.length} matched
              </span>
            </div>

            {lastTrace.length === 0 ? (
              <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
                <Sparkles className="mx-auto h-5 w-5 text-slate-400" />
                <p className="mt-2 text-xs font-medium text-slate-700">
                  Click Auto-Scan in the toolbar above
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Runs assets/scanner.js on the active DOM and records which priority tier resolved each selector.
                </p>
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-medium">Logical Key</th>
                      <th className="py-2 pr-3 font-medium">Generated Selector</th>
                      <th className="py-2 font-medium">Priority Tier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {lastTrace.map((item) => (
                      <tr key={item.key}>
                        <td className="py-2 pr-3 font-mono font-medium text-slate-900">
                          {item.key}
                          {item.ignoredAutoId && (
                            <span className="block text-[10px] font-normal text-amber-700">
                              ignored #{item.ignoredAutoId}
                            </span>
                          )}
                        </td>
                        <td className="py-2 pr-3 font-mono text-blue-700">{item.selector}</td>
                        <td className="py-2 text-slate-600 whitespace-nowrap">{item.tier}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Dynamic Auto-Fill Execution Log
              </h3>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {lastAutoFillReport ? `${lastAutoFillReport.filledFields.length} filled` : 'Idle'}
              </span>
            </div>

            {!lastAutoFillReport ? (
              <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
                <Play className="mx-auto h-5 w-5 text-slate-400" />
                <p className="mt-2 text-xs font-medium text-slate-700">
                  No execution report yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Click Run Auto-Fill (or enable Auto-fill on page load) to execute assets/autofill.js with savedSelectorsJson.
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-3 text-xs">
                <div>
                  <span className="font-medium text-emerald-700">
                    Filled Fields ({lastAutoFillReport.filledFields.length})
                  </span>
                  {lastAutoFillReport.filledFields.length > 0 ? (
                    <p className="mt-1 font-mono text-slate-700">
                      {lastAutoFillReport.filledFields.join(', ')}
                    </p>
                  ) : (
                    <p className="mt-1 text-slate-500">
                      None matched on this page. Click Auto-Scan if the DOM attributes changed.
                    </p>
                  )}
                </div>

                {lastAutoFillReport.clickedActions.length > 0 && (
                  <div>
                    <span className="font-medium text-blue-700">
                      Triggered Row Expansions
                    </span>
                    <p className="mt-1 font-mono text-slate-700">
                      {lastAutoFillReport.clickedActions.join(', ')}
                    </p>
                  </div>
                )}

                <div>
                  <span className="font-medium text-slate-500">
                    Other-Page Keys Skipped Safely ({lastAutoFillReport.skippedKeys.length})
                  </span>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    {lastAutoFillReport.skippedKeys.join(', ')}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
