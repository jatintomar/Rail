import React, { useEffect, useState } from 'react';
import { CopyPlus, Lock, Plus, RotateCcw, Save, ShieldCheck, Trash2, Unlock } from 'lucide-react';
import {
  BookingFormProfile,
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

  const handlePassengerChange = (
    index: number,
    field: keyof PassengerConfig,
    value: string | number
  ) => {
    const nextPassengers = draft.passengers.map((p, idx) =>
      idx === index ? { ...p, [field]: value } : p
    );
    syncDraft({ ...draft, passengers: nextPassengers });
  };

  const handleAddPassenger = () => {
    if (draft.passengers.length >= 6) {
      onToast('IRCTC allows up to 6 passengers per PNR.');
      return;
    }
    syncDraft({
      ...draft,
      passengers: [
        ...draft.passengers,
        { name: 'New Passenger', age: 28, gender: 'M', berth: 'SL', meal: 'V' },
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

  if (isLocked && pinHash) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
          Saved Forms Locked
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Enter your Form Lock PIN to decrypt passenger profiles, credentials, and UPI IDs.
        </p>

        <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-3">
          <input
            type="password"
            inputMode="numeric"
            value={unlockPinInput}
            onChange={(e) => setUnlockPinInput(e.target.value)}
            placeholder="Enter Form Lock PIN"
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-center font-mono text-sm tracking-widest text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          {pinError && <p className="text-xs font-medium text-red-600">{pinError}</p>}
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-blue-700"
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
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Saved Booking Forms
            </h2>
            <button
              type="button"
              onClick={handleCreateProfile}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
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
                  className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 transition-colors ${
                    isActive ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProfile(profile.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="truncate text-xs font-semibold">{profile.formName}</div>
                    <div className="truncate font-mono text-[11px] text-slate-500">
                      {profile.trainNumber || 'Any'} · {profile.quota} · {profile.travelClass} · {profile.passengers.length} pax
                    </div>
                  </button>
                  {profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteProfile(profile.id)}
                      className="rounded p-1 text-slate-400 hover:text-red-600"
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
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <h2 className="font-display text-sm font-semibold text-slate-900">
              AES-256 &amp; Form Lock
            </h2>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500">
            Android Keystore encrypts credentials, passengers, and UPI IDs with AES-256-GCM.
          </p>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
            <div className="text-[10px] font-medium text-slate-500">AES-256-GCM Ciphertext Preview</div>
            <div className="mt-1 break-all font-mono text-[10px] text-slate-700">
              {aesCipherPreview || 'Encrypting...'}
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <label className="block text-[11px] font-medium text-slate-700">
              {pinHash ? 'Update or Clear Form Lock PIN' : 'Enable Form Lock PIN (4+ digits)'}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                value={newPinInput}
                onChange={(e) => setNewPinInput(e.target.value)}
                placeholder="4-6 digit PIN"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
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
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Set PIN
              </button>
            </div>

            {pinHash && (
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onLockNow}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Lock Now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetPinLock(null);
                    onToast('Form Lock PIN disabled.');
                  }}
                  className="flex-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  Disable PIN
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Booking Form Editor */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {draft.formName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Active form injected into WebView autofill.js and IRCTC Rail Connect Accessibility Service.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('form');
                setJsonError(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'form'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Structured Form
            </button>
            <button
              type="button"
              onClick={() => {
                setRawJson(JSON.stringify(draft, null, 2));
                setMode('json');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'json'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Raw JSON
            </button>
          </div>
        </div>

        {mode === 'form' ? (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-xs font-medium text-slate-700">Form Name</label>
                <input
                  type="text"
                  value={draft.formName}
                  onChange={(e) => handleField('formName', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">IRCTC Username</label>
                <input
                  type="text"
                  value={draft.username}
                  onChange={(e) => handleField('username', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">IRCTC Password</label>
                <input
                  type="text"
                  value={draft.password}
                  onChange={(e) => handleField('password', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Security Question Answer</label>
                <input
                  type="text"
                  value={draft.securityAnswer}
                  onChange={(e) => handleField('securityAnswer', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Origin Station</label>
                <input
                  type="text"
                  value={draft.srcStation}
                  onChange={(e) => handleField('srcStation', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Destination Station</label>
                <input
                  type="text"
                  value={draft.dstStation}
                  onChange={(e) => handleField('dstStation', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Train Number</label>
                <input
                  type="text"
                  value={draft.trainNumber}
                  onChange={(e) => handleField('trainNumber', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Journey Date</label>
                <input
                  type="date"
                  value={draft.journeyDate}
                  onChange={(e) => handleField('journeyDate', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Quota</label>
                <select
                  value={draft.quota}
                  onChange={(e) => handleField('quota', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="TQ">Tatkal (TQ)</option>
                  <option value="PT">Premium Tatkal (PT)</option>
                  <option value="GN">General (GN)</option>
                  <option value="LD">Ladies (LD)</option>
                  <option value="SS">Lower Berth / Sr. Citizen (SS)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Travel Class</label>
                <select
                  value={draft.travelClass}
                  onChange={(e) => handleField('travelClass', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="3A">AC 3 Tier (3A)</option>
                  <option value="2A">AC 2 Tier (2A)</option>
                  <option value="1A">First AC (1A)</option>
                  <option value="3E">AC 3 Economy (3E)</option>
                  <option value="SL">Sleeper (SL)</option>
                  <option value="CC">AC Chair Car (CC)</option>
                  <option value="2S">Second Sitting (2S)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">UPI / Payment App</label>
                <select
                  value={draft.upiApp}
                  onChange={(e) => handleField('upiApp', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="BHIM_UPI">BHIM / Direct UPI VPA</option>
                  <option value="GPAY">Google Pay (GPay)</option>
                  <option value="PHONEPE">PhonePe</option>
                  <option value="PAYTM">Paytm</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">UPI VPA ID</label>
                <input
                  type="text"
                  value={draft.upiVpa}
                  onChange={(e) => handleField('upiVpa', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Optional GSTIN</label>
                <input
                  type="text"
                  value={draft.gstin}
                  onChange={(e) => handleField('gstin', e.target.value)}
                  placeholder="27AAACR5055K1Z7"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs text-slate-700">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={draft.autoUpgrade}
                  onChange={(e) => handleField('autoUpgrade', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Consider for Auto Upgradation
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={draft.bookOnlyConfirm}
                  onChange={(e) => handleField('bookOnlyConfirm', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Book only if confirm berths are allotted
              </label>
            </div>

            {/* Passengers Array */}
            <div className="border-t border-slate-200 pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Passengers ({draft.passengers.length}/6)
                  </h3>
                  <p className="text-xs text-slate-500">
                    autofill.js automatically expands passenger rows via add_psgn_btn.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddPassenger}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Passenger
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {draft.passengers.map((psgn, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-4">
                      <label className="block text-[11px] font-medium text-slate-600">Name</label>
                      <input
                        type="text"
                        value={psgn.name}
                        onChange={(e) => handlePassengerChange(index, 'name', e.target.value)}
                        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium text-slate-600">Age</label>
                      <input
                        type="number"
                        value={psgn.age}
                        onChange={(e) =>
                          handlePassengerChange(index, 'age', parseInt(e.target.value || '0', 10))
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium text-slate-600">Gender</label>
                      <select
                        value={psgn.gender}
                        onChange={(e) => handlePassengerChange(index, 'gender', e.target.value)}
                        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="M">M</option>
                        <option value="F">F</option>
                        <option value="T">T</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium text-slate-600">Berth</label>
                      <select
                        value={psgn.berth}
                        onChange={(e) => handlePassengerChange(index, 'berth', e.target.value)}
                        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="LB">LB</option>
                        <option value="MB">MB</option>
                        <option value="UB">UB</option>
                        <option value="SL">SL</option>
                        <option value="SU">SU</option>
                      </select>
                    </div>
                    <div className="sm:col-span-1">
                      <label className="block text-[11px] font-medium text-slate-600">Meal</label>
                      <select
                        value={psgn.meal || 'V'}
                        onChange={(e) => handlePassengerChange(index, 'meal', e.target.value)}
                        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-1.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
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
                        className="rounded-md p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                        aria-label={`Remove passenger ${index + 1}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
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
              className="w-full rounded-lg border border-slate-300 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            {jsonError && <p className="mt-2 text-xs font-medium text-red-600">{jsonError}</p>}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={() => {
              onSaveProfiles(DEFAULT_PROFILES, DEFAULT_PROFILES[0].id);
              onToast('Restored default booking forms.');
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All Forms
          </button>

          <button
            type="button"
            onClick={handleSaveForm}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" />
            Save Encrypted Form
          </button>
        </div>
      </section>
    </div>
  );
};
