import React, { useState } from 'react';
import {
  Printer,
  FileCheck,
  FileText,
  UserCheck,
  Award,
  Building,
  CheckCircle2,
  CalendarDays,
  FileDown,
  Users
} from 'lucide-react';
import { Candidate, Dpt } from '../types';
import {
  generateBuktiPendaftaranPDF,
  generateTandaTerimaBerkasPDF,
  generateReportsPDF,
  generateBeritaAcaraVerifikasiPDF,
  drawKopSurat
} from '../utils/helpers';
import { jsPDF } from 'jspdf';

interface PrintDocumentsViewProps {
  candidates: Candidate[];
  dpts: Dpt[];
  showToast: (msg: string, type: 'success' | 'error') => void;
}

export default function PrintDocumentsView({ candidates, dpts, showToast }: PrintDocumentsViewProps) {
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [selectedWilayah, setSelectedWilayah] = useState<'Kadus 1' | 'Kadus 2' | 'Kadus 3' | 'Kadus 4'>('Kadus 1');

  // DPS/DPT printing states
  const [printDocType, setPrintDocType] = useState<'DPT' | 'DPS'>('DPT');
  const [isCensoredForPublic, setIsCensoredForPublic] = useState<boolean>(false);
  const [selectedDptWilayah, setSelectedDptWilayah] = useState<string>('Semua');

  const selectedCandidateObj = candidates.find((c) => c.id === selectedCandidateId);

  // Print DPS or DPT list to F4 PDF with no overlapping and optional NIK masking
  const printDptDpsList = () => {
    const filtered = selectedDptWilayah === 'Semua'
      ? dpts
      : dpts.filter((d) => d.dusun === selectedDptWilayah);

    if (filtered.length === 0) {
      showToast('Tidak ada data pemilih yang siap dicetak!', 'error');
      return;
    }

    const doc = new jsPDF('p', 'mm', [215, 330]);
    const docTitleText = printDocType === 'DPS' ? 'DAFTAR PEMILIH SEMENTARA (DPS)' : 'DAFTAR PEMILIH TETAP (DPT)';
    drawKopSurat(doc, `${docTitleText} - ${selectedDptWilayah.toUpperCase()}`);

    doc.setFont('times', 'normal');
    doc.setFontSize(8.5);

    let startY = 70;
    
    // Draw table headers
    doc.setFillColor(230, 242, 230);
    doc.rect(15, startY, 185, 8, 'F');
    doc.setFont('times', 'bold');
    
    const colX = [15, 23, 55, 95, 105, 137, 171, 180, 189];
    doc.text('No', colX[0] + 1, startY + 5.5);
    doc.text('NIK', colX[1] + 1, startY + 5.5);
    doc.text('Nama Lengkap', colX[2] + 1, startY + 5.5);
    doc.text('L/P', colX[3] + 1, startY + 5.5);
    doc.text('TTL', colX[4] + 1, startY + 5.5);
    doc.text('Alamat', colX[5] + 1, startY + 5.5);
    doc.text('RT', colX[6] + 1, startY + 5.5);
    doc.text('RW', colX[7] + 1, startY + 5.5);
    doc.text('Dusun', colX[8] + 1, startY + 5.5);

    doc.line(15, startY, 200, startY);
    doc.line(15, startY + 8, 200, startY + 8);

    startY += 8;
    doc.setFont('times', 'normal');

    filtered.forEach((item, idx) => {
      // Dynamic page breaks on F4 (330mm length, break at 295mm)
      if (startY > 295) {
        doc.addPage();
        drawKopSurat(doc, `${docTitleText} - ${selectedDptWilayah.toUpperCase()}`);
        startY = 70;
        doc.setFillColor(230, 242, 230);
        doc.rect(15, startY, 185, 8, 'F');
        doc.setFont('times', 'bold');
        doc.text('No', colX[0] + 1, startY + 5.5);
        doc.text('NIK', colX[1] + 1, startY + 5.5);
        doc.text('Nama Lengkap', colX[2] + 1, startY + 5.5);
        doc.text('L/P', colX[3] + 1, startY + 5.5);
        doc.text('TTL', colX[4] + 1, startY + 5.5);
        doc.text('Alamat', colX[5] + 1, startY + 5.5);
        doc.text('RT', colX[6] + 1, startY + 5.5);
        doc.text('RW', colX[7] + 1, startY + 5.5);
        doc.text('Dusun', colX[8] + 1, startY + 5.5);
        doc.line(15, startY, 200, startY);
        doc.line(15, startY + 8, 200, startY + 8);
        startY += 8;
        doc.setFont('times', 'normal');
      }

      // No
      doc.text(String(idx + 1), colX[0] + 1, startY + 5.5);
      
      // Mask NIK if isCensoredForPublic is true: 320412******5678
      let displayNik = item.nik;
      if (isCensoredForPublic && displayNik.length === 16) {
        displayNik = `${displayNik.substring(0, 6)}******${displayNik.substring(12)}`;
      }
      doc.text(displayNik, colX[1] + 1, startY + 5.5);
      
      // Nama Lengkap (Truncate to prevent overlapping)
      const nameText = item.namaLengkap.length > 25 ? item.namaLengkap.substring(0, 23) + '..' : item.namaLengkap;
      doc.text(nameText, colX[2] + 1, startY + 5.5);
      
      // Jenis Kelamin
      doc.text(item.jenisKelamin, colX[3] + 3, startY + 5.5);
      
      // TTL (Truncate to prevent overlapping)
      const ttl = `${item.tempatLahir}, ${item.tanggalLahir.split('-').reverse().join('/')}`;
      const ttlText = ttl.length > 21 ? ttl.substring(0, 19) + '..' : ttl;
      doc.text(ttlText, colX[4] + 1, startY + 5.5);
      
      // Alamat (Truncate to prevent overlapping)
      const alamatText = item.alamat.length > 24 ? item.alamat.substring(0, 22) + '..' : item.alamat;
      doc.text(alamatText, colX[5] + 1, startY + 5.5);
      
      // RT / RW / Dusun
      doc.text(item.rt, colX[6] + 2, startY + 5.5);
      doc.text(item.rw, colX[7] + 2, startY + 5.5);
      doc.text(item.dusun, colX[8] + 1, startY + 5.5);

      doc.line(15, startY + 8, 200, startY + 8);
      startY += 8;
    });

    startY += 10;
    if (startY > 280) {
      doc.addPage();
      drawKopSurat(doc, `${docTitleText} - ${selectedDptWilayah.toUpperCase()}`);
      startY = 70;
    }

    doc.text('Wargaluyu, ' + new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }), 140, startY);
    startY += 6;
    doc.text('Panitia Pemilihan BPD,', 140, startY);
    startY += 25;
    doc.setFont('times', 'bold');
    doc.text('(__________________________)', 140, startY);

    doc.save(`${printDocType}_Wargaluyu_${selectedDptWilayah.replace(/\s+/g, '_')}${isCensoredForPublic ? '_SEBAR' : ''}.pdf`);
    showToast(`Berhasil mengunduh dokumen cetak ${printDocType}!`, 'success');
  };

  // General document triggers
  const printBuktiDaftar = () => {
    if (!selectedCandidateObj) {
      showToast('Pilih salah satu calon BPD terlebih dahulu!', 'error');
      return;
    }
    generateBuktiPendaftaranPDF(selectedCandidateObj);
    showToast(`Bukti Pendaftaran untuk ${selectedCandidateObj.namaLengkap} berhasil dicetak!`, 'success');
  };

  const printTandaTerima = () => {
    if (!selectedCandidateObj) {
      showToast('Pilih salah satu calon BPD terlebih dahulu!', 'error');
      return;
    }
    generateTandaTerimaBerkasPDF(selectedCandidateObj);
    showToast(`Tanda Terima Berkas untuk ${selectedCandidateObj.namaLengkap} berhasil dicetak!`, 'success');
  };

  const printDaftarPerWilayah = () => {
    const list = candidates.filter(
      (c) => c.jenisKeterwakilan === 'Keterwakilan Wilayah' && c.pilihanWilayah === selectedWilayah
    );
    if (list.length === 0) {
      showToast(`Tidak ada data calon terdaftar untuk wilayah ${selectedWilayah}!`, 'error');
      return;
    }
    generateReportsPDF(`DAFTAR BAKAL CALON ANGGOTA BPD KETERWAKILAN WILAYAH - ${selectedWilayah.toUpperCase()}`, list, []);
    showToast(`Daftar calon wilayah ${selectedWilayah} berhasil dicetak!`, 'success');
  };

  const printDaftarPerempuan = () => {
    const list = candidates.filter((c) => c.jenisKeterwakilan === 'Keterwakilan Perempuan');
    if (list.length === 0) {
      showToast('Tidak ada data calon terdaftar untuk Keterwakilan Perempuan!', 'error');
      return;
    }
    generateReportsPDF('DAFTAR BAKAL CALON ANGGOTA BPD KETERWAKILAN PEREMPUAN', list, []);
    showToast('Daftar calon keterwakilan perempuan berhasil dicetak!', 'success');
  };

  const printRekapVerifikasi = () => {
    if (candidates.length === 0) {
      showToast('Tidak ada data calon terdaftar untuk rekap verifikasi!', 'error');
      return;
    }
    generateReportsPDF('DAFTAR REKAPITULASI HASIL VERIFIKASI BERKAS BAKAL CALON', candidates, []);
    showToast('Rekap verifikasi calon berhasil dicetak!', 'success');
  };

  const printBeritaAcara = () => {
    if (candidates.length === 0) {
      showToast('Tidak ada data calon terdaftar untuk berita acara!', 'error');
      return;
    }
    generateBeritaAcaraVerifikasiPDF(candidates);
    showToast('Berita Acara Verifikasi Berkas berhasil dicetak!', 'success');
  };

  return (
    <div className="space-y-6" id="print-documents-view">
      {/* Intro header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200">
        <h3 className="font-bold text-lg text-slate-950 dark:text-white flex items-center gap-1.5 font-display">
          <Printer className="w-5 h-5 text-emerald-600" />
          Cetak Dokumen Resmi Administrasi BPD
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Menu khusus untuk mengunduh dokumen legalitas, surat keterangan, rekapitulasi, dan Berita Acara yang siap diprint dengan format Kop Surat resmi Pemerintah Desa Wargaluyu.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Card: Candidate-specific Printing (Bukti Daftar & Tanda Terima) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 space-y-4 flex flex-col justify-between">
          <div className="space-y-2.5">
            <h4 className="font-bold text-slate-900 dark:text-white text-sm border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5 font-display">
              <UserCheck className="w-4.5 h-4.5 text-emerald-600" />
              DOKUMEN INDIVIDUAL CALON
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
              Cetak Tanda Terima Pendaftaran atau bukti rincian berkas fisik yang diserahkan oleh masing-masing calon.
            </p>

            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Pilih Nama Calon BPD:</label>
              <select
                value={selectedCandidateId}
                onChange={(e) => setSelectedCandidateId(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer transition-all"
              >
                <option value="">-- Silakan Pilih Calon --</option>
                {candidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.namaLengkap} ({c.noRegistrasi})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-4">
            <button
              onClick={printBuktiDaftar}
              disabled={!selectedCandidateId}
              className="w-full px-4 py-2.5 bg-emerald-600 hover:bg-emerald-550 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
            >
              <Printer className="w-4.5 h-4.5" />
              1. Cetak Bukti Pendaftaran Calon (PDF)
            </button>
            <button
              onClick={printTandaTerima}
              disabled={!selectedCandidateId}
              className="w-full px-4 py-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 disabled:opacity-40 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-850 inline-flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
            >
              <FileDown className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" />
              2. Cetak Tanda Terima Berkas Fisik (PDF)
            </button>
          </div>
        </div>

        {/* Right Card: Bulk and Official Pleno documents */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 space-y-4">
          <h4 className="font-bold text-slate-900 dark:text-white text-sm border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5 font-display">
            <FileText className="w-4.5 h-4.5 text-emerald-600" />
            DOKUMEN REKAPITULASI & BERITA ACARA PLENO
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
            Cetak rekapitulasi kolektif calon per kategori keterwakilan, laporan akhir verifikasi, serta draf Berita Acara Hasil Verifikasi berkas fisik.
          </p>

          <div className="space-y-2.5 pt-1 text-xs">
            {/* Wilayah specific list */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-150 dark:border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="space-y-0.5 text-left w-full sm:w-auto">
                <span className="font-extrabold text-slate-900 dark:text-white block">3. Daftar Calon Per Wilayah</span>
                <p className="text-[10px] text-slate-400">Arsip pendaftar per keterwakilan wilayah.</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <select
                  value={selectedWilayah}
                  onChange={(e) => setSelectedWilayah(e.target.value as any)}
                  className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none cursor-pointer text-xs"
                >
                  <option value="Kadus 1">Kadus 1</option>
                  <option value="Kadus 2">Kadus 2</option>
                  <option value="Kadus 3">Kadus 3</option>
                  <option value="Kadus 4">Kadus 4</option>
                </select>
                <button
                  onClick={printDaftarPerWilayah}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-550 text-white font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer shadow-sm active:scale-95 transition-all text-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak
                </button>
              </div>
            </div>

            {/* Keterwakilan Perempuan */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-150 dark:border-slate-850 flex items-center justify-between gap-3">
              <div className="space-y-0.5 text-left">
                <span className="font-extrabold text-slate-900 dark:text-white block">4. Daftar Calon Keterwakilan Perempuan</span>
                <p className="text-[10px] text-slate-400">Arsip pendaftar khusus kuota perempuan desa.</p>
              </div>
              <button
                onClick={printDaftarPerempuan}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg border border-slate-250 dark:border-slate-800 font-bold inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
              >
                <Printer className="w-3.5 h-3.5 text-emerald-600" />
                Cetak
              </button>
            </div>

            {/* Rekap Verifikasi */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-150 dark:border-slate-850 flex items-center justify-between gap-3">
              <div className="space-y-0.5 text-left">
                <span className="font-extrabold text-slate-900 dark:text-white block">5. Laporan Rekap Verifikasi</span>
                <p className="text-[10px] text-slate-400">Laporan status akhir dokumen persyaratan semua calon.</p>
              </div>
              <button
                onClick={printRekapVerifikasi}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg border border-slate-250 dark:border-slate-800 font-bold inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
              >
                <Printer className="w-3.5 h-3.5 text-emerald-600" />
                Cetak
              </button>
            </div>

            {/* Berita Acara */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-150 dark:border-slate-850 flex items-center justify-between gap-3 border-l-4 border-l-emerald-550">
              <div className="space-y-0.5 text-left">
                <span className="font-extrabold text-slate-900 dark:text-white block text-emerald-700 dark:text-emerald-400">6. Berita Acara Hasil Verifikasi</span>
                <p className="text-[10px] text-slate-400">Dokumen legalitas pleno panitia penjaringan BPD.</p>
              </div>
              <button
                onClick={printBeritaAcara}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-550 text-white font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
              >
                <Printer className="w-3.5 h-3.5" />
                BA Verifikasi
              </button>
            </div>
          </div>
        </div>

        {/* Full-width Card: DPS/DPT Printing Option */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 space-y-4">
          <h4 className="font-bold text-slate-900 dark:text-white text-sm border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5 font-display">
            <Users className="w-4.5 h-4.5 text-emerald-600" />
            DOKUMEN DAFTAR PEMILIH (DPS & DPT) PER WILAYAH
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
            Cetak dokumen Daftar Pemilih Sementara (DPS) atau Daftar Pemilih Tetap (DPT) untuk dipublikasikan atau disebarkan ke masing-masing wilayah rukun tetangga / rukun warga. Dilengkapi fitur sensor NIK otomatis untuk melindungi data pribadi warga.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-950/45 p-4 rounded-xl border border-slate-150 dark:border-slate-850">
            {/* 1. Pilih Tipe Cetak */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">1. Tipe Cetak Dokumen:</label>
              <div className="flex gap-4 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="radio"
                    name="printDptDpsDoc"
                    checked={printDocType === 'DPT'}
                    onChange={() => setPrintDocType('DPT')}
                    className="accent-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  DPT (Pemilih Tetap)
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="radio"
                    name="printDptDpsDoc"
                    checked={printDocType === 'DPS'}
                    onChange={() => setPrintDocType('DPS')}
                    className="accent-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  DPS (Pemilih Sementara)
                </label>
              </div>
            </div>

            {/* 2. Pilih Wilayah Dusun */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">2. Filter Wilayah Dusun:</label>
              <select
                value={selectedDptWilayah}
                onChange={(e) => setSelectedDptWilayah(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none cursor-pointer"
              >
                <option value="Semua">Semua Wilayah (Desa Wargaluyu)</option>
                <option value="Kadus 1">Kadus 1</option>
                <option value="Kadus 2">Kadus 2</option>
                <option value="Kadus 3">Kadus 3</option>
                <option value="Kadus 4">Kadus 4</option>
              </select>
            </div>

            {/* 3. Sensor NIK */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">3. Opsi Keamanan Data:</label>
              <div className="pt-1.5">
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={isCensoredForPublic}
                    onChange={(e) => setIsCensoredForPublic(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600 w-4 h-4"
                  />
                  Sensor Sebagian NIK (Untuk Disebar)
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={printDptDpsList}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-550 text-white rounded-xl text-xs font-bold shadow-sm inline-flex items-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
            >
              <Printer className="w-4 h-4" />
              Cetak Dokumen Resmi {printDocType} (Format F4)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
