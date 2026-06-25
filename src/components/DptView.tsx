import React, { useState, useRef } from 'react';
import {
  Search,
  UserPlus,
  Edit,
  Trash2,
  FileSpreadsheet,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  Upload,
  Info,
  X
} from 'lucide-react';
import { Dpt } from '../types';
import { exportDptToExcel, drawKopSurat } from '../utils/helpers';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';

interface DptViewProps {
  dpts: Dpt[];
  setDpts: (data: Dpt[]) => void;
  showToast: (msg: string, type: 'success' | 'error') => void;
}

export default function DptView({ dpts, setDpts, showToast }: DptViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDusun, setFilterDusun] = useState<string>('Semua');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDpt, setEditingDpt] = useState<Dpt | null>(null);
  
  // PDF Printing settings (DPS/DPT and NIK censoring)
  const [printDocType, setPrintDocType] = useState<'DPT' | 'DPS'>('DPT');
  const [isCensoredForPublic, setIsCensoredForPublic] = useState<boolean>(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Form Fields
  const [formData, setFormData] = useState({
    nik: '',
    namaLengkap: '',
    jenisKelamin: 'L' as 'L' | 'P',
    tempatLahir: '',
    tanggalLahir: '',
    alamat: '',
    rt: '',
    rw: '',
    dusun: 'Kadus 1' as 'Kadus 1' | 'Kadus 2' | 'Kadus 3' | 'Kadus 4',
    noHp: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset Form
  const resetForm = () => {
    setFormData({
      nik: '',
      namaLengkap: '',
      jenisKelamin: 'L',
      tempatLahir: '',
      tanggalLahir: '',
      alamat: '',
      rt: '',
      rw: '',
      dusun: 'Kadus 1',
      noHp: '',
    });
    setEditingDpt(null);
  };

  // Open Add Modal
  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (dpt: Dpt) => {
    setEditingDpt(dpt);
    setFormData({
      nik: dpt.nik,
      namaLengkap: dpt.namaLengkap,
      jenisKelamin: dpt.jenisKelamin,
      tempatLahir: dpt.tempatLahir,
      tanggalLahir: dpt.tanggalLahir,
      alamat: dpt.alamat,
      rt: dpt.rt,
      rw: dpt.rw,
      dusun: dpt.dusun,
      noHp: dpt.noHp,
    });
    setIsModalOpen(true);
  };

  // Handle Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!formData.nik || formData.nik.length !== 16 || isNaN(Number(formData.nik))) {
      showToast('NIK harus berupa 16 digit angka!', 'error');
      return;
    }
    if (!formData.namaLengkap.trim()) {
      showToast('Nama lengkap tidak boleh kosong!', 'error');
      return;
    }
    if (!formData.tanggalLahir) {
      showToast('Tanggal lahir harus diisi!', 'error');
      return;
    }

    // Check duplicate NIK
    const isDuplicate = dpts.some(
      (d) => d.nik === formData.nik && (!editingDpt || d.id !== editingDpt.id)
    );
    if (isDuplicate) {
      showToast(`NIK ${formData.nik} sudah terdaftar dalam sistem!`, 'error');
      return;
    }

    if (editingDpt) {
      // Edit mode
      const updated = dpts.map((d) =>
        d.id === editingDpt.id ? { ...d, ...formData, namaLengkap: formData.namaLengkap.trim() } : d
      );
      setDpts(updated);
      showToast('Data DPT berhasil diubah!', 'success');
    } else {
      // Add mode
      const newDpt: Dpt = {
        id: `dpt-${Date.now()}`,
        ...formData,
        namaLengkap: formData.namaLengkap.trim(),
        createdAt: new Date().toISOString(),
      };
      setDpts([newDpt, ...dpts]);
      showToast('Data DPT baru berhasil ditambahkan!', 'success');
    }

    setIsModalOpen(false);
    resetForm();
  };

  // Delete Dpt
  const handleDelete = (id: string, nama: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data DPT: ${nama}?`)) {
      setDpts(dpts.filter((d) => d.id !== id));
      showToast('Data DPT berhasil dihapus!', 'success');
    }
  };

  // Filter & Search Logic
  const filteredDpts = dpts.filter((d) => {
    const matchesSearch =
      d.namaLengkap.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.nik.includes(searchQuery);
    const matchesDusun = filterDusun === 'Semua' || d.dusun === filterDusun;
    return matchesSearch && matchesDusun;
  });

  // Pagination Logic
  const totalItems = filteredDpts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDpts = filteredDpts.slice(startIndex, startIndex + itemsPerPage);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  // Excel Import Trigger
  const handleExcelImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const binaryString = event.target?.result;
        const workbook = XLSX.read(binaryString, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet) as any[];

        if (rows.length === 0) {
          showToast('File Excel kosong atau tidak terbaca!', 'error');
          return;
        }

        // Map column names flexibly
        const importedList: Dpt[] = [];
        let duplicateCount = 0;
        let invalidCount = 0;

        rows.forEach((row, index) => {
          // Find values based on headers
          const nikRaw = String(row.NIK || row.nik || row['No NIK'] || row['Nomor NIK'] || '').trim();
          const nama = String(row.Nama || row['Nama Lengkap'] || row.nama_lengkap || row.nama || '').trim();
          const jkRaw = String(row.JK || row['Jenis Kelamin'] || row.jk || row.gender || 'L').trim().toUpperCase();
          const tempatLahir = String(row['Tempat Lahir'] || row.tempat_lahir || row.tempat || 'Bandung').trim();
          const tanggalLahir = String(row['Tanggal Lahir'] || row.tanggal_lahir || row.tgl_lahir || '1990-01-01').trim();
          const alamat = String(row.Alamat || row.alamat || '').trim();
          const rt = String(row.RT || row.rt || '01').trim();
          const rw = String(row.RW || row.rw || '01').trim();
          const dusunRaw = String(row.Dusun || row.dusun || row.Wilayah || 'Kadus 1').trim();
          const noHp = String(row['No HP'] || row.no_hp || row.HP || row.noHp || '').trim();

          const cleanNik = nikRaw.replace(/[^0-9]/g, '');

          // Validations
          if (!cleanNik || cleanNik.length !== 16) {
            invalidCount++;
            return; // Skip invalid NIK
          }
          if (!nama) {
            invalidCount++;
            return; // Skip empty name
          }

          // Check if already in state or already imported
          const inState = dpts.some((d) => d.nik === cleanNik);
          const inImported = importedList.some((d) => d.nik === cleanNik);

          if (inState || inImported) {
            duplicateCount++;
            return; // Skip duplicates
          }

          // Normalize gender
          const jenisKelamin: 'L' | 'P' = jkRaw.startsWith('P') || jkRaw.startsWith('W') ? 'P' : 'L';

          // Normalize dusun to Kadus 1/2/3/4
          let dusun: 'Kadus 1' | 'Kadus 2' | 'Kadus 3' | 'Kadus 4' = 'Kadus 1';
          if (dusunRaw.includes('2')) dusun = 'Kadus 2';
          else if (dusunRaw.includes('3')) dusun = 'Kadus 3';
          else if (dusunRaw.includes('4')) dusun = 'Kadus 4';

          importedList.push({
            id: `dpt-${Date.now()}-${index}`,
            nik: cleanNik,
            namaLengkap: nama,
            jenisKelamin,
            tempatLahir,
            tanggalLahir,
            alamat,
            rt,
            rw,
            dusun,
            noHp,
            createdAt: new Date().toISOString(),
          });
        });

        if (importedList.length > 0) {
          setDpts([...importedList, ...dpts]);
          showToast(
            `Berhasil mengimpor ${importedList.length} DPT.${
              duplicateCount > 0 ? ` (${duplicateCount} duplikat diabaikan)` : ''
            }${invalidCount > 0 ? ` (${invalidCount} data tidak valid diabaikan)` : ''}`,
            'success'
          );
        } else {
          showToast('Tidak ada data baru yang valid untuk diimpor!', 'error');
        }
      } catch (err) {
        showToast('Terjadi kesalahan membaca file Excel!', 'error');
      }
    };
    reader.readAsBinaryString(file);
    // Reset input value to allow uploading same file
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Export Filtered list to Excel
  const handleExportExcel = () => {
    if (filteredDpts.length === 0) {
      showToast('Tidak ada data DPT yang siap diekspor!', 'error');
      return;
    }
    exportDptToExcel(filteredDpts, `DPT_WARGALUYU_DUSUN_${filterDusun.toUpperCase().replace(/\s+/g, '_')}`);
    showToast('Berhasil mengekspor data DPT ke Excel!', 'success');
  };

  // Export Filtered list to PDF
  const handlePrintPdf = () => {
    if (filteredDpts.length === 0) {
      showToast('Tidak ada data pemilih yang siap dicetak!', 'error');
      return;
    }

    const doc = new jsPDF('p', 'mm', [215, 330]);
    const docTitleText = printDocType === 'DPS' ? 'DAFTAR PEMILIH SEMENTARA (DPS)' : 'DAFTAR PEMILIH TETAP (DPT)';
    drawKopSurat(doc, `${docTitleText} - ${filterDusun.toUpperCase()}`);

    doc.setFont('times', 'normal');
    doc.setFontSize(8.5);

    let startY = 70;
    
    // Draw table headers
    doc.setFillColor(230, 242, 230);
    doc.rect(15, startY, 185, 8, 'F');
    doc.setFont('times', 'bold');
    
    // colX layout optimized for F4 paper (215mm width) preventing overlapping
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

    filteredDpts.forEach((item, idx) => {
      // Dynamic page breaks on F4 (330mm length, break at 300mm)
      if (startY > 295) {
        doc.addPage();
        drawKopSurat(doc, `${docTitleText} - ${filterDusun.toUpperCase()}`);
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
      drawKopSurat(doc, `${docTitleText} - ${filterDusun.toUpperCase()}`);
      startY = 70;
    }

    doc.text('Wargaluyu, ' + new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }), 140, startY);
    startY += 6;
    doc.text('Panitia Pemilihan BPD,', 140, startY);
    startY += 25;
    doc.setFont('times', 'bold');
    doc.text('(__________________________)', 140, startY);

    doc.save(`${printDocType}_Wargaluyu_${filterDusun.replace(/\s+/g, '_')}${isCensoredForPublic ? '_SEBAR' : ''}.pdf`);
    showToast(`Berhasil mengunduh dokumen cetak ${printDocType}!`, 'success');
  };

  return (
    <div className="space-y-6" id="dpt-view">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200">
        <div className="space-y-0.5">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white font-display">Kelola Data Daftar Pemilih Tetap (DPT)</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Gunakan menu ini untuk menambahkan, mengubah, menghapus, atau melakukan impor/ekspor data mata pilih.</p>
        </div>

        <button
          onClick={openAddModal}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-850 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          id="btn-add-dpt"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Pemilih Baru
        </button>
      </div>

      {/* Grid for Table Filters and Import Instructions */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Table Area (Left/Main) */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-200 space-y-4">
          
          {/* Controls: Search, Filter, Excel/PDF Buttons */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex flex-col sm:flex-row flex-1 gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari berdasarkan NIK atau Nama..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 transition-all duration-200 placeholder-slate-400 dark:placeholder-slate-500"
                />
              </div>

              {/* Filter Dusun */}
              <select
                value={filterDusun}
                onChange={(e) => {
                  setFilterDusun(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer transition-all duration-200"
              >
                <option value="Semua">Semua Wilayah</option>
                <option value="Kadus 1">Kadus 1</option>
                <option value="Kadus 2">Kadus 2</option>
                <option value="Kadus 3">Kadus 3</option>
                <option value="Kadus 4">Kadus 4</option>
              </select>
            </div>

            {/* Print Options & Actions */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Tipe Dokumen */}
              <div className="flex items-center gap-1.5 bg-slate-55 dark:bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-semibold text-slate-500">Tipe Cetak:</span>
                <label className="inline-flex items-center gap-1 cursor-pointer text-slate-700 dark:text-slate-300 font-medium">
                  <input
                    type="radio"
                    name="printDocType"
                    checked={printDocType === 'DPT'}
                    onChange={() => setPrintDocType('DPT')}
                    className="accent-emerald-600 focus:ring-emerald-500"
                  />
                  DPT
                </label>
                <label className="inline-flex items-center gap-1 cursor-pointer text-slate-700 dark:text-slate-300 font-medium ml-1.5">
                  <input
                    type="radio"
                    name="printDocType"
                    checked={printDocType === 'DPS'}
                    onChange={() => setPrintDocType('DPS')}
                    className="accent-emerald-600 focus:ring-emerald-500"
                  />
                  DPS
                </label>
              </div>

              {/* Sensor Checkbox */}
              <div className="flex items-center bg-slate-55 dark:bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300 font-medium">
                  <input
                    type="checkbox"
                    checked={isCensoredForPublic}
                    onChange={(e) => setIsCensoredForPublic(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
                  />
                  Sensor NIK (Sebar Wilayah)
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleExportExcel}
                  className="px-3 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 rounded-xl text-sm border border-slate-200 dark:border-slate-850 inline-flex items-center gap-1.5 cursor-pointer transition-all duration-200"
                  title="Ekspor ke Excel"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden sm:inline">Excel</span>
                </button>
                <button
                  onClick={handlePrintPdf}
                  className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950 dark:hover:bg-emerald-900 text-emerald-700 dark:text-emerald-300 rounded-xl text-sm border border-emerald-200 dark:border-emerald-850 inline-flex items-center gap-1.5 cursor-pointer transition-all duration-200"
                  title="Cetak PDF"
                >
                  <Printer className="w-4 h-4 text-emerald-600" />
                  <span>Cetak {printDocType}</span>
                </button>
              </div>
            </div>
          </div>

          {/* DPT Table */}
          <div className="overflow-x-auto border border-slate-150 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-650 dark:text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-slate-150 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3.5 text-center w-12">No</th>
                  <th className="px-4 py-3.5">NIK</th>
                  <th className="px-4 py-3.5">Nama Pemilih</th>
                  <th className="px-4 py-3.5 text-center w-12">JK</th>
                  <th className="px-4 py-3.5">TTL</th>
                  <th className="px-4 py-3.5">Alamat</th>
                  <th className="px-4 py-3.5 text-center">RT/RW</th>
                  <th className="px-4 py-3.5">Dusun</th>
                  <th className="px-4 py-3.5 text-center w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-700 dark:text-slate-300">
                {paginatedDpts.length > 0 ? (
                  paginatedDpts.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-all duration-150">
                      <td className="px-4 py-3 text-center font-medium text-slate-400">{startIndex + idx + 1}</td>
                      <td className="px-4 py-3 font-mono tracking-tight font-semibold text-slate-900 dark:text-white">{item.nik}</td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{item.namaLengkap}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${item.jenisKelamin === 'L' ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/45 dark:text-blue-400' : 'bg-rose-50 text-rose-800 dark:bg-rose-950/45 dark:text-rose-400'}`}>
                          {item.jenisKelamin}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                        {item.tempatLahir}, {item.tanggalLahir.split('-').reverse().join('/')}
                      </td>
                      <td className="px-4 py-3 max-w-40 truncate" title={item.alamat}>{item.alamat}</td>
                      <td className="px-4 py-3 text-center text-zinc-500 dark:text-zinc-400 font-medium">
                        {item.rt}/{item.rw}
                      </td>
                      <td className="px-4 py-3 font-medium">{item.dusun}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal(item)}
                            className="p-1.5 bg-zinc-100 hover:bg-emerald-100 hover:text-emerald-800 dark:bg-zinc-900 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-400 text-zinc-600 dark:text-zinc-400 rounded transition-colors cursor-pointer"
                            title="Edit Data"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id, item.namaLengkap)}
                            className="p-1.5 bg-zinc-100 hover:bg-rose-100 hover:text-rose-800 dark:bg-zinc-900 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 text-zinc-600 dark:text-zinc-400 rounded transition-colors cursor-pointer"
                            title="Hapus Data"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="px-4 py-10 text-center text-zinc-400 dark:text-zinc-500">
                      Tidak ditemukan data pemilih DPT yang cocok dengan pencarian / filter Anda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-4 text-xs md:text-sm">
              <p className="text-slate-500 dark:text-slate-400">
                Menampilkan <span className="font-bold text-slate-800 dark:text-white">{startIndex + 1}</span> sampai <span className="font-bold text-slate-800 dark:text-white">{Math.min(startIndex + itemsPerPage, totalItems)}</span> dari <span className="font-bold text-slate-800 dark:text-white">{totalItems}</span> data
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  className="px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 disabled:opacity-40 text-slate-650 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-1 cursor-pointer transition-all duration-150"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Sebelumnya
                </button>
                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 disabled:opacity-40 text-slate-650 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-1 cursor-pointer transition-all duration-150"
                >
                  Berikutnya
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Excel Import Area (Right) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-200 space-y-4 h-fit">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <Upload className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h4 className="font-bold text-slate-800 dark:text-white text-sm font-display">Impor Excel (.xlsx, .xls)</h4>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Anda dapat mempercepat pendataan DPT dengan mengunggah file spreadsheet Excel langsung dari komputer Anda.
          </p>

          <div className="border-2 border-dashed border-slate-200 dark:border-slate-850 rounded-2xl p-5 text-center hover:border-emerald-500 dark:hover:border-emerald-500 transition-colors relative cursor-pointer group">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleExcelImport}
              accept=".xlsx, .xls"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <FileSpreadsheet className="w-10 h-10 text-emerald-500 dark:text-emerald-400 mx-auto mb-2 group-hover:scale-110 transition-transform duration-200" />
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Pilih File Excel</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Format .xlsx atau .xls maks 10MB</p>
          </div>

          {/* Template Info Card */}
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-2xl space-y-2.5">
            <div className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300 font-semibold text-xs">
              <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Petunjuk Format Kolom Excel:</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed">
              Pastikan sheet pertama berisi baris data dengan nama kolom/header berikut di baris pertama:
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-150 dark:border-slate-800">
              <div className="text-emerald-600 dark:text-emerald-400 font-bold">1. NIK (16 digit)</div>
              <div className="text-slate-500">2. Nama Lengkap</div>
              <div className="text-slate-500">3. Jenis Kelamin (L/P)</div>
              <div className="text-slate-500">4. Tempat Lahir</div>
              <div className="text-slate-500">5. Tanggal Lahir</div>
              <div className="text-slate-500">6. Alamat</div>
              <div className="text-slate-500">7. RT / RW</div>
              <div className="text-emerald-600 dark:text-emerald-400 font-bold">8. Dusun (Kadus 1-4)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <h4 className="font-bold text-zinc-900 dark:text-white">
                {editingDpt ? 'Edit Data Pemilih' : 'Tambah Pemilih Baru'}
              </h4>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* NIK */}
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Nomor Induk Kependudukan (NIK)</label>
                  <input
                    type="text"
                    maxLength={16}
                    value={formData.nik}
                    onChange={(e) => setFormData({ ...formData, nik: e.target.value.replace(/[^0-9]/g, '') })}
                    className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500 font-mono"
                    placeholder="Masukkan 16 digit NIK..."
                    required
                  />
                </div>

                {/* Nama Lengkap */}
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Nama Lengkap</label>
                  <input
                    type="text"
                    value={formData.namaLengkap}
                    onChange={(e) => setFormData({ ...formData, namaLengkap: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                    placeholder="Nama sesuai KTP..."
                    required
                  />
                </div>

                {/* Jenis Kelamin */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Jenis Kelamin</label>
                  <select
                    value={formData.jenisKelamin}
                    onChange={(e) => setFormData({ ...formData, jenisKelamin: e.target.value as 'L' | 'P' })}
                    className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>

                {/* No HP */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Nomor HP / WhatsApp</label>
                  <input
                    type="tel"
                    value={formData.noHp}
                    onChange={(e) => setFormData({ ...formData, noHp: e.target.value.replace(/[^0-9]/g, '') })}
                    className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500 font-mono"
                    placeholder="Contoh: 0812..."
                  />
                </div>

                {/* Tempat Lahir */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Tempat Lahir</label>
                  <input
                    type="text"
                    value={formData.tempatLahir}
                    onChange={(e) => setFormData({ ...formData, tempatLahir: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                    placeholder="Contoh: Bandung..."
                    required
                  />
                </div>

                {/* Tanggal Lahir */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Tanggal Lahir</label>
                  <input
                    type="date"
                    value={formData.tanggalLahir}
                    onChange={(e) => setFormData({ ...formData, tanggalLahir: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500 font-mono"
                    required
                  />
                </div>

                {/* Dusun / Wilayah */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Dusun</label>
                  <select
                    value={formData.dusun}
                    onChange={(e) => setFormData({ ...formData, dusun: e.target.value as any })}
                    className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Kadus 1">Kadus 1</option>
                    <option value="Kadus 2">Kadus 2</option>
                    <option value="Kadus 3">Kadus 3</option>
                    <option value="Kadus 4">Kadus 4</option>
                  </select>
                </div>

                {/* RT & RW */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">RT</label>
                    <input
                      type="text"
                      maxLength={3}
                      value={formData.rt}
                      onChange={(e) => setFormData({ ...formData, rt: e.target.value.padStart(2, '0').slice(-3) })}
                      className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500 text-center font-mono"
                      placeholder="01"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">RW</label>
                    <input
                      type="text"
                      maxLength={3}
                      value={formData.rw}
                      onChange={(e) => setFormData({ ...formData, rw: e.target.value.padStart(2, '0').slice(-3) })}
                      className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500 text-center font-mono"
                      placeholder="01"
                      required
                    />
                  </div>
                </div>

                {/* Alamat Lengkap */}
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Alamat Rumah Lengkap</label>
                  <textarea
                    value={formData.alamat}
                    onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                    placeholder="Nama kampung, gang, nomor rumah..."
                    rows={2}
                    required
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg text-sm font-semibold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                  id="btn-submit-dpt-form"
                >
                  {editingDpt ? 'Simpan Perubahan' : 'Tambah Pemilih'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
