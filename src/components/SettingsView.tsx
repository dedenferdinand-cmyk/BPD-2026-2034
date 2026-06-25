import React, { useState } from 'react';
import {
  Settings,
  CalendarDays,
  Save,
  CheckCircle,
  Clock,
  AlertTriangle,
  Info
} from 'lucide-react';
import { SystemSettings } from '../types';

interface SettingsViewProps {
  settings: SystemSettings;
  setSettings: (data: SystemSettings) => void;
  showToast: (msg: string, type: 'success' | 'error') => void;
}

export default function SettingsView({ settings, setSettings, showToast }: SettingsViewProps) {
  const [formData, setFormData] = useState<SystemSettings>({ ...settings });

  // Handle Date Change
  const handleDateChange = (field: keyof SystemSettings, val: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: val,
    }));
  };

  // Check Current Timeline Status based on dates
  const getTimelineStatus = () => {
    const today = new Date().toISOString().split('T')[0];
    const { tanggalMulai, tanggalSelesai, tanggalVerifikasi, tanggalPenetapan } = settings;

    if (today < tanggalMulai) {
      return {
        label: 'Pendaftaran Belum Dibuka',
        color: 'bg-yellow-50 dark:bg-yellow-950/20 text-yellow-800 dark:text-yellow-400 border-yellow-200/50',
        icon: Clock,
        desc: `Pendaftaran calon anggota BPD baru akan dibuka pada tanggal ${tanggalMulai.split('-').reverse().join('/')}.`
      };
    } else if (today >= tanggalMulai && today <= tanggalSelesai) {
      return {
        label: 'Pendaftaran Sedang Berlangsung',
        color: 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 border-emerald-200/50',
        icon: CheckCircle,
        desc: `Tahap pendaftaran calon aktif dibuka s/d tanggal ${tanggalSelesai.split('-').reverse().join('/')}. Form pendaftaran baru dapat diisi.`
      };
    } else if (today > tanggalSelesai && today <= tanggalVerifikasi) {
      return {
        label: 'Pendaftaran Ditutup (Tahap Verifikasi)',
        color: 'bg-blue-50 dark:bg-blue-950/20 text-blue-800 dark:text-blue-400 border-blue-200/50',
        icon: AlertTriangle,
        desc: 'Rentang pendaftaran calon telah ditutup. Sistem kini beralih ke tahap pemeriksaan berkas fisik oleh panitia.'
      };
    } else {
      return {
        label: 'Tahap Rapat Pleno Penetapan',
        color: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800',
        icon: Info,
        desc: `Pendaftaran and verifikasi telah ditutup. Agenda rapat pleno penetapan dijadwalkan pada tanggal ${tanggalPenetapan.split('-').reverse().join('/')}.`
      };
    }
  };

  const status = getTimelineStatus();
  const StatusIcon = status.icon;

  // Save Settings
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation checks
    if (formData.tanggalMulai > formData.tanggalSelesai) {
      showToast('Pendaftaran Selesai tidak boleh mendahului Pendaftaran Mulai!', 'error');
      return;
    }
    if (formData.tanggalSelesai > formData.tanggalVerifikasi) {
      showToast('Jadwal pemeriksaan berkas harus setelah pendaftaran selesai!', 'error');
      return;
    }
    if (formData.tanggalVerifikasi > formData.tanggalPenetapan) {
      showToast('Penetapan calon harus dijadwalkan setelah verifikasi selesai!', 'error');
      return;
    }

    setSettings(formData);
    showToast('Konfigurasi tahapan jadwal berhasil disimpan!', 'success');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6" id="settings-view">
      {/* Intro Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 flex items-center gap-4">
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-2xl">
          <Settings className="w-6 h-6" />
        </div>
        <div className="space-y-0.5">
          <h3 className="font-bold text-lg text-slate-950 dark:text-white font-display">Pengaturan Jadwal & Tahapan Pemilihan</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Atur tenggat pendaftaran secara dinamis untuk mengunci tombol registrasi baru secara otomatis.</p>
        </div>
      </div>

      {/* Timeline Status Banner */}
      <div className={`p-5 rounded-2xl border flex gap-3.5 items-start transition-all duration-200 ${status.color}`}>
        <StatusIcon className="w-6 h-6 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-extrabold text-sm uppercase tracking-wide font-display">{status.label}</span>
          <p className="text-xs leading-relaxed opacity-90">{status.desc}</p>
        </div>
      </div>

      {/* Settings Form Card */}
      <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 space-y-6">
        <h4 className="font-bold text-slate-900 dark:text-white text-sm border-b border-slate-100 dark:border-slate-800 pb-2.5 uppercase tracking-wider flex items-center gap-1.5 font-display">
          <CalendarDays className="w-5 h-5 text-emerald-600" />
          KALENDER TAHAPAN PANITIA (2026-2034)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          
          {/* Pendaftaran Mulai */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide block font-sans">1. Tanggal Mulai Pendaftaran:</label>
            <input
              type="date"
              value={formData.tanggalMulai}
              onChange={(e) => handleDateChange('tanggalMulai', e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 font-sans transition-all"
              required
            />
            <p className="text-[10px] text-slate-400 leading-normal">Membuka lembar formulir registrasi calon anggota baru BPD.</p>
          </div>

          {/* Pendaftaran Selesai */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wide block font-sans">2. Tanggal Penutupan Pendaftaran:</label>
            <input
              type="date"
              value={formData.tanggalSelesai}
              onChange={(e) => handleDateChange('tanggalSelesai', e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 font-sans transition-all"
              required
            />
            <p className="text-[10px] text-slate-400 leading-normal">Batas akhir masuk berkas pendaftaran calon di desa.</p>
          </div>

          {/* Verifikasi Mulai */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide block font-sans">3. Tanggal Pemeriksaan Verifikasi Berkas:</label>
            <input
              type="date"
              value={formData.tanggalVerifikasi}
              onChange={(e) => handleDateChange('tanggalVerifikasi', e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 font-sans transition-all"
              required
            />
            <p className="text-[10px] text-slate-400 leading-normal">Rentang pengecekan berkas fisik dan penyusunan BA.</p>
          </div>

          {/* Penetapan Calon */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide block font-sans">4. Tanggal Sidang Pleno Penetapan Calon:</label>
            <input
              type="date"
              value={formData.tanggalPenetapan}
              onChange={(e) => handleDateChange('tanggalPenetapan', e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 font-sans transition-all"
              required
            />
            <p className="text-[10px] text-slate-400 leading-normal">Rapat pleno resmi penetapan nama-nama calon terpilih / lolos.</p>
          </div>

        </div>

        {/* Submit Save block */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-5 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-550 text-white font-bold rounded-xl text-sm inline-flex items-center gap-1.5 shadow transition-all cursor-pointer active:scale-95"
          >
            <Save className="w-4.5 h-4.5" />
            Simpan Kalender Tahapan
          </button>
        </div>
      </form>
    </div>
  );
}
