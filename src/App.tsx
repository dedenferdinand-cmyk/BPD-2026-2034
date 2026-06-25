import React, { useState, useEffect } from 'react';
import { ActiveTab, Candidate, Dpt, SystemSettings } from './types';
import { INITIAL_DPT, INITIAL_CANDIDATES, INITIAL_SETTINGS } from './utils/initialData';

// Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import DptView from './components/DptView';
import CandidateRegisterView from './components/CandidateRegisterView';
import CandidateListView from './components/CandidateListView';
import VerificationView from './components/VerificationView';
import ReportsView from './components/ReportsView';
import PrintDocumentsView from './components/PrintDocumentsView';
import BackupRestoreView from './components/BackupRestoreView';
import SettingsView from './components/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedCandidateForVerification, setSelectedCandidateForVerification] = useState<Candidate | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Global persistent states (sync with LocalStorage)
  const [dpts, setDpts] = useState<Dpt[]>(() => {
    try {
      const stored = localStorage.getItem('bpd_system_dpts');
      return stored ? JSON.parse(stored) : INITIAL_DPT;
    } catch {
      return INITIAL_DPT;
    }
  });

  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    try {
      const stored = localStorage.getItem('bpd_system_candidates');
      return stored ? JSON.parse(stored) : INITIAL_CANDIDATES;
    } catch {
      return INITIAL_CANDIDATES;
    }
  });

  const [settings, setSettings] = useState<SystemSettings>(() => {
    try {
      const stored = localStorage.getItem('bpd_system_settings');
      return stored ? JSON.parse(stored) : INITIAL_SETTINGS;
    } catch {
      return INITIAL_SETTINGS;
    }
  });

  // Toast Notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('bpd_system_dpts', JSON.stringify(dpts));
  }, [dpts]);

  useEffect(() => {
    localStorage.setItem('bpd_system_candidates', JSON.stringify(candidates));
  }, [candidates]);

  useEffect(() => {
    localStorage.setItem('bpd_system_settings', JSON.stringify(settings));
  }, [settings]);

  // Enforce crisp light mode theme at all times
  useEffect(() => {
    localStorage.setItem('bpd_system_theme', 'light');
    document.documentElement.classList.remove('dark');
  }, []);

  // Global Toast function
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Reset core system database to initial demo values
  const resetToInitialDemo = () => {
    setDpts(INITIAL_DPT);
    setCandidates(INITIAL_CANDIDATES);
    setSettings(INITIAL_SETTINGS);
  };

  // Render View stage dynamically
  const renderView = () => {
    switch (activeTab) {
      case 'dpt-pemilih':
        return <DptView dpts={dpts} setDpts={setDpts} showToast={showToast} />;
      case 'bpd-pendaftaran':
        return (
          <CandidateRegisterView
            candidates={candidates}
            setCandidates={setCandidates}
            dpts={dpts}
            settings={settings}
            showToast={showToast}
            setActiveTab={setActiveTab}
          />
        );
      case 'bpd-daftar':
        return (
          <CandidateListView
            candidates={candidates}
            setCandidates={setCandidates}
            showToast={showToast}
            setActiveTab={setActiveTab}
            setSelectedCandidateForVerification={setSelectedCandidateForVerification}
          />
        );
      case 'bpd-verifikasi':
        return (
          <VerificationView
            candidates={candidates}
            setCandidates={setCandidates}
            selectedCandidateForVerification={selectedCandidateForVerification}
            setSelectedCandidateForVerification={setSelectedCandidateForVerification}
            showToast={showToast}
          />
        );
      case 'laporan':
        return <ReportsView dpts={dpts} candidates={candidates} showToast={showToast} />;
      case 'cetak-dokumen':
        return <PrintDocumentsView candidates={candidates} dpts={dpts} showToast={showToast} />;
      case 'backup-restore':
        return (
          <BackupRestoreView
            dpts={dpts}
            setDpts={setDpts}
            candidates={candidates}
            setCandidates={setCandidates}
            settings={settings}
            setSettings={setSettings}
            showToast={showToast}
            resetToInitialDemo={resetToInitialDemo}
          />
        );
      case 'pengaturan':
        return <SettingsView settings={settings} setSettings={setSettings} showToast={showToast} />;
      case 'dashboard':
      default:
        return <DashboardView dpts={dpts} candidates={candidates} />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col transition-colors duration-200">
      
      {/* Toast Alert Box */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border text-sm font-semibold transition-all duration-300 flex items-center gap-3 animate-slide-in-right
            ${
              toast.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900'
                : 'bg-red-50 dark:bg-red-950/90 text-red-800 dark:text-red-300 border-red-200 dark:border-red-900'
            }
          `}
          id="system-toast"
        >
          <div className={`w-2.5 h-2.5 rounded-full ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`} />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header component */}
      <Header settings={settings} />

      {/* App Body Frame */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Sidebar Left Component */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />

        {/* Dynamic Main Stage */}
        <main className="flex-1 p-6 md:p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto animate-fade-in-up">
            {renderView()}
          </div>
        </main>
      </div>

      {/* Village Custom Footer */}
      <footer className="border-t border-gray-200 dark:border-zinc-900 py-4 bg-white dark:bg-zinc-950 text-center text-xs text-zinc-400 dark:text-zinc-600 transition-colors">
        <p>© 2026 Panitia Penjaringan dan Penyaringan Calon Anggota BPD Desa Wargaluyu.</p>
        <p className="mt-1">Kecamatan Arjasari, Kabupaten Bandung • Hak Cipta Dilindungi Undang-Undang.</p>
      </footer>

    </div>
  );
}
