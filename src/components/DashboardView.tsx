import React from 'react';
import {
  Users,
  UserCheck,
  FileCheck,
  FileClock,
  FileWarning,
  MapPin,
  TrendingUp,
  Award
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Candidate, Dpt } from '../types';

interface DashboardViewProps {
  dpts: Dpt[];
  candidates: Candidate[];
}

export default function DashboardView({ dpts, candidates }: DashboardViewProps) {
  // Stat calculations
  const totalDpt = dpts.length;
  const totalCandidates = candidates.length;
  const verifiedCount = candidates.filter((c) => c.statusVerifikasi === 'Terverifikasi').length;
  const incompleteCount = candidates.filter((c) => c.statusVerifikasi === 'Belum Lengkap').length;
  const completeCount = candidates.filter((c) => c.statusVerifikasi === 'Lengkap').length;
  const tmsCount = candidates.filter((c) => c.statusVerifikasi === 'TMS').length;

  // Breakdown per representation
  const kadus1Count = candidates.filter(
    (c) => c.jenisKeterwakilan === 'Keterwakilan Wilayah' && c.pilihanWilayah === 'Kadus 1'
  ).length;
  const kadus2Count = candidates.filter(
    (c) => c.jenisKeterwakilan === 'Keterwakilan Wilayah' && c.pilihanWilayah === 'Kadus 2'
  ).length;
  const kadus3Count = candidates.filter(
    (c) => c.jenisKeterwakilan === 'Keterwakilan Wilayah' && c.pilihanWilayah === 'Kadus 3'
  ).length;
  const kadus4Count = candidates.filter(
    (c) => c.jenisKeterwakilan === 'Keterwakilan Wilayah' && c.pilihanWilayah === 'Kadus 4'
  ).length;
  const perempuanCount = candidates.filter(
    (c) => c.jenisKeterwakilan === 'Keterwakilan Perempuan'
  ).length;

  // Charts Data
  const barData = [
    { name: 'Kadus 1', Jumlah: kadus1Count },
    { name: 'Kadus 2', Jumlah: kadus2Count },
    { name: 'Kadus 3', Jumlah: kadus3Count },
    { name: 'Kadus 4', Jumlah: kadus4Count },
    { name: 'Perempuan', Jumlah: perempuanCount },
  ];

  const pieData = [
    { name: 'Belum Lengkap', value: incompleteCount, color: '#EAB308' }, // Yellow-500
    { name: 'Lengkap', value: completeCount, color: '#3B82F6' }, // Blue-500
    { name: 'Terverifikasi', value: verifiedCount, color: '#10B981' }, // Emerald-500
    { name: 'TMS', value: tmsCount, color: '#EF4444' }, // Red-500
  ].filter((item) => item.value > 0);

  // Fallback for empty pie data
  const isPieEmpty = pieData.length === 0;

  return (
    <div className="space-y-6" id="dashboard-view">
      {/* Intro Greetings banner */}
      <div className="p-6 bg-radial from-emerald-800 to-emerald-950 text-white rounded-2xl border border-emerald-700/60 shadow-md">
        <h3 className="text-xl font-bold tracking-tight font-display">Selamat Datang di Portal Administrasi BPD Wargaluyu</h3>
        <p className="text-emerald-200 text-sm mt-1 max-w-2xl leading-relaxed">
          Sistem informasi terintegrasi untuk pendataan Daftar Pemilih Tetap (DPT) dan monitoring penjaringan bakal calon anggota Badan Permusyawaratan Desa (BPD) Desa Wargaluyu Kecamatan Arjasari Periode Masa Bhakti 2026-2034.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total DPT */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4 transition-all duration-200 hover:shadow-md">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total DPT</p>
            <h4 className="text-3xl font-bold text-slate-800 dark:text-white font-display">{totalDpt}</h4>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">Mata Pilih Terdaftar</span>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-850 text-slate-500 dark:text-slate-400 rounded-xl border border-slate-100 dark:border-slate-800/40">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Total Calon BPD */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4 transition-all duration-200 hover:shadow-md">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Calon BPD</p>
            <h4 className="text-3xl font-bold text-emerald-600 dark:text-emerald-450 font-display">{totalCandidates}</h4>
            <span className="text-[10px] text-slate-450 dark:text-slate-500">Bakal Calon Mendaftar</span>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-100/30">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Calon Terverifikasi */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4 transition-all duration-200 hover:shadow-md">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Terverifikasi</p>
            <h4 className="text-3xl font-bold text-emerald-700 dark:text-emerald-400 font-display">{verifiedCount}</h4>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-500 font-bold">Lolos Administrasi</span>
          </div>
          <div className="p-3 bg-emerald-100/50 dark:bg-emerald-950/40 text-emerald-750 dark:text-emerald-400 rounded-xl border border-emerald-100/50">
            <FileCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Belum Lengkap */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4 transition-all duration-200 hover:shadow-md">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Belum Lengkap</p>
            <h4 className="text-3xl font-bold text-amber-550 dark:text-amber-400 font-display">{incompleteCount}</h4>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">Kekurangan Dokumen</span>
          </div>
          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-450 rounded-xl border border-amber-100/30">
            <FileClock className="w-6 h-6" />
          </div>
        </div>

        {/* TMS */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4 transition-all duration-200 hover:shadow-md">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Status TMS</p>
            <h4 className="text-3xl font-bold text-rose-600 dark:text-rose-450 font-display">{tmsCount}</h4>
            <span className="text-[10px] text-rose-500 dark:text-rose-400 font-bold">Tidak Memenuhi Syarat</span>
          </div>
          <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-xl border border-rose-100/30">
            <FileWarning className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Representation Breakdown Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="font-bold text-slate-800 dark:text-white text-base font-display">Grafik Pendaftar per Keterwakilan</h3>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', marginTop: '5px' }} />
                <Bar dataKey="Jumlah" fill="#059669" radius={[6, 6, 0, 0]} barSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="font-bold text-slate-800 dark:text-white text-base font-display">Status Verifikasi Berkas</h3>
            </div>
          </div>
          <div className="h-60 flex items-center justify-center relative">
            {!isPieEmpty ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#ffffff',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-slate-400 text-sm py-12">Belum ada data pendaftar</div>
            )}
            {!isPieEmpty && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold text-slate-800 dark:text-white font-display">{totalCandidates}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total Calon</span>
              </div>
            )}
          </div>
          {/* Pie Legends */}
          {!isPieEmpty && (
            <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
              {pieData.map((item, idx) => (
                <div key={idx} className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/40">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-600 dark:text-slate-400 truncate">{item.name}:</span>
                  <span className="font-bold text-slate-900 dark:text-white ml-auto">{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Representation detailed metrics cards */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <h3 className="font-bold text-slate-800 dark:text-white text-base mb-4 border-b border-slate-100 dark:border-slate-800 pb-3 font-display">
          Rincian Kuota dan Pendaftar per Keterwakilan Wilayah & Perempuan
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            { label: 'KADUS 1', val: kadus1Count, desc: 'Dusun Wargaluyu Raya' },
            { label: 'KADUS 2', val: kadus2Count, desc: 'Dusun Cigoler Kidul' },
            { label: 'KADUS 3', val: kadus3Count, desc: 'Dusun Wargaluyu Indah' },
            { label: 'KADUS 4', val: kadus4Count, desc: 'Dusun Pasir Salam' },
            { label: 'KETERWAKILAN PEREMPUAN', val: perempuanCount, desc: 'Semua Dusun (Wanita)' },
          ].map((item, index) => (
            <div key={index} className="p-4 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl relative overflow-hidden flex flex-col justify-between transition-all hover:bg-slate-50 dark:hover:bg-slate-800/60">
              <div className="space-y-1">
                <span className="text-[10px] font-black tracking-wider text-emerald-700 dark:text-emerald-400 block">{item.label}</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">{item.desc}</p>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-slate-800 dark:text-white font-display">{item.val}</span>
                <span className="text-[10px] text-slate-400">Pendaftar</span>
              </div>
              <MapPin className="absolute right-2 bottom-2 w-12 h-12 text-slate-200/50 dark:text-slate-800/20 -z-0 pointer-events-none" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
