import React from 'react';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  FileText,
  ClipboardCheck,
  BarChart3,
  Printer,
  Database,
  Settings,
  Menu,
  X
} from 'lucide-react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  mobileOpen: boolean;
  setMobileOpen: (val: boolean) => void;
}

export default function Sidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen }: SidebarProps) {
  const menuGroups = [
    {
      title: 'Utama',
      items: [
        { id: 'dashboard' as ActiveTab, label: 'Dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Data DPT',
      items: [
        { id: 'dpt-pemilih' as ActiveTab, label: 'Data Pemilih DPT', icon: Users },
      ],
    },
    {
      title: 'Calon Anggota BPD',
      items: [
        { id: 'bpd-pendaftaran' as ActiveTab, label: 'Pendaftaran Calon', icon: UserPlus },
        { id: 'bpd-daftar' as ActiveTab, label: 'Daftar Calon BPD', icon: FileText },
        { id: 'bpd-verifikasi' as ActiveTab, label: 'Verifikasi Berkas', icon: ClipboardCheck },
      ],
    },
    {
      title: 'Laporan & Dokumen',
      items: [
        { id: 'laporan' as ActiveTab, label: 'Laporan Rekapitulasi', icon: BarChart3 },
        { id: 'cetak-dokumen' as ActiveTab, label: 'Cetak Dokumen Resmi', icon: Printer },
      ],
    },
    {
      title: 'Sistem',
      items: [
        { id: 'backup-restore' as ActiveTab, label: 'Backup & Restore', icon: Database },
        { id: 'pengaturan' as ActiveTab, label: 'Pengaturan Sistem', icon: Settings },
      ],
    },
  ];

  const handleTabSelect = (tabId: ActiveTab) => {
    setActiveTab(tabId);
    setMobileOpen(false); // Close mobile drawer on selection
  };

  return (
    <>
      {/* Mobile Floating Menu Button */}
      <div className="md:hidden fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-3.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-full shadow-lg border border-emerald-500/20 transition-all transform hover:scale-105"
          id="mobile-menu-btn"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Sidebar container */}
      <aside
        className={`
          fixed md:sticky top-0 left-0 h-full md:h-[calc(100vh-80px)] w-68 
          bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-r border-slate-200 dark:border-slate-800 flex flex-col z-40 
          transition-transform duration-300 ease-in-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
        id="app-sidebar"
      >
        <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 dark:bg-emerald-700 rounded-lg flex items-center justify-center text-white font-bold shadow-sm shrink-0">
            LW
          </div>
          <div>
            <h2 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Sistem BPD</h2>
            <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-400 leading-none mt-0.5">Desa Wargaluyu</p>
          </div>
        </div>

        {/* Scrollable Navigation Area */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {menuGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-3 mb-2">
                {group.title}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleTabSelect(item.id)}
                      className={`
                        w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                        transition-all duration-200 cursor-pointer text-left
                        ${
                          isActive
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 font-semibold shadow-sm border border-emerald-100/50 dark:border-emerald-900/30'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                        }
                      `}
                      id={`sidebar-tab-${item.id}`}
                    >
                      <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer Area with Period Info from design */}
        <div className="p-4 mt-auto border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40">
          <div className="bg-slate-900 dark:bg-slate-950 text-white rounded-xl p-4 text-left">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest leading-none">Periode Kerja</p>
            <p className="text-sm font-semibold mt-1 mb-2">2026 — 2034</p>
            <div className="h-1 w-full bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full w-1/4 bg-emerald-500"></div>
            </div>
          </div>
        </div>
      </aside>

      {/* Backdrop for Mobile Menu Drawer */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="md:hidden fixed inset-0 bg-black/60 z-30 transition-opacity"
          id="sidebar-backdrop"
        />
      )}
    </>
  );
}
