import React, { useState, useRef } from 'react';
import {
  Database,
  Download,
  Upload,
  RotateCcw,
  AlertTriangle,
  History,
  FileCode,
  CheckCircle2,
  XCircle,
  HelpCircle
} from 'lucide-react';
import { Candidate, Dpt, SystemSettings } from '../types';

interface BackupRestoreViewProps {
  dpts: Dpt[];
  setDpts: (data: Dpt[]) => void;
  candidates: Candidate[];
  setCandidates: (data: Candidate[]) => void;
  settings: SystemSettings;
  setSettings: (data: SystemSettings) => void;
  showToast: (msg: string, type: 'success' | 'error') => void;
  resetToInitialDemo: () => void;
}

interface LocalSnapshot {
  timestamp: string;
  dptCount: number;
  candCount: number;
  payload: string; // JSON String representation
}

export default function BackupRestoreView({
  dpts,
  setDpts,
  candidates,
  setCandidates,
  settings,
  setSettings,
  showToast,
  resetToInitialDemo,
}: BackupRestoreViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [snapshots, setSnapshots] = useState<LocalSnapshot[]>(() => {
    try {
      const stored = localStorage.getItem('bpd_system_local_snapshots');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Export Data JSON
  const handleExportJson = () => {
    try {
      const dataToBackup = {
        appSignature: 'SISTEM_BPD_DESA_WARGALUYU_2026_2034',
        exportDate: new Date().toISOString(),
        settings,
        dpts,
        candidates,
      };

      const jsonString = JSON.stringify(dataToBackup, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `BACKUP_BPD_WARGALUYU_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast('Berhasil mengekspor semua data ke file JSON!', 'success');
    } catch (err) {
      showToast('Gagal mengekspor data!', 'error');
    }
  };

  // Import Data JSON
  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);

        // Simple validation checks
        if (parsed.appSignature !== 'SISTEM_BPD_DESA_WARGALUYU_2026_2036' && parsed.appSignature !== 'SISTEM_BPD_DESA_WARGALUYU_2026_2034') {
          showToast('File tidak valid! Tanda tangan aplikasi tidak cocok.', 'error');
          return;
        }

        if (parsed.settings) setSettings(parsed.settings);
        if (parsed.dpts) setDpts(parsed.dpts);
        if (parsed.candidates) setCandidates(parsed.candidates);

        showToast('Sistem berhasil direstore sepenuhnya dari file JSON!', 'success');
      } catch (err) {
        showToast('Gagal membaca atau mem-parse berkas JSON!', 'error');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Save Local Snapshot Slot
  const handleCreateLocalSnapshot = () => {
    try {
      const payload = JSON.stringify({
        settings,
        dpts,
        candidates,
      });

      const newSnapshot: LocalSnapshot = {
        timestamp: new Date().toLocaleString('id-ID'),
        dptCount: dpts.length,
        candCount: candidates.length,
        payload,
      };

      const updatedSnapshots = [newSnapshot, ...snapshots].slice(0, 5); // Limit to last 5 snapshots
      setSnapshots(updatedSnapshots);
      localStorage.setItem('bpd_system_local_snapshots', JSON.stringify(updatedSnapshots));

      showToast('Snapshot database lokal berhasil dibuat!', 'success');
    } catch (err) {
      showToast('Gagal membuat snapshot lokal!', 'error');
    }
  };

  // Restore Local Snapshot Slot
  const handleRestoreLocalSnapshot = (snapshot: LocalSnapshot) => {
    if (confirm(`Apakah Anda yakin ingin me-restore data dari snapshot tanggal: ${snapshot.timestamp}? Semua data saat ini akan digantikan.`)) {
      try {
        const parsed = JSON.parse(snapshot.payload);
        if (parsed.settings) setSettings(parsed.settings);
        if (parsed.dpts) setDpts(parsed.dpts);
        if (parsed.candidates) setCandidates(parsed.candidates);

        showToast('Data berhasil direstore dari snapshot lokal!', 'success');
      } catch (err) {
        showToast('Gagal me-restore snapshot!', 'error');
      }
    }
  };

  // Delete Local Snapshot Slot
  const handleDeleteSnapshot = (indexToDelete: number) => {
    if (confirm('Apakah Anda yakin ingin menghapus catatan snapshot ini?')) {
      const updated = snapshots.filter((_, idx) => idx !== indexToDelete);
      setSnapshots(updated);
      localStorage.setItem('bpd_system_local_snapshots', JSON.stringify(updated));
      showToast('Catatan snapshot dihapus.', 'success');
    }
  };

  // Reset Data to empty
  const handleHardReset = () => {
    if (confirm('PERINGATAN: Apakah Anda benar-benar yakin ingin MENGHAPUS SEMUA DATA (DPT & Calon) dari browser? Tindakan ini tidak dapat dibatalkan.')) {
      if (confirm('Konfirmasi Terakhir: Hapus bersih semua database?')) {
        setDpts([]);
        setCandidates([]);
        showToast('Database berhasil dibersihkan sepenuhnya!', 'success');
      }
    }
  };

  return (
    <div className="space-y-6" id="backup-restore-view">
      
      {/* Intro Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 flex items-center gap-4">
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-2xl">
          <Database className="w-6 h-6" />
        </div>
        <div className="space-y-0.5">
          <h3 className="font-bold text-lg text-slate-950 dark:text-white font-display">Utilitas Cadangan (Backup) & Pemulihan (Restore)</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Jaga keamanan data Anda. Lakukan backup berkala ke komputer Anda untuk mencegah kehilangan data akibat cache browser dibersihkan.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* File Based Backup (Download/Upload JSON) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 space-y-5">
          <h4 className="font-bold text-slate-900 dark:text-white text-sm border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5 font-display">
            <FileCode className="w-4.5 h-4.5 text-emerald-600" />
            BACKUP DAN RESTORE BERKAS (.JSON)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Metode teraman. Unduh salinan database utuh ke file fisik komputer Anda, dan unggah kembali kapan saja untuk memulihkan seluruh keadaan sistem.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {/* Download JSON Button */}
            <button
              onClick={handleExportJson}
              className="px-4 py-3 bg-emerald-600 hover:bg-emerald-550 text-white rounded-xl text-xs font-bold shadow flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              Unduh File Backup JSON
            </button>

            {/* Upload JSON file input wrapper */}
            <div className="relative border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50 hover:bg-slate-100/60 dark:bg-slate-950 dark:hover:bg-slate-900 transition-colors text-center cursor-pointer flex items-center justify-center p-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImportJson}
                accept=".json"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5 pointer-events-none">
                <Upload className="w-4 h-4 text-emerald-600" />
                Unggah File Backup JSON
              </span>
            </div>
          </div>
        </div>

        {/* Browser Slot Based Snapshots (Historical timeline) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
            <h4 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5 font-display">
              <History className="w-4.5 h-4.5 text-emerald-600" />
              SNAPSHOT DATABASE LOKAL BROWSER
            </h4>
            <button
              onClick={handleCreateLocalSnapshot}
              className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 hover:bg-emerald-100 text-[10px] font-bold rounded-lg cursor-pointer border border-emerald-200/50 transition-colors"
            >
              + Ambil Snapshot
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Simpan snapshot cadangan cepat langsung di memori sekunder browser Anda (maksimal 5 rekaman terakhir).
          </p>

          <div className="space-y-2 pt-1">
            {snapshots.length > 0 ? (
              snapshots.map((snap, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-150 dark:border-slate-850 rounded-xl flex items-center justify-between text-xs gap-3"
                >
                  <div className="space-y-0.5 text-left">
                    <span className="font-bold text-slate-800 dark:text-white">{snap.timestamp}</span>
                    <p className="text-[10px] text-slate-400">DPT: <strong>{snap.dptCount}</strong> • Calon BPD: <strong>{snap.candCount}</strong></p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRestoreLocalSnapshot(snap)}
                      className="px-2.5 py-1 bg-white hover:bg-emerald-50 hover:text-emerald-800 dark:bg-slate-900 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-800 rounded-lg font-bold text-[10px] cursor-pointer transition-all"
                    >
                      Restore
                    </button>
                    <button
                      onClick={() => handleDeleteSnapshot(idx)}
                      className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-slate-400 text-xs py-8">Belum ada snapshot lokal yang disimpan.</div>
            )}
          </div>
        </div>

        {/* Danger zone: Resets */}
        <div className="bg-rose-50/40 dark:bg-rose-950/10 p-6 rounded-2xl border border-rose-150 dark:border-rose-900/30 shadow-sm md:col-span-2 space-y-4">
          <h4 className="font-bold text-rose-800 dark:text-rose-400 text-sm flex items-center gap-1.5 font-display">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            ZONA BAHAYA (DANGER ZONE)
          </h4>
          <p className="text-xs text-rose-700 dark:text-rose-300 leading-normal">
            Gunakan tombol di bawah ini dengan bijaksana. Menghapus database akan mengosongkan seluruh DPT dan calon dari browser Anda. Mengembalikan data demo akan memulihkan data bawaan awal.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {/* Hard Reset */}
            <button
              onClick={handleHardReset}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-550 active:scale-95 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow cursor-pointer transition-all"
            >
              <RotateCcw className="w-4.5 h-4.5" />
              Kosongkan Database (Hapus Semua)
            </button>

            {/* Load Mockup */}
            <button
              onClick={() => {
                if (confirm('Apakah Anda ingin mereset dan memuat data demo bawaan Desa Wargaluyu? Seluruh data saat ini akan ditimpa.')) {
                  resetToInitialDemo();
                  showToast('Database berhasil di-reset ke data bawaan demo!', 'success');
                }
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-750 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-250 dark:border-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
            >
              <Database className="w-4.5 h-4.5 text-emerald-600" />
              Muat Ulang Data Demo Bawaan
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
