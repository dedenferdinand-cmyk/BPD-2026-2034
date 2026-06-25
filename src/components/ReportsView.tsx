import React, { useState } from 'react';
import {
  BarChart3,
  FileSpreadsheet,
  Printer,
  FileText,
  Filter,
  CheckCircle,
  HelpCircle,
  AlertOctagon,
  Users,
  UserCheck,
  Building,
  Award
} from 'lucide-react';
import { Candidate, Dpt } from '../types';
import { exportDptToExcel, exportCandidatesToExcel, drawKopSurat, generateReportsPDF } from '../utils/helpers';
import { jsPDF } from 'jspdf';

interface ReportsViewProps {
  dpts: Dpt[];
  candidates: Candidate[];
  showToast: (msg: string, type: 'success' | 'error') => void;
}

type ReportType = 'rekap-dpt' | 'rekap-calon' | 'rekap-verifikasi' | 'rekap-wilayah' | 'rekap-perempuan';

export default function ReportsView({ dpts, candidates, showToast }: ReportsViewProps) {
  const [activeReport, setActiveReport] = useState<ReportType>('rekap-dpt');
  const [selectedKadusFilter, setSelectedKadusFilter] = useState<'Semua' | 'Kadus 1' | 'Kadus 2' | 'Kadus 3' | 'Kadus 4'>('Semua');

  // Stats Calculations
  const totalDpt = dpts.length;
  const dptL = dpts.filter((d) => d.jenisKelamin === 'L').length;
  const dptP = dpts.filter((d) => d.jenisKelamin === 'P').length;

  const totalCandidates = candidates.length;
  const verifiedCount = candidates.filter((c) => c.statusVerifikasi === 'Terverifikasi').length;
  const tmsCount = candidates.filter((c) => c.statusVerifikasi === 'TMS').length;
  const incompleteCount = candidates.filter((c) => c.statusVerifikasi === 'Belum Lengkap').length;
  const completeCount = candidates.filter((c) => c.statusVerifikasi === 'Lengkap').length;

  const kadus1Count = candidates.filter((c) => c.pilihanWilayah === 'Kadus 1').length;
  const kadus2Count = candidates.filter((c) => c.pilihanWilayah === 'Kadus 2').length;
  const kadus3Count = candidates.filter((c) => c.pilihanWilayah === 'Kadus 3').length;
  const kadus4Count = candidates.filter((c) => c.pilihanWilayah === 'Kadus 4').length;
  const perempuanCount = candidates.filter((c) => c.jenisKeterwakilan === 'Keterwakilan Perempuan').length;

  // Filter lists based on selected report and sub-filters
  const getFilteredDpt = () => {
    if (selectedKadusFilter === 'Semua') return dpts;
    return dpts.filter((d) => d.dusun === selectedKadusFilter);
  };

  const getFilteredCandidates = () => {
    switch (activeReport) {
      case 'rekap-perempuan':
        return candidates.filter((c) => c.jenisKeterwakilan === 'Keterwakilan Perempuan');
      case 'rekap-wilayah':
        if (selectedKadusFilter === 'Semua') {
          return candidates.filter((c) => c.jenisKeterwakilan === 'Keterwakilan Wilayah');
        }
        return candidates.filter((c) => c.jenisKeterwakilan === 'Keterwakilan Wilayah' && c.pilihanWilayah === selectedKadusFilter);
      case 'rekap-verifikasi':
        // Show all but sorted/grouped or show with filters
        return candidates;
      case 'rekap-calon':
      default:
        return candidates;
    }
  };

  // Excel trigger
  const handleExportExcel = () => {
    if (activeReport === 'rekap-dpt') {
      const list = getFilteredDpt();
      if (list.length === 0) {
        showToast('Tidak ada data DPT yang siap diekspor!', 'error');
        return;
      }
      exportDptToExcel(list, `REKAP_DPT_${selectedKadusFilter.toUpperCase().replace(/\s+/g, '_')}`);
    } else {
      const list = getFilteredCandidates();
      if (list.length === 0) {
        showToast('Tidak ada data Calon yang siap diekspor!', 'error');
        return;
      }
      exportCandidatesToExcel(list, `REKAP_CALON_BPD_${activeReport.toUpperCase().replace('-', '_')}`);
    }
    showToast('Berhasil mengekspor Laporan ke Excel!', 'success');
  };

  // PDF trigger
  const handlePrintPdf = () => {
    if (activeReport === 'rekap-dpt') {
      const list = getFilteredDpt();
      if (list.length === 0) {
        showToast('Tidak ada data DPT untuk dicetak!', 'error');
        return;
      }

      const doc = new jsPDF('p', 'mm', 'a4');
      drawKopSurat(doc, `LAPORAN REKAPITULASI DAFTAR PEMILIH TETAP (${selectedKadusFilter.toUpperCase()})`);

      doc.setFont('times', 'normal');
      doc.setFontSize(9);

      let startY = 70;
      doc.setFillColor(230, 242, 230);
      doc.rect(15, startY, 180, 8, 'F');
      doc.setFont('times', 'bold');

      const colX = [15, 23, 58, 93, 105, 125, 155, 175];
      doc.text('No', colX[0] + 1, startY + 6);
      doc.text('NIK', colX[1] + 1, startY + 6);
      doc.text('Nama Lengkap', colX[2] + 1, startY + 6);
      doc.text('JK', colX[3] + 1, startY + 6);
      doc.text('TTL', colX[4] + 1, startY + 6);
      doc.text('Alamat', colX[5] + 1, startY + 6);
      doc.text('Dusun', colX[6] + 1, startY + 6);
      doc.text('No HP', colX[7] + 1, startY + 6);

      doc.line(15, startY, 195, startY);
      doc.line(15, startY + 8, 195, startY + 8);

      startY += 8;
      doc.setFont('times', 'normal');

      list.forEach((item, idx) => {
        if (startY > 270) {
          doc.addPage();
          drawKopSurat(doc, `REKAPITULASI DPT (${selectedKadusFilter.toUpperCase()})`);
          startY = 70;
          doc.setFillColor(230, 242, 230);
          doc.rect(15, startY, 180, 8, 'F');
          doc.setFont('times', 'bold');
          doc.text('No', colX[0] + 1, startY + 6);
          doc.text('NIK', colX[1] + 1, startY + 6);
          doc.text('Nama Lengkap', colX[2] + 1, startY + 6);
          doc.text('JK', colX[3] + 1, startY + 6);
          doc.text('TTL', colX[4] + 1, startY + 6);
          doc.text('Alamat', colX[5] + 1, startY + 6);
          doc.text('Dusun', colX[6] + 1, startY + 6);
          doc.text('No HP', colX[7] + 1, startY + 6);
          doc.line(15, startY, 195, startY);
          doc.line(15, startY + 8, 195, startY + 8);
          startY += 8;
          doc.setFont('times', 'normal');
        }

        doc.text(String(idx + 1), colX[0] + 1, startY + 6);
        doc.text(item.nik, colX[1] + 1, startY + 6);
        doc.text(item.namaLengkap, colX[2] + 1, startY + 6);
        doc.text(item.jenisKelamin, colX[3] + 1, startY + 6);
        
        const ttl = `${item.tempatLahir}, ${item.tanggalLahir.split('-').reverse().join('/')}`;
        doc.text(ttl.length > 18 ? ttl.substring(0, 16) + '..' : ttl, colX[4] + 1, startY + 6);
        doc.text(item.alamat.length > 28 ? item.alamat.substring(0, 26) + '..' : item.alamat, colX[5] + 1, startY + 6);
        doc.text(item.dusun, colX[6] + 1, startY + 6);
        doc.text(item.noHp || '-', colX[7] + 1, startY + 6);

        doc.line(15, startY + 8, 195, startY + 8);
        startY += 8;
      });

      startY += 10;
      doc.text('Wargaluyu, ' + new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }), 140, startY);
      startY += 6;
      doc.text('Panitia Pemilihan BPD,', 140, startY);
      startY += 25;
      doc.setFont('times', 'bold');
      doc.text('(__________________________)', 140, startY);

      doc.save(`Laporan_Rekap_DPT_${selectedKadusFilter.replace(/\s+/g, '_')}.pdf`);
    } else {
      const list = getFilteredCandidates();
      let title = 'LAPORAN REKAPITULASI BAKAL CALON BPD';
      if (activeReport === 'rekap-perempuan') title = 'LAPORAN REKAPITULASI CALON KETERWAKILAN PEREMPUAN';
      if (activeReport === 'rekap-wilayah') title = `LAPORAN REKAPITULASI CALON KETERWAKILAN WILAYAH (${selectedKadusFilter.toUpperCase()})`;
      if (activeReport === 'rekap-verifikasi') title = 'LAPORAN STATUS HASIL VERIFIKASI BERKAS CALON';

      generateReportsPDF(title, list, []);
    }
    showToast('Berhasil mengunduh Laporan dalam format PDF!', 'success');
  };

  return (
    <div className="space-y-6" id="reports-view">
      
      {/* Sub-header Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80 transition-all duration-200 shadow-sm">
        <div className="space-y-0.5">
          <h3 className="font-bold text-lg text-slate-950 dark:text-white font-display">Pusat Laporan & Rekapitulasi Penjaringan</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Generate rekapitulasi data resmi untuk keperluan rapat pleno panitia, cetak, atau arsip desa.</p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={handleExportExcel}
            className="flex-1 md:flex-none px-4 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-850 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98]"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Unduh Excel
          </button>
          <button
            onClick={handlePrintPdf}
            className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-550 text-white rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow transition-all cursor-pointer active:scale-[0.98]"
          >
            <Printer className="w-4 h-4" />
            Unduh Laporan PDF
          </button>
        </div>
      </div>

      {/* Reports navigation cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { id: 'rekap-dpt', label: 'Rekap DPT', desc: 'Arsip daftar pemilih', icon: Users },
          { id: 'rekap-calon', label: 'Rekap Calon BPD', desc: 'Arsip seluruh pendaftar', icon: UserCheck },
          { id: 'rekap-verifikasi', label: 'Status Verifikasi', desc: 'Rincian kelolosan berkas', icon: Award },
          { id: 'rekap-wilayah', label: 'Per Wilayah', desc: 'Dusun/Kadus 1 s/d 4', icon: Building },
          { id: 'rekap-perempuan', label: 'Keterwakilan Perempuan', desc: 'Khusus kuota perempuan', icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeReport === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveReport(tab.id as any);
                setSelectedKadusFilter('Semua');
              }}
              className={`p-4 rounded-xl border text-left flex flex-col justify-between h-28 transition-all cursor-pointer group
                ${
                  isActive
                    ? 'bg-emerald-600 border-emerald-550 text-white shadow-md'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800/80 text-slate-700 hover:border-emerald-500/30'
                }
              `}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'text-emerald-150' : 'text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform'}`} />
              <div className="space-y-0.5">
                <span className={`text-xs font-bold block ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{tab.label}</span>
                <p className={`text-[9px] truncate ${isActive ? 'text-emerald-200' : 'text-slate-400 dark:text-slate-500'}`}>{tab.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Stats Summary Grid based on active report */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
          <h4 className="font-bold text-slate-900 dark:text-white text-sm font-display">
            {activeReport === 'rekap-dpt' && 'RINGKASAN METRIK REKAP DPT'}
            {activeReport === 'rekap-calon' && 'RINGKASAN METRIK SELURUH PENDAFTAR BPD'}
            {activeReport === 'rekap-verifikasi' && 'REKAPITULASI HASIL KELENGKAPAN BERKAS'}
            {activeReport === 'rekap-wilayah' && 'RINCIAN REKAPITULASI KETERWAKILAN WILAYAH'}
            {activeReport === 'rekap-perempuan' && 'RINCIAN REKAPITULASI KETERWAKILAN PEREMPUAN'}
          </h4>

          {/* Sub-Filters: Kadus filter for DPT and Kadus filter for Wilayah candidate */}
          {(activeReport === 'rekap-dpt' || activeReport === 'rekap-wilayah') && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Pilih Dusun:</span>
              <select
                value={selectedKadusFilter}
                onChange={(e) => setSelectedKadusFilter(e.target.value as any)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg focus:outline-none cursor-pointer"
              >
                <option value="Semua">Semua Dusun</option>
                <option value="Kadus 1">Kadus 1</option>
                <option value="Kadus 2">Kadus 2</option>
                <option value="Kadus 3">Kadus 3</option>
                <option value="Kadus 4">Kadus 4</option>
              </select>
            </div>
          )}
        </div>

        {/* Small stats cards inside report */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {activeReport === 'rekap-dpt' && (
            <>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Total DPT</span>
                <span className="text-xl font-black text-slate-900 dark:text-white font-mono">{totalDpt} Orang</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Pemilih Laki-laki</span>
                <span className="text-xl font-black text-blue-600 font-mono">{dptL} Orang</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Pemilih Perempuan</span>
                <span className="text-xl font-black text-rose-600 font-mono">{dptP} Orang</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Filter Aktif ({selectedKadusFilter})</span>
                <span className="text-xl font-black text-emerald-600 font-mono">{getFilteredDpt().length} Orang</span>
              </div>
            </>
          )}

          {activeReport === 'rekap-calon' && (
            <>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Total Pendaftar</span>
                <span className="text-xl font-black text-slate-900 dark:text-white font-mono">{totalCandidates} Calon</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Lolos / Terverifikasi</span>
                <span className="text-xl font-black text-emerald-600 font-mono">{verifiedCount} Calon</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Kekurangan Berkas</span>
                <span className="text-xl font-black text-amber-600 font-mono">{incompleteCount} Calon</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Tidak Lolos (TMS)</span>
                <span className="text-xl font-black text-rose-600 font-mono">{tmsCount} Calon</span>
              </div>
            </>
          )}

          {activeReport === 'rekap-verifikasi' && (
            <>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Belum Lengkap</span>
                <span className="text-xl font-black text-amber-600 font-mono">{incompleteCount} Calon</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Lengkap (Menunggu)</span>
                <span className="text-xl font-black text-blue-600 font-mono">{completeCount} Calon</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Terverifikasi (Lolos)</span>
                <span className="text-xl font-black text-emerald-600 font-mono">{verifiedCount} Calon</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Tidak Memenuhi Syarat</span>
                <span className="text-xl font-black text-rose-600 font-mono">{tmsCount} Calon</span>
              </div>
            </>
          )}

          {activeReport === 'rekap-wilayah' && (
            <>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Kadus 1</span>
                <span className="text-xl font-black text-slate-800 dark:text-slate-200 font-mono">{kadus1Count} Calon</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Kadus 2</span>
                <span className="text-xl font-black text-slate-800 dark:text-slate-200 font-mono">{kadus2Count} Calon</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Kadus 3</span>
                <span className="text-xl font-black text-slate-800 dark:text-slate-200 font-mono">{kadus3Count} Calon</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Kadus 4</span>
                <span className="text-xl font-black text-slate-800 dark:text-slate-200 font-mono">{kadus4Count} Calon</span>
              </div>
            </>
          )}

          {activeReport === 'rekap-perempuan' && (
            <>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Kuota Keterwakilan</span>
                <span className="text-xl font-black text-slate-900 dark:text-white font-mono">1 Kursi Perempuan</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Pendaftar Perempuan</span>
                <span className="text-xl font-black text-rose-500 font-mono">{perempuanCount} Calon</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Lolos Seleksi</span>
                <span className="text-xl font-black text-emerald-600 font-mono">
                  {candidates.filter((c) => c.jenisKeterwakilan === 'Keterwakilan Perempuan' && c.statusVerifikasi === 'Terverifikasi').length} Calon
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                <span className="text-[10px] text-slate-455 block uppercase font-bold">Persentase Perempuan</span>
                <span className="text-xl font-black text-purple-600 font-mono">
                  {totalCandidates > 0 ? Math.round((perempuanCount / totalCandidates) * 100) : 0}%
                </span>
              </div>
            </>
          )}
        </div>

        {/* List Table Grid inside Laporan */}
        {activeReport === 'rekap-dpt' ? (
          <div className="overflow-x-auto border border-slate-150 dark:border-slate-800 rounded-xl custom-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 font-bold border-b border-slate-150 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 text-center w-12">No</th>
                  <th className="px-4 py-3">NIK</th>
                  <th className="px-4 py-3">Nama Lengkap</th>
                  <th className="px-4 py-3 text-center w-12">JK</th>
                  <th className="px-4 py-3">Tempat Lahir</th>
                  <th className="px-4 py-3">Tanggal Lahir</th>
                  <th className="px-4 py-3">Alamat Lengkap</th>
                  <th className="px-4 py-3">RT/RW</th>
                  <th className="px-4 py-3">Dusun</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {getFilteredDpt().map((d, index) => (
                  <tr key={d.id} className="hover:bg-slate-50/55 dark:hover:bg-slate-950/30 transition-colors">
                    <td className="px-4 py-3.5 text-center text-slate-400">{index + 1}</td>
                    <td className="px-4 py-3.5 font-mono">{d.nik}</td>
                    <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">{d.namaLengkap}</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${d.jenisKelamin === 'L' ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'}`}>
                        {d.jenisKelamin}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">{d.tempatLahir}</td>
                    <td className="px-4 py-3.5">{d.tanggalLahir.split('-').reverse().join('/')}</td>
                    <td className="px-4 py-3.5 truncate max-w-44">{d.alamat}</td>
                    <td className="px-4 py-3.5">{d.rt}/{d.rw}</td>
                    <td className="px-4 py-3.5 font-semibold">{d.dusun}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-150 dark:border-slate-800 rounded-xl custom-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 font-bold border-b border-slate-150 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 text-center w-12">No</th>
                  <th className="px-4 py-3">No Reg</th>
                  <th className="px-4 py-3">NIK</th>
                  <th className="px-4 py-3">Nama Lengkap</th>
                  <th className="px-4 py-3 text-center w-12">JK</th>
                  <th className="px-4 py-3">Umur</th>
                  <th className="px-4 py-3">Pendidikan</th>
                  <th className="px-4 py-3">Keterwakilan</th>
                  <th className="px-4 py-3">Representasi</th>
                  <th className="px-4 py-3 text-center">Status Verifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {getFilteredCandidates().length > 0 ? (
                  getFilteredCandidates().map((c, index) => (
                    <tr key={c.id} className="hover:bg-slate-50/55 dark:hover:bg-slate-950/30 transition-colors">
                      <td className="px-4 py-3.5 text-center text-slate-400">{index + 1}</td>
                      <td className="px-4 py-3.5 font-mono font-bold">{c.noRegistrasi}</td>
                      <td className="px-4 py-3.5 font-mono">{c.nik}</td>
                      <td className="px-4 py-3.5 font-extrabold text-slate-900 dark:text-white">{c.namaLengkap}</td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${c.jenisKelamin === 'L' ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'}`}>
                          {c.jenisKelamin}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono">{c.umur} Thn</td>
                      <td className="px-4 py-3.5">{c.pendidikanTerakhir}</td>
                      <td className="px-4 py-3.5">{c.jenisKeterwakilan === 'Keterwakilan Wilayah' ? 'Wilayah' : 'Perempuan'}</td>
                      <td className="px-4 py-3.5 font-semibold">{c.pilihanWilayah || 'Perempuan'}</td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold text-white
                          ${
                            c.statusVerifikasi === 'Terverifikasi' ? 'bg-emerald-500' :
                            c.statusVerifikasi === 'Lengkap' ? 'bg-blue-500' :
                            c.statusVerifikasi === 'TMS' ? 'bg-rose-500' : 'bg-amber-500'
                          }
                        `}>
                          {c.statusVerifikasi}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="px-4 py-10 text-center text-slate-400">
                      Tidak ada data calon dalam filter laporan ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
