/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Download, Globe } from 'lucide-react';
import {
  ANDROID_FILES,
  BookingFormProfile,
  DEFAULT_PROFILES,
  DEFAULT_SELECTORS,
} from './data/androidFiles';
import { AppLocale, LOCALE_BUNDLES } from './data/i18n';
import { buildZipBlob, triggerFileDownload } from './utils/zipExport';
import { LiveSimulatorView } from './components/LiveSimulatorView';
import { SavedFormsView } from './components/SavedFormsView';
import { RailToolsView } from './components/RailToolsView';
import { CodeStudioView } from './components/CodeStudioView';
import { ViewSelectorsModal } from './components/ViewSelectorsModal';

type StudioTab = 'simulator' | 'forms' | 'tools' | 'code';

const STORAGE_KEYS = {
  selectors: 'tatkal_auto_selectors_v1',
  scanned: 'tatkal_auto_scanned_keys_v1',
  profiles: 'tatkal_auto_profiles_v2',
  activeProfileId: 'tatkal_auto_active_profile_v2',
  pinHash: 'tatkal_auto_pin_hash_v2',
  locale: 'tatkal_auto_locale_v2',
  autoFillOnLoad: 'tatkal_auto_autofill_enabled_v1',
};

async function hashPinBrowser(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`tatkal_auto_pin_salt:${pin.trim()}`);
  if (window.crypto && window.crypto.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(`tatkal_auto_pin_salt:${pin.trim()}`);
}

function loadInitialSelectors(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.selectors);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return { ...DEFAULT_SELECTORS, ...parsed };
      }
    }
  } catch {
    // Ignore corrupt localStorage
  }
  return { ...DEFAULT_SELECTORS };
}

function loadInitialScannedKeys(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.scanned);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return new Set(parsed.filter((item): item is string => typeof item === 'string'));
      }
    }
  } catch {
    // Ignore corrupt localStorage
  }
  return new Set();
}

function loadInitialProfiles(): BookingFormProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profiles);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as BookingFormProfile[];
      }
    }
  } catch {
    // Ignore corrupt localStorage
  }
  return DEFAULT_PROFILES;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTab>('simulator');
  const [selectors, setSelectors] = useState<Record<string, string>>(loadInitialSelectors);
  const [scannedKeys, setScannedKeys] = useState<Set<string>>(loadInitialScannedKeys);
  const [profiles, setProfiles] = useState<BookingFormProfile[]>(loadInitialProfiles);
  const [activeProfileId, setActiveProfileId] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.activeProfileId) || DEFAULT_PROFILES[0].id
  );
  const [pinHash, setPinHash] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.pinHash)
  );
  const [isFormsLocked, setIsFormsLocked] = useState<boolean>(() =>
    Boolean(localStorage.getItem(STORAGE_KEYS.pinHash))
  );
  const [localeCode, setLocaleCode] = useState<AppLocale>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.locale) as AppLocale | null;
    return saved && LOCALE_BUNDLES[saved] ? saved : 'en';
  });
  const [autoFillOnLoad, setAutoFillOnLoad] = useState<boolean>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.autoFillOnLoad);
    return raw === null ? true : raw === 'true';
  });

  const [isViewSelectorsOpen, setIsViewSelectorsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const locale = LOCALE_BUNDLES[localeCode];
  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles[0] || DEFAULT_PROFILES[0];

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.selectors, JSON.stringify(selectors));
  }, [selectors]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.scanned, JSON.stringify(Array.from(scannedKeys)));
  }, [scannedKeys]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activeProfileId, activeProfileId);
  }, [activeProfileId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.locale, localeCode);
  }, [localeCode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.autoFillOnLoad, String(autoFillOnLoad));
  }, [autoFillOnLoad]);

  const handleMergeSelectors = useCallback((detectedMap: Record<string, string>): number => {
    const entries = Object.entries(detectedMap).filter(
      ([k, v]) => k.trim() !== '' && typeof v === 'string' && v.trim() !== ''
    );
    if (entries.length === 0) return 0;

    setSelectors((prev) => {
      const next = { ...prev };
      for (const [k, v] of entries) {
        next[k] = v.trim();
      }
      return next;
    });

    setScannedKeys((prev) => {
      const next = new Set(prev);
      for (const [k] of entries) {
        next.add(k);
      }
      return next;
    });

    return entries.length;
  }, []);

  const handleCaptureProfileFields = useCallback(
    (captured: Partial<BookingFormProfile>): number => {
      let updatedCount = 0;
      setProfiles((prev) =>
        prev.map((profile) => {
          if (profile.id !== activeProfile.id) return profile;
          const next = { ...profile };
          const stringKeys = [
            'username',
            'password',
            'securityAnswer',
            'srcStation',
            'dstStation',
            'boardingStation',
            'journeyDate',
            'trainNumber',
            'quota',
            'travelClass',
            'gstin',
            'upiApp',
            'upiVpa',
          ] as const;

          for (const key of stringKeys) {
            const val = captured[key];
            if (typeof val === 'string' && val.trim().length > 0) {
              next[key] = val.trim();
              updatedCount++;
            }
          }
          if (typeof captured.autoUpgrade === 'boolean') {
            next.autoUpgrade = captured.autoUpgrade;
            updatedCount++;
          }
          if (typeof captured.bookOnlyConfirm === 'boolean') {
            next.bookOnlyConfirm = captured.bookOnlyConfirm;
            updatedCount++;
          }
          if (Array.isArray(captured.passengers) && captured.passengers.length > 0) {
            next.passengers = captured.passengers.map((p, idx) => ({
              ...(profile.passengers[idx] || {}),
              name: p.name || profile.passengers[idx]?.name || '',
              age: typeof p.age === 'number' && p.age > 0 ? p.age : profile.passengers[idx]?.age || 25,
              gender: p.gender || profile.passengers[idx]?.gender || 'M',
              berth: p.berth || profile.passengers[idx]?.berth || 'LB',
              meal: p.meal || profile.passengers[idx]?.meal || 'V',
              nationality: p.nationality || profile.passengers[idx]?.nationality || 'India',
              optBerth: profile.passengers[idx]?.optBerth ?? true,
              concession: profile.passengers[idx]?.concession || 'NO',
              bedRoll: profile.passengers[idx]?.bedRoll ?? false,
            }));
            updatedCount += captured.passengers.length;
          }
          if (Array.isArray(captured.children) && captured.children.length > 0) {
            next.children = captured.children.map((c) => ({
              name: c.name || '',
              age: typeof c.age === 'number' ? c.age : 2,
              gender: c.gender || 'M',
            }));
            updatedCount += captured.children.length;
          }
          return next;
        })
      );
      return updatedCount;
    },
    [activeProfile.id]
  );

  const handleSaveRawSelectors = useCallback(
    (updated: Record<string, string>) => {
      setSelectors(updated);
      setScannedKeys((prev) => {
        const next = new Set(prev);
        for (const [k, v] of Object.entries(updated)) {
          if (DEFAULT_SELECTORS[k] !== v) {
            next.add(k);
          }
        }
        return next;
      });
      showToast('Saved selectors.json to persistent storage.');
    },
    [showToast]
  );

  const handleResetSelectors = useCallback((): Record<string, string> => {
    const defaults = { ...DEFAULT_SELECTORS };
    setSelectors(defaults);
    setScannedKeys(new Set());
    showToast('Reset selectors to built-in defaults.');
    return defaults;
  }, [showToast]);

  const handleSetPinLock = useCallback(async (pin: string | null) => {
    if (!pin) {
      localStorage.removeItem(STORAGE_KEYS.pinHash);
      setPinHash(null);
      setIsFormsLocked(false);
      return;
    }
    const hashed = await hashPinBrowser(pin);
    localStorage.setItem(STORAGE_KEYS.pinHash, hashed);
    setPinHash(hashed);
    setIsFormsLocked(false);
  }, []);

  const handleUnlockForms = useCallback(
    async (enteredPin: string): Promise<boolean> => {
      if (!pinHash) return true;
      const enteredHash = await hashPinBrowser(enteredPin);
      if (enteredHash === pinHash) {
        setIsFormsLocked(false);
        showToast('Saved Forms unlocked.');
        return true;
      }
      return false;
    },
    [pinHash, showToast]
  );

  const handleUpdateActiveProfileQuick = useCallback(
    (patch: Partial<BookingFormProfile>) => {
      setProfiles((prev) =>
        prev.map((p) => (p.id === activeProfile.id ? { ...p, ...patch } : p))
      );
    },
    [activeProfile.id]
  );

  const handleDownloadZip = useCallback(() => {
    const entries = ANDROID_FILES.map((file) => ({
      path: file.relativePath,
      content: file.content,
    }));
    const blob = buildZipBlob(entries);
    triggerFileDownload(blob, 'com-tatkal-auto-full-upgrade.zip');
    showToast('Downloaded com-tatkal-auto-full-upgrade.zip');
  }, [showToast]);

  return (
    <div className="min-h-screen bg-[#0B0B14] text-slate-100">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-violet-950/70 bg-[#121220]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#simulator"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('simulator');
            }}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            TatkalAuto Studio
          </a>

          <nav className="flex items-center gap-6 text-sm font-medium overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'simulator'
                  ? 'border-violet-500 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              {locale.navSimulator}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('forms')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'forms'
                  ? 'border-violet-500 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              {locale.navForms}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tools')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'tools'
                  ? 'border-violet-500 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              {locale.navTools}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'code'
                  ? 'border-violet-500 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              {locale.navCode}
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Download ZIP
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white text-balance">
              {activeTab === 'simulator' &&
                'Dark Obsidian Cockpit, IRCTC eTicket Auto-Fill & Website Capture'}
              {activeTab === 'forms' && 'Encrypted Booking Forms & Form Lock PIN'}
              {activeTab === 'tools' && '8AM / 10AM / 11AM IST Timer & Rail Connect Helper'}
              {activeTab === 'code' && 'Complete Android Studio Dark Theme Upgrade Files'}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Package <span className="font-mono text-violet-300">com.tatkal.auto</span> · Target{' '}
              <span className="font-mono text-slate-300">irctc.co.in/eticket/train-search</span> ·
              AES-256 Encrypted · Unrestricted Access
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-violet-900/60 bg-[#141422] px-3 py-1.5">
            <Globe className="h-3.5 w-3.5 text-violet-400" />
            <label htmlFor="studio-locale" className="sr-only">
              Language
            </label>
            <select
              id="studio-locale"
              value={localeCode}
              onChange={(e) => setLocaleCode(e.target.value as AppLocale)}
              className="bg-transparent text-xs font-medium text-slate-100 focus:outline-none"
            >
              {Object.values(LOCALE_BUNDLES).map((b) => (
                <option key={b.code} value={b.code} className="bg-[#141422] text-slate-100">
                  {b.nativeName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeTab === 'simulator' && (
          <LiveSimulatorView
            selectors={selectors}
            scannedKeys={scannedKeys}
            profiles={profiles}
            activeProfile={activeProfile}
            locale={locale}
            autoFillOnLoad={autoFillOnLoad}
            onSelectProfile={setActiveProfileId}
            onUpdateActiveProfile={handleUpdateActiveProfileQuick}
            onToggleAutoFillOnLoad={setAutoFillOnLoad}
            onSelectorsMerged={handleMergeSelectors}
            onFormCaptured={handleCaptureProfileFields}
            onOpenViewSelectors={() => setIsViewSelectorsOpen(true)}
            onToast={showToast}
          />
        )}

        {activeTab === 'forms' && (
          <SavedFormsView
            profiles={profiles}
            activeProfileId={activeProfile.id}
            pinHash={pinHash}
            isLocked={isFormsLocked}
            onSelectProfile={setActiveProfileId}
            onSaveProfiles={(nextProfiles, nextActiveId) => {
              setProfiles(nextProfiles);
              setActiveProfileId(nextActiveId);
            }}
            onSetPinLock={handleSetPinLock}
            onUnlock={handleUnlockForms}
            onLockNow={() => setIsFormsLocked(true)}
            onToast={showToast}
          />
        )}

        {activeTab === 'tools' && (
          <RailToolsView
            activeProfile={activeProfile}
            onLaunchInSimulator={() => setActiveTab('simulator')}
          />
        )}

        {activeTab === 'code' && <CodeStudioView onDownloadBundle={handleDownloadZip} />}
      </main>

      <ViewSelectorsModal
        isOpen={isViewSelectorsOpen}
        selectors={selectors}
        onSave={handleSaveRawSelectors}
        onReset={handleResetSelectors}
        onClose={() => setIsViewSelectorsOpen(false)}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-violet-500/50 bg-[#1B1633] px-5 py-2.5 text-xs font-medium text-white shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
