import React, { useEffect, useState } from 'react';
import {
  ArrowUpDown,
  Baby,
  Clock,
  CopyPlus,
  Lock,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  AvailabilityMode,
  BookingFormProfile,
  ChildConfig,
  DEFAULT_PROFILES,
  PassengerConfig,
} from '../data/androidFiles';

interface SavedFormsViewProps {
  profiles: BookingFormProfile[];
  activeProfileId: string;
  pinHash: string | null;
  isLocked: boolean;
  onSelectProfile: (id: string) => void;
  onSaveProfiles: (nextProfiles: BookingFormProfile[], nextActiveId: string) => void;
  onSetPinLock: (pin: string | null) => void;
  onUnlock: (pin: string) => Promise<boolean>;
  onLockNow: () => void;
  onToast: (message: string) => void;
}

async function computeAesPreview(plainText: string): Promise<string> {
  if (!window.crypto || !window.crypto.subtle) {
    return btoa(unescape(encodeURIComponent(plainText))).slice(0, 96) + '...';
  }
  const encoder = new TextEncoder();
  const key = await window.crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plainText)
  );
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encrypted), iv.length);
  let binary = '';
  for (let i = 0; i < Math.min(combined.length, 72); i++) {
    binary += String.fromCharCode(combined[i]);
  }
  return btoa(binary) + '...';
}

function getTimingHint(mode?: AvailabilityMode, refreshSec?: string): string {
  const sec = refreshSec || '59:57';
  switch (mode) {
    case 'AT_8AM':
      return sec === 'OFF'
        ? 'General ARP opens at 8:00 AM IST (Auto refresh is Off).'
        : `General booking opens at 8:00 AM IST. Auto-refresh fires at 07:${sec} IST.`;
    case 'AT_10AM':
      return sec === 'OFF'
        ? 'AC Tatkal opens at 10:00 AM IST (Auto refresh is Off).'
        : `AC Tatkal opens at 10:00 AM IST. Auto-refresh fires at 09:${sec} IST.`;
    case 'AT_11AM':
      return sec === 'OFF'
        ? 'Sleeper Tatkal opens at 11:00 AM IST (Auto refresh is Off).'
        : `SL Tatkal opens at 11:00 AM IST. Auto-refresh fires at 10:${sec} IST.`;
    case 'MANUAL':
      return 'Manual mode: open Booking WebView and tap Auto-Fill or Availability whenever ready.';
    case 'ON_LOAD':
    default:
      return 'Availability check runs immediately on page load.';
  }
}

export const SavedFormsView: React.FC<SavedFormsViewProps> = ({
  profiles,
  activeProfileId,
  pinHash,
  isLocked,
  onSelectProfile,
  onSaveProfiles,
  onSetPinLock,
  onUnlock,
  onLockNow,
  onToast,
}) => {
  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles[0] || DEFAULT_PROFILES[0];

  const [draft, setDraft] = useState<BookingFormProfile>(activeProfile);
  const [mode, setMode] = useState<'form' | 'json'>('form');
  const [rawJson, setRawJson] = useState<string>(() => JSON.stringify(activeProfile, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [unlockPinInput, setUnlockPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [newPinInput, setNewPinInput] = useState('');
  const [aesCipherPreview, setAesCipherPreview] = useState('');

  useEffect(() => {
    setDraft(activeProfile);
    setRawJson(JSON.stringify(activeProfile, null, 2));
    setJsonError(null);
  }, [activeProfile]);

  useEffect(() => {
    let cancelled = false;
    computeAesPreview(JSON.stringify(draft)).then((preview) => {
      if (!cancelled) setAesCipherPreview(preview);
    });
    return () => {
      cancelled = true;
    };
  }, [draft]);

  const syncDraft = (next: BookingFormProfile) => {
    setDraft(next);
    setRawJson(JSON.stringify(next, null, 2));
  };

  const handleField = <K extends keyof BookingFormProfile>(
    field: K,
    value: BookingFormProfile[K]
  ) => {
    syncDraft({ ...draft, [field]: value });
  };

  const handleSwapStations = () => {
    syncDraft({
      ...draft,
      srcStation: draft.dstStation,
      dstStation: draft.srcStation,
    });
  };

  const handlePassengerChange = (
    index: number,
    field: keyof PassengerConfig,
    value: string | number | boolean
  ) => {
    const nextPassengers = draft.passengers.map((p, idx) =>
      idx === index ? { ...p, [field]: value } : p
    );
    syncDraft({ ...draft, passengers: nextPassengers });
  };

  const handleAddPassenger = () => {
    if (draft.passengers.length >= 6) {
      onToast('IRCTC allows up to 6 adult passengers per PNR.');
      return;
    }
    syncDraft({
      ...draft,
      passengers: [
        ...draft.passengers,
        {
          name: 'New Passenger',
          age: 28,
          optBerth: true,
          gender: 'M',
          berth: 'LB',
          meal: 'V',
          concession: 'NO',
          bedRoll: false,
          nationality: 'India',
        },
      ],
    });
  };

  const handleRemovePassenger = (index: number) => {
    if (draft.passengers.length <= 1) return;
    syncDraft({
      ...draft,
      passengers: draft.passengers.filter((_, idx) => idx !== index),
    });
  };

  const childrenList = draft.children || [];

  const handleChildChange = (index: number, field: keyof ChildConfig, value: string | number) => {
    const nextChildren = childrenList.map((c, idx) =>
      idx === index ? { ...c, [field]: value } : c
    );
    syncDraft({ ...draft, children: nextChildren });
  };

  const handleAddChild = () => {
    if (childrenList.length >= 2) {
      onToast('IRCTC allows up to 2 child passengers (below 5 years) per ticket.');
      return;
    }
    syncDraft({
      ...draft,
      children: [...childrenList, { name: 'Child Passenger', age: 3, gender: 'M' }],
    });
  };

  const handleRemoveChild = (index: number) => {
    syncDraft({
      ...draft,
      children: childrenList.filter((_, idx) => idx !== index),
    });
  };

  const handleSaveForm = () => {
    let profileToSave = draft;
    if (mode === 'json') {
      try {
        const parsed = JSON.parse(rawJson) as BookingFormProfile;
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.passengers)) {
          setJsonError('Form JSON must include a passengers array.');
          return;
        }
        profileToSave = parsed;
        setJsonError(null);
      } catch (err) {
        setJsonError(err instanceof Error ? err.message : 'Invalid JSON syntax.');
        return;
      }
    }

    const nextProfiles = profiles.map((p) => (p.id === profileToSave.id ? profileToSave : p));
    onSaveProfiles(nextProfiles, profileToSave.id);
    onToast(`Saved "${profileToSave.formName}" (AES-256-GCM encrypted).`);
  };

  const handleCreateProfile = () => {
    const newId = `profile_${Date.now()}`;
    const newProfile: BookingFormProfile = {
      ...draft,
      id: newId,
      formName: `${draft.formName} (Copy)`,
    };
    const nextProfiles = [...profiles, newProfile];
    onSaveProfiles(nextProfiles, newId);
    onToast('Created new saved Tatkal booking form.');
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) {
      onToast('At least one booking form must remain.');
      return;
    }
    const remaining = profiles.filter((p) => p.id !== id);
    onSaveProfiles(remaining, remaining[0].id);
    onToast('Deleted booking form.');
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onUnlock(unlockPinInput);
    if (ok) {
      setUnlockPinInput('');
      setPinError(null);
    } else {
      setPinError('Incorrect PIN. Please try again.');
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none';
  const selectClass =
    'mt-1.5 w-full rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none';

  if (isLocked && pinHash) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-violet-900/60 bg-[#141422] p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-950/80 text-violet-300">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="mt-4 font-display text-lg font-semibold text-white">
          Saved Forms Locked
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Enter your Form Lock PIN to decrypt passenger profiles, credentials, and UPI IDs.
        </p>

        <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-3">
          <input
            type="password"
            inputMode="numeric"
            value={unlockPinInput}
            onChange={(e) => setUnlockPinInput(e.target.value)}
            placeholder="Enter Form Lock PIN"
            className="w-full rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-4 py-2.5 text-center font-mono text-sm tracking-widest text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
          />
          {pinError && <p className="text-xs font-medium text-rose-400">{pinError}</p>}
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-violet-500"
          >
            <Unlock className="h-3.5 w-3.5" />
            Unlock Saved Forms
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
      {/* Left Sidebar: Saved Forms List + PIN Lock */}
      <aside className="space-y-6">
        <div className="rounded-xl border border-violet-900/50 bg-[#141422] p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-white">
              Saved Booking Forms
            </h2>
            <button
              type="button"
              onClick={handleCreateProfile}
              className="inline-flex items-center gap-1 rounded-md border border-violet-800/60 bg-[#1E1E2E] px-2 py-1 text-[11px] font-medium text-slate-200 hover:border-violet-500/60 hover:text-white whitespace-nowrap"
            >
              <CopyPlus className="h-3 w-3" />
              New
            </button>
          </div>

          <div className="mt-3 space-y-1.5">
            {profiles.map((profile) => {
              const isActive = profile.id === activeProfile.id;
              return (
                <div
                  key={profile.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-colors ${
                    isActive
                      ? 'border-violet-600/60 bg-violet-950/60 text-violet-200'
                      : 'border-transparent text-slate-300 hover:bg-[#1E1E2E]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProfile(profile.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="truncate text-xs font-semibold">{profile.formName}</div>
                    <div className="truncate font-mono text-[11px] text-slate-400">
                      {profile.trainNumber || 'Any'} · {profile.quota} · {profile.travelClass} ·{' '}
                      {profile.passengers.length} pax
                    </div>
                  </button>
                  {profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteProfile(profile.id)}
                      className="rounded p-1 text-slate-500 hover:text-rose-400"
                      aria-label={`Delete ${profile.formName}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Lock PIN & AES-256 Security */}
        <div className="rounded-xl border border-violet-900/50 bg-[#141422] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <h2 className="font-display text-sm font-semibold text-white">
              AES-256 &amp; Form Lock
            </h2>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-400">
            Android Keystore encrypts credentials, passengers, children, and UPI IDs with AES-256-GCM.
          </p>

          <div className="rounded-lg border border-violet-900/50 bg-[#0B0B14] p-2.5">
            <div className="text-[10px] font-medium text-slate-400">AES-256-GCM Ciphertext Preview</div>
            <div className="mt-1 break-all font-mono text-[10px] text-violet-300">
              {aesCipherPreview || 'Encrypting...'}
            </div>
          </div>

          <div className="space-y-2 border-t border-violet-950/80 pt-3">
            <label className="block text-[11px] font-medium text-slate-300">
              {pinHash ? 'Update or Clear Form Lock PIN' : 'Enable Form Lock PIN (4+ digits)'}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                value={newPinInput}
                onChange={(e) => setNewPinInput(e.target.value)}
                placeholder="4-6 digit PIN"
                className="w-full rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-3 py-1.5 font-mono text-xs text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (newPinInput.trim().length < 4) {
                    onToast('PIN must be at least 4 digits.');
                    return;
                  }
                  onSetPinLock(newPinInput.trim());
                  setNewPinInput('');
                  onToast('Form Lock PIN enabled.');
                }}
                className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-500 whitespace-nowrap shrink-0"
              >
                Set PIN
              </button>
            </div>

            {pinHash && (
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onLockNow}
                  className="flex-1 rounded-lg border border-violet-800/60 bg-[#1E1E2E] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-violet-500"
                >
                  Lock Now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetPinLock(null);
                    onToast('Form Lock PIN disabled.');
                  }}
                  className="flex-1 rounded-lg border border-rose-900/60 bg-rose-950/30 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-950/50"
                >
                  Disable PIN
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Booking Form Editor */}
      <section className="rounded-xl border border-violet-900/50 bg-[#141422] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-violet-950/80 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              {draft.formName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Synced with dark-theme Android form, Save from Website, and Rail Connect Accessibility.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-violet-900/50 bg-[#0B0B14] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('form');
                setJsonError(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'form'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Simple Form
            </button>
            <button
              type="button"
              onClick={() => {
                setRawJson(JSON.stringify(draft, null, 2));
                setMode('json');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'json'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Raw JSON
            </button>
          </div>
        </div>

        {mode === 'form' ? (
          <div className="mt-6 space-y-6">
            {/* IRCTC Credentials Section */}
            <div className="rounded-lg border border-violet-900/40 bg-[#0B0B14]/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                  IRCTC Login Details
                </h3>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.loginManually)}
                    onChange={(e) => handleField('loginManually', e.target.checked)}
                    className="h-4 w-4 rounded border-violet-800 bg-[#1E1E2E] text-violet-600"
                  />
                  Login manually (skip auto-fill)
                </label>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Form Label</label>
                  <input
                    type="text"
                    value={draft.formName}
                    onChange={(e) => handleField('formName', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Username</label>
                  <input
                    type="text"
                    value={draft.username}
                    onChange={(e) => handleField('username', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Password</label>
                  <input
                    type="text"
                    value={draft.password}
                    onChange={(e) => handleField('password', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Security Answer</label>
                  <input
                    type="text"
                    value={draft.securityAnswer}
                    onChange={(e) => handleField('securityAnswer', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Journey & Timing Section */}
            <div className="rounded-lg border border-violet-900/40 bg-[#0B0B14]/70 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                  Journey &amp; Availability Timing
                </h3>
                <button
                  type="button"
                  onClick={handleSwapStations}
                  className="inline-flex items-center gap-1.5 rounded-md border border-violet-800/60 bg-[#1E1E2E] px-2.5 py-1 text-[11px] font-medium text-violet-200 hover:border-violet-500"
                >
                  <ArrowUpDown className="h-3 w-3" />
                  Swap From / To
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300">From Station</label>
                  <input
                    type="text"
                    value={draft.srcStation}
                    onChange={(e) => handleField('srcStation', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">To Station</label>
                  <input
                    type="text"
                    value={draft.dstStation}
                    onChange={(e) => handleField('dstStation', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Journey Date</label>
                  <input
                    type="date"
                    value={draft.journeyDate}
                    onChange={(e) => handleField('journeyDate', e.target.value)}
                    className={inputClass}
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {[
                      { label: 'Today', offset: 0 },
                      { label: 'Tomorrow (Tatkal)', offset: 1 },
                      { label: '+2 Days', offset: 2 },
                    ].map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => {
                          const d = new Date(Date.now() + chip.offset * 86400_000);
                          const iso = d.toISOString().slice(0, 10);
                          handleField('journeyDate', iso);
                        }}
                        className="rounded border border-violet-500/40 bg-violet-950/40 px-2 py-0.5 text-[11px] font-medium text-violet-200 hover:bg-violet-900/50"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Boarding Stn (Optional)</label>
                  <input
                    type="text"
                    value={draft.boardingStation || ''}
                    onChange={(e) => handleField('boardingStation', e.target.value)}
                    placeholder="Same as From Station"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Train No</label>
                  <input
                    type="text"
                    value={draft.trainNumber}
                    onChange={(e) => handleField('trainNumber', e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Class</label>
                  <select
                    value={draft.travelClass}
                    onChange={(e) => handleField('travelClass', e.target.value)}
                    className={selectClass}
                  >
                    <option value="2S">2S - Second Sitting</option>
                    <option value="SL">SL - Sleeper</option>
                    <option value="3E">3E - AC 3 Economy</option>
                    <option value="3A">3A - AC 3 Tier</option>
                    <option value="2A">2A - AC 2 Tier</option>
                    <option value="1A">1A - First AC</option>
                    <option value="CC">CC - AC Chair Car</option>
                    <option value="EC">EC - Exec. Chair Car</option>
                    <option value="EA">EA - Anubhuti Class</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Backup Class (Fallback)</label>
                  <select
                    value={draft.backupClass || ''}
                    onChange={(e) => handleField('backupClass', e.target.value)}
                    className={selectClass}
                  >
                    <option value="">None (No Fallback)</option>
                    <option value="2S">2S - Second Sitting</option>
                    <option value="SL">SL - Sleeper</option>
                    <option value="3E">3E - AC 3 Economy</option>
                    <option value="3A">3A - AC 3 Tier</option>
                    <option value="2A">2A - AC 2 Tier</option>
                    <option value="1A">1A - First AC</option>
                    <option value="CC">CC - AC Chair Car</option>
                    <option value="EC">EC - Exec. Chair Car</option>
                    <option value="EA">EA - Anubhuti Class</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Quota</label>
                  <select
                    value={draft.quota}
                    onChange={(e) => handleField('quota', e.target.value)}
                    className={selectClass}
                  >
                    <option value="GN">GN - General</option>
                    <option value="TQ">TQ - Tatkal</option>
                    <option value="PT">PT - Premium Tatkal</option>
                    <option value="HP">HP - Divyangjan</option>
                    <option value="DP">DP - Duty Pass</option>
                    <option value="LD">LD - Ladies</option>
                    <option value="SS">SS - Senior Citizen</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Auto-Refresh Time</label>
                  <select
                    value={draft.autoRefreshSecond || '59:57'}
                    onChange={(e) => handleField('autoRefreshSecond', e.target.value)}
                    className={selectClass}
                  >
                    <option value="59:55">59:55</option>
                    <option value="59:56">59:56</option>
                    <option value="59:57">59:57 (Recommended)</option>
                    <option value="59:58">59:58</option>
                    <option value="59:59">59:59</option>
                    <option value="OFF">Off</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Click Availability Trigger Mode
                  </label>
                  <select
                    value={draft.availabilityMode || 'AT_10AM'}
                    onChange={(e) =>
                      handleField('availabilityMode', e.target.value as AvailabilityMode)
                    }
                    className={selectClass}
                  >
                    <option value="AT_8AM">At 8:00 AM (General ARP)</option>
                    <option value="AT_10AM">At 10:00 AM (AC Tatkal)</option>
                    <option value="AT_11AM">At 11:00 AM (SL Tatkal)</option>
                    <option value="ON_LOAD">On Page Load (Instant)</option>
                    <option value="MANUAL">Manual Only</option>
                  </select>
                </div>

                <div className="flex flex-col justify-end gap-2">
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.windowReminder !== false}
                      onChange={(e) => handleField('windowReminder', e.target.checked)}
                      className="rounded border-violet-500 bg-[#141428] text-violet-500"
                    />
                    <span>Pre-Login Reminder Alert (3 min before window)</span>
                  </label>
                  <div className="flex w-full items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-xs text-amber-300">
                    <Clock className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>{getTimingHint(draft.availabilityMode, draft.autoRefreshSecond)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment & Preferences */}
            <div className="rounded-lg border border-violet-900/40 bg-[#0B0B14]/70 p-4 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                Payment &amp; Booking Rules
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Payment Mode / App</label>
                  <select
                    value={draft.paymentMode === 'IRCTC_EWALLET' ? 'IRCTC_EWALLET' : draft.upiApp}
                    onChange={(e) => {
                      const val = e.target.value;
                      syncDraft({
                        ...draft,
                        upiApp: val,
                        paymentMode: val === 'IRCTC_EWALLET' ? 'IRCTC_EWALLET' : 'UPI',
                      });
                    }}
                    className={selectClass}
                  >
                    <option value="BHIM_UPI">BHIM / Direct UPI VPA</option>
                    <option value="GPAY">Google Pay (GPay)</option>
                    <option value="PHONEPE">PhonePe</option>
                    <option value="PAYTM">Paytm</option>
                    <option value="IRCTC_EWALLET">IRCTC eWallet / R-Wallet</option>
                  </select>
                </div>
                {draft.upiApp === 'IRCTC_EWALLET' || draft.paymentMode === 'IRCTC_EWALLET' ? (
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      eWallet / R-Wallet PIN
                    </label>
                    <input
                      type="password"
                      value={draft.walletPin || ''}
                      onChange={(e) => handleField('walletPin', e.target.value)}
                      placeholder="Transaction Password (Optional)"
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-slate-300">UPI VPA ID</label>
                    <input
                      type="text"
                      value={draft.upiVpa}
                      onChange={(e) => handleField('upiVpa', e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-slate-300">Optional GSTIN</label>
                  <input
                    type="text"
                    value={draft.gstin}
                    onChange={(e) => handleField('gstin', e.target.value)}
                    placeholder="27AAACR5055K1Z7"
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 text-xs text-slate-300">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={draft.autoUpgrade}
                    onChange={(e) => handleField('autoUpgrade', e.target.checked)}
                    className="h-4 w-4 rounded border-violet-800 bg-[#1E1E2E] text-violet-600"
                  />
                  Consider for Auto Upgradation
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={draft.bookOnlyConfirm}
                    onChange={(e) => handleField('bookOnlyConfirm', e.target.checked)}
                    className="h-4 w-4 rounded border-violet-800 bg-[#1E1E2E] text-violet-600"
                  />
                  Book only if confirm berths are allotted
                </label>
              </div>
            </div>

            {/* Adult Passengers Array */}
            <div className="border-t border-violet-950/80 pt-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm font-semibold text-white">
                    Passenger Details ({draft.passengers.length}/6)
                  </h3>
                  <p className="text-xs text-slate-400">
                    autofill.js expands rows automatically and fills Opt Berth, Nationality, Berth, and Meal.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddPassenger}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-violet-700/60 bg-violet-950/50 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-900/50 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Passenger
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {draft.passengers.map((psgn, index) => (
                  <div
                    key={index}
                    className="space-y-3 rounded-lg border border-violet-900/50 bg-[#0B0B14] p-4"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-4">
                        <label className="block text-[11px] font-medium text-slate-400">Name</label>
                        <input
                          type="text"
                          value={psgn.name}
                          onChange={(e) => handlePassengerChange(index, 'name', e.target.value)}
                          className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-3 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-medium text-slate-400">Age</label>
                        <input
                          type="number"
                          value={psgn.age}
                          onChange={(e) =>
                            handlePassengerChange(index, 'age', parseInt(e.target.value || '0', 10))
                          }
                          className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-3 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-medium text-slate-400">Gender</label>
                        <select
                          value={psgn.gender}
                          onChange={(e) => handlePassengerChange(index, 'gender', e.target.value)}
                          className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-2.5 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                        >
                          <option value="M">Male</option>
                          <option value="F">Female</option>
                          <option value="T">Trans</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-medium text-slate-400">Berth</label>
                        <select
                          value={psgn.berth}
                          onChange={(e) => handlePassengerChange(index, 'berth', e.target.value)}
                          className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-2.5 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                        >
                          <option value="NP">No Choice</option>
                          <option value="LB">Lower (LB)</option>
                          <option value="MB">Middle (MB)</option>
                          <option value="UB">Upper (UB)</option>
                          <option value="SL">Side Lower (SL)</option>
                          <option value="SU">Side Upper (SU)</option>
                        </select>
                      </div>
                      <div className="sm:col-span-1">
                        <label className="block text-[11px] font-medium text-slate-400">Meal</label>
                        <select
                          value={psgn.meal || 'V'}
                          onChange={(e) => handlePassengerChange(index, 'meal', e.target.value)}
                          className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-1.5 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                        >
                          <option value="V">Veg</option>
                          <option value="N">Non-Veg</option>
                          <option value="D">None</option>
                        </select>
                      </div>
                      <div className="flex items-end justify-end sm:col-span-1">
                        <button
                          type="button"
                          onClick={() => handleRemovePassenger(index)}
                          disabled={draft.passengers.length <= 1}
                          className="rounded-md p-2 text-slate-500 transition-colors hover:bg-rose-950/50 hover:text-rose-400 disabled:opacity-40"
                          aria-label={`Remove passenger ${index + 1}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 border-t border-violet-950/70 pt-3 sm:grid-cols-4">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400">Nationality</label>
                        <input
                          type="text"
                          value={psgn.nationality || 'India'}
                          onChange={(e) =>
                            handlePassengerChange(index, 'nationality', e.target.value)
                          }
                          className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-2.5 py-1 text-xs text-white focus:border-violet-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400">Concession</label>
                        <select
                          value={psgn.concession || 'NO'}
                          onChange={(e) =>
                            handlePassengerChange(index, 'concession', e.target.value)
                          }
                          className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-2.5 py-1 text-xs text-white focus:border-violet-500 focus:outline-none"
                        >
                          <option value="NO">None</option>
                          <option value="SR_CITIZEN">Senior Citizen</option>
                          <option value="HP">Divyangjan</option>
                        </select>
                      </div>
                      <label className="flex items-end gap-2 pb-1 text-xs text-slate-300">
                        <input
                          type="checkbox"
                          checked={psgn.optBerth ?? true}
                          onChange={(e) =>
                            handlePassengerChange(index, 'optBerth', e.target.checked)
                          }
                          className="h-3.5 w-3.5 rounded border-violet-800 bg-[#1E1E2E] text-violet-600"
                        />
                        Opt Berth
                      </label>
                      <label className="flex items-end gap-2 pb-1 text-xs text-slate-300">
                        <input
                          type="checkbox"
                          checked={Boolean(psgn.bedRoll)}
                          onChange={(e) =>
                            handlePassengerChange(index, 'bedRoll', e.target.checked)
                          }
                          className="h-3.5 w-3.5 rounded border-violet-800 bg-[#1E1E2E] text-violet-600"
                        />
                        Bed Roll (Garib Rath)
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Child Details Array */}
            <div className="border-t border-violet-950/80 pt-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Baby className="h-4 w-4 text-violet-400" />
                  <div>
                    <h3 className="font-display text-sm font-semibold text-white">
                      Child Details ({childrenList.length}/2)
                    </h3>
                    <p className="text-xs text-slate-400">
                      Optional infant/child travelers under 5 years without berth.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddChild}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-violet-700/60 bg-violet-950/50 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-900/50 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Child
                </button>
              </div>

              {childrenList.length > 0 && (
                <div className="mt-3 space-y-2.5">
                  {childrenList.map((child, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-3 rounded-lg border border-violet-900/50 bg-[#0B0B14] p-3.5 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-5">
                        <label className="block text-[11px] font-medium text-slate-400">
                          Child Name
                        </label>
                        <input
                          type="text"
                          value={child.name}
                          onChange={(e) => handleChildChange(idx, 'name', e.target.value)}
                          className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-3 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-medium text-slate-400">
                          Age (0-4 yrs)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={4}
                          value={child.age}
                          onChange={(e) =>
                            handleChildChange(idx, 'age', parseInt(e.target.value || '0', 10))
                          }
                          className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-3 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-medium text-slate-400">Gender</label>
                        <select
                          value={child.gender}
                          onChange={(e) => handleChildChange(idx, 'gender', e.target.value)}
                          className="mt-1 w-full rounded-md border border-violet-900/60 bg-[#1E1E2E] px-2.5 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                        >
                          <option value="M">Male</option>
                          <option value="F">Female</option>
                          <option value="T">Trans</option>
                        </select>
                      </div>
                      <div className="flex items-end justify-end sm:col-span-1">
                        <button
                          type="button"
                          onClick={() => handleRemoveChild(idx)}
                          className="rounded-md p-2 text-slate-500 hover:bg-rose-950/50 hover:text-rose-400"
                          aria-label={`Remove child ${idx + 1}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-6">
            <textarea
              value={rawJson}
              onChange={(e) => {
                setRawJson(e.target.value);
                if (jsonError) setJsonError(null);
              }}
              rows={20}
              spellCheck={false}
              className="w-full rounded-lg border border-violet-900/50 bg-[#0B0B14] p-4 font-mono text-xs leading-relaxed text-slate-100 focus:border-violet-500 focus:outline-none"
            />
            {jsonError && <p className="mt-2 text-xs font-medium text-rose-400">{jsonError}</p>}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-violet-950/80 pt-4">
          <button
            type="button"
            onClick={() => {
              onSaveProfiles(DEFAULT_PROFILES, DEFAULT_PROFILES[0].id);
              onToast('Restored default booking forms.');
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-violet-800/60 bg-[#1E1E2E] px-4 py-2 text-xs font-medium text-slate-200 hover:border-violet-500 hover:text-white whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All Forms
          </button>

          <button
            type="button"
            onClick={handleSaveForm}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2 text-xs font-medium text-white hover:bg-violet-500 whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" />
            Save Encrypted Form
          </button>
        </div>
      </section>
    </div>
  );
};
