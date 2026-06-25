import React from 'react';
import { Calendar, ShieldCheck } from 'lucide-react';
import { SystemSettings } from '../types';

interface HeaderProps {
  settings: SystemSettings;
}

export default function Header({ settings }: HeaderProps) {
  // Check if today is within registration period
  const todayStr = new Date().toISOString().split('T')[0];
  const isRegistrationOpen =
    todayStr >= settings.tanggalMulai && todayStr <= settings.tanggalSelesai;

  return (
    <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors duration-200" id="app-header">
      <div className="flex items-center gap-4">
        {/* Village Custom Logo (Sharp SVG Crest) */}
        <div className="bg-emerald-50 dark:bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-100 dark:border-emerald-800/60 shadow-sm flex items-center justify-center shrink-0">
          <svg className="w-10 h-10 text-emerald-600 dark:text-emerald-400" fill="currentColor" viewBox="0 0 24 24">
            {/* Elegant shield design representing government body */}
            <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm0 2.18l6 2.25v4.66c0 3.9-2.54 7.55-6 8.59-3.46-1.04-6-4.69-6-8.59V6.43l6-2.25z" />
            <path d="M12 7l-2 3h1.5v4H10l2 3 2-3h-1.5v-4H14l-2-3z" opacity="0.8" />
            <circle cx="12" cy="12" r="1.5" className="fill-current text-emerald-700 dark:text-emerald-300" />
          </svg>
        </div>

        <div>
          <h1 className="text-xs font-bold tracking-wider text-emerald-600 dark:text-emerald-400 uppercase">
            Pemerintah Kabupaten Bandung
          </h1>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5 font-display">
            Sistem DPT & Penjaringan Calon BPD Desa Wargaluyu
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Kecamatan Arjasari, Kabupaten Bandung • Periode Kerja 2026-2034
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Registration Window Badge */}
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 font-mono">
          <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>
            {new Date(settings.tanggalMulai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - {new Date(settings.tanggalSelesai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>

        {/* Dynamic Status Tag */}
        {isRegistrationOpen ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/60 animate-pulse">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Pendaftaran Dibuka
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-400 border border-rose-100 dark:border-rose-900/60">
            <ShieldCheck className="w-3.5 h-3.5 text-rose-600" />
            Pendaftaran Ditutup
          </span>
        )}
      </div>
    </header>
  );
}
