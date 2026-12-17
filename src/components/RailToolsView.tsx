import React, { useEffect, useState } from 'react';
import { Accessibility, Clock, ExternalLink, Search, Train } from 'lucide-react';
import { BookingFormProfile } from '../data/androidFiles';

interface RailToolsViewProps {
  activeProfile: BookingFormProfile;
  onLaunchInSimulator: () => void;
}

interface CountdownParts {
  istFormatted: string;
  genRemaining: string;
  acRemaining: string;
  slRemaining: string;
  genOpenNow: boolean;
  acOpenNow: boolean;
  slOpenNow: boolean;
}

function computeIstCountdown(): CountdownParts {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const istNow = new Date(utcMs + 5.5 * 3600 * 1000);

  const pad = (n: number) => String(n).padStart(2, '0');
  const istFormatted = `${pad(istNow.getHours())}:${pad(istNow.getMinutes())}:${pad(istNow.getSeconds())} IST`;

  const formatDiff = (targetHour: number) => {
    const target = new Date(istNow);
    target.setHours(targetHour, 0, 0, 0);
    if (istNow.getTime() >= target.getTime()) {
      target.setDate(target.getDate() + 1);
    }
    const diffSec = Math.max(0, Math.floor((target.getTime() - istNow.getTime()) / 1000));
    const hrs = Math.floor(diffSec / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    return `${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
  };

  return {
    istFormatted,
    genRemaining: formatDiff(8),
    acRemaining: formatDiff(10),
    slRemaining: formatDiff(11),
    genOpenNow: istNow.getHours() === 8 && istNow.getMinutes() < 30,
    acOpenNow: istNow.getHours() === 10 && istNow.getMinutes() < 30,
    slOpenNow: istNow.getHours() === 11 && istNow.getMinutes() < 30,
  };
}

const OFFICIAL_PORTALS = [
  {
    title: 'IRCTC eTicket Train Search (Primary Portal)',
    description: 'Launches the active IRCTC eTicket portal with Auto-Scan, Auto-Fill, and Save from Website.',
    url: 'https://www.irctc.co.in/eticket/train-search',
  },
  {
    title: 'PNR Status Enquiry',
    description: 'Opens official Indian Railways PNR status check inside the APK WebView.',
    url: 'https://www.indianrail.gov.in/enquiry/PNR/PnrEnquiry.html',
  },
  {
    title: 'Live Train Running Status (NTES)',
    description: 'Opens National Train Enquiry System for live train tracking and platform info.',
    url: 'https://enquiry.indianrail.gov.in/mntes/',
  },
  {
    title: 'Seat Availability & Fare Enquiry',
    description: 'Checks class-wise Tatkal & General availability between origin and destination.',
    url: 'https://www.indianrail.gov.in/enquiry/SEAT/SeatAvailability.html',
  },
];

export const RailToolsView: React.FC<RailToolsViewProps> = ({
  activeProfile,
  onLaunchInSimulator,
}) => {
  const [countdown, setCountdown] = useState<CountdownParts>(computeIstCountdown);

  useEffect(() => {
    const timer = setInterval(() => setCountdown(computeIstCountdown()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-6">
      {/* Live IST All-in-One Booking Countdown */}
      <section className="rounded-xl border border-violet-800/60 bg-[#141422] p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-violet-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                All-in-One IST General &amp; Tatkal Booking Timer
              </h2>
              <p className="text-xs text-slate-400">
                Current Indian Standard Time:{' '}
                <span className="font-mono tabular-nums text-violet-300">{countdown.istFormatted}</span>
                {' · '}Auto-refresh fires at {activeProfile.autoRefreshSecond || '59:57'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLaunchInSimulator}
            className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0"
          >
            Open Website Cockpit
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-violet-900/50 bg-[#0B0B14] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>General ARP · 8:00 AM IST</span>
              {countdown.genOpenNow && <span className="font-semibold text-emerald-400">Window Active</span>}
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
              {countdown.genRemaining}
            </div>
          </div>

          <div className="rounded-lg border border-violet-900/50 bg-[#0B0B14] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>AC Tatkal (3A/2A/1A/EC) · 10:00 AM IST</span>
              {countdown.acOpenNow && <span className="font-semibold text-emerald-400">Window Active</span>}
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
              {countdown.acRemaining}
            </div>
          </div>

          <div className="rounded-lg border border-violet-900/50 bg-[#0B0B14] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>SL / Non-AC Tatkal · 11:00 AM IST</span>
              {countdown.slOpenNow && <span className="font-semibold text-emerald-400">Window Active</span>}
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
              {countdown.slRemaining}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Official Railway Utility Portals */}
        <section className="rounded-xl border border-violet-900/50 bg-[#141422] p-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-violet-400" />
            <h3 className="font-display text-base font-semibold text-white">
              Official Railway Utilities
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            In the Android APK, Website &amp; Beta Web tabs launch the new IRCTC eTicket portal directly inside the booking WebView.
          </p>

          <div className="mt-4 divide-y divide-violet-950/80">
            {OFFICIAL_PORTALS.map((portal) => (
              <div key={portal.url} className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-100">{portal.title}</div>
                  <p className="mt-0.5 text-xs text-slate-400">{portal.description}</p>
                </div>
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-violet-800/60 bg-[#1E1E2E] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-violet-500/60 hover:text-white whitespace-nowrap shrink-0"
                >
                  Open
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* IRCTC Rail Connect Accessibility Service Inspector */}
        <section className="rounded-xl border border-violet-900/50 bg-[#141422] p-6">
          <div className="flex items-center gap-2">
            <Accessibility className="h-4 w-4 text-emerald-400" />
            <h3 className="font-display text-base font-semibold text-white">
              IRCTC Rail Connect Accessibility Helper
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Target Package: <span className="font-mono text-violet-300">cris.org.in.prs.ima</span> · Implemented in{' '}
            <span className="font-mono text-slate-200">TatkalAccessibilityService.kt</span>
          </p>

          <div className="mt-4 rounded-lg border border-violet-900/50 bg-[#0B0B14] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Train className="h-3.5 w-3.5 text-violet-400" />
              Active Encrypted Profile Ready for App Injection
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between border-b border-violet-950/80 pb-1.5">
                <span className="text-slate-400">Form Name</span>
                <span className="font-medium text-white">{activeProfile.formName}</span>
              </div>
              <div className="flex justify-between border-b border-violet-950/80 pb-1.5">
                <span className="text-slate-400">Route &amp; Train</span>
                <span className="font-mono text-slate-100">
                  {activeProfile.trainNumber || 'Any'} · {activeProfile.srcStation} → {activeProfile.dstStation}
                </span>
              </div>
              <div className="flex justify-between border-b border-violet-950/80 pb-1.5">
                <span className="text-slate-400">Username</span>
                <span className="font-mono text-slate-100">{activeProfile.username}</span>
              </div>
              <div className="flex justify-between border-b border-violet-950/80 pb-1.5">
                <span className="text-slate-400">Passengers + Children</span>
                <span className="font-mono tabular-nums text-slate-100">
                  {activeProfile.passengers.length} Adult(s) · {activeProfile.children?.length || 0} Child(ren)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">UPI / VPA Node</span>
                <span className="font-mono text-slate-100">{activeProfile.upiVpa}</span>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            In the Android APK, switching to the <strong className="text-slate-200">RAILCONNECT</strong> tab lets you enable the Accessibility Service and launch the official IRCTC Rail Connect app with your active AES-256 profile loaded.
          </p>
        </section>
      </div>
    </div>
  );
};
