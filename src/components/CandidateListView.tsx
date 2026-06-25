import React, { useState } from 'react';
import {
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  Eye,
  CheckSquare,
  FileSpreadsheet,
  FileText,
  ChevronLeft,
  ChevronRight,
  MapPin,
  X,
  Printer
} from 'lucide-react';
import { Candidate } from '../types';
import { exportCandidatesToExcel, generateBuktiPendaftaranPDF, generateTandaTerimaBerkasPDF } from '../utils/helpers';

interface CandidateListViewProps {
  candidates: Candidate[];
  setCandidates: (data: Candidate[]) => void;
  showToast: (msg: string, type: 'success' | 'error') => void;
  setActiveTab: (tab: any) => void;
  setSelectedCandidateForVerification: (c: Candidate | null) => void;
}

export default function CandidateListView({
  candidates,
  setCandidates,
  showToast,
  setActiveTab,
  setSelectedCandidateForVerification,
}: CandidateListViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKeterwakilan, setFilterKeterwakilan] = useState<string>('Semua');
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter Logic
  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch =
      c.namaLengkap.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.noRegistrasi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.nik.includes(searchQuery);

    const matchesKeterwakilan =
      filterKeterwakilan === 'Semua' ||
      (filterKeterwakilan === 'Perempuan' && c.jenisKeterwakilan === 'Keterwakilan Perempuan') ||
      (filterKeterwakilan === 'Kadus 1' && c.pilihanWilayah === 'Kadus 1') ||
      (filterKeterwakilan === 'Kadus 2' && c.pilihanWilayah === 'Kadus 2') ||
      (filterKeterwakilan === 'Kadus 3' && c.pilihanWilayah === 'Kadus 3') ||
      (filterKeterwakilan === 'Kadus 4' && c.pilihanWilayah === 'Kadus 4');

    return matchesSearch && matchesKeterwakilan;
  });

  // Pagination bounds
  const totalItems = filteredCandidates.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCandidates = filteredCandidates.slice(startIndex, startIndex + itemsPerPage);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  // Delete Candidate
  const handleDelete = (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin membatalkan/menghapus pendaftaran calon: ${name}?`)) {
      setCandidates(candidates.filter((c) => c.id !== id));
      showToast('Pendaftaran calon berhasil dihapus!', 'success');
    }
  };

  // Helper for Status Badge Styling
  const getStatusBadge = (status: Candidate['statusVerifikasi']) => {
    switch (status) {
      case 'Terverifikasi':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/60">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Terverifikasi
          </span>
        );
      case 'Lengkap':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60">
            <Clock className="w-3.5 h-3.5" />
            Lengkap
          </span>
        );
      case 'TMS':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-400 border border-red-200 dark:border-red-900/60">
            <XCircle className="w-3.5 h-3.5" />
            TMS
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-950/50 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-900/60">
            <Clock className="w-3.5 h-3.5" />
            Belum Lengkap
          </span>
        );
    }
  };

  const triggerVerification = (candidate: Candidate) => {
    setSelectedCandidateForVerification(candidate);
    setActiveTab('bpd-verifikasi');
  };

  // Export Candidates to Excel
  const handleExcelExport = () => {
    if (candidates.length === 0) {
      showToast('Tidak ada data calon untuk diekspor!', 'error');
      return;
    }
    exportCandidatesToExcel(filteredCandidates, `DAFTAR_CALON_BPD_WARGALUYU_${filterKeterwakilan.replace(/\s+/g, '_')}`);
    showToast('Berhasil mengekspor daftar calon ke Excel!', 'success');
  };

  return (
    <div className="space-y-6" id="candidate-list-view">
      {/* Control Header Card */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-200 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-0.5">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white font-display">Daftar Bakal Calon Anggota BPD</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total pendaftar yang masuk dalam tahap penjaringan berkas.</p>
          </div>
          <button
            onClick={handleExcelExport}
            className="w-full sm:w-auto px-4 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-850 inline-flex items-center justify-center gap-2 cursor-pointer transition-all duration-200"
          >
            <FileSpreadsheet className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-450" />
            Ekspor Calon ke Excel
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 pt-2">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan No Reg, NIK atau Nama Calon..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 transition-all duration-200"
            />
          </div>

          {/* Filter Keterwakilan */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={filterKeterwakilan}
              onChange={(e) => {
                setFilterKeterwakilan(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer transition-all duration-200"
            >
              <option value="Semua">Semua Keterwakilan</option>
              <option value="Kadus 1">Kadus 1</option>
              <option value="Kadus 2">Kadus 2</option>
              <option value="Kadus 3">Kadus 3</option>
              <option value="Kadus 4">Kadus 4</option>
              <option value="Perempuan">Keterwakilan Perempuan</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid Cards of Candidates */}
      {paginatedCandidates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {paginatedCandidates.map((candidate) => (
            <div
              key={candidate.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md hover:border-emerald-500/35 transition-all duration-200 group"
            >
              {/* Card Header Color Ribbon */}
              <div className="h-1.5 w-full bg-emerald-600 dark:bg-emerald-500" />
              
              <div className="p-5 flex-1 space-y-4">
                {/* Header Information */}
                <div className="flex justify-between items-start gap-2">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">No Registrasi</span>
                    <span className="text-sm font-bold font-mono text-slate-900 dark:text-white select-all">{candidate.noRegistrasi}</span>
                  </div>
                  <div className="shrink-0">{getStatusBadge(candidate.statusVerifikasi)}</div>
                </div>

                {/* Candidate main details */}
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-emerald-650 dark:group-hover:text-emerald-400 transition-colors font-display font-bold">
                    {candidate.namaLengkap}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-tight">NIK: {candidate.nik}</p>
                </div>

                {/* Representation area */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Kategori</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {candidate.jenisKeterwakilan === 'Keterwakilan Wilayah' ? 'Wilayah' : 'Perempuan'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Representasi</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      {candidate.pilihanWilayah || 'Perempuan'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Umur</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-250">{candidate.umur} Tahun</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Pendidikan</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-250 truncate block">{candidate.pendidikanTerakhir}</span>
                  </div>
                </div>
              </div>

              {/* Card Actions Bottom Area */}
              <div className="bg-slate-50/60 dark:bg-slate-950/40 p-3.5 border-t border-slate-150 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                {/* View info button */}
                <button
                  onClick={() => setSelectedCandidate(candidate)}
                  className="px-2.5 py-1.5 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center gap-1 font-semibold cursor-pointer transition-all duration-150"
                  title="Lihat Profil Calon"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Profil
                </button>

                {/* Verification portal */}
                <button
                  onClick={() => triggerVerification(candidate)}
                  className="px-2.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 text-emerald-800 dark:text-emerald-450 rounded-lg border border-emerald-200/50 dark:border-emerald-900/40 inline-flex items-center gap-1 font-semibold cursor-pointer transition-all duration-150"
                  title="Verifikasi Berkas Calon"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  Verifikasi
                </button>

                {/* Delete button */}
                <button
                  onClick={() => handleDelete(candidate.id, candidate.namaLengkap)}
                  className="p-1.5 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-400 transition-colors cursor-pointer"
                  title="Hapus / Batalkan Pendaftaran"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-slate-400 shadow-sm transition-colors">
          Tidak ditemukan data calon BPD yang terdaftar.
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-4 text-xs md:text-sm">
          <p className="text-slate-500 dark:text-slate-400">
            Menampilkan <span className="font-bold text-slate-800 dark:text-white">{startIndex + 1}</span> sampai <span className="font-bold text-slate-800 dark:text-white font-mono">{Math.min(startIndex + itemsPerPage, totalItems)}</span> dari <span className="font-bold text-slate-800 dark:text-white font-mono">{totalItems}</span> data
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

      {/* Profile Detail Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-800 flex items-center justify-between">
              <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 font-display">
                <FileText className="w-5 h-5 text-emerald-650" />
                Detail Profil Bakal Calon BPD
              </h4>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800 dark:text-slate-200">
              
              {/* Header profile split */}
              <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center border-b border-slate-100 dark:border-slate-800/60 pb-5">
                {/* Simulated photo avatar */}
                <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 rounded-2xl flex items-center justify-center text-emerald-700 dark:text-emerald-400 text-2xl font-bold shrink-0 shadow-inner">
                  {selectedCandidate.namaLengkap.charAt(0)}
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">{selectedCandidate.namaLengkap}</h3>
                    {getStatusBadge(selectedCandidate.statusVerifikasi)}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">No Reg: <strong className="text-slate-700 dark:text-slate-350">{selectedCandidate.noRegistrasi}</strong> • NIK: <strong className="text-slate-700 dark:text-slate-350">{selectedCandidate.nik}</strong></p>
                  <p className="text-xs text-slate-400">Mendaftar Pada: {selectedCandidate.tanggalPendaftaran.split('-').reverse().join('/')}</p>
                </div>
              </div>

              {/* Data Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm">
                <div>
                  <span className="text-slate-400 text-xs block">Jenis Kelamin</span>
                  <span className="font-semibold text-slate-800 dark:text-white">
                    {selectedCandidate.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Pendidikan Terakhir</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{selectedCandidate.pendidikanTerakhir}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Tempat, Tanggal Lahir</span>
                  <span className="font-semibold text-slate-800 dark:text-white">
                    {selectedCandidate.tempatLahir}, {selectedCandidate.tanggalLahir.split('-').reverse().join('/')} ({selectedCandidate.umur} Tahun)
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Pekerjaan</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{selectedCandidate.pekerjaan}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Kategori Keterwakilan</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">{selectedCandidate.jenisKeterwakilan}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Wilayah Representasi</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{selectedCandidate.pilihanWilayah || 'Perempuan'}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">No HP / WhatsApp</span>
                  <span className="font-semibold text-slate-800 dark:text-white font-mono">{selectedCandidate.noHp || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Status Pernikahan</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{selectedCandidate.statusPernikahan}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400 text-xs block">Alamat Rumah Lengkap</span>
                  <span className="font-semibold text-slate-800 dark:text-white">
                    {selectedCandidate.alamat}, RT {selectedCandidate.rt} / RW {selectedCandidate.rw}, Dusun {selectedCandidate.dusun}
                  </span>
                </div>
              </div>

              {/* Panitia Section */}
              <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-850 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Ulasan & Catatan Panitia:</span>
                <p className="text-sm italic text-slate-700 dark:text-slate-350">
                  {selectedCandidate.catatanPanitia || 'Belum ada catatan khusus dari panitia penjaringan.'}
                </p>
              </div>

              {/* Documents print area */}
              <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 flex flex-wrap gap-2 justify-between">
                <div className="flex gap-2">
                  <button
                    onClick={() => generateBuktiPendaftaranPDF(selectedCandidate)}
                    className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border border-slate-200 dark:border-slate-800 transition-all"
                  >
                    <Printer className="w-4 h-4 text-emerald-600" />
                    Cetak Bukti Daftar (PDF)
                  </button>
                  <button
                    onClick={() => generateTandaTerimaBerkasPDF(selectedCandidate)}
                    className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border border-slate-200 dark:border-slate-800 transition-all"
                  >
                    <Printer className="w-4 h-4 text-slate-500" />
                    Cetak Tanda Terima Berkas
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCandidate(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-all"
                >
                  Tutup
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
